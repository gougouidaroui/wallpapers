"use client";

import React, { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  OAuthProvider,
  signInAnonymously,
  signInWithEmailAndPassword,
  signInWithPopup,
} from "firebase/auth";
import { AlertCircle, ArrowLeft, Eye, EyeOff, Loader2, Sparkles } from "lucide-react";
import { auth, getFirebaseErrorMessage } from "@/lib/firebase";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/context/ToastContext";
import { AppleIcon, GoogleIcon } from "@/components/BrandIcons";
import Header from "@/components/Header";

interface AuthFormProps {
  mode: "login" | "signup";
}

export default function AuthForm({ mode }: AuthFormProps) {
  const router = useRouter();
  const { user, loading: authLoading, isConfigured } = useAuth();
  const { showToast } = useToast();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const isSignup = mode === "signup";

  useEffect(() => {
    if (!authLoading && user) {
      router.replace("/");
    }
  }, [user, authLoading, router]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!auth) return;

    setError("");

    if (isSignup && password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    if (isSignup && password.length < 6) {
      setError("Password should be at least 6 characters long.");
      return;
    }

    setSubmitting(true);
    try {
      if (isSignup) {
        await createUserWithEmailAndPassword(auth, email.trim(), password);
        showToast("Account created", "success");
      } else {
        await signInWithEmailAndPassword(auth, email.trim(), password);
        showToast("Signed in", "success");
      }
      router.push("/");
    } catch (err) {
      setError(getFirebaseErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleAuth = async () => {
    if (!auth || submitting) return;
    setError("");
    setSubmitting(true);
    try {
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
      showToast("Signed in with Google", "success");
      router.push("/");
    } catch (err) {
      setError(getFirebaseErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleAppleAuth = async () => {
    if (!auth || submitting) return;
    setError("");
    setSubmitting(true);
    try {
      const provider = new OAuthProvider("apple.com");
      await signInWithPopup(auth, provider);
      showToast("Signed in with Apple", "success");
      router.push("/");
    } catch (err) {
      setError(getFirebaseErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleGuestAuth = async () => {
    if (!auth || submitting) return;
    setError("");
    setSubmitting(true);
    try {
      const credential = await signInAnonymously(auth);
      window.localStorage.setItem("anonymousUserId", credential.user.uid);
      showToast("Continuing as Guest", "success");
      router.push("/");
    } catch (err) {
      setError(getFirebaseErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-dvh flex-col bg-canvas text-foreground">
      <Header />

      <main id="main-content" className="flex flex-1 items-center justify-center px-4 py-10">
        <div className="w-full max-w-md">
          <Link
            href="/"
            className="mb-6 inline-flex h-10 items-center gap-2 rounded-xl px-2 text-sm font-medium text-muted transition-colors hover:text-foreground"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Back to gallery</span>
          </Link>

          <div className="rounded-3xl border border-border bg-surface p-6 shadow-xl sm:p-8">
            <h1 className="font-display text-2xl font-bold tracking-tight text-foreground">
              {isSignup ? "Create account" : "Sign in"}
            </h1>
            <p className="mt-1.5 text-sm text-muted">
              {isSignup
                ? "Sync your favorite wallpapers across devices."
                : "Access your saved wallpapers from anywhere."}
            </p>

            {!isConfigured ? (
              <div className="mt-6 rounded-2xl border border-border bg-elevated p-5 text-sm">
                <p className="font-semibold text-foreground">Cloud sync unavailable locally</p>
                <p className="mt-1.5 leading-relaxed text-muted">
                  Firebase authentication is not configured in this environment. You can still browse, preview, download, and save favorites locally in your browser.
                </p>
                <Link
                  href="/"
                  className="mt-4 inline-flex h-11 w-full items-center justify-center rounded-xl bg-accent px-4 text-sm font-semibold text-accent-foreground transition-opacity hover:opacity-90"
                >
                  Return to gallery
                </Link>
              </div>
            ) : (
              <>
                {error && (
                  <div
                    role="alert"
                    className="mt-5 flex items-start gap-2.5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-3 text-sm text-rose-500 dark:text-rose-300"
                  >
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{error}</span>
                  </div>
                )}

                <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                  <div>
                    <label
                      htmlFor="auth-email"
                      className="mb-1.5 block text-sm font-medium text-foreground"
                    >
                      Email
                    </label>
                    <input
                      id="auth-email"
                      type="email"
                      autoComplete="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="h-11 w-full rounded-xl border border-border bg-canvas px-3.5 text-sm text-foreground placeholder:text-muted focus:border-foreground focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="auth-password"
                      className="mb-1.5 block text-sm font-medium text-foreground"
                    >
                      Password
                    </label>
                    <div className="relative">
                      <input
                        id="auth-password"
                        type={showPassword ? "text" : "password"}
                        autoComplete={isSignup ? "new-password" : "current-password"}
                        required
                        minLength={6}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="At least 6 characters"
                        className="h-11 w-full rounded-xl border border-border bg-canvas pl-3.5 pr-11 text-sm text-foreground placeholder:text-muted focus:border-foreground focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        aria-label={showPassword ? "Hide password" : "Show password"}
                        className="absolute right-1 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-muted transition-colors hover:text-foreground"
                      >
                        {showPassword ? (
                          <EyeOff className="h-4 w-4" aria-hidden="true" />
                        ) : (
                          <Eye className="h-4 w-4" aria-hidden="true" />
                        )}
                      </button>
                    </div>
                  </div>

                  {isSignup && (
                    <div>
                      <label
                        htmlFor="auth-confirm-password"
                        className="mb-1.5 block text-sm font-medium text-foreground"
                      >
                        Confirm password
                      </label>
                      <input
                        id="auth-confirm-password"
                        type={showPassword ? "text" : "password"}
                        autoComplete="new-password"
                        required
                        minLength={6}
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="Re-enter password"
                        className="h-11 w-full rounded-xl border border-border bg-canvas px-3.5 text-sm text-foreground placeholder:text-muted focus:border-foreground focus:outline-none"
                      />
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-accent px-4 text-sm font-semibold text-accent-foreground transition-opacity hover:opacity-90 disabled:opacity-60"
                  >
                    {submitting && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
                    <span>{isSignup ? "Create account" : "Sign in"}</span>
                  </button>
                </form>

                <div className="my-6 flex items-center gap-3">
                  <div className="h-px flex-1 bg-border" />
                  <span className="text-xs text-muted">or continue with</span>
                  <div className="h-px flex-1 bg-border" />
                </div>

                <div className="space-y-2.5">
                  <button
                    type="button"
                    onClick={handleGoogleAuth}
                    disabled={submitting}
                    className="flex h-11 w-full items-center justify-center gap-2.5 rounded-xl border border-border bg-canvas text-sm font-medium text-foreground transition-colors hover:bg-elevated disabled:opacity-60"
                  >
                    <GoogleIcon />
                    <span>Google</span>
                  </button>

                  {!isSignup && (
                    <>
                      <button
                        type="button"
                        onClick={handleAppleAuth}
                        disabled={submitting}
                        className="flex h-11 w-full items-center justify-center gap-2.5 rounded-xl border border-border bg-canvas text-sm font-medium text-foreground transition-colors hover:bg-elevated disabled:opacity-60"
                      >
                        <AppleIcon />
                        <span>Apple</span>
                      </button>

                      <button
                        type="button"
                        onClick={handleGuestAuth}
                        disabled={submitting}
                        className="flex h-11 w-full items-center justify-center gap-2.5 rounded-xl border border-border bg-canvas text-sm font-medium text-foreground transition-colors hover:bg-elevated disabled:opacity-60"
                      >
                        <Sparkles className="h-4 w-4" aria-hidden="true" />
                        <span>Continue as Guest</span>
                      </button>
                    </>
                  )}
                </div>

                <p className="mt-6 text-center text-sm text-muted">
                  {isSignup ? (
                    <>
                      Already have an account?{" "}
                      <Link href="/login" className="font-semibold text-foreground underline underline-offset-4">
                        Sign in
                      </Link>
                    </>
                  ) : (
                    <>
                      Don&apos;t have an account?{" "}
                      <Link href="/sign-in" className="font-semibold text-foreground underline underline-offset-4">
                        Create account
                      </Link>
                    </>
                  )}
                </p>
              </>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
