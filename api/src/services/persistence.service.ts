import crypto from "node:crypto";
import type Database from "better-sqlite3";
import { z } from "zod";
import { db as defaultDb, type SqliteDatabase } from "../db/database.js";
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

export class PersistenceService {
  private readonly database: Database.Database;

  constructor(database: SqliteDatabase = defaultDb) {
    this.database = database;
  }

  private logActivity(
    userId: string,
    actionType: string,
    entityId: string | null,
    description: string,
  ): void {
    this.database
      .prepare(
        `INSERT INTO user_activity (id, user_id, action_type, entity_id, description, created_at)
         VALUES (?, ?, ?, ?, ?, ?)`,
      )
      .run(
        crypto.randomUUID(),
        userId,
        actionType,
        entityId,
        description,
        new Date().toISOString(),
      );
  }

  // === SAVED PROFILES ===
  public saveProfile(userId: string, rawBody: unknown) {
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

    const existing = this.database
      .prepare(
        "SELECT id FROM saved_profiles WHERE user_id = ? AND dedupe_key = ?",
      )
      .get(userId, dedupeKey) as { id: string } | undefined;

    const now = new Date().toISOString();

    if (existing) {
      this.database
        .prepare(
          `UPDATE saved_profiles
           SET display_name = ?, available_platforms_json = ?, avatar_url = ?, summary = ?,
               import_source_meta_json = ?, last_analyzed_at = ?, latest_report_id = COALESCE(?, latest_report_id)
           WHERE id = ? AND user_id = ?`,
        )
        .run(
          data.displayName,
          JSON.stringify(data.availablePlatforms),
          data.avatarUrl ?? null,
          data.summary ?? null,
          JSON.stringify(data.importSourceMeta),
          now,
          data.latestReportId ?? null,
          existing.id,
          userId,
        );

      return this.getSavedProfile(userId, existing.id);
    }

    const id = crypto.randomUUID();
    this.database
      .prepare(
        `INSERT INTO saved_profiles (
           id, user_id, display_name, github_url, linkedin_url,
           available_platforms_json, avatar_url, summary, import_source_meta_json,
           dedupe_key, created_at, last_analyzed_at, latest_report_id
         ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      )
      .run(
        id,
        userId,
        data.displayName,
        data.githubUrl ?? null,
        data.linkedinUrl ?? null,
        JSON.stringify(data.availablePlatforms),
        data.avatarUrl ?? null,
        data.summary ?? null,
        JSON.stringify(data.importSourceMeta),
        dedupeKey,
        now,
        now,
        data.latestReportId ?? null,
      );

    this.logActivity(
      userId,
      "profile_saved",
      id,
      `Saved profile: ${data.displayName}`,
    );

    return this.getSavedProfile(userId, id);
  }

  public listSavedProfiles(userId: string, page = 1, perPage = 20) {
    const offset = (page - 1) * perPage;
    const rows = this.database
      .prepare(
        `SELECT * FROM saved_profiles WHERE user_id = ? ORDER BY last_analyzed_at DESC LIMIT ? OFFSET ?`,
      )
      .all(userId, perPage, offset) as Record<string, unknown>[];
    const total = (
      this.database
        .prepare("SELECT COUNT(*) as count FROM saved_profiles WHERE user_id = ?")
        .get(userId) as { count: number }
    ).count;

    return {
      items: rows.map((r) => this.mapProfileRow(r)),
      total,
      page,
      perPage,
    };
  }

  public getSavedProfile(userId: string, profileId: string) {
    const row = this.database
      .prepare("SELECT * FROM saved_profiles WHERE id = ? AND user_id = ?")
      .get(profileId, userId) as Record<string, unknown> | undefined;

    if (!row) {
      throw new AppError(404, "SAVED_PROFILE_NOT_FOUND", "Saved profile not found.");
    }
    return this.mapProfileRow(row);
  }

  public updateSavedProfile(userId: string, profileId: string, rawBody: unknown) {
    const parsed = updateSavedProfileSchema.safeParse(rawBody);
    if (!parsed.success) {
      throw new AppError(
        400,
        "SAVED_PROFILE_VALIDATION_ERROR",
        "Invalid update payload.",
      );
    }

    const existing = this.getSavedProfile(userId, profileId);
    this.database
      .prepare(
        `UPDATE saved_profiles
         SET display_name = ?, summary = ?, latest_report_id = ?
         WHERE id = ? AND user_id = ?`,
      )
      .run(
        parsed.data.displayName ?? existing.displayName,
        parsed.data.summary !== undefined ? parsed.data.summary : existing.summary,
        parsed.data.latestReportId !== undefined
          ? parsed.data.latestReportId
          : existing.latestReportId,
        profileId,
        userId,
      );

    return this.getSavedProfile(userId, profileId);
  }

  public deleteSavedProfile(userId: string, profileId: string): void {
    const res = this.database
      .prepare("DELETE FROM saved_profiles WHERE id = ? AND user_id = ?")
      .run(profileId, userId);
    if (res.changes === 0) {
      throw new AppError(404, "SAVED_PROFILE_NOT_FOUND", "Saved profile not found.");
    }
  }

  private mapProfileRow(row: Record<string, unknown>) {
    return {
      id: String(row.id),
      displayName: String(row.display_name),
      githubUrl: (row.github_url as string | null) ?? null,
      linkedinUrl: (row.linkedin_url as string | null) ?? null,
      availablePlatforms: JSON.parse(
        String(row.available_platforms_json || "[]"),
      ) as string[],
      avatarUrl: (row.avatar_url as string | null) ?? null,
      summary: (row.summary as string | null) ?? null,
      importSourceMeta: JSON.parse(
        String(row.import_source_meta_json || "{}"),
      ) as Record<string, unknown>,
      createdAt: String(row.created_at),
      lastAnalyzedAt: String(row.last_analyzed_at),
      latestReportId: (row.latest_report_id as string | null) ?? null,
    };
  }

  // === SAVED REPORTS ===
  public saveReport(userId: string, rawBody: unknown) {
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

    this.database
      .prepare(
        `INSERT INTO saved_reports (
           id, user_id, saved_profile_id, title, profile_name, report_type,
           report_payload_json, ai_analysis_json, source_refs_json,
           analysis_version, status, created_at, updated_at
         ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'completed', ?, ?)`,
      )
      .run(
        id,
        userId,
        d.savedProfileId ?? null,
        d.title,
        d.profileName,
        d.reportType,
        JSON.stringify(d.reportPayload),
        d.aiAnalysis ? JSON.stringify(d.aiAnalysis) : null,
        JSON.stringify(d.sourceRefs),
        d.analysisVersion,
        now,
        now,
      );

    if (d.savedProfileId) {
      this.database
        .prepare(
          "UPDATE saved_profiles SET latest_report_id = ?, last_analyzed_at = ? WHERE id = ? AND user_id = ?",
        )
        .run(id, now, d.savedProfileId, userId);
    }

    this.logActivity(userId, "report_saved", id, `Saved report: ${d.title}`);
    return this.getSavedReport(userId, id);
  }

  public listSavedReports(userId: string, page = 1, perPage = 20) {
    const offset = (page - 1) * perPage;
    const rows = this.database
      .prepare(
        `SELECT id, saved_profile_id, title, profile_name, report_type, source_refs_json, analysis_version, status, created_at, updated_at
         FROM saved_reports WHERE user_id = ? ORDER BY created_at DESC LIMIT ? OFFSET ?`,
      )
      .all(userId, perPage, offset) as Record<string, unknown>[];
    const total = (
      this.database
        .prepare("SELECT COUNT(*) as count FROM saved_reports WHERE user_id = ?")
        .get(userId) as { count: number }
    ).count;

    return {
      items: rows.map((r) => ({
        id: String(r.id),
        savedProfileId: (r.saved_profile_id as string | null) ?? null,
        title: String(r.title),
        profileName: String(r.profile_name),
        reportType: String(r.report_type),
        sourceRefs: JSON.parse(String(r.source_refs_json || "[]")) as string[],
        analysisVersion: String(r.analysis_version),
        status: String(r.status),
        createdAt: String(r.created_at),
        updatedAt: String(r.updated_at),
      })),
      total,
      page,
      perPage,
    };
  }

  public getSavedReport(userId: string, reportId: string) {
    const row = this.database
      .prepare("SELECT * FROM saved_reports WHERE id = ? AND user_id = ?")
      .get(reportId, userId) as Record<string, unknown> | undefined;

    if (!row) {
      throw new AppError(404, "SAVED_REPORT_NOT_FOUND", "Saved report not found.");
    }

    return {
      id: String(row.id),
      savedProfileId: (row.saved_profile_id as string | null) ?? null,
      title: String(row.title),
      profileName: String(row.profile_name),
      reportType: String(row.report_type),
      reportPayload: JSON.parse(
        String(row.report_payload_json),
      ) as UnifiedReportResponse,
      aiAnalysis: row.ai_analysis_json
        ? (JSON.parse(String(row.ai_analysis_json)) as AiProfileAnalysisResponse)
        : null,
      sourceRefs: JSON.parse(String(row.source_refs_json || "[]")) as string[],
      analysisVersion: String(row.analysis_version),
      status: String(row.status),
      createdAt: String(row.created_at),
      updatedAt: String(row.updated_at),
    };
  }

  public deleteSavedReport(userId: string, reportId: string): void {
    const res = this.database
      .prepare("DELETE FROM saved_reports WHERE id = ? AND user_id = ?")
      .run(reportId, userId);
    if (res.changes === 0) {
      throw new AppError(404, "SAVED_REPORT_NOT_FOUND", "Saved report not found.");
    }
  }

  public async exportSavedReportPdf(userId: string, reportId: string) {
    const reportRecord = this.getSavedReport(userId, reportId);
    const pdfBuffer = await pdfReportService.generateReportPdfBuffer(
      reportRecord.reportPayload,
    );
    const filename = buildSafePdfFilename(reportRecord.reportPayload);

    const exportId = crypto.randomUUID();
    const now = new Date().toISOString();
    this.database
      .prepare(
        `INSERT INTO pdf_exports (id, user_id, saved_report_id, filename, profile_name, created_at)
         VALUES (?, ?, ?, ?, ?, ?)`,
      )
      .run(
        exportId,
        userId,
        reportId,
        filename,
        reportRecord.profileName,
        now,
      );

    this.logActivity(
      userId,
      "pdf_generated",
      exportId,
      `Generated PDF: ${filename}`,
    );

    return { pdfBuffer, filename };
  }

  public listPdfExports(userId: string, page = 1, perPage = 20) {
    const offset = (page - 1) * perPage;
    const rows = this.database
      .prepare(
        `SELECT * FROM pdf_exports WHERE user_id = ? ORDER BY created_at DESC LIMIT ? OFFSET ?`,
      )
      .all(userId, perPage, offset) as Record<string, unknown>[];
    return rows.map((r) => ({
      id: String(r.id),
      savedReportId: String(r.saved_report_id),
      filename: String(r.filename),
      profileName: String(r.profile_name),
      createdAt: String(r.created_at),
    }));
  }

  public deletePdfExport(userId: string, pdfId: string): void {
    const res = this.database
      .prepare("DELETE FROM pdf_exports WHERE id = ? AND user_id = ?")
      .run(pdfId, userId);
    if (res.changes === 0) {
      throw new AppError(404, "PDF_EXPORT_NOT_FOUND", "PDF export record not found.");
    }
  }

  // === SAVED COMPARISONS ===
  public saveComparison(userId: string, rawBody: unknown) {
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

    this.database
      .prepare(
        `INSERT INTO saved_comparisons (
           id, user_id, profile_a_label, profile_b_label,
           comparison_payload_json, source_availability_json, status, created_at
         ) VALUES (?, ?, ?, ?, ?, ?, 'completed', ?)`,
      )
      .run(
        id,
        userId,
        d.profileALabel,
        d.profileBLabel,
        JSON.stringify(d.comparisonPayload),
        JSON.stringify(d.sourceAvailability),
        now,
      );

    this.logActivity(
      userId,
      "comparison_saved",
      id,
      `Saved comparison: ${d.profileALabel} vs ${d.profileBLabel}`,
    );

    return this.getSavedComparison(userId, id);
  }

  public listSavedComparisons(userId: string, page = 1, perPage = 20) {
    const offset = (page - 1) * perPage;
    const rows = this.database
      .prepare(
        `SELECT id, profile_a_label, profile_b_label, source_availability_json, status, created_at
         FROM saved_comparisons WHERE user_id = ? ORDER BY created_at DESC LIMIT ? OFFSET ?`,
      )
      .all(userId, perPage, offset) as Record<string, unknown>[];
    const total = (
      this.database
        .prepare("SELECT COUNT(*) as count FROM saved_comparisons WHERE user_id = ?")
        .get(userId) as { count: number }
    ).count;

    return {
      items: rows.map((r) => ({
        id: String(r.id),
        profileALabel: String(r.profile_a_label),
        profileBLabel: String(r.profile_b_label),
        sourceAvailability: JSON.parse(
          String(r.source_availability_json || "{}"),
        ) as Record<string, unknown>,
        status: String(r.status),
        createdAt: String(r.created_at),
      })),
      total,
      page,
      perPage,
    };
  }

  public getSavedComparison(userId: string, comparisonId: string) {
    const row = this.database
      .prepare("SELECT * FROM saved_comparisons WHERE id = ? AND user_id = ?")
      .get(comparisonId, userId) as Record<string, unknown> | undefined;

    if (!row) {
      throw new AppError(
        404,
        "SAVED_COMPARISON_NOT_FOUND",
        "Saved comparison not found.",
      );
    }

    return {
      id: String(row.id),
      profileALabel: String(row.profile_a_label),
      profileBLabel: String(row.profile_b_label),
      comparisonPayload: JSON.parse(
        String(row.comparison_payload_json),
      ) as CompareProfilesResponse,
      sourceAvailability: JSON.parse(
        String(row.source_availability_json || "{}"),
      ) as Record<string, unknown>,
      status: String(row.status),
      createdAt: String(row.created_at),
    };
  }

  public deleteSavedComparison(userId: string, comparisonId: string): void {
    const res = this.database
      .prepare("DELETE FROM saved_comparisons WHERE id = ? AND user_id = ?")
      .run(comparisonId, userId);
    if (res.changes === 0) {
      throw new AppError(
        404,
        "SAVED_COMPARISON_NOT_FOUND",
        "Saved comparison not found.",
      );
    }
  }

  // === USER ACTIVITY & DASHBOARD STATS ===
  public listUserActivity(userId: string, limit = 20) {
    const rows = this.database
      .prepare(
        `SELECT * FROM user_activity WHERE user_id = ? ORDER BY created_at DESC LIMIT ?`,
      )
      .all(userId, limit) as Record<string, unknown>[];

    return rows.map((r) => ({
      id: String(r.id),
      actionType: String(r.action_type),
      entityId: (r.entity_id as string | null) ?? null,
      description: String(r.description),
      createdAt: String(r.created_at),
    }));
  }
}

export const persistenceService = new PersistenceService();
