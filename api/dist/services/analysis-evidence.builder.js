const MAX_REPOS_FOR_PROMPT = 12;
const MAX_EVENTS_FOR_PROMPT = 12;
function truncate(text, maxLen) {
    if (!text)
        return null;
    const trimmed = text.trim();
    if (!trimmed)
        return null;
    return trimmed.length > maxLen ? `${trimmed.slice(0, maxLen)}...` : trimmed;
}
export function buildAnalysisEvidence(input) {
    const githubAvailable = Boolean(input.github);
    const linkedinAvailable = Boolean(input.linkedin);
    const mode = githubAvailable && linkedinAvailable
        ? "combined"
        : githubAvailable
            ? "github_only"
            : "linkedin_only";
    const verifiedSources = [];
    const userProvidedSources = [];
    const missingInformation = [];
    const compactPayload = { mode };
    if (input.github) {
        verifiedSources.push(`GitHub Public Profile (@${input.github.profile.username})`);
        const allRepos = input.github.repositories;
        const originalRepos = allRepos.filter((r) => !r.fork);
        const forkedRepos = allRepos.filter((r) => r.fork);
        // Prioritize non-forked, non-archived, starred, recently updated repos
        const prioritizedRepos = [...allRepos]
            .sort((a, b) => {
            if (a.fork !== b.fork)
                return a.fork ? 1 : -1;
            if (a.archived !== b.archived)
                return a.archived ? 1 : -1;
            if (b.stargazersCount !== a.stargazersCount) {
                return b.stargazersCount - a.stargazersCount;
            }
            return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
        })
            .slice(0, MAX_REPOS_FOR_PROMPT)
            .map((r) => ({
            name: r.name,
            description: truncate(r.description, 200),
            language: r.language,
            stars: r.stargazersCount,
            forks: r.forksCount,
            topics: r.topics.slice(0, 6),
            fork: r.fork,
            archived: r.archived,
            updatedAt: r.updatedAt,
        }));
        if (allRepos.length === 0) {
            missingInformation.push("No public GitHub repositories available.");
        }
        else {
            verifiedSources.push(`GitHub Public Repositories (${prioritizedRepos.length} prioritized of ${allRepos.length} analyzed)`);
        }
        const langEntries = Object.entries(input.github.languages.totalBytes);
        if (langEntries.length === 0) {
            missingInformation.push("No GitHub repository language byte counts available.");
        }
        const recentEvents = input.github.recentEvents.slice(0, MAX_EVENTS_FOR_PROMPT);
        if (recentEvents.length === 0) {
            missingInformation.push("No recent public GitHub events available.");
        }
        compactPayload.github = {
            profile: {
                username: input.github.profile.username,
                name: input.github.profile.name,
                bio: truncate(input.github.profile.bio, 300),
                company: input.github.profile.company,
                location: input.github.profile.location,
                followers: input.github.profile.followers,
                following: input.github.profile.following,
                publicRepos: input.github.profile.publicRepos,
            },
            repositorySummary: {
                analyzedCount: allRepos.length,
                originalCount: originalRepos.length,
                forkedCount: forkedRepos.length,
                totalStars: allRepos.reduce((sum, r) => sum + r.stargazersCount, 0),
                totalForks: allRepos.reduce((sum, r) => sum + r.forksCount, 0),
            },
            prioritizedRepositories: prioritizedRepos,
            languageBytes: input.github.languages.totalBytes,
            recentEvents,
        };
    }
    else {
        missingInformation.push("GitHub profile data was not provided.");
    }
    if (input.linkedin) {
        const li = input.linkedin;
        const sourceLabel = li.meta.source === "linkedin_oauth"
            ? "Official LinkedIn OAuth (Basic Identity)"
            : li.meta.source === "pdf_upload"
                ? "User-Provided LinkedIn PDF Export"
                : "User-Provided Manual LinkedIn Entry";
        if (li.meta.source === "linkedin_oauth") {
            verifiedSources.push(sourceLabel);
        }
        else {
            userProvidedSources.push(sourceLabel);
        }
        if (li.experience.length === 0) {
            missingInformation.push("LinkedIn work experience entries are unavailable.");
        }
        if (li.education.length === 0) {
            missingInformation.push("LinkedIn education entries are unavailable.");
        }
        if (li.skills.length === 0) {
            missingInformation.push("LinkedIn skills list is unavailable.");
        }
        compactPayload.linkedin = {
            source: li.meta.source,
            basic: {
                fullName: li.basic.fullName,
                headline: truncate(li.basic.headline, 200),
                location: li.basic.location,
                currentPosition: li.basic.currentPosition,
                currentCompany: li.basic.currentCompany,
                about: truncate(li.basic.about, 500),
            },
            experience: li.experience.slice(0, 10).map((e) => ({
                jobTitle: e.jobTitle,
                companyName: e.companyName,
                startDate: e.startDate,
                endDate: e.endDate,
                isCurrent: e.isCurrent,
                description: truncate(e.description, 260),
            })),
            education: li.education.slice(0, 5),
            skills: li.skills.slice(0, 30),
            certifications: li.certifications.slice(0, 10),
            additional: {
                languages: li.additional.languages.slice(0, 10),
                projects: li.additional.projects.slice(0, 8),
                awards: li.additional.awards.slice(0, 6),
            },
        };
    }
    else {
        missingInformation.push("LinkedIn profile data was not provided.");
    }
    return {
        mode,
        githubAvailable,
        linkedinAvailable,
        verifiedSources,
        userProvidedSources,
        missingInformation,
        compactPayload,
    };
}
