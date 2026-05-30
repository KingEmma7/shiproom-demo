"use client";

import { useState, type FormEvent } from "react";
import { roleLabel } from "@/lib/auth/permissions";
import { useShipRoom } from "@/lib/shiproom-store";
import type { SignupRole } from "@/lib/types";
import { SIGNUP_ROLES } from "@/lib/types";

type AuthTab = "signin" | "signup";

export function AuthCard() {
  const { mode, session, userProfile, signIn, signUp, signOut, error } =
    useShipRoom();

  const [tab, setTab] = useState<AuthTab>("signin");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<SignupRole>("builder");
  const [localError, setLocalError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (mode !== "supabase") return null;

  if (session && userProfile) {
    return (
      <div className="rounded-lg border border-[var(--border)] bg-[var(--surface-raised)] p-4">
        <p className="text-sm text-[var(--ink-muted)]">Signed in</p>
        <p className="mt-1 text-base font-semibold text-[var(--ink)]">
          {userProfile.fullName}
        </p>
        <p className="text-sm text-[var(--ink-muted)]">
          {roleLabel(userProfile.role)}
          {userProfile.role === "mentor" && (
            <span>
              {" "}
              · {userProfile.mentorIsAvailable ? "Available" : "Busy"}
            </span>
          )}
        </p>
        <p className="mt-1 truncate text-xs text-[var(--ink-muted)]">
          {session.user.email}
        </p>
        <button
          type="button"
          onClick={() => void signOut()}
          className="mt-3 min-h-11 w-full rounded-md border border-[var(--border)] px-3 text-sm text-[var(--ink)]"
        >
          Sign out
        </button>
      </div>
    );
  }

  async function onSignIn(e: FormEvent) {
    e.preventDefault();
    setLocalError(null);
    setSubmitting(true);
    try {
      await signIn(email.trim(), password);
      setEmail("");
      setPassword("");
    } catch (err) {
      setLocalError(
        err instanceof Error ? err.message : "Sign-in failed."
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function onSignUp(e: FormEvent) {
    e.preventDefault();
    if (!fullName.trim()) {
      setLocalError("Full name is required.");
      return;
    }
    setLocalError(null);
    setSubmitting(true);
    try {
      await signUp({
        fullName: fullName.trim(),
        email: email.trim(),
        password,
        role,
      });
      setFullName("");
      setEmail("");
      setPassword("");
      setTab("signin");
    } catch (err) {
      setLocalError(
        err instanceof Error ? err.message : "Sign-up failed."
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="rounded-lg border border-[var(--border)] bg-[var(--surface-raised)] p-4">
      <div className="flex gap-1 rounded-md border border-[var(--border)] bg-[var(--surface)] p-1">
        <TabButton
          active={tab === "signin"}
          onClick={() => setTab("signin")}
          label="Sign in"
        />
        <TabButton
          active={tab === "signup"}
          onClick={() => setTab("signup")}
          label="Sign up"
        />
      </div>

      <p className="mt-3 text-sm text-[var(--ink-muted)]">
        {tab === "signin"
          ? "Viewing is open to everyone. Sign in to update the board."
          : "Create an account for the live demo (email confirmation off)."}
      </p>

      {tab === "signin" ? (
        <form onSubmit={onSignIn} className="mt-3 space-y-2">
          <AuthField
            type="email"
            value={email}
            onChange={setEmail}
            placeholder="Email"
            autoComplete="email"
            disabled={submitting}
          />
          <AuthField
            type="password"
            value={password}
            onChange={setPassword}
            placeholder="Password"
            autoComplete="current-password"
            disabled={submitting}
          />
          <SubmitButton loading={submitting} label="Sign in" />
        </form>
      ) : (
        <form onSubmit={onSignUp} className="mt-3 space-y-2">
          <AuthField
            type="text"
            value={fullName}
            onChange={setFullName}
            placeholder="Full name"
            autoComplete="name"
            disabled={submitting}
            maxLength={80}
          />
          <AuthField
            type="email"
            value={email}
            onChange={setEmail}
            placeholder="Email"
            autoComplete="email"
            disabled={submitting}
          />
          <AuthField
            type="password"
            value={password}
            onChange={setPassword}
            placeholder="Password (min 6 characters)"
            autoComplete="new-password"
            disabled={submitting}
            minLength={6}
          />
          <label className="block text-xs font-medium text-[var(--ink-muted)]">
            Role
            <select
              value={role}
              onChange={(e) => setRole(e.target.value as SignupRole)}
              disabled={submitting}
              className="field-input mt-1 w-full"
            >
              {SIGNUP_ROLES.map((r) => (
                <option key={r} value={r}>
                  {roleLabel(r)}
                </option>
              ))}
            </select>
          </label>
          <SubmitButton loading={submitting} label="Create account" />
        </form>
      )}

      {(localError || error) && (
        <p className="mt-2 text-sm text-[var(--red)]" role="alert">
          {localError ?? error}
        </p>
      )}
    </div>
  );
}

function TabButton({
  active,
  onClick,
  label,
}: {
  active: boolean;
  onClick: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`min-h-9 flex-1 rounded px-2 text-sm font-medium transition-colors ${
        active
          ? "bg-[var(--ink)] text-[var(--surface)]"
          : "text-[var(--ink-muted)] hover:text-[var(--ink)]"
      }`}
    >
      {label}
    </button>
  );
}

function AuthField({
  type,
  value,
  onChange,
  placeholder,
  autoComplete,
  disabled,
  minLength,
  maxLength,
}: {
  type: string;
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
  autoComplete?: string;
  disabled?: boolean;
  minLength?: number;
  maxLength?: number;
}) {
  return (
    <input
      type={type}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      required
      autoComplete={autoComplete}
      disabled={disabled}
      minLength={minLength}
      maxLength={maxLength}
      className="field-input w-full"
    />
  );
}

function SubmitButton({
  loading,
  label,
}: {
  loading: boolean;
  label: string;
}) {
  return (
    <button
      type="submit"
      disabled={loading}
      className="min-h-11 w-full rounded-md bg-[var(--ink)] text-sm font-medium text-[var(--surface)] disabled:opacity-60"
    >
      {loading ? "Please wait…" : label}
    </button>
  );
}
