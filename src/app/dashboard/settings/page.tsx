"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Loader2,
  LogOut,
  Trash2,
} from "lucide-react";
import { useAuth } from "@/components/auth/AuthProvider";
import { LogoutConfirmModal } from "@/components/auth/LogoutConfirmModal";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import {
  AuthApiError,
  changeUserPassword,
  deleteUserAccount,
  logoutAllSessions,
  updateUserProfile,
} from "@/lib/auth/api";

export default function AccountSettingsPage() {
  const router = useRouter();
  const { user, isLoading, setUser, logout } = useAuth();

  const [name, setName] = useState<string | null>(null);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [profileMsg, setProfileMsg] = useState<string | null>(null);
  const [profileErr, setProfileErr] = useState<string | null>(null);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [pwMsg, setPwMsg] = useState<string | null>(null);
  const [pwErr, setPwErr] = useState<string | null>(null);

  const [deleteConfirmText, setDeleteConfirmText] = useState("");
  const [deleteErr, setDeleteErr] = useState<string | null>(null);
  const [logoutModalOpen, setLogoutModalOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  useEffect(() => {
    if (isLoading) return;
    if (!user) {
      router.replace("/login?next=/dashboard/settings");
    }
  }, [isLoading, user, router]);

  const effectiveName = name ?? user?.name ?? "";
  const effectiveAvatarUrl = avatarUrl ?? user?.avatarUrl ?? "";

  const handleProfileSave = async (e: FormEvent) => {
    e.preventDefault();
    setProfileMsg(null);
    setProfileErr(null);
    try {
      const updated = await updateUserProfile({
        name: effectiveName,
        avatarUrl: effectiveAvatarUrl.trim() || null,
      });
      setUser(updated);
      setProfileMsg("Profile settings updated.");
    } catch (err) {
      setProfileErr(
        err instanceof AuthApiError ? err.message : "Failed to update profile.",
      );
    }
  };

  const handlePasswordChange = async (e: FormEvent) => {
    e.preventDefault();
    setPwMsg(null);
    setPwErr(null);
    try {
      await changeUserPassword({
        currentPassword,
        newPassword,
        confirmPassword,
      });
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setPwMsg("Password updated successfully.");
    } catch (err) {
      setPwErr(
        err instanceof AuthApiError ? err.message : "Failed to update password.",
      );
    }
  };

  const handleDeleteAccount = async () => {
    setDeleteErr(null);
    if (deleteConfirmText !== "DELETE") {
      setDeleteErr('Type "DELETE" to confirm permanent account deletion.');
      return;
    }
    try {
      await deleteUserAccount();
      setUser(null);
      router.push("/");
    } catch (err) {
      setDeleteErr(
        err instanceof AuthApiError ? err.message : "Failed to delete account.",
      );
    }
  };

  if (isLoading || !user) {
    return (
      <div className="flex min-h-screen flex-col bg-[var(--bg-canvas)]">
        <Navbar />
        <main className="flex flex-1 items-center justify-center">
          <Loader2 className="h-7 w-7 animate-spin text-[var(--accent-text)]" />
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-[var(--bg-canvas)]">
      <Navbar />
      <main className="mx-auto w-full max-w-7xl flex-1 space-y-10 px-4 py-10 sm:px-6 lg:px-8">
        <div>
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-1.5 text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Dashboard</span>
          </Link>
          <h1 className="mt-3 text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
            Account Settings
          </h1>
        </div>

        {/* Profile Settings */}
        <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
          <h2 className="text-base font-semibold text-[var(--text-primary)]">
            Profile Settings
          </h2>
          <form onSubmit={handleProfileSave} className="mt-4 space-y-4">
            <div>
              <label className="mb-1 block text-xs text-[var(--text-secondary)]">Email</label>
              <input
                type="email"
                disabled
                value={user.email}
                className="h-10 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-sm text-[var(--text-secondary)]"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-[var(--text-secondary)]">
                Full Name
              </label>
              <input
                type="text"
                value={effectiveName}
                onChange={(e) => setName(e.target.value)}
                className="h-10 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-sm text-[var(--text-primary)]"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-[var(--text-secondary)]">
                Avatar URL (optional)
              </label>
              <input
                type="url"
                value={effectiveAvatarUrl}
                onChange={(e) => setAvatarUrl(e.target.value)}
                placeholder="https://..."
                className="h-10 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-sm text-[var(--text-primary)]"
              />
            </div>

            {profileErr ? (
              <p className="flex items-center gap-1.5 text-xs text-red-700 dark:text-red-300">
                <AlertCircle className="h-3.5 w-3.5" />
                {profileErr}
              </p>
            ) : null}
            {profileMsg ? (
              <p className="flex items-center gap-1.5 text-xs text-emerald-800 dark:text-emerald-300">
                <CheckCircle2 className="h-3.5 w-3.5" />
                {profileMsg}
              </p>
            ) : null}

            <button
              type="submit"
              className="rounded-lg bg-[var(--accent-mint)] px-4 py-2 text-xs font-semibold text-[var(--accent-ink)] hover:opacity-90 cursor-pointer"
            >
              Save Profile Settings
            </button>
          </form>
        </section>

        {/* Security */}
        <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
          <h2 className="text-base font-semibold text-[var(--text-primary)]">
            Account Security
          </h2>
          <form onSubmit={handlePasswordChange} className="mt-4 space-y-3">
            <input
              type="password"
              placeholder="Current Password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="h-10 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-sm text-[var(--text-primary)]"
            />
            <input
              type="password"
              placeholder="New Password (min 8 characters)"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="h-10 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-sm text-[var(--text-primary)]"
            />
            <input
              type="password"
              placeholder="Confirm New Password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="h-10 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-sm text-[var(--text-primary)]"
            />

            {pwErr ? (
              <p className="text-xs text-red-700 dark:text-red-300">{pwErr}</p>
            ) : null}
            {pwMsg ? (
              <p className="text-xs text-emerald-800 dark:text-emerald-300">{pwMsg}</p>
            ) : null}

            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="submit"
                className="rounded-lg bg-[var(--accent-mint)] px-4 py-2 text-xs font-semibold text-[var(--accent-ink)] hover:opacity-90 cursor-pointer"
              >
                Update Password
              </button>
              <button
                type="button"
                onClick={() => setLogoutModalOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-2 text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Sign Out Current Session</span>
              </button>
              <button
                type="button"
                onClick={async () => {
                  await logoutAllSessions();
                  setUser(null);
                  router.push("/");
                }}
                className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-2 text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
              >
                Sign Out All Sessions
              </button>
            </div>
          </form>
        </section>

        {/* Privacy & Account Deletion */}
        <section className="rounded-2xl border border-red-500/30 bg-[var(--bg-surface)] p-6">
          <h2 className="text-base font-semibold text-red-700 dark:text-red-300">
            Delete Account & Data
          </h2>
          <p className="mt-2 text-xs leading-relaxed text-[var(--text-secondary)]">
            Deleting your account permanently removes your user record, all saved
            profiles, saved AI/unified reports, PDF export history, and
            comparison history. This action cannot be undone.
          </p>

          <div className="mt-4 flex flex-col gap-3 sm:flex-row">
            <input
              type="text"
              value={deleteConfirmText}
              onChange={(e) => setDeleteConfirmText(e.target.value)}
              placeholder='Type "DELETE" to confirm'
              className="h-10 flex-1 rounded-lg border border-red-500/30 bg-[var(--bg-canvas)] px-3 text-sm text-[var(--text-primary)]"
            />
            <button
              type="button"
              onClick={handleDeleteAccount}
              className="inline-flex h-10 items-center justify-center gap-1.5 rounded-lg bg-red-600 px-4 text-xs font-medium text-white hover:bg-red-700 cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Delete Account</span>
            </button>
          </div>
          {deleteErr ? (
            <p className="mt-2 text-xs text-red-700 dark:text-red-300">{deleteErr}</p>
          ) : null}
        </section>
      </main>
      <Footer />
      <LogoutConfirmModal
        open={logoutModalOpen}
        isLoading={isLoggingOut}
        onCancel={() => setLogoutModalOpen(false)}
        onConfirm={async () => {
          setIsLoggingOut(true);
          try {
            await logout();
            setLogoutModalOpen(false);
            router.replace("/");
          } finally {
            setIsLoggingOut(false);
          }
        }}
      />
    </div>
  );
}
