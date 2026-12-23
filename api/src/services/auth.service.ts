import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import type Database from "better-sqlite3";
import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { db as defaultDb, type SqliteDatabase } from "../db/database.js";
import { AppError } from "../utils/api-response.js";
import {
  changePasswordSchema,
  forgotPasswordSchema,
  loginSchema,
  registerSchema,
  resetPasswordSchema,
  updateUserProfileSchema,
} from "../validators/auth.validator.js";
import { EmailService, emailService as defaultEmailService } from "./email.service.js";

export interface PublicUser {
  id: string;
  name: string;
  email: string;
  avatarUrl: string | null;
  emailVerifiedAt: string | null;
  accountStatus: string;
  createdAt: string;
  updatedAt: string;
  lastLoginAt: string | null;
}

interface UserRow {
  id: string;
  name: string;
  email: string;
  password_hash: string;
  avatar_url: string | null;
  email_verified_at: string | null;
  account_status: string;
  created_at: string;
  updated_at: string;
  last_login_at: string | null;
}

function toPublicUser(row: UserRow): PublicUser {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    avatarUrl: row.avatar_url,
    emailVerifiedAt: row.email_verified_at,
    accountStatus: row.account_status,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    lastLoginAt: row.last_login_at,
  };
}

function hashToken(raw: string): string {
  return crypto.createHash("sha256").update(raw).digest("hex");
}

export class AuthService {
  private readonly database: Database.Database;
  private readonly mailer: EmailService;

  constructor(database: SqliteDatabase = defaultDb, mailer = defaultEmailService) {
    this.database = database;
    this.mailer = mailer;
  }

  private issueTokenPair(user: PublicUser): {
    accessToken: string;
    refreshToken: string;
  } {
    const accessToken = jwt.sign(
      { sub: user.id, email: user.email },
      env.jwtAccessSecret,
      { expiresIn: env.accessTokenTtlSeconds },
    );

    const tokenId = crypto.randomUUID();
    const refreshToken = jwt.sign(
      { sub: user.id, jti: tokenId },
      env.jwtRefreshSecret,
      { expiresIn: env.refreshTokenTtlSeconds },
    );

    const now = new Date();
    const expiresAt = new Date(
      now.getTime() + env.refreshTokenTtlSeconds * 1000,
    ).toISOString();

    this.database
      .prepare(
        `INSERT INTO refresh_tokens (id, user_id, token_hash, expires_at, created_at)
         VALUES (?, ?, ?, ?, ?)`,
      )
      .run(tokenId, user.id, hashToken(refreshToken), expiresAt, now.toISOString());

    return { accessToken, refreshToken };
  }

  public async register(rawBody: unknown): Promise<{
    user: PublicUser;
    accessToken: string;
    refreshToken: string;
  }> {
    const parsed = registerSchema.safeParse(rawBody);
    if (!parsed.success) {
      throw new AppError(
        400,
        "AUTH_VALIDATION_ERROR",
        parsed.error.issues[0]?.message ?? "Invalid registration details.",
        parsed.error.flatten().fieldErrors,
      );
    }

    const { name, email, password } = parsed.data;
    const existing = this.database
      .prepare("SELECT id FROM users WHERE email = ?")
      .get(email) as { id: string } | undefined;

    if (existing) {
      throw new AppError(
        409,
        "AUTH_EMAIL_EXISTS",
        "An account with this email address already exists.",
      );
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const now = new Date().toISOString();
    const userId = crypto.randomUUID();

    this.database
      .prepare(
        `INSERT INTO users (id, name, email, password_hash, account_status, created_at, updated_at, last_login_at)
         VALUES (?, ?, ?, ?, 'active', ?, ?, ?)`,
      )
      .run(userId, name, email, passwordHash, now, now, now);

    const row = this.database
      .prepare("SELECT * FROM users WHERE id = ?")
      .get(userId) as UserRow;
    const user = toPublicUser(row);
    const tokens = this.issueTokenPair(user);

    return { user, ...tokens };
  }

  public async login(rawBody: unknown): Promise<{
    user: PublicUser;
    accessToken: string;
    refreshToken: string;
  }> {
    const parsed = loginSchema.safeParse(rawBody);
    if (!parsed.success) {
      throw new AppError(
        400,
        "AUTH_VALIDATION_ERROR",
        parsed.error.issues[0]?.message ?? "Invalid login credentials.",
      );
    }

    const { email, password } = parsed.data;
    const row = this.database
      .prepare("SELECT * FROM users WHERE email = ?")
      .get(email) as UserRow | undefined;

    if (!row || row.account_status !== "active") {
      throw new AppError(
        401,
        "AUTH_INVALID_CREDENTIALS",
        "Invalid email or password.",
      );
    }

    const matches = await bcrypt.compare(password, row.password_hash);
    if (!matches) {
      throw new AppError(
        401,
        "AUTH_INVALID_CREDENTIALS",
        "Invalid email or password.",
      );
    }

    const now = new Date().toISOString();
    this.database
      .prepare("UPDATE users SET last_login_at = ?, updated_at = ? WHERE id = ?")
      .run(now, now, row.id);

    const updatedRow = this.database
      .prepare("SELECT * FROM users WHERE id = ?")
      .get(row.id) as UserRow;
    const user = toPublicUser(updatedRow);
    const tokens = this.issueTokenPair(user);

    return { user, ...tokens };
  }

  public refreshSession(refreshToken: string | undefined): {
    user: PublicUser;
    accessToken: string;
    refreshToken: string;
  } {
    if (!refreshToken) {
      throw new AppError(
        401,
        "AUTH_REFRESH_REQUIRED",
        "Refresh token is missing.",
      );
    }

    let decoded: { sub?: string; jti?: string };
    try {
      decoded = jwt.verify(refreshToken, env.jwtRefreshSecret) as {
        sub?: string;
        jti?: string;
      };
    } catch {
      throw new AppError(
        401,
        "AUTH_REFRESH_INVALID",
        "Refresh token is invalid or expired.",
      );
    }

    const tokenHash = hashToken(refreshToken);
    const tokenRow = this.database
      .prepare(
        "SELECT id, user_id, expires_at, revoked_at FROM refresh_tokens WHERE token_hash = ?",
      )
      .get(tokenHash) as
      | {
          id: string;
          user_id: string;
          expires_at: string;
          revoked_at: string | null;
        }
      | undefined;

    if (
      !tokenRow ||
      tokenRow.revoked_at !== null ||
      new Date(tokenRow.expires_at).getTime() <= Date.now() ||
      tokenRow.user_id !== decoded.sub
    ) {
      throw new AppError(
        401,
        "AUTH_REFRESH_REVOKED",
        "Refresh session is no longer valid.",
      );
    }

    const userRow = this.database
      .prepare("SELECT * FROM users WHERE id = ?")
      .get(tokenRow.user_id) as UserRow | undefined;

    if (!userRow || userRow.account_status !== "active") {
      throw new AppError(401, "AUTH_USER_NOT_FOUND", "User account unavailable.");
    }

    // Rotate refresh token
    this.database
      .prepare("UPDATE refresh_tokens SET revoked_at = ? WHERE id = ?")
      .run(new Date().toISOString(), tokenRow.id);

    const user = toPublicUser(userRow);
    const tokens = this.issueTokenPair(user);
    return { user, ...tokens };
  }

  public logout(refreshToken: string | undefined): void {
    if (!refreshToken) return;
    this.database
      .prepare("UPDATE refresh_tokens SET revoked_at = ? WHERE token_hash = ?")
      .run(new Date().toISOString(), hashToken(refreshToken));
  }

  public logoutAll(userId: string): void {
    this.database
      .prepare(
        "UPDATE refresh_tokens SET revoked_at = ? WHERE user_id = ? AND revoked_at IS NULL",
      )
      .run(new Date().toISOString(), userId);
  }

  public async requestPasswordReset(rawBody: unknown): Promise<{
    emailConfigured: boolean;
    message: string;
    devResetToken?: string;
  }> {
    const parsed = forgotPasswordSchema.safeParse(rawBody);
    if (!parsed.success) {
      throw new AppError(
        400,
        "AUTH_VALIDATION_ERROR",
        parsed.error.issues[0]?.message ?? "Enter a valid email address.",
      );
    }

    const row = this.database
      .prepare("SELECT id, email, account_status FROM users WHERE email = ?")
      .get(parsed.data.email) as
      | { id: string; email: string; account_status: string }
      | undefined;

    if (!row || row.account_status !== "active") {
      return {
        emailConfigured: this.mailer.isConfigured(),
        message:
          "If an account exists for that email, password reset instructions apply.",
      };
    }

    const rawToken = crypto.randomBytes(32).toString("hex");
    const now = new Date();
    const expiresAt = new Date(now.getTime() + 30 * 60 * 1000).toISOString();

    this.database
      .prepare(
        `INSERT INTO password_reset_tokens (id, user_id, token_hash, expires_at, created_at)
         VALUES (?, ?, ?, ?, ?)`,
      )
      .run(
        crypto.randomUUID(),
        row.id,
        hashToken(rawToken),
        expiresAt,
        now.toISOString(),
      );

    const resetUrl = `${env.corsOrigin}/reset-password?token=${rawToken}`;
    const mailResult = await this.mailer.sendPasswordResetEmail(
      row.email,
      resetUrl,
    );

    if (!mailResult.configured) {
      return {
        emailConfigured: false,
        message:
          "SMTP email provider is not configured on this server, so no reset email was sent.",
        ...(env.nodeEnv === "test" ? { devResetToken: rawToken } : {}),
      };
    }

    return {
      emailConfigured: true,
      message: "Password reset instructions have been sent to your email.",
    };
  }

  public async resetPassword(rawBody: unknown): Promise<void> {
    const parsed = resetPasswordSchema.safeParse(rawBody);
    if (!parsed.success) {
      throw new AppError(
        400,
        "AUTH_VALIDATION_ERROR",
        parsed.error.issues[0]?.message ?? "Invalid password reset details.",
      );
    }

    const tokenHash = hashToken(parsed.data.token);
    const tokenRow = this.database
      .prepare(
        "SELECT id, user_id, expires_at, used_at FROM password_reset_tokens WHERE token_hash = ?",
      )
      .get(tokenHash) as
      | {
          id: string;
          user_id: string;
          expires_at: string;
          used_at: string | null;
        }
      | undefined;

    if (
      !tokenRow ||
      tokenRow.used_at !== null ||
      new Date(tokenRow.expires_at).getTime() <= Date.now()
    ) {
      throw new AppError(
        400,
        "AUTH_RESET_TOKEN_INVALID",
        "Password reset token is invalid, expired, or has already been used.",
      );
    }

    const newHash = await bcrypt.hash(parsed.data.password, 10);
    const now = new Date().toISOString();

    const applyReset = this.database.transaction(() => {
      this.database
        .prepare("UPDATE users SET password_hash = ?, updated_at = ? WHERE id = ?")
        .run(newHash, now, tokenRow.user_id);
      this.database
        .prepare("UPDATE password_reset_tokens SET used_at = ? WHERE id = ?")
        .run(now, tokenRow.id);
      this.database
        .prepare(
          "UPDATE refresh_tokens SET revoked_at = ? WHERE user_id = ? AND revoked_at IS NULL",
        )
        .run(now, tokenRow.user_id);
    });

    applyReset();
  }

  public getUserById(userId: string): PublicUser {
    const row = this.database
      .prepare("SELECT * FROM users WHERE id = ?")
      .get(userId) as UserRow | undefined;

    if (!row || row.account_status !== "active") {
      throw new AppError(404, "USER_NOT_FOUND", "User account not found.");
    }
    return toPublicUser(row);
  }

  public updateProfile(userId: string, rawBody: unknown): PublicUser {
    const parsed = updateUserProfileSchema.safeParse(rawBody);
    if (!parsed.success) {
      throw new AppError(
        400,
        "USER_VALIDATION_ERROR",
        parsed.error.issues[0]?.message ?? "Invalid profile update.",
      );
    }

    const now = new Date().toISOString();
    this.database
      .prepare(
        "UPDATE users SET name = ?, avatar_url = ?, updated_at = ? WHERE id = ?",
      )
      .run(parsed.data.name, parsed.data.avatarUrl ?? null, now, userId);

    return this.getUserById(userId);
  }

  public async changePassword(userId: string, rawBody: unknown): Promise<void> {
    const parsed = changePasswordSchema.safeParse(rawBody);
    if (!parsed.success) {
      throw new AppError(
        400,
        "USER_VALIDATION_ERROR",
        parsed.error.issues[0]?.message ?? "Invalid password change request.",
      );
    }

    const row = this.database
      .prepare("SELECT * FROM users WHERE id = ?")
      .get(userId) as UserRow | undefined;
    if (!row) {
      throw new AppError(404, "USER_NOT_FOUND", "User account not found.");
    }

    const matches = await bcrypt.compare(
      parsed.data.currentPassword,
      row.password_hash,
    );
    if (!matches) {
      throw new AppError(
        400,
        "AUTH_INVALID_CURRENT_PASSWORD",
        "Current password is incorrect.",
      );
    }

    const newHash = await bcrypt.hash(parsed.data.newPassword, 10);
    const now = new Date().toISOString();
    this.database
      .prepare("UPDATE users SET password_hash = ?, updated_at = ? WHERE id = ?")
      .run(newHash, now, userId);
  }

  public deleteAccount(userId: string): void {
    const removeAll = this.database.transaction(() => {
      const result = this.database
        .prepare("DELETE FROM users WHERE id = ?")
        .run(userId);
      if (result.changes === 0) {
        throw new AppError(404, "USER_NOT_FOUND", "User account not found.");
      }
    });
    removeAll();
  }
}

export const authService = new AuthService();
