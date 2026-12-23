import crypto from "node:crypto";
import { z } from "zod";
import type { SqliteDatabase } from "../db/database.js";
import {
  createStore,
  defaultStore,
  type DbStore,
  type SavedProfileRecord,
} from "../db/store.js";
import type { AiProfileAnalysisResponse } from "../types/analysis.types.js";
import type { CompareProfilesResponse } from "../types/compare.types.js";
import type { UnifiedReportResponse } from "../types/report.types.js";
import { AppError } from "../utils/api-response.js";
import { buildSafePdfFilename, pdfReportService } from "./pdf-report.service.js";

const saveProfileSchema = z.object({
  displayName: z.string().trim().min(1, "Display name is required."),
  githubUrl: z.string().trim().nullable().optional(),
  linkedinUrl: z.string().trim().nullable().optional(),
  availablePlatforms: z.array(z.enum(["github", "linkedin"])).min(1),
  avatarUrl: z.string().trim().nullable().optional(),
  summary: z.string().trim().nullable().optional(),
  importSourceMeta: z.record(z.string(), z.unknown()).optional().default({}),
  latestReportId: z.string().trim().nullable().optional(),
});

const updateSavedProfileSchema = z.object({
  displayName: z.string().trim().min(1).optional(),
  summary: z.string().trim().nullable().optional(),
  latestReportId: z.string().trim().nullable().optional(),
});

const saveReportSchema = z.object({
  savedProfileId: z.string().trim().nullable().optional(),
  title: z.string().trim().min(1, "Report title is required."),
  profileName: z.string().trim().min(1, "Profile name is required."),
  reportType: z.enum(["github_only", "linkedin_only", "combined"]),
  reportPayload: z.any(),
  aiAnalysis: z.any().nullable().optional(),
  sourceRefs: z.array(z.string()).optional().default([]),
  analysisVersion: z.string().trim().optional().default("1.0"),
});

const saveComparisonSchema = z.object({
  profileALabel: z.string().trim().min(1),
  profileBLabel: z.string().trim().min(1),
  comparisonPayload: z.any(),
  sourceAvailability: z.record(z.string(), z.unknown()).optional().default({}),
});

function isDbStore(value: DbStore | SqliteDatabase): value is DbStore {
  return typeof (value as DbStore).findUserByEmail === "function";
}

function toSavedProfileDto(row: SavedProfileRecord) {
  return {
    id: row.id,
    displayName: row.displayName,
    githubUrl: row.githubUrl,
    linkedinUrl: row.linkedinUrl,
    availablePlatforms: row.availablePlatforms,
    avatarUrl: row.avatarUrl,
    summary: row.summary,
    importSourceMeta: row.importSourceMeta,
    createdAt: row.createdAt,
    lastAnalyzedAt: row.lastAnalyzedAt,
    latestReportId: row.latestReportId,
  };
}

export class PersistenceService {
  private readonly store: DbStore;

  constructor(storeOrDb: DbStore | SqliteDatabase = defaultStore) {
    this.store = isDbStore(storeOrDb) ? storeOrDb : createStore(storeOrDb);
  }

  private async logActivity(
    userId: string,
    actionType: string,
    entityId: string | null,
    description: string,
  ): Promise<void> {
    await this.store.insertUserActivity({
      id: crypto.randomUUID(),
      userId,
      actionType,
      entityId,
      description,
      createdAt: new Date().toISOString(),
    });
  }

  // === SAVED PROFILES ===
  public async saveProfile(userId: string, rawBody: unknown) {
    const parsed = saveProfileSchema.safeParse(rawBody);
    if (!parsed.success) {
      throw new AppError(
        400,
        "SAVED_PROFILE_VALIDATION_ERROR",
        parsed.error.issues[0]?.message ?? "Invalid saved profile payload.",
      );
    }

    const data = parsed.data;
    const dedupeKey = [
      (data.githubUrl || "").toLowerCase(),
      (data.linkedinUrl || "").toLowerCase(),
      data.githubUrl || data.linkedinUrl ? "" : data.displayName.toLowerCase(),
    ].join("|");

    const existing = await this.store.findSavedProfileByDedupe(userId, dedupeKey);
    const now = new Date().toISOString();

    if (existing) {
      await this.store.updateSavedProfileByDedupe(userId, existing.id, {
        displayName: data.displayName,
        availablePlatforms: data.availablePlatforms,
        avatarUrl: data.avatarUrl ?? null,
        summary: data.summary ?? null,
        importSourceMeta: data.importSourceMeta,
        lastAnalyzedAt: now,
        latestReportId: data.latestReportId ?? null,
      });

      return this.getSavedProfile(userId, existing.id);
    }

    const id = crypto.randomUUID();
    await this.store.insertSavedProfile({
      id,
      userId,
      displayName: data.displayName,
      githubUrl: data.githubUrl ?? null,
      linkedinUrl: data.linkedinUrl ?? null,
      availablePlatforms: data.availablePlatforms,
      avatarUrl: data.avatarUrl ?? null,
      summary: data.summary ?? null,
      importSourceMeta: data.importSourceMeta,
      dedupeKey,
      createdAt: now,
      lastAnalyzedAt: now,
      latestReportId: data.latestReportId ?? null,
    });

    await this.logActivity(
      userId,
      "profile_saved",
      id,
      `Saved profile: ${data.displayName}`,
    );

    return this.getSavedProfile(userId, id);
  }

  public async listSavedProfiles(userId: string, page = 1, perPage = 20) {
    const { items, total } = await this.store.listSavedProfiles(
      userId,
      page,
      perPage,
    );
    return {
      items: items.map(toSavedProfileDto),
      total,
      page,
      perPage,
    };
  }

  public async getSavedProfile(userId: string, profileId: string) {
    const row = await this.store.findSavedProfileById(userId, profileId);
    if (!row) {
      throw new AppError(404, "SAVED_PROFILE_NOT_FOUND", "Saved profile not found.");
    }
    return toSavedProfileDto(row);
  }

  public async updateSavedProfile(
    userId: string,
    profileId: string,
    rawBody: unknown,
  ) {
    const parsed = updateSavedProfileSchema.safeParse(rawBody);
    if (!parsed.success) {
      throw new AppError(
        400,
        "SAVED_PROFILE_VALIDATION_ERROR",
        "Invalid update payload.",
      );
    }

    const existing = await this.getSavedProfile(userId, profileId);
    await this.store.updateSavedProfile(userId, profileId, {
      displayName: parsed.data.displayName ?? existing.displayName,
      summary:
        parsed.data.summary !== undefined ? parsed.data.summary : existing.summary,
      latestReportId:
        parsed.data.latestReportId !== undefined
          ? parsed.data.latestReportId
          : existing.latestReportId,
    });

    return this.getSavedProfile(userId, profileId);
  }

  public async deleteSavedProfile(
    userId: string,
    profileId: string,
  ): Promise<void> {
    const deleted = await this.store.deleteSavedProfile(userId, profileId);
    if (!deleted) {
      throw new AppError(404, "SAVED_PROFILE_NOT_FOUND", "Saved profile not found.");
    }
  }

  // === SAVED REPORTS ===
  public async saveReport(userId: string, rawBody: unknown) {
    const parsed = saveReportSchema.safeParse(rawBody);
    if (!parsed.success) {
      throw new AppError(
        400,
        "SAVED_REPORT_VALIDATION_ERROR",
        parsed.error.issues[0]?.message ?? "Invalid report payload.",
      );
    }

    const d = parsed.data;
    const id = crypto.randomUUID();
    const now = new Date().toISOString();

    await this.store.insertSavedReport({
      id,
      userId,
      savedProfileId: d.savedProfileId ?? null,
      title: d.title,
      profileName: d.profileName,
      reportType: d.reportType,
      reportPayload: d.reportPayload,
      aiAnalysis: d.aiAnalysis ?? null,
      sourceRefs: d.sourceRefs,
      analysisVersion: d.analysisVersion,
      status: "completed",
      createdAt: now,
      updatedAt: now,
    });

    if (d.savedProfileId) {
      await this.store.touchSavedProfileLatestReport(
        userId,
        d.savedProfileId,
        id,
        now,
      );
    }

    await this.logActivity(userId, "report_saved", id, `Saved report: ${d.title}`);
    return this.getSavedReport(userId, id);
  }

  public async listSavedReports(userId: string, page = 1, perPage = 20) {
    const { items, total } = await this.store.listSavedReports(
      userId,
      page,
      perPage,
    );
    return {
      items: items.map((r) => ({
        id: r.id,
        savedProfileId: r.savedProfileId,
        title: r.title,
        profileName: r.profileName,
        reportType: r.reportType,
        sourceRefs: r.sourceRefs,
        analysisVersion: r.analysisVersion,
        status: r.status,
        createdAt: r.createdAt,
        updatedAt: r.updatedAt,
      })),
      total,
      page,
      perPage,
    };
  }

  public async getSavedReport(userId: string, reportId: string) {
    const row = await this.store.findSavedReportById(userId, reportId);
    if (!row) {
      throw new AppError(404, "SAVED_REPORT_NOT_FOUND", "Saved report not found.");
    }

    return {
      id: row.id,
      savedProfileId: row.savedProfileId,
      title: row.title,
      profileName: row.profileName,
      reportType: row.reportType,
      reportPayload: row.reportPayload as UnifiedReportResponse,
      aiAnalysis: (row.aiAnalysis as AiProfileAnalysisResponse | null) ?? null,
      sourceRefs: row.sourceRefs,
      analysisVersion: row.analysisVersion,
      status: row.status,
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
    };
  }

  public async deleteSavedReport(
    userId: string,
    reportId: string,
  ): Promise<void> {
    const deleted = await this.store.deleteSavedReport(userId, reportId);
    if (!deleted) {
      throw new AppError(404, "SAVED_REPORT_NOT_FOUND", "Saved report not found.");
    }
  }

  public async exportSavedReportPdf(userId: string, reportId: string) {
    const reportRecord = await this.getSavedReport(userId, reportId);
    const pdfBuffer = await pdfReportService.generateReportPdfBuffer(
      reportRecord.reportPayload,
    );
    const filename = buildSafePdfFilename(reportRecord.reportPayload);

    const exportId = crypto.randomUUID();
    const now = new Date().toISOString();
    await this.store.insertPdfExport({
      id: exportId,
      userId,
      savedReportId: reportId,
      filename,
      profileName: reportRecord.profileName,
      createdAt: now,
    });

    await this.logActivity(
      userId,
      "pdf_generated",
      exportId,
      `Generated PDF: ${filename}`,
    );

    return { pdfBuffer, filename };
  }

  public async listPdfExports(userId: string, page = 1, perPage = 20) {
    const rows = await this.store.listPdfExports(userId, page, perPage);
    return rows.map((r) => ({
      id: r.id,
      savedReportId: r.savedReportId,
      filename: r.filename,
      profileName: r.profileName,
      createdAt: r.createdAt,
    }));
  }

  public async deletePdfExport(userId: string, pdfId: string): Promise<void> {
    const deleted = await this.store.deletePdfExport(userId, pdfId);
    if (!deleted) {
      throw new AppError(404, "PDF_EXPORT_NOT_FOUND", "PDF export record not found.");
    }
  }

  // === SAVED COMPARISONS ===
  public async saveComparison(userId: string, rawBody: unknown) {
    const parsed = saveComparisonSchema.safeParse(rawBody);
    if (!parsed.success) {
      throw new AppError(
        400,
        "SAVED_COMPARISON_VALIDATION_ERROR",
        parsed.error.issues[0]?.message ?? "Invalid comparison payload.",
      );
    }

    const d = parsed.data;
    const id = crypto.randomUUID();
    const now = new Date().toISOString();

    await this.store.insertSavedComparison({
      id,
      userId,
      profileALabel: d.profileALabel,
      profileBLabel: d.profileBLabel,
      comparisonPayload: d.comparisonPayload,
      sourceAvailability: d.sourceAvailability,
      status: "completed",
      createdAt: now,
    });

    await this.logActivity(
      userId,
      "comparison_saved",
      id,
      `Saved comparison: ${d.profileALabel} vs ${d.profileBLabel}`,
    );

    return this.getSavedComparison(userId, id);
  }

  public async listSavedComparisons(userId: string, page = 1, perPage = 20) {
    const { items, total } = await this.store.listSavedComparisons(
      userId,
      page,
      perPage,
    );
    return {
      items: items.map((r) => ({
        id: r.id,
        profileALabel: r.profileALabel,
        profileBLabel: r.profileBLabel,
        sourceAvailability: r.sourceAvailability,
        status: r.status,
        createdAt: r.createdAt,
      })),
      total,
      page,
      perPage,
    };
  }

  public async getSavedComparison(userId: string, comparisonId: string) {
    const row = await this.store.findSavedComparisonById(userId, comparisonId);
    if (!row) {
      throw new AppError(
        404,
        "SAVED_COMPARISON_NOT_FOUND",
        "Saved comparison not found.",
      );
    }

    return {
      id: row.id,
      profileALabel: row.profileALabel,
      profileBLabel: row.profileBLabel,
      comparisonPayload: row.comparisonPayload as CompareProfilesResponse,
      sourceAvailability: row.sourceAvailability,
      status: row.status,
      createdAt: row.createdAt,
    };
  }

  public async deleteSavedComparison(
    userId: string,
    comparisonId: string,
  ): Promise<void> {
    const deleted = await this.store.deleteSavedComparison(userId, comparisonId);
    if (!deleted) {
      throw new AppError(
        404,
        "SAVED_COMPARISON_NOT_FOUND",
        "Saved comparison not found.",
      );
    }
  }

  // === USER ACTIVITY & DASHBOARD STATS ===
  public async listUserActivity(userId: string, limit = 20) {
    const rows = await this.store.listUserActivity(userId, limit);
    return rows.map((r) => ({
      id: r.id,
      actionType: r.actionType,
      entityId: r.entityId,
      description: r.description,
      createdAt: r.createdAt,
    }));
  }
}

export const persistenceService = new PersistenceService();
