import fs from "node:fs";
import path from "node:path";
import Database from "better-sqlite3";
import { env } from "../config/env.js";

export type SqliteDatabase = Database.Database;

export function createDatabase(dbPath?: string): SqliteDatabase {
  const resolvedPath =
    dbPath ??
    (process.env.NODE_TEST_CONTEXT && !process.env.DATABASE_PATH
      ? ":memory:"
      : env.databasePath);

  if (resolvedPath !== ":memory:") {
    const dir = path.dirname(path.resolve(resolvedPath));
    fs.mkdirSync(dir, { recursive: true });
  }

  const db = new Database(resolvedPath, { timeout: 5000 });
  db.pragma("busy_timeout = 5000");
  db.pragma("foreign_keys = ON");
  if (resolvedPath !== ":memory:") {
    db.pragma("journal_mode = WAL");
  }

  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE COLLATE NOCASE,
      password_hash TEXT NOT NULL,
      avatar_url TEXT,
      email_verified_at TEXT,
      account_status TEXT NOT NULL DEFAULT 'active',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      last_login_at TEXT
    );
    CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);

    CREATE TABLE IF NOT EXISTS refresh_tokens (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      token_hash TEXT NOT NULL UNIQUE,
      expires_at TEXT NOT NULL,
      revoked_at TEXT,
      created_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );
    CREATE INDEX IF NOT EXISTS idx_refresh_tokens_user_id ON refresh_tokens(user_id);
    CREATE INDEX IF NOT EXISTS idx_refresh_tokens_hash ON refresh_tokens(token_hash);

    CREATE TABLE IF NOT EXISTS password_reset_tokens (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      token_hash TEXT NOT NULL UNIQUE,
      expires_at TEXT NOT NULL,
      used_at TEXT,
      created_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );
    CREATE INDEX IF NOT EXISTS idx_reset_tokens_user_id ON password_reset_tokens(user_id);
    CREATE INDEX IF NOT EXISTS idx_reset_tokens_hash ON password_reset_tokens(token_hash);

    CREATE TABLE IF NOT EXISTS saved_profiles (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      display_name TEXT NOT NULL,
      github_url TEXT,
      linkedin_url TEXT,
      available_platforms_json TEXT NOT NULL,
      avatar_url TEXT,
      summary TEXT,
      import_source_meta_json TEXT NOT NULL,
      dedupe_key TEXT NOT NULL,
      created_at TEXT NOT NULL,
      last_analyzed_at TEXT NOT NULL,
      latest_report_id TEXT,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      UNIQUE(user_id, dedupe_key)
    );
    CREATE INDEX IF NOT EXISTS idx_saved_profiles_user_created
      ON saved_profiles(user_id, created_at DESC);

    CREATE TABLE IF NOT EXISTS saved_reports (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      saved_profile_id TEXT,
      title TEXT NOT NULL,
      profile_name TEXT NOT NULL,
      report_type TEXT NOT NULL,
      report_payload_json TEXT NOT NULL,
      ai_analysis_json TEXT,
      source_refs_json TEXT NOT NULL,
      analysis_version TEXT NOT NULL DEFAULT '1.0',
      status TEXT NOT NULL DEFAULT 'completed',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (saved_profile_id) REFERENCES saved_profiles(id) ON DELETE SET NULL
    );
    CREATE INDEX IF NOT EXISTS idx_saved_reports_user_created
      ON saved_reports(user_id, created_at DESC);

    CREATE TABLE IF NOT EXISTS saved_comparisons (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      profile_a_label TEXT NOT NULL,
      profile_b_label TEXT NOT NULL,
      comparison_payload_json TEXT NOT NULL,
      source_availability_json TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'completed',
      created_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );
    CREATE INDEX IF NOT EXISTS idx_saved_comparisons_user_created
      ON saved_comparisons(user_id, created_at DESC);

    CREATE TABLE IF NOT EXISTS pdf_exports (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      saved_report_id TEXT NOT NULL,
      filename TEXT NOT NULL,
      profile_name TEXT NOT NULL,
      created_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (saved_report_id) REFERENCES saved_reports(id) ON DELETE CASCADE
    );
    CREATE INDEX IF NOT EXISTS idx_pdf_exports_user_created
      ON pdf_exports(user_id, created_at DESC);

    CREATE TABLE IF NOT EXISTS user_activity (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      action_type TEXT NOT NULL,
      entity_id TEXT,
      description TEXT NOT NULL,
      created_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );
    CREATE INDEX IF NOT EXISTS idx_user_activity_user_created
      ON user_activity(user_id, created_at DESC);
  `);

  return db;
}

export const db: SqliteDatabase = createDatabase();
