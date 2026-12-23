import type { Db } from "mongodb";
import { env } from "../config/env.js";
import { db as defaultSqliteDb, type SqliteDatabase } from "./database.js";
import { connectMongo } from "./mongo.js";

export interface UserRecord {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  avatarUrl: string | null;
  emailVerifiedAt: string | null;
  accountStatus: string;
  createdAt: string;
  updatedAt: string;
  lastLoginAt: string | null;
}

export interface RefreshTokenRecord {
  id: string;
  userId: string;
  tokenHash: string;
  expiresAt: string;
  revokedAt: string | null;
  createdAt: string;
}

export interface PasswordResetTokenRecord {
  id: string;
  userId: string;
  tokenHash: string;
  expiresAt: string;
  usedAt: string | null;
  createdAt: string;
}

export interface SavedProfileRecord {
  id: string;
  userId: string;
  displayName: string;
  githubUrl: string | null;
  linkedinUrl: string | null;
  availablePlatforms: string[];
  avatarUrl: string | null;
  summary: string | null;
  importSourceMeta: Record<string, unknown>;
  dedupeKey: string;
  createdAt: string;
  lastAnalyzedAt: string;
  latestReportId: string | null;
}

export interface SavedReportRecord {
  id: string;
  userId: string;
  savedProfileId: string | null;
  title: string;
  profileName: string;
  reportType: string;
  reportPayload: unknown;
  aiAnalysis: unknown | null;
  sourceRefs: string[];
  analysisVersion: string;
  status: string;
  createdAt: string;
  updatedAt: string;
}

export interface SavedComparisonRecord {
  id: string;
  userId: string;
  profileALabel: string;
  profileBLabel: string;
  comparisonPayload: unknown;
  sourceAvailability: Record<string, unknown>;
  status: string;
  createdAt: string;
}

export interface PdfExportRecord {
  id: string;
  userId: string;
  savedReportId: string;
  filename: string;
  profileName: string;
  createdAt: string;
}

export interface UserActivityRecord {
  id: string;
  userId: string;
  actionType: string;
  entityId: string | null;
  description: string;
  createdAt: string;
}

export interface DbStore {
  // Users
  findUserByEmail(email: string): Promise<UserRecord | null>;
  findUserById(id: string): Promise<UserRecord | null>;
  insertUser(user: UserRecord): Promise<void>;
  updateUserLogin(id: string, now: string): Promise<void>;
  updateUserProfile(
    id: string,
    name: string,
    avatarUrl: string | null,
    now: string,
  ): Promise<void>;
  updateUserPassword(id: string, passwordHash: string, now: string): Promise<void>;
  deleteUserCascade(id: string): Promise<boolean>;

  // Refresh tokens
  insertRefreshToken(token: RefreshTokenRecord): Promise<void>;
  findRefreshTokenByHash(
    tokenHash: string,
  ): Promise<RefreshTokenRecord | null>;
  revokeRefreshTokenById(id: string, now: string): Promise<void>;
  revokeRefreshTokenByHash(tokenHash: string, now: string): Promise<void>;
  revokeAllUserRefreshTokens(userId: string, now: string): Promise<void>;

  // Password reset tokens
  insertPasswordResetToken(token: PasswordResetTokenRecord): Promise<void>;
  findPasswordResetTokenByHash(
    tokenHash: string,
  ): Promise<PasswordResetTokenRecord | null>;
  applyPasswordReset(
    userId: string,
    tokenId: string,
    newPasswordHash: string,
    now: string,
  ): Promise<void>;

  // Saved profiles
  findSavedProfileByDedupe(
    userId: string,
    dedupeKey: string,
  ): Promise<SavedProfileRecord | null>;
  findSavedProfileById(
    userId: string,
    id: string,
  ): Promise<SavedProfileRecord | null>;
  insertSavedProfile(profile: SavedProfileRecord): Promise<void>;
  updateSavedProfileByDedupe(
    userId: string,
    id: string,
    updates: {
      displayName: string;
      availablePlatforms: string[];
      avatarUrl: string | null;
      summary: string | null;
      importSourceMeta: Record<string, unknown>;
      lastAnalyzedAt: string;
      latestReportId: string | null;
    },
  ): Promise<void>;
  updateSavedProfile(
    userId: string,
    id: string,
    updates: {
      displayName: string;
      summary: string | null;
      latestReportId: string | null;
    },
  ): Promise<void>;
  listSavedProfiles(
    userId: string,
    page: number,
    perPage: number,
  ): Promise<{ items: SavedProfileRecord[]; total: number }>;
  deleteSavedProfile(userId: string, id: string): Promise<boolean>;

  // Saved reports
  insertSavedReport(report: SavedReportRecord): Promise<void>;
  touchSavedProfileLatestReport(
    userId: string,
    savedProfileId: string,
    reportId: string,
    now: string,
  ): Promise<void>;
  findSavedReportById(
    userId: string,
    id: string,
  ): Promise<SavedReportRecord | null>;
  listSavedReports(
    userId: string,
    page: number,
    perPage: number,
  ): Promise<{
    items: Omit<SavedReportRecord, "reportPayload" | "aiAnalysis">[];
    total: number;
  }>;
  deleteSavedReport(userId: string, id: string): Promise<boolean>;

  // PDF exports
  insertPdfExport(record: PdfExportRecord): Promise<void>;
  listPdfExports(
    userId: string,
    page: number,
    perPage: number,
  ): Promise<PdfExportRecord[]>;
  deletePdfExport(userId: string, id: string): Promise<boolean>;

  // Saved comparisons
  insertSavedComparison(comp: SavedComparisonRecord): Promise<void>;
  findSavedComparisonById(
    userId: string,
    id: string,
  ): Promise<SavedComparisonRecord | null>;
  listSavedComparisons(
    userId: string,
    page: number,
    perPage: number,
  ): Promise<{
    items: Omit<SavedComparisonRecord, "comparisonPayload">[];
    total: number;
  }>;
  deleteSavedComparison(userId: string, id: string): Promise<boolean>;

  // User activity
  insertUserActivity(activity: UserActivityRecord): Promise<void>;
  listUserActivity(
    userId: string,
    limit: number,
  ): Promise<UserActivityRecord[]>;
}

export class MongoDbStore implements DbStore {
  private readonly getDb: () => Promise<Db>;

  constructor(getDb: () => Promise<Db> = () => connectMongo()) {
    this.getDb = getDb;
  }

  public async findUserByEmail(email: string): Promise<UserRecord | null> {
    const db = await this.getDb();
    const doc = await db
      .collection<UserRecord & { emailLower?: string }>("users")
      .findOne({ emailLower: email.toLowerCase() }, { projection: { _id: 0, emailLower: 0 } });
    return doc ?? null;
  }

  public async findUserById(id: string): Promise<UserRecord | null> {
    const db = await this.getDb();
    const doc = await db
      .collection<UserRecord>("users")
      .findOne({ id }, { projection: { _id: 0, emailLower: 0 } });
    return doc ?? null;
  }

  public async insertUser(user: UserRecord): Promise<void> {
    const db = await this.getDb();
    await db.collection("users").insertOne({
      ...user,
      emailLower: user.email.toLowerCase(),
    });
  }

  public async updateUserLogin(id: string, now: string): Promise<void> {
    const db = await this.getDb();
    await db
      .collection("users")
      .updateOne({ id }, { $set: { lastLoginAt: now, updatedAt: now } });
  }

  public async updateUserProfile(
    id: string,
    name: string,
    avatarUrl: string | null,
    now: string,
  ): Promise<void> {
    const db = await this.getDb();
    await db
      .collection("users")
      .updateOne({ id }, { $set: { name, avatarUrl, updatedAt: now } });
  }

  public async updateUserPassword(
    id: string,
    passwordHash: string,
    now: string,
  ): Promise<void> {
    const db = await this.getDb();
    await db
      .collection("users")
      .updateOne({ id }, { $set: { passwordHash, updatedAt: now } });
  }

  public async deleteUserCascade(id: string): Promise<boolean> {
    const db = await this.getDb();
    const res = await db.collection("users").deleteOne({ id });
    if (res.deletedCount === 0) return false;

    await Promise.all([
      db.collection("refresh_tokens").deleteMany({ userId: id }),
      db.collection("password_reset_tokens").deleteMany({ userId: id }),
      db.collection("saved_profiles").deleteMany({ userId: id }),
      db.collection("saved_reports").deleteMany({ userId: id }),
      db.collection("saved_comparisons").deleteMany({ userId: id }),
      db.collection("pdf_exports").deleteMany({ userId: id }),
      db.collection("user_activity").deleteMany({ userId: id }),
    ]);
    return true;
  }

  public async insertRefreshToken(token: RefreshTokenRecord): Promise<void> {
    const db = await this.getDb();
    await db.collection("refresh_tokens").insertOne({ ...token });
  }

  public async findRefreshTokenByHash(
    tokenHash: string,
  ): Promise<RefreshTokenRecord | null> {
    const db = await this.getDb();
    const doc = await db
      .collection<RefreshTokenRecord>("refresh_tokens")
      .findOne({ tokenHash }, { projection: { _id: 0 } });
    return doc ?? null;
  }

  public async revokeRefreshTokenById(id: string, now: string): Promise<void> {
    const db = await this.getDb();
    await db
      .collection("refresh_tokens")
      .updateOne({ id }, { $set: { revokedAt: now } });
  }

  public async revokeRefreshTokenByHash(
    tokenHash: string,
    now: string,
  ): Promise<void> {
    const db = await this.getDb();
    await db
      .collection("refresh_tokens")
      .updateOne({ tokenHash }, { $set: { revokedAt: now } });
  }

  public async revokeAllUserRefreshTokens(
    userId: string,
    now: string,
  ): Promise<void> {
    const db = await this.getDb();
    await db
      .collection("refresh_tokens")
      .updateMany({ userId, revokedAt: null }, { $set: { revokedAt: now } });
  }

  public async insertPasswordResetToken(
    token: PasswordResetTokenRecord,
  ): Promise<void> {
    const db = await this.getDb();
    await db.collection("password_reset_tokens").insertOne({ ...token });
  }

  public async findPasswordResetTokenByHash(
    tokenHash: string,
  ): Promise<PasswordResetTokenRecord | null> {
    const db = await this.getDb();
    const doc = await db
      .collection<PasswordResetTokenRecord>("password_reset_tokens")
      .findOne({ tokenHash }, { projection: { _id: 0 } });
    return doc ?? null;
  }

  public async applyPasswordReset(
    userId: string,
    tokenId: string,
    newPasswordHash: string,
    now: string,
  ): Promise<void> {
    const db = await this.getDb();
    await Promise.all([
      db
        .collection("users")
        .updateOne(
          { id: userId },
          { $set: { passwordHash: newPasswordHash, updatedAt: now } },
        ),
      db
        .collection("password_reset_tokens")
        .updateOne({ id: tokenId }, { $set: { usedAt: now } }),
      db
        .collection("refresh_tokens")
        .updateMany({ userId, revokedAt: null }, { $set: { revokedAt: now } }),
    ]);
  }

  public async findSavedProfileByDedupe(
    userId: string,
    dedupeKey: string,
  ): Promise<SavedProfileRecord | null> {
    const db = await this.getDb();
    const doc = await db
      .collection<SavedProfileRecord>("saved_profiles")
      .findOne({ userId, dedupeKey }, { projection: { _id: 0 } });
    return doc ?? null;
  }

  public async findSavedProfileById(
    userId: string,
    id: string,
  ): Promise<SavedProfileRecord | null> {
    const db = await this.getDb();
    const doc = await db
      .collection<SavedProfileRecord>("saved_profiles")
      .findOne({ id, userId }, { projection: { _id: 0 } });
    return doc ?? null;
  }

  public async insertSavedProfile(profile: SavedProfileRecord): Promise<void> {
    const db = await this.getDb();
    await db.collection("saved_profiles").insertOne({ ...profile });
  }

  public async updateSavedProfileByDedupe(
    userId: string,
    id: string,
    updates: {
      displayName: string;
      availablePlatforms: string[];
      avatarUrl: string | null;
      summary: string | null;
      importSourceMeta: Record<string, unknown>;
      lastAnalyzedAt: string;
      latestReportId: string | null;
    },
  ): Promise<void> {
    const db = await this.getDb();
    const setFields: Record<string, unknown> = {
      displayName: updates.displayName,
      availablePlatforms: updates.availablePlatforms,
      avatarUrl: updates.avatarUrl,
      summary: updates.summary,
      importSourceMeta: updates.importSourceMeta,
      lastAnalyzedAt: updates.lastAnalyzedAt,
    };
    if (updates.latestReportId !== null) {
      setFields.latestReportId = updates.latestReportId;
    }
    await db
      .collection("saved_profiles")
      .updateOne({ id, userId }, { $set: setFields });
  }

  public async updateSavedProfile(
    userId: string,
    id: string,
    updates: {
      displayName: string;
      summary: string | null;
      latestReportId: string | null;
    },
  ): Promise<void> {
    const db = await this.getDb();
    await db
      .collection("saved_profiles")
      .updateOne({ id, userId }, { $set: updates });
  }

  public async listSavedProfiles(
    userId: string,
    page: number,
    perPage: number,
  ): Promise<{ items: SavedProfileRecord[]; total: number }> {
    const db = await this.getDb();
    const col = db.collection<SavedProfileRecord>("saved_profiles");
    const [items, total] = await Promise.all([
      col
        .find({ userId }, { projection: { _id: 0 } })
        .sort({ lastAnalyzedAt: -1 })
        .skip((page - 1) * perPage)
        .limit(perPage)
        .toArray(),
      col.countDocuments({ userId }),
    ]);
    return { items, total };
  }

  public async deleteSavedProfile(userId: string, id: string): Promise<boolean> {
    const db = await this.getDb();
    const res = await db.collection("saved_profiles").deleteOne({ id, userId });
    return res.deletedCount > 0;
  }

  public async insertSavedReport(report: SavedReportRecord): Promise<void> {
    const db = await this.getDb();
    await db.collection("saved_reports").insertOne({ ...report });
  }

  public async touchSavedProfileLatestReport(
    userId: string,
    savedProfileId: string,
    reportId: string,
    now: string,
  ): Promise<void> {
    const db = await this.getDb();
    await db
      .collection("saved_profiles")
      .updateOne(
        { id: savedProfileId, userId },
        { $set: { latestReportId: reportId, lastAnalyzedAt: now } },
      );
  }

  public async findSavedReportById(
    userId: string,
    id: string,
  ): Promise<SavedReportRecord | null> {
    const db = await this.getDb();
    const doc = await db
      .collection<SavedReportRecord>("saved_reports")
      .findOne({ id, userId }, { projection: { _id: 0 } });
    return doc ?? null;
  }

  public async listSavedReports(
    userId: string,
    page: number,
    perPage: number,
  ): Promise<{
    items: Omit<SavedReportRecord, "reportPayload" | "aiAnalysis">[];
    total: number;
  }> {
    const db = await this.getDb();
    const col = db.collection<SavedReportRecord>("saved_reports");
    const [items, total] = await Promise.all([
      col
        .find(
          { userId },
          { projection: { _id: 0, reportPayload: 0, aiAnalysis: 0 } },
        )
        .sort({ createdAt: -1 })
        .skip((page - 1) * perPage)
        .limit(perPage)
        .toArray(),
      col.countDocuments({ userId }),
    ]);
    return { items, total };
  }

  public async deleteSavedReport(userId: string, id: string): Promise<boolean> {
    const db = await this.getDb();
    const res = await db.collection("saved_reports").deleteOne({ id, userId });
    return res.deletedCount > 0;
  }

  public async insertPdfExport(record: PdfExportRecord): Promise<void> {
    const db = await this.getDb();
    await db.collection("pdf_exports").insertOne({ ...record });
  }

  public async listPdfExports(
    userId: string,
    page: number,
    perPage: number,
  ): Promise<PdfExportRecord[]> {
    const db = await this.getDb();
    return db
      .collection<PdfExportRecord>("pdf_exports")
      .find({ userId }, { projection: { _id: 0 } })
      .sort({ createdAt: -1 })
      .skip((page - 1) * perPage)
      .limit(perPage)
      .toArray();
  }

  public async deletePdfExport(userId: string, id: string): Promise<boolean> {
    const db = await this.getDb();
    const res = await db.collection("pdf_exports").deleteOne({ id, userId });
    return res.deletedCount > 0;
  }

  public async insertSavedComparison(
    comp: SavedComparisonRecord,
  ): Promise<void> {
    const db = await this.getDb();
    await db.collection("saved_comparisons").insertOne({ ...comp });
  }

  public async findSavedComparisonById(
    userId: string,
    id: string,
  ): Promise<SavedComparisonRecord | null> {
    const db = await this.getDb();
    const doc = await db
      .collection<SavedComparisonRecord>("saved_comparisons")
      .findOne({ id, userId }, { projection: { _id: 0 } });
    return doc ?? null;
  }

  public async listSavedComparisons(
    userId: string,
    page: number,
    perPage: number,
  ): Promise<{
    items: Omit<SavedComparisonRecord, "comparisonPayload">[];
    total: number;
  }> {
    const db = await this.getDb();
    const col = db.collection<SavedComparisonRecord>("saved_comparisons");
    const [items, total] = await Promise.all([
      col
        .find({ userId }, { projection: { _id: 0, comparisonPayload: 0 } })
        .sort({ createdAt: -1 })
        .skip((page - 1) * perPage)
        .limit(perPage)
        .toArray(),
      col.countDocuments({ userId }),
    ]);
    return { items, total };
  }

  public async deleteSavedComparison(
    userId: string,
    id: string,
  ): Promise<boolean> {
    const db = await this.getDb();
    const res = await db
      .collection("saved_comparisons")
      .deleteOne({ id, userId });
    return res.deletedCount > 0;
  }

  public async insertUserActivity(activity: UserActivityRecord): Promise<void> {
    const db = await this.getDb();
    await db.collection("user_activity").insertOne({ ...activity });
  }

  public async listUserActivity(
    userId: string,
    limit: number,
  ): Promise<UserActivityRecord[]> {
    const db = await this.getDb();
    return db
      .collection<UserActivityRecord>("user_activity")
      .find({ userId }, { projection: { _id: 0 } })
      .sort({ createdAt: -1 })
      .limit(limit)
      .toArray();
  }
}

export class SqliteDbStore implements DbStore {
  private readonly db: SqliteDatabase;

  constructor(database: SqliteDatabase = defaultSqliteDb) {
    this.db = database;
  }

  private mapUser(row: Record<string, unknown>): UserRecord {
    return {
      id: String(row.id),
      name: String(row.name),
      email: String(row.email),
      passwordHash: String(row.password_hash),
      avatarUrl: (row.avatar_url as string | null) ?? null,
      emailVerifiedAt: (row.email_verified_at as string | null) ?? null,
      accountStatus: String(row.account_status),
      createdAt: String(row.created_at),
      updatedAt: String(row.updated_at),
      lastLoginAt: (row.last_login_at as string | null) ?? null,
    };
  }

  public async findUserByEmail(email: string): Promise<UserRecord | null> {
    const row = this.db
      .prepare("SELECT * FROM users WHERE email = ?")
      .get(email) as Record<string, unknown> | undefined;
    return row ? this.mapUser(row) : null;
  }

  public async findUserById(id: string): Promise<UserRecord | null> {
    const row = this.db
      .prepare("SELECT * FROM users WHERE id = ?")
      .get(id) as Record<string, unknown> | undefined;
    return row ? this.mapUser(row) : null;
  }

  public async insertUser(user: UserRecord): Promise<void> {
    this.db
      .prepare(
        `INSERT INTO users (id, name, email, password_hash, account_status, created_at, updated_at, last_login_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      )
      .run(
        user.id,
        user.name,
        user.email,
        user.passwordHash,
        user.accountStatus,
        user.createdAt,
        user.updatedAt,
        user.lastLoginAt,
      );
  }

  public async updateUserLogin(id: string, now: string): Promise<void> {
    this.db
      .prepare("UPDATE users SET last_login_at = ?, updated_at = ? WHERE id = ?")
      .run(now, now, id);
  }

  public async updateUserProfile(
    id: string,
    name: string,
    avatarUrl: string | null,
    now: string,
  ): Promise<void> {
    this.db
      .prepare(
        "UPDATE users SET name = ?, avatar_url = ?, updated_at = ? WHERE id = ?",
      )
      .run(name, avatarUrl, now, id);
  }

  public async updateUserPassword(
    id: string,
    passwordHash: string,
    now: string,
  ): Promise<void> {
    this.db
      .prepare("UPDATE users SET password_hash = ?, updated_at = ? WHERE id = ?")
      .run(passwordHash, now, id);
  }

  public async deleteUserCascade(id: string): Promise<boolean> {
    const res = this.db.prepare("DELETE FROM users WHERE id = ?").run(id);
    return res.changes > 0;
  }

  public async insertRefreshToken(token: RefreshTokenRecord): Promise<void> {
    this.db
      .prepare(
        `INSERT INTO refresh_tokens (id, user_id, token_hash, expires_at, created_at)
         VALUES (?, ?, ?, ?, ?)`,
      )
      .run(
        token.id,
        token.userId,
        token.tokenHash,
        token.expiresAt,
        token.createdAt,
      );
  }

  public async findRefreshTokenByHash(
    tokenHash: string,
  ): Promise<RefreshTokenRecord | null> {
    const row = this.db
      .prepare(
        "SELECT id, user_id, token_hash, expires_at, revoked_at, created_at FROM refresh_tokens WHERE token_hash = ?",
      )
      .get(tokenHash) as Record<string, unknown> | undefined;
    if (!row) return null;
    return {
      id: String(row.id),
      userId: String(row.user_id),
      tokenHash: String(row.token_hash),
      expiresAt: String(row.expires_at),
      revokedAt: (row.revoked_at as string | null) ?? null,
      createdAt: String(row.created_at),
    };
  }

  public async revokeRefreshTokenById(id: string, now: string): Promise<void> {
    this.db
      .prepare("UPDATE refresh_tokens SET revoked_at = ? WHERE id = ?")
      .run(now, id);
  }

  public async revokeRefreshTokenByHash(
    tokenHash: string,
    now: string,
  ): Promise<void> {
    this.db
      .prepare("UPDATE refresh_tokens SET revoked_at = ? WHERE token_hash = ?")
      .run(now, tokenHash);
  }

  public async revokeAllUserRefreshTokens(
    userId: string,
    now: string,
  ): Promise<void> {
    this.db
      .prepare(
        "UPDATE refresh_tokens SET revoked_at = ? WHERE user_id = ? AND revoked_at IS NULL",
      )
      .run(now, userId);
  }

  public async insertPasswordResetToken(
    token: PasswordResetTokenRecord,
  ): Promise<void> {
    this.db
      .prepare(
        `INSERT INTO password_reset_tokens (id, user_id, token_hash, expires_at, created_at)
         VALUES (?, ?, ?, ?, ?)`,
      )
      .run(
        token.id,
        token.userId,
        token.tokenHash,
        token.expiresAt,
        token.createdAt,
      );
  }

  public async findPasswordResetTokenByHash(
    tokenHash: string,
  ): Promise<PasswordResetTokenRecord | null> {
    const row = this.db
      .prepare(
        "SELECT id, user_id, token_hash, expires_at, used_at, created_at FROM password_reset_tokens WHERE token_hash = ?",
      )
      .get(tokenHash) as Record<string, unknown> | undefined;
    if (!row) return null;
    return {
      id: String(row.id),
      userId: String(row.user_id),
      tokenHash: String(row.token_hash),
      expiresAt: String(row.expires_at),
      usedAt: (row.used_at as string | null) ?? null,
      createdAt: String(row.created_at),
    };
  }

  public async applyPasswordReset(
    userId: string,
    tokenId: string,
    newPasswordHash: string,
    now: string,
  ): Promise<void> {
    const tx = this.db.transaction(() => {
      this.db
        .prepare("UPDATE users SET password_hash = ?, updated_at = ? WHERE id = ?")
        .run(newPasswordHash, now, userId);
      this.db
        .prepare("UPDATE password_reset_tokens SET used_at = ? WHERE id = ?")
        .run(now, tokenId);
      this.db
        .prepare(
          "UPDATE refresh_tokens SET revoked_at = ? WHERE user_id = ? AND revoked_at IS NULL",
        )
        .run(now, userId);
    });
    tx();
  }

  private mapSavedProfile(row: Record<string, unknown>): SavedProfileRecord {
    return {
      id: String(row.id),
      userId: String(row.user_id),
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
      dedupeKey: String(row.dedupe_key),
      createdAt: String(row.created_at),
      lastAnalyzedAt: String(row.last_analyzed_at),
      latestReportId: (row.latest_report_id as string | null) ?? null,
    };
  }

  public async findSavedProfileByDedupe(
    userId: string,
    dedupeKey: string,
  ): Promise<SavedProfileRecord | null> {
    const row = this.db
      .prepare(
        "SELECT * FROM saved_profiles WHERE user_id = ? AND dedupe_key = ?",
      )
      .get(userId, dedupeKey) as Record<string, unknown> | undefined;
    return row ? this.mapSavedProfile(row) : null;
  }

  public async findSavedProfileById(
    userId: string,
    id: string,
  ): Promise<SavedProfileRecord | null> {
    const row = this.db
      .prepare("SELECT * FROM saved_profiles WHERE id = ? AND user_id = ?")
      .get(id, userId) as Record<string, unknown> | undefined;
    return row ? this.mapSavedProfile(row) : null;
  }

  public async insertSavedProfile(profile: SavedProfileRecord): Promise<void> {
    this.db
      .prepare(
        `INSERT INTO saved_profiles (
           id, user_id, display_name, github_url, linkedin_url,
           available_platforms_json, avatar_url, summary, import_source_meta_json,
           dedupe_key, created_at, last_analyzed_at, latest_report_id
         ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      )
      .run(
        profile.id,
        profile.userId,
        profile.displayName,
        profile.githubUrl,
        profile.linkedinUrl,
        JSON.stringify(profile.availablePlatforms),
        profile.avatarUrl,
        profile.summary,
        JSON.stringify(profile.importSourceMeta),
        profile.dedupeKey,
        profile.createdAt,
        profile.lastAnalyzedAt,
        profile.latestReportId,
      );
  }

  public async updateSavedProfileByDedupe(
    userId: string,
    id: string,
    updates: {
      displayName: string;
      availablePlatforms: string[];
      avatarUrl: string | null;
      summary: string | null;
      importSourceMeta: Record<string, unknown>;
      lastAnalyzedAt: string;
      latestReportId: string | null;
    },
  ): Promise<void> {
    this.db
      .prepare(
        `UPDATE saved_profiles
         SET display_name = ?, available_platforms_json = ?, avatar_url = ?, summary = ?,
             import_source_meta_json = ?, last_analyzed_at = ?, latest_report_id = COALESCE(?, latest_report_id)
         WHERE id = ? AND user_id = ?`,
      )
      .run(
        updates.displayName,
        JSON.stringify(updates.availablePlatforms),
        updates.avatarUrl,
        updates.summary,
        JSON.stringify(updates.importSourceMeta),
        updates.lastAnalyzedAt,
        updates.latestReportId,
        id,
        userId,
      );
  }

  public async updateSavedProfile(
    userId: string,
    id: string,
    updates: {
      displayName: string;
      summary: string | null;
      latestReportId: string | null;
    },
  ): Promise<void> {
    this.db
      .prepare(
        `UPDATE saved_profiles
         SET display_name = ?, summary = ?, latest_report_id = ?
         WHERE id = ? AND user_id = ?`,
      )
      .run(updates.displayName, updates.summary, updates.latestReportId, id, userId);
  }

  public async listSavedProfiles(
    userId: string,
    page: number,
    perPage: number,
  ): Promise<{ items: SavedProfileRecord[]; total: number }> {
    const offset = (page - 1) * perPage;
    const rows = this.db
      .prepare(
        `SELECT * FROM saved_profiles WHERE user_id = ? ORDER BY last_analyzed_at DESC LIMIT ? OFFSET ?`,
      )
      .all(userId, perPage, offset) as Record<string, unknown>[];
    const total = (
      this.db
        .prepare("SELECT COUNT(*) as count FROM saved_profiles WHERE user_id = ?")
        .get(userId) as { count: number }
    ).count;
    return { items: rows.map((r) => this.mapSavedProfile(r)), total };
  }

  public async deleteSavedProfile(userId: string, id: string): Promise<boolean> {
    const res = this.db
      .prepare("DELETE FROM saved_profiles WHERE id = ? AND user_id = ?")
      .run(id, userId);
    return res.changes > 0;
  }

  public async insertSavedReport(report: SavedReportRecord): Promise<void> {
    this.db
      .prepare(
        `INSERT INTO saved_reports (
           id, user_id, saved_profile_id, title, profile_name, report_type,
           report_payload_json, ai_analysis_json, source_refs_json,
           analysis_version, status, created_at, updated_at
         ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      )
      .run(
        report.id,
        report.userId,
        report.savedProfileId,
        report.title,
        report.profileName,
        report.reportType,
        JSON.stringify(report.reportPayload),
        report.aiAnalysis ? JSON.stringify(report.aiAnalysis) : null,
        JSON.stringify(report.sourceRefs),
        report.analysisVersion,
        report.status,
        report.createdAt,
        report.updatedAt,
      );
  }

  public async touchSavedProfileLatestReport(
    userId: string,
    savedProfileId: string,
    reportId: string,
    now: string,
  ): Promise<void> {
    this.db
      .prepare(
        "UPDATE saved_profiles SET latest_report_id = ?, last_analyzed_at = ? WHERE id = ? AND user_id = ?",
      )
      .run(reportId, now, savedProfileId, userId);
  }

  public async findSavedReportById(
    userId: string,
    id: string,
  ): Promise<SavedReportRecord | null> {
    const row = this.db
      .prepare("SELECT * FROM saved_reports WHERE id = ? AND user_id = ?")
      .get(id, userId) as Record<string, unknown> | undefined;
    if (!row) return null;
    return {
      id: String(row.id),
      userId: String(row.user_id),
      savedProfileId: (row.saved_profile_id as string | null) ?? null,
      title: String(row.title),
      profileName: String(row.profile_name),
      reportType: String(row.report_type),
      reportPayload: JSON.parse(String(row.report_payload_json)),
      aiAnalysis: row.ai_analysis_json
        ? JSON.parse(String(row.ai_analysis_json))
        : null,
      sourceRefs: JSON.parse(String(row.source_refs_json || "[]")) as string[],
      analysisVersion: String(row.analysis_version),
      status: String(row.status),
      createdAt: String(row.created_at),
      updatedAt: String(row.updated_at),
    };
  }

  public async listSavedReports(
    userId: string,
    page: number,
    perPage: number,
  ): Promise<{
    items: Omit<SavedReportRecord, "reportPayload" | "aiAnalysis">[];
    total: number;
  }> {
    const offset = (page - 1) * perPage;
    const rows = this.db
      .prepare(
        `SELECT id, user_id, saved_profile_id, title, profile_name, report_type, source_refs_json, analysis_version, status, created_at, updated_at
         FROM saved_reports WHERE user_id = ? ORDER BY created_at DESC LIMIT ? OFFSET ?`,
      )
      .all(userId, perPage, offset) as Record<string, unknown>[];
    const total = (
      this.db
        .prepare("SELECT COUNT(*) as count FROM saved_reports WHERE user_id = ?")
        .get(userId) as { count: number }
    ).count;
    return {
      items: rows.map((r) => ({
        id: String(r.id),
        userId: String(r.user_id),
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
    };
  }

  public async deleteSavedReport(userId: string, id: string): Promise<boolean> {
    const res = this.db
      .prepare("DELETE FROM saved_reports WHERE id = ? AND user_id = ?")
      .run(id, userId);
    return res.changes > 0;
  }

  public async insertPdfExport(record: PdfExportRecord): Promise<void> {
    this.db
      .prepare(
        `INSERT INTO pdf_exports (id, user_id, saved_report_id, filename, profile_name, created_at)
         VALUES (?, ?, ?, ?, ?, ?)`,
      )
      .run(
        record.id,
        record.userId,
        record.savedReportId,
        record.filename,
        record.profileName,
        record.createdAt,
      );
  }

  public async listPdfExports(
    userId: string,
    page: number,
    perPage: number,
  ): Promise<PdfExportRecord[]> {
    const offset = (page - 1) * perPage;
    const rows = this.db
      .prepare(
        `SELECT * FROM pdf_exports WHERE user_id = ? ORDER BY created_at DESC LIMIT ? OFFSET ?`,
      )
      .all(userId, perPage, offset) as Record<string, unknown>[];
    return rows.map((r) => ({
      id: String(r.id),
      userId: String(r.user_id),
      savedReportId: String(r.saved_report_id),
      filename: String(r.filename),
      profileName: String(r.profile_name),
      createdAt: String(r.created_at),
    }));
  }

  public async deletePdfExport(userId: string, id: string): Promise<boolean> {
    const res = this.db
      .prepare("DELETE FROM pdf_exports WHERE id = ? AND user_id = ?")
      .run(id, userId);
    return res.changes > 0;
  }

  public async insertSavedComparison(
    comp: SavedComparisonRecord,
  ): Promise<void> {
    this.db
      .prepare(
        `INSERT INTO saved_comparisons (
           id, user_id, profile_a_label, profile_b_label,
           comparison_payload_json, source_availability_json, status, created_at
         ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      )
      .run(
        comp.id,
        comp.userId,
        comp.profileALabel,
        comp.profileBLabel,
        JSON.stringify(comp.comparisonPayload),
        JSON.stringify(comp.sourceAvailability),
        comp.status,
        comp.createdAt,
      );
  }

  public async findSavedComparisonById(
    userId: string,
    id: string,
  ): Promise<SavedComparisonRecord | null> {
    const row = this.db
      .prepare("SELECT * FROM saved_comparisons WHERE id = ? AND user_id = ?")
      .get(id, userId) as Record<string, unknown> | undefined;
    if (!row) return null;
    return {
      id: String(row.id),
      userId: String(row.user_id),
      profileALabel: String(row.profile_a_label),
      profileBLabel: String(row.profile_b_label),
      comparisonPayload: JSON.parse(String(row.comparison_payload_json)),
      sourceAvailability: JSON.parse(
        String(row.source_availability_json || "{}"),
      ) as Record<string, unknown>,
      status: String(row.status),
      createdAt: String(row.created_at),
    };
  }

  public async listSavedComparisons(
    userId: string,
    page: number,
    perPage: number,
  ): Promise<{
    items: Omit<SavedComparisonRecord, "comparisonPayload">[];
    total: number;
  }> {
    const offset = (page - 1) * perPage;
    const rows = this.db
      .prepare(
        `SELECT id, user_id, profile_a_label, profile_b_label, source_availability_json, status, created_at
         FROM saved_comparisons WHERE user_id = ? ORDER BY created_at DESC LIMIT ? OFFSET ?`,
      )
      .all(userId, perPage, offset) as Record<string, unknown>[];
    const total = (
      this.db
        .prepare("SELECT COUNT(*) as count FROM saved_comparisons WHERE user_id = ?")
        .get(userId) as { count: number }
    ).count;
    return {
      items: rows.map((r) => ({
        id: String(r.id),
        userId: String(r.user_id),
        profileALabel: String(r.profile_a_label),
        profileBLabel: String(r.profile_b_label),
        sourceAvailability: JSON.parse(
          String(r.source_availability_json || "{}"),
        ) as Record<string, unknown>,
        status: String(r.status),
        createdAt: String(r.created_at),
      })),
      total,
    };
  }

  public async deleteSavedComparison(
    userId: string,
    id: string,
  ): Promise<boolean> {
    const res = this.db
      .prepare("DELETE FROM saved_comparisons WHERE id = ? AND user_id = ?")
      .run(id, userId);
    return res.changes > 0;
  }

  public async insertUserActivity(activity: UserActivityRecord): Promise<void> {
    this.db
      .prepare(
        `INSERT INTO user_activity (id, user_id, action_type, entity_id, description, created_at)
         VALUES (?, ?, ?, ?, ?, ?)`,
      )
      .run(
        activity.id,
        activity.userId,
        activity.actionType,
        activity.entityId,
        activity.description,
        activity.createdAt,
      );
  }

  public async listUserActivity(
    userId: string,
    limit: number,
  ): Promise<UserActivityRecord[]> {
    const rows = this.db
      .prepare(
        `SELECT * FROM user_activity WHERE user_id = ? ORDER BY created_at DESC LIMIT ?`,
      )
      .all(userId, limit) as Record<string, unknown>[];
    return rows.map((r) => ({
      id: String(r.id),
      userId: String(r.user_id),
      actionType: String(r.action_type),
      entityId: (r.entity_id as string | null) ?? null,
      description: String(r.description),
      createdAt: String(r.created_at),
    }));
  }
}

export function createStore(database?: SqliteDatabase): DbStore {
  if (database) {
    return new SqliteDbStore(database);
  }
  if (env.mongodbUri && !process.env.NODE_TEST_CONTEXT) {
    return new MongoDbStore();
  }
  return new SqliteDbStore(defaultSqliteDb);
}

export const defaultStore: DbStore = createStore();
