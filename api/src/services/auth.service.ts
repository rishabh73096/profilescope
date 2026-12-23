import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import type { SqliteDatabase } from "../db/database.js";
import {
  createStore,
  defaultStore,
  type DbStore,
  type UserRecord,
} from "../db/store.js";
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

function toPublicUser(row: UserRecord): PublicUser {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    avatarUrl: row.avatarUrl,
    emailVerifiedAt: row.emailVerifiedAt,
    accountStatus: row.accountStatus,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
    lastLoginAt: row.lastLoginAt,
  };
}

function hashToken(raw: string): string {
  return crypto.createHash("sha256").update(raw).digest("hex");
}

function isDbStore(value: DbStore | SqliteDatabase): value is DbStore {
  return typeof (value as DbStore).findUserByEmail === "function";
}

export class AuthService {
  private readonly store: DbStore;
  private readonly mailer: EmailService;

  constructor(
    storeOrDb: DbStore | SqliteDatabase = defaultStore,
    mailer = defaultEmailService,
  ) {
    this.store = isDbStore(storeOrDb) ? storeOrDb : createStore(storeOrDb);
    this.mailer = mailer;
  }

  private async issueTokenPair(user: PublicUser): Promise<{
    accessToken: string;
    refreshToken: string;
  }> {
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

    await this.store.insertRefreshToken({
      id: tokenId,
      userId: user.id,
      tokenHash: hashToken(refreshToken),
      expiresAt,
      revokedAt: null,
      createdAt: now.toISOString(),
    });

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
    const existing = await this.store.findUserByEmail(email);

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

    const newUser: UserRecord = {
      id: userId,
      name,
      email,
      passwordHash,
      avatarUrl: null,
      emailVerifiedAt: null,
      accountStatus: "active",
      createdAt: now,
      updatedAt: now,
      lastLoginAt: now,
    };

    await this.store.insertUser(newUser);

    const user = toPublicUser(newUser);
    const tokens = await this.issueTokenPair(user);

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
    const row = await this.store.findUserByEmail(email);

    if (!row || row.accountStatus !== "active") {
      throw new AppError(
        401,
        "AUTH_INVALID_CREDENTIALS",
        "Invalid email or password.",
      );
    }

    const matches = await bcrypt.compare(password, row.passwordHash);
    if (!matches) {
      throw new AppError(
        401,
        "AUTH_INVALID_CREDENTIALS",
        "Invalid email or password.",
      );
    }

    const now = new Date().toISOString();
    await this.store.updateUserLogin(row.id, now);

    const updatedRow = (await this.store.findUserById(row.id)) ?? {
      ...row,
      lastLoginAt: now,
      updatedAt: now,
    };
    const user = toPublicUser(updatedRow);
    const tokens = await this.issueTokenPair(user);

    return { user, ...tokens };
  }

  public async refreshSession(refreshToken: string | undefined): Promise<{
    user: PublicUser;
    accessToken: string;
    refreshToken: string;
  }> {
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
    const tokenRow = await this.store.findRefreshTokenByHash(tokenHash);

    if (
      !tokenRow ||
      tokenRow.revokedAt !== null ||
      new Date(tokenRow.expiresAt).getTime() <= Date.now() ||
      tokenRow.userId !== decoded.sub
    ) {
      throw new AppError(
        401,
        "AUTH_REFRESH_REVOKED",
        "Refresh session is no longer valid.",
      );
    }

    const userRow = await this.store.findUserById(tokenRow.userId);

    if (!userRow || userRow.accountStatus !== "active") {
      throw new AppError(401, "AUTH_USER_NOT_FOUND", "User account unavailable.");
    }

    await this.store.revokeRefreshTokenById(
      tokenRow.id,
      new Date().toISOString(),
    );

    const user = toPublicUser(userRow);
    const tokens = await this.issueTokenPair(user);
    return { user, ...tokens };
  }

  public async logout(refreshToken: string | undefined): Promise<void> {
    if (!refreshToken) return;
    await this.store.revokeRefreshTokenByHash(
      hashToken(refreshToken),
      new Date().toISOString(),
    );
  }

  public async logoutAll(userId: string): Promise<void> {
    await this.store.revokeAllUserRefreshTokens(
      userId,
      new Date().toISOString(),
    );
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

    const row = await this.store.findUserByEmail(parsed.data.email);

    if (!row || row.accountStatus !== "active") {
      return {
        emailConfigured: this.mailer.isConfigured(),
        message:
          "If an account exists for that email, password reset instructions apply.",
      };
    }

    const rawToken = crypto.randomBytes(32).toString("hex");
    const now = new Date();
    const expiresAt = new Date(now.getTime() + 30 * 60 * 1000).toISOString();

    await this.store.insertPasswordResetToken({
      id: crypto.randomUUID(),
      userId: row.id,
      tokenHash: hashToken(rawToken),
      expiresAt,
      usedAt: null,
      createdAt: now.toISOString(),
    });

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
    const tokenRow = await this.store.findPasswordResetTokenByHash(tokenHash);

    if (
      !tokenRow ||
      tokenRow.usedAt !== null ||
      new Date(tokenRow.expiresAt).getTime() <= Date.now()
    ) {
      throw new AppError(
        400,
        "AUTH_RESET_TOKEN_INVALID",
        "Password reset token is invalid, expired, or has already been used.",
      );
    }

    const newHash = await bcrypt.hash(parsed.data.password, 10);
    const now = new Date().toISOString();

    await this.store.applyPasswordReset(
      tokenRow.userId,
      tokenRow.id,
      newHash,
      now,
    );
  }

  public async getUserById(userId: string): Promise<PublicUser> {
    const row = await this.store.findUserById(userId);

    if (!row || row.accountStatus !== "active") {
      throw new AppError(404, "USER_NOT_FOUND", "User account not found.");
    }
    return toPublicUser(row);
  }

  public async updateProfile(
    userId: string,
    rawBody: unknown,
  ): Promise<PublicUser> {
    const parsed = updateUserProfileSchema.safeParse(rawBody);
    if (!parsed.success) {
      throw new AppError(
        400,
        "USER_VALIDATION_ERROR",
        parsed.error.issues[0]?.message ?? "Invalid profile update.",
      );
    }

    const now = new Date().toISOString();
    await this.store.updateUserProfile(
      userId,
      parsed.data.name,
      parsed.data.avatarUrl ?? null,
      now,
    );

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

    const row = await this.store.findUserById(userId);
    if (!row) {
      throw new AppError(404, "USER_NOT_FOUND", "User account not found.");
    }

    const matches = await bcrypt.compare(
      parsed.data.currentPassword,
      row.passwordHash,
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
    await this.store.updateUserPassword(userId, newHash, now);
  }

  public async deleteAccount(userId: string): Promise<void> {
    const deleted = await this.store.deleteUserCascade(userId);
    if (!deleted) {
      throw new AppError(404, "USER_NOT_FOUND", "User account not found.");
    }
  }
}

export const authService = new AuthService();
