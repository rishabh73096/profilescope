import { AppError } from "../utils/api-response.js";
import { buildReportRequestSchema } from "../validators/report.validator.js";
function mapSkillCategory(cat) {
    switch (cat) {
        case "Frontend Development":
            return "Frontend";
        case "Backend Development":
            return "Backend";
        case "Tools and Technologies":
            return "Development Tools";
        default:
            return cat;
    }
}
function parseDateMs(raw) {
    if (!raw)
        return null;
    const trimmed = raw.trim();
    if (!trimmed)
        return null;
    const parsed = Date.parse(trimmed);
    if (!Number.isNaN(parsed))
        return parsed;
    const yearOnly = trimmed.match(/^(\d{4})$/);
    if (yearOnly) {
        return Date.UTC(Number.parseInt(yearOnly[1], 10), 0, 1);
    }
    return null;
}
function computeDurationLabel(startDate, endDate, isCurrent, nowMs = Date.now()) {
    const startMs = parseDateMs(startDate);
    if (startMs === null)
        return null;
    const endMs = isCurrent ? nowMs : parseDateMs(endDate);
    if (endMs === null || endMs < startMs)
        return null;
    const totalMonths = Math.max(1, Math.round((endMs - startMs) / (1000 * 60 * 60 * 24 * 30.4375)));
    const years = Math.floor(totalMonths / 12);
    const months = totalMonths % 12;
    if (years === 0)
        return `${months} mo${months === 1 ? "" : "s"}`;
    if (months === 0)
        return `${years} yr${years === 1 ? "" : "s"}`;
    return `${years} yr${years === 1 ? "" : "s"} ${months} mo${months === 1 ? "" : "s"}`;
}
export class UnifiedReportService {
    reportStore = new Map();
    buildReport(rawBody) {
        const parsed = buildReportRequestSchema.safeParse(rawBody);
        if (!parsed.success) {
            throw new AppError(400, "REPORT_VALIDATION_ERROR", parsed.error.issues[0]?.message ?? "Invalid unified report payload.", parsed.error.flatten().fieldErrors);
        }
        const { profileId } = parsed.data;
        const github = (parsed.data.github ?? null);
        const linkedin = (parsed.data.linkedin ?? null);
        const aiAnalysis = (parsed.data.aiAnalysis ??
            null);
        const githubAvailable = Boolean(github);
        const linkedinAvailable = Boolean(linkedin);
        const mode = githubAvailable && linkedinAvailable
            ? "combined"
            : githubAvailable
                ? "github_only"
                : "linkedin_only";
        const availableSources = [];
        if (github)
            availableSources.push("GitHub Public API");
        if (linkedin) {
            availableSources.push(linkedin.meta.source === "linkedin_oauth"
                ? "Official LinkedIn OAuth"
                : linkedin.meta.source === "pdf_upload"
                    ? "LinkedIn PDF Export"
                    : "LinkedIn Manual Input");
        }
        if (aiAnalysis)
            availableSources.push("Gemini AI Assessment");
        const fullName = linkedin?.basic.fullName ||
            github?.profile.name ||
            github?.profile.username ||
            "Profile";
        const currentRole = linkedin?.basic.currentPosition && linkedin?.basic.currentCompany
            ? `${linkedin.basic.currentPosition} at ${linkedin.basic.currentCompany}`
            : linkedin?.basic.currentPosition ??
                linkedin?.basic.currentCompany ??
                github?.profile.company ??
                null;
        const summaryText = aiAnalysis?.overview.summary ||
            linkedin?.basic.about ||
            github?.profile.bio ||
            "Summary not available from the provided profile sources.";
        const githubSummary = github
            ? this.buildGitHubSummary(github)
            : null;
        const skills = this.consolidateSkills(github, linkedin, aiAnalysis);
        const projects = this.buildUnifiedProjects(github, linkedin, aiAnalysis);
        const timeline = this.buildTimeline(linkedin, aiAnalysis);
        const totalExperienceLabel = this.computeTotalExperience(timeline);
        const missingNotes = [];
        if (!github)
            missingNotes.push("GitHub profile data was not included.");
        if (!linkedin)
            missingNotes.push("LinkedIn profile data was not included.");
        if (!aiAnalysis) {
            missingNotes.push("AI-powered assessment was not generated for this report.");
        }
        if (github && github.repositories.length === 0) {
            missingNotes.push("No public GitHub repositories were returned.");
        }
        if (linkedin && linkedin.experience.length === 0) {
            missingNotes.push("No LinkedIn employment history was provided.");
        }
        if (linkedin && linkedin.education.length === 0) {
            missingNotes.push("No LinkedIn education records were provided.");
        }
        const sources = this.buildSourcesList(github, linkedin, aiAnalysis);
        const report = {
            profileId,
            mode,
            generatedAt: new Date().toISOString(),
            executiveSummary: {
                fullName,
                avatarUrl: github?.profile.avatarUrl ?? linkedin?.basic.profileImage ?? null,
                headline: linkedin?.basic.headline ?? github?.profile.bio ?? null,
                location: linkedin?.basic.location ?? github?.profile.location ?? null,
                currentRole,
                githubUrl: github?.profile.profileUrl ?? null,
                linkedinUrl: linkedin?.basic.profileUrl ?? null,
                availableSources,
                summaryText,
                primaryFocus: aiAnalysis?.overview.primaryFocus ?? [],
            },
            background: {
                about: linkedin?.basic.about ?? github?.profile.bio ?? null,
                currentRole,
                certifications: (linkedin?.certifications ?? []).map((c) => ({
                    name: c.name ?? null,
                    issuingOrganization: c.issuingOrganization ?? null,
                    issueDate: c.issueDate ?? null,
                })),
                languages: linkedin?.additional.languages ?? [],
                totalExperienceLabel,
            },
            skills,
            githubSummary,
            projects,
            timeline,
            aiInsights: aiAnalysis
                ? {
                    available: true,
                    strengths: aiAnalysis.strengths,
                    improvementAreas: aiAnalysis.improvementAreas,
                    careerInsights: aiAnalysis.careerInsights,
                    experienceAnalysis: aiAnalysis.experienceAnalysis,
                    limitations: aiAnalysis.limitations,
                }
                : {
                    available: false,
                    reason: "AI analysis has not been generated for this profile yet.",
                    strengths: [],
                    improvementAreas: [],
                    careerInsights: null,
                    experienceAnalysis: null,
                    limitations: [],
                },
            dataCoverage: {
                githubAvailable,
                linkedinAvailable,
                aiAnalysisAvailable: Boolean(aiAnalysis),
                projectsAvailable: projects.length > 0,
                employmentAvailable: (linkedin?.experience.length ?? 0) > 0,
                educationAvailable: (linkedin?.education.length ?? 0) > 0,
                missingNotes,
            },
            sources,
        };
        this.reportStore.set(profileId, report);
        return report;
    }
    getReportById(profileId) {
        const existing = this.reportStore.get(profileId);
        if (!existing) {
            throw new AppError(404, "REPORT_NOT_FOUND", "No unified report was found for this profile ID. Generate the report from a GitHub or LinkedIn profile first.");
        }
        return existing;
    }
    buildGitHubSummary(github) {
        const repos = github.repositories;
        let totalStars = 0;
        let totalForks = 0;
        let originalRepos = 0;
        let forkedRepos = 0;
        let archivedRepos = 0;
        for (const r of repos) {
            totalStars += r.stargazersCount;
            totalForks += r.forksCount;
            if (r.fork)
                forkedRepos += 1;
            else
                originalRepos += 1;
            if (r.archived)
                archivedRepos += 1;
        }
        const langEntries = Object.entries(github.languages.totalBytes).filter(([, b]) => b > 0);
        const totalLangBytes = langEntries.reduce((sum, [, b]) => sum + b, 0);
        const languageDistribution = langEntries
            .sort(([, a], [, b]) => b - a)
            .map(([name, bytes]) => ({
            name,
            bytes,
            percentage: totalLangBytes > 0 ? (bytes / totalLangBytes) * 100 : 0,
        }));
        const topRepositories = [...repos]
            .sort((a, b) => b.stargazersCount - a.stargazersCount)
            .slice(0, 5)
            .map((r) => ({
            name: r.name,
            htmlUrl: r.htmlUrl,
            description: r.description,
            language: r.language,
            stars: r.stargazersCount,
            forks: r.forksCount,
        }));
        return {
            username: github.profile.username,
            profileUrl: github.profile.profileUrl,
            publicRepos: github.profile.publicRepos,
            analyzedReposCount: repos.length,
            totalStars,
            totalForks,
            followers: github.profile.followers,
            following: github.profile.following,
            originalRepos,
            forkedRepos,
            archivedRepos,
            languageDistribution,
            topRepositories,
            recentEventsCount: github.recentEvents.length,
        };
    }
    consolidateSkills(github, linkedin, aiAnalysis) {
        const skillMap = new Map();
        // 1. Seed from AI assessment if available
        if (aiAnalysis) {
            for (const skill of aiAnalysis.skillsAssessment) {
                const key = skill.name.trim().toLowerCase();
                const existing = skillMap.get(key);
                if (existing) {
                    existing.evidenceSources = Array.from(new Set([...existing.evidenceSources, ...skill.evidenceSources]));
                    existing.supportingEvidence = Array.from(new Set([...existing.supportingEvidence, ...skill.evidence]));
                }
                else {
                    skillMap.set(key, {
                        name: skill.name,
                        category: mapSkillCategory(skill.category),
                        assessmentLevel: skill.assessment,
                        confidence: skill.confidence,
                        evidenceSources: skill.evidenceSources,
                        supportingEvidence: skill.evidence,
                    });
                }
            }
        }
        // 2. Ensure GitHub observed languages are represented without duplicating
        if (github) {
            for (const lang of Object.keys(github.languages.totalBytes)) {
                const key = lang.trim().toLowerCase();
                const existing = skillMap.get(key);
                if (existing) {
                    if (!existing.evidenceSources.includes("GitHub Repositories")) {
                        existing.evidenceSources.push("GitHub Repositories");
                    }
                }
                else {
                    skillMap.set(key, {
                        name: lang,
                        category: "Programming Languages",
                        assessmentLevel: aiAnalysis ? "Limited Evidence" : "Not Enough Evidence",
                        confidence: "Low",
                        evidenceSources: ["GitHub Repositories"],
                        supportingEvidence: [
                            `Observed in GitHub repository language byte counts for @${github.profile.username}.`,
                        ],
                    });
                }
            }
        }
        // 3. Ensure LinkedIn self-listed skills are represented without duplicating
        if (linkedin) {
            for (const skillName of linkedin.skills) {
                const key = skillName.trim().toLowerCase();
                const existing = skillMap.get(key);
                if (existing) {
                    if (!existing.evidenceSources.includes("LinkedIn Profile")) {
                        existing.evidenceSources.push("LinkedIn Profile");
                    }
                }
                else {
                    skillMap.set(key, {
                        name: skillName,
                        category: "Development Tools",
                        assessmentLevel: "Not Enough Evidence",
                        confidence: "Low",
                        evidenceSources: ["LinkedIn Profile"],
                        supportingEvidence: [
                            "Listed in user-provided LinkedIn skills (unverified).",
                        ],
                    });
                }
            }
        }
        return Array.from(skillMap.values());
    }
    buildUnifiedProjects(github, linkedin, aiAnalysis) {
        const projects = [];
        const aiProjectMap = new Map((aiAnalysis?.projectAnalysis ?? []).map((p) => [
            p.name.trim().toLowerCase(),
            p,
        ]));
        const githubUrls = new Set();
        if (github) {
            for (const repo of github.repositories) {
                githubUrls.add(repo.htmlUrl.toLowerCase());
                const aiMatch = aiProjectMap.get(repo.name.trim().toLowerCase());
                projects.push({
                    id: `gh-${repo.id}`,
                    name: repo.name,
                    description: repo.description,
                    technologies: Array.from(new Set([repo.language, ...repo.topics, ...(aiMatch?.technologiesUsed ?? [])].filter((v) => Boolean(v)))),
                    sourcePlatform: "github",
                    githubUrl: repo.htmlUrl,
                    liveUrl: repo.homepage,
                    stars: repo.stargazersCount,
                    forks: repo.forksCount,
                    complexityAssessment: aiMatch?.technicalComplexity ?? null,
                    evidence: aiMatch?.evidence ?? [
                        `GitHub public repository (${repo.fork ? "forked" : "original"}).`,
                    ],
                });
            }
        }
        if (linkedin) {
            for (let idx = 0; idx < linkedin.additional.projects.length; idx += 1) {
                const rawProject = linkedin.additional.projects[idx];
                // Only treat as duplicate if LinkedIn project text explicitly references a GitHub repo URL already included
                const referencesExistingGitHub = Array.from(githubUrls).some((url) => rawProject.toLowerCase().includes(url));
                if (referencesExistingGitHub) {
                    continue;
                }
                projects.push({
                    id: `li-proj-${idx}`,
                    name: rawProject,
                    description: null,
                    technologies: [],
                    sourcePlatform: "linkedin",
                    githubUrl: null,
                    liveUrl: null,
                    stars: null,
                    forks: null,
                    complexityAssessment: null,
                    evidence: ["Listed in user-provided LinkedIn projects."],
                });
            }
        }
        return projects;
    }
    buildTimeline(linkedin, aiAnalysis) {
        if (!linkedin)
            return [];
        const roleTechMap = new Map((aiAnalysis?.experienceAnalysis.technologiesByRole ?? []).map((item) => [
            item.role.trim().toLowerCase(),
            item.technologies,
        ]));
        const entries = [];
        linkedin.experience.forEach((exp, idx) => {
            const sortTs = (exp.isCurrent ? Date.now() : parseDateMs(exp.endDate)) ??
                parseDateMs(exp.startDate) ??
                0;
            entries.push({
                id: `exp-${idx}`,
                kind: "employment",
                title: exp.jobTitle ?? "Role not specified",
                organization: exp.companyName ?? "Organization not specified",
                startDate: exp.startDate ?? null,
                endDate: exp.isCurrent ? "Present" : (exp.endDate ?? null),
                isCurrent: Boolean(exp.isCurrent),
                durationLabel: computeDurationLabel(exp.startDate, exp.endDate, Boolean(exp.isCurrent)),
                description: exp.description ?? null,
                associatedTechnologies: roleTechMap.get((exp.jobTitle ?? "").trim().toLowerCase()) ?? [],
                sortTimestamp: sortTs,
            });
        });
        linkedin.education.forEach((edu, idx) => {
            const sortTs = parseDateMs(edu.endYear) ?? parseDateMs(edu.startYear) ?? 0;
            const title = [edu.degree, edu.fieldOfStudy].filter(Boolean).join(", ") ||
                "Education";
            entries.push({
                id: `edu-${idx}`,
                kind: "education",
                title,
                organization: edu.institutionName ?? "Institution not specified",
                startDate: edu.startYear ?? null,
                endDate: edu.endYear ?? null,
                isCurrent: false,
                durationLabel: computeDurationLabel(edu.startYear, edu.endYear, false),
                description: edu.description ?? null,
                associatedTechnologies: [],
                sortTimestamp: sortTs,
            });
        });
        return entries.sort((a, b) => b.sortTimestamp - a.sortTimestamp);
    }
    computeTotalExperience(timeline) {
        let totalMonths = 0;
        let count = 0;
        for (const item of timeline) {
            if (item.kind !== "employment")
                continue;
            const startMs = parseDateMs(item.startDate);
            if (startMs === null)
                continue;
            const endMs = item.isCurrent ? Date.now() : parseDateMs(item.endDate);
            if (endMs === null || endMs < startMs)
                continue;
            totalMonths += Math.max(1, Math.round((endMs - startMs) / (1000 * 60 * 60 * 24 * 30.4375)));
            count += 1;
        }
        if (count === 0 || totalMonths === 0)
            return null;
        const years = Math.floor(totalMonths / 12);
        const months = totalMonths % 12;
        if (years === 0)
            return `${months} mo${months === 1 ? "" : "s"}`;
        if (months === 0)
            return `${years} yr${years === 1 ? "" : "s"}`;
        return `${years} yr${years === 1 ? "" : "s"} ${months} mo${months === 1 ? "" : "s"}`;
    }
    buildSourcesList(github, linkedin, aiAnalysis) {
        const sources = [];
        sources.push(github
            ? {
                category: "Developer Profile & Repositories",
                platform: "GitHub",
                url: github.profile.profileUrl,
                importMethod: "GitHub REST API",
                availability: github.repositories.length > 0 ? "available" : "partial",
                trustLevel: "retrieved_source",
            }
            : {
                category: "Developer Profile & Repositories",
                platform: "GitHub",
                url: null,
                importMethod: "Not provided",
                availability: "unavailable",
                trustLevel: "unavailable",
            });
        if (linkedin) {
            const isOAuth = linkedin.meta.source === "linkedin_oauth";
            sources.push({
                category: "Professional History, Education & Skills",
                platform: "LinkedIn",
                url: linkedin.basic.profileUrl,
                importMethod: isOAuth
                    ? "Official LinkedIn OAuth"
                    : linkedin.meta.source === "pdf_upload"
                        ? "User-Provided PDF Export"
                        : "User-Provided Manual Input",
                availability: linkedin.experience.length > 0 || linkedin.education.length > 0
                    ? "available"
                    : "partial",
                trustLevel: isOAuth ? "retrieved_source" : "user_provided",
            });
        }
        else {
            sources.push({
                category: "Professional History, Education & Skills",
                platform: "LinkedIn",
                url: null,
                importMethod: "Not provided",
                availability: "unavailable",
                trustLevel: "unavailable",
            });
        }
        sources.push(aiAnalysis
            ? {
                category: "Skills Assessment & Career Intelligence",
                platform: `${aiAnalysis.meta.provider} (${aiAnalysis.meta.model})`,
                url: null,
                importMethod: "Structured AI Evaluation",
                availability: "available",
                trustLevel: "ai_interpreted",
            }
            : {
                category: "Skills Assessment & Career Intelligence",
                platform: "ProfileScope AI",
                url: null,
                importMethod: "Not generated",
                availability: "unavailable",
                trustLevel: "unavailable",
            });
        return sources;
    }
}
export const unifiedReportService = new UnifiedReportService();
