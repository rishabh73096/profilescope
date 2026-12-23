const SECTION_HEADINGS = {
    contact: "contact",
    "top skills": "skills",
    skills: "skills",
    languages: "languages",
    certifications: "certifications",
    "licenses & certifications": "certifications",
    "honors-awards": "awards",
    awards: "awards",
    summary: "summary",
    about: "summary",
    experience: "experience",
    education: "education",
    projects: "projects",
    publications: "publications",
    courses: "courses",
    volunteer: "volunteer",
    "volunteer experience": "volunteer",
    recommendations: "recommendations",
};
const DATE_RANGE_REGEX = /([A-Z][a-z]{2,8}\s+\d{4}|\d{4})\s*[-–—]\s*(Present|[A-Z][a-z]{2,8}\s+\d{4}|\d{4})/i;
const YEAR_RANGE_REGEX = /(\d{4})\s*[-–—]\s*(Present|\d{4})/i;
function splitCleanLines(rawText) {
    return rawText
        .replace(/\r\n/g, "\n")
        .split("\n")
        .map((line) => line.replace(/\u00a0/g, " ").trim())
        .filter((line) => line.length > 0 && !/^Page \d+ of \d+$/i.test(line));
}
function parseExperienceLines(lines) {
    if (lines.length === 0)
        return [];
    const entries = [];
    let current = null;
    let pendingCompany = null;
    for (let i = 0; i < lines.length; i += 1) {
        const line = lines[i];
        const dateMatch = line.match(DATE_RANGE_REGEX);
        if (dateMatch) {
            const startDate = dateMatch[1].trim();
            const rawEnd = dateMatch[2].trim();
            const isCurrent = /^present$/i.test(rawEnd);
            // Look back 1-2 lines for job title and company
            const prev1 = i >= 1 ? lines[i - 1] : null;
            const prev2 = i >= 2 ? lines[i - 2] : null;
            if (current) {
                entries.push(current);
            }
            const jobTitle = prev1 && !DATE_RANGE_REGEX.test(prev1) ? prev1 : null;
            const companyName = pendingCompany ??
                (prev2 && !DATE_RANGE_REGEX.test(prev2) ? prev2 : null);
            current = {
                jobTitle,
                companyName,
                employmentType: null,
                location: null,
                startDate,
                endDate: isCurrent ? null : rawEnd,
                isCurrent,
                description: null,
            };
            pendingCompany = null;
        }
        else if (current) {
            // Check if next line has a date range (meaning this line might be a new title/company)
            const nextHasDate = i + 1 < lines.length && DATE_RANGE_REGEX.test(lines[i + 1]);
            const twoAheadHasDate = i + 2 < lines.length && DATE_RANGE_REGEX.test(lines[i + 2]);
            if (nextHasDate || twoAheadHasDate) {
                if (twoAheadHasDate) {
                    pendingCompany = line;
                }
                continue;
            }
            // Append to description
            current.description = current.description
                ? `${current.description}\n${line}`
                : line;
        }
    }
    if (current) {
        entries.push(current);
    }
    return entries;
}
function parseEducationLines(lines) {
    if (lines.length === 0)
        return [];
    const entries = [];
    for (let i = 0; i < lines.length; i += 1) {
        const line = lines[i];
        const yearMatch = line.match(YEAR_RANGE_REGEX);
        if (yearMatch) {
            const prevLine = i >= 1 ? lines[i - 1] : null;
            const prevTwoLine = i >= 2 ? lines[i - 2] : null;
            const degreeAndField = prevLine && !YEAR_RANGE_REGEX.test(prevLine) ? prevLine : null;
            const institution = prevTwoLine && !YEAR_RANGE_REGEX.test(prevTwoLine)
                ? prevTwoLine
                : degreeAndField;
            const [degree, fieldOfStudy] = degreeAndField && degreeAndField !== institution
                ? degreeAndField.split(",").map((s) => s.trim())
                : [null, null];
            entries.push({
                institutionName: institution ?? null,
                degree: degree || null,
                fieldOfStudy: fieldOfStudy || null,
                startYear: yearMatch[1],
                endYear: /^present$/i.test(yearMatch[2]) ? null : yearMatch[2],
                description: null,
            });
        }
    }
    // Fallback: if no year range found but lines exist, record first line as institution
    if (entries.length === 0 && lines.length > 0) {
        entries.push({
            institutionName: lines[0],
            degree: lines[1] ?? null,
            fieldOfStudy: null,
            startYear: null,
            endYear: null,
            description: null,
        });
    }
    return entries;
}
function parseCertificationLines(lines) {
    return lines
        .filter((line) => line.length > 1)
        .map((line) => ({
        name: line,
        issuingOrganization: null,
        issueDate: null,
        expirationDate: null,
        credentialUrl: null,
    }));
}
export function parseLinkedInPdfText(rawText, profileUrlHint) {
    const lines = splitCleanLines(rawText);
    const buckets = new Map();
    const headerLines = [];
    let currentSection = null;
    for (const line of lines) {
        const normalizedHeading = line.toLowerCase().replace(/:$/, "").trim();
        const matchedSection = SECTION_HEADINGS[normalizedHeading];
        if (matchedSection) {
            currentSection = matchedSection;
            if (!buckets.has(matchedSection)) {
                buckets.set(matchedSection, []);
            }
            continue;
        }
        if (currentSection) {
            buckets.get(currentSection)?.push(line);
        }
        else {
            headerLines.push(line);
        }
    }
    // Extract LinkedIn URL if present in text
    const urlMatch = rawText.match(/https?:\/\/(?:www\.)?linkedin\.com\/in\/[a-zA-Z0-9-_%]+/i);
    const detectedProfileUrl = urlMatch?.[0] ?? profileUrlHint ?? null;
    const fullName = headerLines[0] ?? null;
    const headline = headerLines[1] ?? null;
    const location = headerLines.find((l, idx) => idx >= 2 &&
        !l.includes("@") &&
        !l.includes("http") &&
        l.length <= 60) ?? null;
    const summaryLines = buckets.get("summary") ?? [];
    const about = summaryLines.length > 0 ? summaryLines.join("\n") : null;
    const experience = parseExperienceLines(buckets.get("experience") ?? []);
    const education = parseEducationLines(buckets.get("education") ?? []);
    const skills = (buckets.get("skills") ?? []).flatMap((line) => line
        .split(/[•·,|]/)
        .map((s) => s.trim())
        .filter((s) => s.length > 0 && s.length <= 60));
    const certifications = parseCertificationLines(buckets.get("certifications") ?? []);
    const currentExp = experience.find((exp) => exp.isCurrent) ?? experience[0] ?? null;
    const warnings = [];
    if (!fullName) {
        warnings.push("Could not confidently detect full name from the PDF.");
    }
    if (experience.length === 0) {
        warnings.push("No structured work experience entries were detected; you can add or edit them below.");
    }
    return {
        basic: {
            fullName,
            headline,
            profileUrl: detectedProfileUrl,
            profileImage: null,
            location,
            about,
            currentCompany: currentExp?.companyName ?? null,
            currentPosition: currentExp?.jobTitle ?? null,
        },
        experience,
        education,
        skills: Array.from(new Set(skills)),
        certifications,
        additional: {
            languages: buckets.get("languages") ?? [],
            volunteerExperience: buckets.get("volunteer") ?? [],
            projects: buckets.get("projects") ?? [],
            publications: buckets.get("publications") ?? [],
            courses: buckets.get("courses") ?? [],
            awards: buckets.get("awards") ?? [],
            recommendations: buckets.get("recommendations") ?? [],
        },
        meta: {
            source: "pdf_upload",
            importedAt: new Date().toISOString(),
            consentConfirmed: true,
            warnings,
        },
    };
}
