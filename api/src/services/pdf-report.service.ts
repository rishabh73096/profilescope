import PDFDocument from "pdfkit";
import type { UnifiedReportResponse } from "../types/report.types.js";

const COLORS = {
  ink: "#0F172A",
  muted: "#475569",
  subtle: "#64748B",
  border: "#E2E8F0",
  surface: "#F8FAFC",
  blue: "#2563EB",
  violet: "#7C3AED",
};

function sanitizePdfText(value: string | null | undefined): string {
  if (!value) return "";
  return value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, " ").trim();
}

export function buildSafePdfFilename(report: UnifiedReportResponse): string {
  const base = (report.executiveSummary.fullName || report.profileId || "profile")
    .toLowerCase()
    .replace(/[^a-z0-9-_]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
  return `profilescope-report-${base || "profile"}.pdf`;
}

function ensureSpace(doc: PDFKit.PDFDocument, requiredHeight: number): void {
  const bottomLimit = doc.page.height - doc.page.margins.bottom - 24;
  if (doc.y + requiredHeight > bottomLimit) {
    doc.addPage();
  }
}

function addSectionHeading(doc: PDFKit.PDFDocument, title: string): void {
  ensureSpace(doc, 48);
  doc.moveDown(0.7);
  doc
    .font("Helvetica-Bold")
    .fontSize(13)
    .fillColor(COLORS.blue)
    .text(sanitizePdfText(title));
  const lineY = doc.y + 3;
  doc
    .moveTo(doc.page.margins.left, lineY)
    .lineTo(doc.page.width - doc.page.margins.right, lineY)
    .lineWidth(0.75)
    .strokeColor(COLORS.border)
    .stroke();
  doc.moveDown(0.6);
  doc.font("Helvetica").fontSize(10).fillColor(COLORS.ink);
}

function addBodyText(
  doc: PDFKit.PDFDocument,
  text: string,
  options: { color?: string; size?: number; bold?: boolean } = {},
): void {
  const clean = sanitizePdfText(text);
  if (!clean) return;
  ensureSpace(doc, 22);
  doc
    .font(options.bold ? "Helvetica-Bold" : "Helvetica")
    .fontSize(options.size ?? 10)
    .fillColor(options.color ?? COLORS.ink)
    .text(clean, { lineGap: 2 });
}

export class PdfReportService {
  public async generateReportPdfBuffer(
    report: UnifiedReportResponse,
  ): Promise<Buffer> {
    return new Promise((resolve, reject) => {
      const doc = new PDFDocument({
        size: "A4",
        margin: 50,
        bufferPages: true,
        info: {
          Title: `ProfileScope Report — ${sanitizePdfText(report.executiveSummary.fullName)}`,
          Author: "ProfileScope",
          Subject: "Professional Profile Intelligence Report",
        },
      });

      const chunks: Buffer[] = [];
      doc.on("data", (chunk: Buffer) => chunks.push(chunk));
      doc.on("end", () => resolve(Buffer.concat(chunks)));
      doc.on("error", (err: Error) => reject(err));

      const pageWidth =
        doc.page.width - doc.page.margins.left - doc.page.margins.right;

      // === COVER PAGE ===
      doc
        .rect(doc.page.margins.left, 56, 48, 4)
        .fill(COLORS.blue);
      doc
        .rect(doc.page.margins.left + 52, 56, 24, 4)
        .fill(COLORS.violet);

      doc.y = 74;
      doc
        .font("Helvetica-Bold")
        .fontSize(11)
        .fillColor(COLORS.blue)
        .text("PROFILESCOPE  ·  PROFESSIONAL PROFILE INTELLIGENCE");

      doc.moveDown(1.8);
      doc
        .font("Helvetica-Bold")
        .fontSize(26)
        .fillColor(COLORS.ink)
        .text(sanitizePdfText(report.executiveSummary.fullName));

      if (report.executiveSummary.headline) {
        doc.moveDown(0.4);
        doc
          .font("Helvetica")
          .fontSize(13)
          .fillColor(COLORS.muted)
          .text(sanitizePdfText(report.executiveSummary.headline));
      }

      doc.moveDown(1.2);
      const metaBoxY = doc.y;
      doc
        .roundedRect(doc.page.margins.left, metaBoxY, pageWidth, 112, 6)
        .fillAndStroke(COLORS.surface, COLORS.border);

      doc.y = metaBoxY + 14;
      const metaX = doc.page.margins.left + 16;
      doc
        .font("Helvetica")
        .fontSize(10)
        .fillColor(COLORS.muted)
        .text(
          `Location: ${sanitizePdfText(report.executiveSummary.location) || "Not available"}`,
          metaX,
        );
      doc.text(
        `Current Role: ${sanitizePdfText(report.executiveSummary.currentRole) || "Not available"}`,
        metaX,
      );
      doc.text(
        `Report Mode: ${report.mode.replace("_", " ").toUpperCase()}`,
        metaX,
      );
      doc.text(
        `Generated: ${new Date(report.generatedAt).toUTCString()}`,
        metaX,
      );
      doc.text(
        `Available Sources: ${report.executiveSummary.availableSources.join(", ") || "None"}`,
        metaX,
      );

      doc.y = metaBoxY + 128;
      if (report.executiveSummary.githubUrl) {
        doc
          .font("Helvetica")
          .fontSize(10)
          .fillColor(COLORS.blue)
          .text(`GitHub: ${report.executiveSummary.githubUrl}`, {
            link: report.executiveSummary.githubUrl,
            underline: true,
          });
      }
      if (report.executiveSummary.linkedinUrl) {
        doc
          .font("Helvetica")
          .fontSize(10)
          .fillColor(COLORS.blue)
          .text(`LinkedIn: ${report.executiveSummary.linkedinUrl}`, {
            link: report.executiveSummary.linkedinUrl,
            underline: true,
          });
      }

      // Start content sections on page 2
      doc.addPage();

      // === SECTION 1: EXECUTIVE SUMMARY ===
      addSectionHeading(doc, "1. Executive Summary");
      addBodyText(doc, report.executiveSummary.summaryText);
      if (report.executiveSummary.primaryFocus.length > 0) {
        doc.moveDown(0.4);
        addBodyText(
          doc,
          `Primary Focus: ${report.executiveSummary.primaryFocus.join(", ")}`,
          { color: COLORS.muted, bold: true },
        );
      }

      // === SECTION 2: PROFESSIONAL BACKGROUND ===
      addSectionHeading(doc, "2. Professional Background");
      addBodyText(
        doc,
        `Current / Recent Role: ${report.background.currentRole ?? "Not available"}`,
      );
      addBodyText(
        doc,
        `Calculated Experience Duration: ${report.background.totalExperienceLabel ?? "Not available"}`,
      );
      addBodyText(
        doc,
        `Spoken Languages: ${report.background.languages.length > 0 ? report.background.languages.join(", ") : "Not available"}`,
      );
      if (report.background.certifications.length > 0) {
        doc.moveDown(0.3);
        addBodyText(doc, "Certifications (User-Provided):", { bold: true });
        for (const cert of report.background.certifications) {
          addBodyText(
            doc,
            `• ${cert.name ?? "Unnamed"}${cert.issuingOrganization ? ` — ${cert.issuingOrganization}` : ""}${cert.issueDate ? ` (${cert.issueDate})` : ""}`,
            { color: COLORS.muted, size: 9.5 },
          );
        }
      }

      // === SECTION 3: TECHNICAL SKILLS ===
      addSectionHeading(doc, "3. Technical Skills");
      if (report.skills.length === 0) {
        addBodyText(doc, "No technical skills data available.", {
          color: COLORS.muted,
        });
      } else {
        for (const skill of report.skills.slice(0, 30)) {
          ensureSpace(doc, 28);
          addBodyText(
            doc,
            `• ${skill.name} [${skill.category}] — ${skill.assessmentLevel} (${skill.confidence} confidence)`,
            { bold: true, size: 9.5 },
          );
          addBodyText(
            doc,
            `  Sources: ${skill.evidenceSources.join(", ") || "N/A"}`,
            { color: COLORS.subtle, size: 9 },
          );
        }
      }

      // === SECTION 4: GITHUB ANALYTICS ===
      addSectionHeading(doc, "4. GitHub Analytics");
      if (!report.githubSummary) {
        addBodyText(doc, "GitHub profile data was not included.", {
          color: COLORS.muted,
        });
      } else {
        const gh = report.githubSummary;
        addBodyText(
          doc,
          `Public Repositories: ${gh.publicRepos} (Analyzed: ${gh.analyzedReposCount} | Original: ${gh.originalRepos} | Forked: ${gh.forkedRepos} | Archived: ${gh.archivedRepos})`,
        );
        addBodyText(
          doc,
          `Total Stars: ${gh.totalStars.toLocaleString()}   |   Total Forks: ${gh.totalForks.toLocaleString()}   |   Followers: ${gh.followers.toLocaleString()}   |   Recent Public Events: ${gh.recentEventsCount}`,
        );

        // Vector Horizontal Bar Chart for Language Distribution
        if (gh.languageDistribution.length > 0) {
          doc.moveDown(0.5);
          addBodyText(doc, "Language Distribution (by analyzed byte volume):", {
            bold: true,
            size: 9.5,
          });
          const topLangs = gh.languageDistribution.slice(0, 6);
          const barMaxWidth = pageWidth - 165;

          for (const lang of topLangs) {
            ensureSpace(doc, 20);
            const y = doc.y + 3;
            doc
              .font("Helvetica")
              .fontSize(9)
              .fillColor(COLORS.ink)
              .text(sanitizePdfText(lang.name), doc.page.margins.left, y, {
                width: 95,
              });
            doc
              .rect(doc.page.margins.left + 100, y + 2, barMaxWidth, 8)
              .fill(COLORS.border);
            const fillW = Math.max(
              2,
              (Math.min(100, lang.percentage) / 100) * barMaxWidth,
            );
            doc
              .rect(doc.page.margins.left + 100, y + 2, fillW, 8)
              .fill(COLORS.blue);
            doc
              .font("Helvetica")
              .fontSize(8.5)
              .fillColor(COLORS.muted)
              .text(
                `${lang.percentage.toFixed(1)}%`,
                doc.page.margins.left + 108 + barMaxWidth,
                y,
                { width: 50, align: "right" },
              );
            doc.y = y + 15;
          }
        }
      }

      // === SECTION 5: PROJECT PORTFOLIO ===
      addSectionHeading(doc, "5. Project Portfolio");
      if (report.projects.length === 0) {
        addBodyText(doc, "No project records available.", {
          color: COLORS.muted,
        });
      } else {
        for (const project of report.projects.slice(0, 12)) {
          ensureSpace(doc, 46);
          addBodyText(
            doc,
            `${project.name} (${project.sourcePlatform.toUpperCase()})`,
            { bold: true, size: 10 },
          );
          if (project.description) {
            addBodyText(doc, project.description, {
              color: COLORS.muted,
              size: 9.5,
            });
          }
          if (project.technologies.length > 0) {
            addBodyText(
              doc,
              `Technologies: ${project.technologies.join(", ")}`,
              { color: COLORS.subtle, size: 9 },
            );
          }
          if (project.githubUrl) {
            doc
              .font("Helvetica")
              .fontSize(9)
              .fillColor(COLORS.blue)
              .text(project.githubUrl, {
                link: project.githubUrl,
                underline: true,
              });
          }
          doc.moveDown(0.35);
        }
      }

      // === SECTION 6: PROFESSIONAL EXPERIENCE ===
      addSectionHeading(doc, "6. Professional Experience & Timeline");
      if (report.timeline.length === 0) {
        addBodyText(
          doc,
          "No employment or education timeline entries were provided.",
          { color: COLORS.muted },
        );
      } else {
        for (const entry of report.timeline) {
          ensureSpace(doc, 42);
          addBodyText(
            doc,
            `${entry.title} — ${entry.organization} [${entry.kind}]`,
            { bold: true, size: 10 },
          );
          addBodyText(
            doc,
            `${entry.startDate ?? "Unknown"} to ${entry.endDate ?? "Unknown"}${entry.durationLabel ? ` (${entry.durationLabel})` : ""}`,
            { color: COLORS.subtle, size: 9 },
          );
          if (entry.description) {
            addBodyText(doc, entry.description, {
              color: COLORS.muted,
              size: 9.5,
            });
          }
          doc.moveDown(0.3);
        }
      }

      // === SECTION 7: AI INSIGHTS ===
      addSectionHeading(doc, "7. AI-Powered Insights");
      if (!report.aiInsights.available) {
        addBodyText(
          doc,
          report.aiInsights.reason ??
            "AI analysis was not generated for this report.",
          { color: COLORS.muted },
        );
      } else {
        addBodyText(doc, "Strengths:", { bold: true });
        for (const s of report.aiInsights.strengths) {
          addBodyText(doc, `• ${s.title}: ${s.description}`, {
            color: COLORS.muted,
            size: 9.5,
          });
        }
        doc.moveDown(0.3);
        addBodyText(doc, "Improvement Areas:", { bold: true });
        for (const imp of report.aiInsights.improvementAreas) {
          addBodyText(doc, `• ${imp.area}: ${imp.reasoning}`, {
            color: COLORS.muted,
            size: 9.5,
          });
        }
        if (report.aiInsights.careerInsights) {
          doc.moveDown(0.3);
          addBodyText(
            doc,
            `Suggested Roles: ${report.aiInsights.careerInsights.suggestedRoles.join(", ") || "N/A"}`,
            { size: 9.5 },
          );
          addBodyText(
            doc,
            `Recommended Skills: ${report.aiInsights.careerInsights.recommendedSkills.join(", ") || "N/A"}`,
            { size: 9.5 },
          );
        }
      }

      // === SECTION 8: SOURCES AND LIMITATIONS ===
      addSectionHeading(doc, "8. Sources, Transparency & Limitations");
      for (const src of report.sources) {
        addBodyText(
          doc,
          `• ${src.category}: ${src.platform} (${src.importMethod}) — ${src.trustLevel.replace("_", " ")}`,
          { color: COLORS.muted, size: 9.5 },
        );
      }
      if (report.dataCoverage.missingNotes.length > 0) {
        doc.moveDown(0.3);
        addBodyText(doc, "Missing Information:", { bold: true });
        for (const note of report.dataCoverage.missingNotes) {
          addBodyText(doc, `• ${note}`, { color: COLORS.subtle, size: 9 });
        }
      }

      // Add page numbers and subtle footer to all pages after cover
      const range = doc.bufferedPageRange();
      for (let i = range.start; i < range.start + range.count; i += 1) {
        doc.switchToPage(i);
        const footerY = doc.page.height - doc.page.margins.bottom + 8;
        doc
          .font("Helvetica")
          .fontSize(8)
          .fillColor(COLORS.subtle)
          .text(
            "ProfileScope  ·  Evidence-Based Professional Intelligence",
            doc.page.margins.left,
            footerY,
            { lineBreak: false },
          );
        doc
          .font("Helvetica")
          .fontSize(8)
          .fillColor(COLORS.subtle)
          .text(
            `Page ${i + 1} of ${range.count}`,
            doc.page.margins.left,
            footerY,
            { width: pageWidth, align: "right", lineBreak: false },
          );
      }

      doc.end();
    });
  }
}

export const pdfReportService = new PdfReportService();
