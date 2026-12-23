import nodemailer from "nodemailer";
import { env } from "../config/env.js";

export class EmailService {
  public isConfigured(): boolean {
    return Boolean(env.smtpHost && env.smtpUser && env.smtpPass && env.smtpFrom);
  }

  public async sendPasswordResetEmail(
    toEmail: string,
    resetUrl: string,
  ): Promise<{ sent: boolean; configured: boolean }> {
    if (!this.isConfigured()) {
      return { sent: false, configured: false };
    }

    const transporter = nodemailer.createTransport({
      host: env.smtpHost,
      port: env.smtpPort,
      secure: env.smtpPort === 465,
      auth: {
        user: env.smtpUser,
        pass: env.smtpPass,
      },
    });

    await transporter.sendMail({
      from: env.smtpFrom,
      to: toEmail,
      subject: "ProfileScope — Password Reset Request",
      text: `You requested a password reset for your ProfileScope account.\n\nReset your password using this link (valid for 30 minutes):\n${resetUrl}\n\nIf you did not request this, you can safely ignore this email.`,
    });

    return { sent: true, configured: true };
  }
}

export const emailService = new EmailService();
