"use client";

import { useState } from "react";
import { Check, Plus, Trash2 } from "lucide-react";
import type {
  LinkedInCertification,
  LinkedInEducation,
  LinkedInExperience,
  NormalizedLinkedInProfile,
} from "@/types/linkedin";

interface LinkedInProfileEditorProps {
  initialProfile: NormalizedLinkedInProfile;
  onConfirm: (updatedProfile: NormalizedLinkedInProfile) => void;
  onCancel: () => void;
}

export function LinkedInProfileEditor({
  initialProfile,
  onConfirm,
  onCancel,
}: LinkedInProfileEditorProps) {
  const [profile, setProfile] =
    useState<NormalizedLinkedInProfile>(initialProfile);
  const [skillsInput, setSkillsInput] = useState(
    initialProfile.skills.join(", "),
  );
  const [languagesInput, setLanguagesInput] = useState(
    initialProfile.additional.languages.join(", "),
  );
  const [projectsInput, setProjectsInput] = useState(
    initialProfile.additional.projects.join(", "),
  );

  const updateBasic = (
    field: keyof NormalizedLinkedInProfile["basic"],
    value: string,
  ) => {
    setProfile((prev) => ({
      ...prev,
      basic: {
        ...prev.basic,
        [field]: value.trim().length > 0 ? value : null,
      },
    }));
  };

  const updateExperience = (
    index: number,
    patch: Partial<LinkedInExperience>,
  ) => {
    setProfile((prev) => ({
      ...prev,
      experience: prev.experience.map((item, i) =>
        i === index ? { ...item, ...patch } : item,
      ),
    }));
  };

  const updateEducation = (
    index: number,
    patch: Partial<LinkedInEducation>,
  ) => {
    setProfile((prev) => ({
      ...prev,
      education: prev.education.map((item, i) =>
        i === index ? { ...item, ...patch } : item,
      ),
    }));
  };

  const updateCertification = (
    index: number,
    patch: Partial<LinkedInCertification>,
  ) => {
    setProfile((prev) => ({
      ...prev,
      certifications: prev.certifications.map((item, i) =>
        i === index ? { ...item, ...patch } : item,
      ),
    }));
  };

  const handleConfirm = () => {
    const splitCsv = (raw: string) =>
      raw
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);

    onConfirm({
      ...profile,
      skills: splitCsv(skillsInput),
      additional: {
        ...profile.additional,
        languages: splitCsv(languagesInput),
        projects: splitCsv(projectsInput),
      },
    });
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border-subtle)] pb-4">
        <div>
          <h2 className="text-lg font-semibold text-[var(--text-primary)]">
            Review & Edit Imported Profile
          </h2>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">
            Correct any extracted fields or add missing details before confirming.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 py-2 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
          >
            Start Over
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent-mint)] px-4 py-2 text-xs font-semibold text-[var(--accent-ink)] hover:opacity-90 cursor-pointer"
          >
            <Check className="h-3.5 w-3.5" />
            <span>Confirm & View Profile</span>
          </button>
        </div>
      </div>

      {profile.meta.warnings.length > 0 ? (
        <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-xs text-amber-800 dark:text-amber-300">
          <p className="font-medium">Extraction Notes:</p>
          <ul className="mt-1.5 space-y-1">
            {profile.meta.warnings.map((w) => (
              <li key={w}>• {w}</li>
            ))}
          </ul>
        </div>
      ) : null}

      {/* Basic Information */}
      <section className="space-y-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
        <h3 className="text-sm font-semibold text-[var(--text-primary)]">
          Basic Information
        </h3>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs text-[var(--text-secondary)]">
              Full Name
            </label>
            <input
              type="text"
              value={profile.basic.fullName ?? ""}
              onChange={(e) => updateBasic("fullName", e.target.value)}
              className="h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-xs text-[var(--text-primary)]"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-[var(--text-secondary)]">
              Headline
            </label>
            <input
              type="text"
              value={profile.basic.headline ?? ""}
              onChange={(e) => updateBasic("headline", e.target.value)}
              className="h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-xs text-[var(--text-primary)]"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-[var(--text-secondary)]">
              Profile URL
            </label>
            <input
              type="url"
              value={profile.basic.profileUrl ?? ""}
              onChange={(e) => updateBasic("profileUrl", e.target.value)}
              className="h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-xs text-[var(--text-primary)]"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-[var(--text-secondary)]">
              Location
            </label>
            <input
              type="text"
              value={profile.basic.location ?? ""}
              onChange={(e) => updateBasic("location", e.target.value)}
              className="h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-xs text-[var(--text-primary)]"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-[var(--text-secondary)]">
              Current Position
            </label>
            <input
              type="text"
              value={profile.basic.currentPosition ?? ""}
              onChange={(e) => updateBasic("currentPosition", e.target.value)}
              className="h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-xs text-[var(--text-primary)]"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-[var(--text-secondary)]">
              Current Company
            </label>
            <input
              type="text"
              value={profile.basic.currentCompany ?? ""}
              onChange={(e) => updateBasic("currentCompany", e.target.value)}
              className="h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-xs text-[var(--text-primary)]"
            />
          </div>
        </div>
        <div>
          <label className="mb-1 block text-xs text-[var(--text-secondary)]">
            About / Summary
          </label>
          <textarea
            rows={3}
            value={profile.basic.about ?? ""}
            onChange={(e) => updateBasic("about", e.target.value)}
            className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 text-xs text-[var(--text-primary)]"
          />
        </div>
      </section>

      {/* Experience */}
      <section className="space-y-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-[var(--text-primary)]">Experience</h3>
          <button
            type="button"
            onClick={() =>
              setProfile((prev) => ({
                ...prev,
                experience: [
                  ...prev.experience,
                  {
                    jobTitle: "",
                    companyName: "",
                    startDate: "",
                    endDate: "",
                    isCurrent: false,
                    description: "",
                  },
                ],
              }))
            }
            className="inline-flex items-center gap-1 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-1 text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add Role</span>
          </button>
        </div>

        {profile.experience.length === 0 ? (
          <p className="text-xs text-[var(--text-muted)]">
            No experience entries extracted yet. Click &ldquo;Add Role&rdquo; to
            add one.
          </p>
        ) : (
          <div className="space-y-3">
            {profile.experience.map((exp, idx) => (
              <div
                key={idx}
                className="space-y-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4"
              >
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <input
                    type="text"
                    placeholder="Job Title"
                    value={exp.jobTitle ?? ""}
                    onChange={(e) =>
                      updateExperience(idx, { jobTitle: e.target.value })
                    }
                    className="h-9 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-xs text-[var(--text-primary)]"
                  />
                  <input
                    type="text"
                    placeholder="Company Name"
                    value={exp.companyName ?? ""}
                    onChange={(e) =>
                      updateExperience(idx, { companyName: e.target.value })
                    }
                    className="h-9 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-xs text-[var(--text-primary)]"
                  />
                  <input
                    type="text"
                    placeholder="Start Date (e.g. Jan 2021)"
                    value={exp.startDate ?? ""}
                    onChange={(e) =>
                      updateExperience(idx, { startDate: e.target.value })
                    }
                    className="h-9 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-xs text-[var(--text-primary)]"
                  />
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      placeholder="End Date"
                      disabled={Boolean(exp.isCurrent)}
                      value={exp.isCurrent ? "Present" : (exp.endDate ?? "")}
                      onChange={(e) =>
                        updateExperience(idx, { endDate: e.target.value })
                      }
                      className="h-9 flex-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-xs text-[var(--text-primary)] disabled:opacity-50"
                    />
                    <label className="flex items-center gap-1.5 text-[11px] text-[var(--text-secondary)]">
                      <input
                        type="checkbox"
                        checked={Boolean(exp.isCurrent)}
                        onChange={(e) =>
                          updateExperience(idx, { isCurrent: e.target.checked })
                        }
                      />
                      Current
                    </label>
                    <button
                      type="button"
                      onClick={() =>
                        setProfile((prev) => ({
                          ...prev,
                          experience: prev.experience.filter(
                            (_, i) => i !== idx,
                          ),
                        }))
                      }
                      aria-label="Remove experience"
                      className="p-1.5 text-[var(--text-muted)] hover:text-red-600 dark:text-red-400 cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
                <textarea
                  rows={2}
                  placeholder="Role description..."
                  value={exp.description ?? ""}
                  onChange={(e) =>
                    updateExperience(idx, { description: e.target.value })
                  }
                  className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2.5 text-xs text-[var(--text-primary)]"
                />
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Education */}
      <section className="space-y-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-[var(--text-primary)]">Education</h3>
          <button
            type="button"
            onClick={() =>
              setProfile((prev) => ({
                ...prev,
                education: [
                  ...prev.education,
                  {
                    institutionName: "",
                    degree: "",
                    fieldOfStudy: "",
                    startYear: "",
                    endYear: "",
                  },
                ],
              }))
            }
            className="inline-flex items-center gap-1 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-1 text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add Education</span>
          </button>
        </div>

        <div className="space-y-3">
          {profile.education.map((edu, idx) => (
            <div
              key={idx}
              className="grid grid-cols-1 gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4 sm:grid-cols-5"
            >
              <input
                type="text"
                placeholder="Institution"
                value={edu.institutionName ?? ""}
                onChange={(e) =>
                  updateEducation(idx, { institutionName: e.target.value })
                }
                className="h-9 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-xs text-[var(--text-primary)] sm:col-span-2"
              />
              <input
                type="text"
                placeholder="Degree"
                value={edu.degree ?? ""}
                onChange={(e) =>
                  updateEducation(idx, { degree: e.target.value })
                }
                className="h-9 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-xs text-[var(--text-primary)]"
              />
              <input
                type="text"
                placeholder="Field of Study"
                value={edu.fieldOfStudy ?? ""}
                onChange={(e) =>
                  updateEducation(idx, { fieldOfStudy: e.target.value })
                }
                className="h-9 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-xs text-[var(--text-primary)]"
              />
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  placeholder="Years"
                  value={
                    edu.startYear || edu.endYear
                      ? `${edu.startYear ?? ""}${edu.endYear ? `-${edu.endYear}` : ""}`
                      : ""
                  }
                  onChange={(e) => {
                    const [start, end] = e.target.value.split("-");
                    updateEducation(idx, {
                      startYear: start?.trim() ?? null,
                      endYear: end?.trim() ?? null,
                    });
                  }}
                  className="h-9 flex-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-xs text-[var(--text-primary)]"
                />
                <button
                  type="button"
                  onClick={() =>
                    setProfile((prev) => ({
                      ...prev,
                      education: prev.education.filter((_, i) => i !== idx),
                    }))
                  }
                  aria-label="Remove education"
                  className="p-1.5 text-[var(--text-muted)] hover:text-red-600 dark:text-red-400 cursor-pointer"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Skills, Certifications & Additional */}
      <section className="space-y-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
        <h3 className="text-sm font-semibold text-[var(--text-primary)]">
          Skills, Certifications & Additional Info
        </h3>

        <div>
          <label className="mb-1 block text-xs text-[var(--text-secondary)]">
            Skills (comma-separated)
          </label>
          <input
            type="text"
            value={skillsInput}
            onChange={(e) => setSkillsInput(e.target.value)}
            className="h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-xs text-[var(--text-primary)]"
          />
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs text-[var(--text-secondary)]">Certifications</span>
            <button
              type="button"
              onClick={() =>
                setProfile((prev) => ({
                  ...prev,
                  certifications: [
                    ...prev.certifications,
                    { name: "", issuingOrganization: "", issueDate: "" },
                  ],
                }))
              }
              className="inline-flex items-center gap-1 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 py-1 text-[11px] text-[var(--text-secondary)] cursor-pointer"
            >
              <Plus className="h-3 w-3" />
              <span>Add Certification</span>
            </button>
          </div>
          {profile.certifications.map((cert, idx) => (
            <div key={idx} className="grid grid-cols-1 gap-2 sm:grid-cols-3">
              <input
                type="text"
                placeholder="Certification Name"
                value={cert.name ?? ""}
                onChange={(e) =>
                  updateCertification(idx, { name: e.target.value })
                }
                className="h-9 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-xs text-[var(--text-primary)]"
              />
              <input
                type="text"
                placeholder="Issuing Organization"
                value={cert.issuingOrganization ?? ""}
                onChange={(e) =>
                  updateCertification(idx, {
                    issuingOrganization: e.target.value,
                  })
                }
                className="h-9 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-xs text-[var(--text-primary)]"
              />
              <input
                type="text"
                placeholder="Issue Date"
                value={cert.issueDate ?? ""}
                onChange={(e) =>
                  updateCertification(idx, { issueDate: e.target.value })
                }
                className="h-9 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-xs text-[var(--text-primary)]"
              />
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs text-[var(--text-secondary)]">
              Languages (comma-separated)
            </label>
            <input
              type="text"
              value={languagesInput}
              onChange={(e) => setLanguagesInput(e.target.value)}
              className="h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-xs text-[var(--text-primary)]"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-[var(--text-secondary)]">
              Projects (comma-separated)
            </label>
            <input
              type="text"
              value={projectsInput}
              onChange={(e) => setProjectsInput(e.target.value)}
              className="h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-xs text-[var(--text-primary)]"
            />
          </div>
        </div>
      </section>
    </div>
  );
}
