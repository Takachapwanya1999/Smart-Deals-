"use client";
import Link from "next/link";
import { useState, type ReactNode } from "react";
import { useFormStatus } from "react-dom";
import { ArrowRight, Eye, EyeOff, KeyRound, Mail } from "lucide-react";
import { authenticate } from "@/lib/account";
import styles from "./login.module.css";

type Mode = "signin" | "signup" | "reset";
const labels = {
  signin: ["Welcome back", "Sign in", "Signing in…"],
  signup: ["Create your account", "Create account", "Creating account…"],
  reset: ["Reset your password", "Send reset link", "Sending link…"],
};

function Submit({ mode }: { mode: Mode }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="button blue"
      aria-live="polite"
    >
      {labels[mode][pending ? 2 : 1]}{" "}
      <ArrowRight size={18} aria-hidden="true" />
    </button>
  );
}

export function AccessForm({
  mode,
  children,
}: {
  mode: Mode;
  children: ReactNode;
}) {
  const [visible, setVisible] = useState(false);
  const signup = mode === "signup";
  const reset = mode === "reset";
  return (
    <>
      <h2>{labels[mode][0]}</h2>
      {reset ? (
        <p>Enter your account email to request a password reset link.</p>
      ) : (
        <nav className={styles.modes} aria-label="Account access">
          <Link href="/portal" aria-current={!signup ? "page" : undefined}>
            Sign in
          </Link>
          <Link
            href="/portal?mode=signup"
            aria-current={signup ? "page" : undefined}
          >
            Create account
          </Link>
        </nav>
      )}
      {children}
      <form action={authenticate} className={styles.form}>
        <input type="hidden" name="intent" value={mode} />
        <label htmlFor="account-email">Email address</label>
        <div className={styles.control}>
          <Mail aria-hidden="true" size={18} />
          <input
            id="account-email"
            type="email"
            name="email"
            autoComplete="email"
            required
            maxLength={254}
            placeholder="you@example.com"
          />
        </div>
        {!reset && (
          <>
            <div className={styles.passwordRow}>
              <label htmlFor="account-password">Password</label>
              {!signup && (
                <Link href="/portal?mode=reset">Forgot password?</Link>
              )}
            </div>
            <div className={styles.control}>
              <KeyRound aria-hidden="true" size={18} />
              <input
                id="account-password"
                name="password"
                required
                type={visible ? "text" : "password"}
                minLength={signup ? 12 : undefined}
                maxLength={signup ? 72 : 1024}
                autoComplete={signup ? "new-password" : "current-password"}
                aria-describedby={signup ? "password-help" : undefined}
              />
              <button
                type="button"
                onClick={() => setVisible(!visible)}
                aria-label={visible ? "Hide password" : "Show password"}
              >
                {visible ? <EyeOff size={19} /> : <Eye size={19} />}
              </button>
            </div>
          </>
        )}
        {signup && (
          <p id="password-help">
            Use 12–72 characters. We’ll email you a confirmation link.{" "}
            <Link
              href="/privacy-policy"
              target="_blank"
              rel="noopener noreferrer"
            >
              Privacy Policy
            </Link>
          </p>
        )}
        <Submit mode={mode} />
      </form>
      {reset && <Link href="/portal">Back to sign in</Link>}
    </>
  );
}
