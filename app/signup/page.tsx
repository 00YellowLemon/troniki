"use client";

import React, { useState, useEffect, Suspense } from "react";
import { useAuth } from "../context/AuthContext";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { CircleNotch, ArrowRight, Sun, Moon } from "@phosphor-icons/react";

function SignupForm() {
  const { user, signupWithEmail, loginWithGoogle, loading } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [authLoading, setAuthLoading] = useState(false);
  const [theme, setTheme] = useState<"light" | "dark">("light");

  // Sync theme state on mount
  useEffect(() => {
    const isDark = document.documentElement.classList.contains("dark");
    setTheme(isDark ? "dark" : "light");
  }, []);

  const toggleTheme = () => {
    if (theme === "light") {
      document.documentElement.classList.add("dark");
      localStorage.theme = "dark";
      setTheme("dark");
    } else {
      document.documentElement.classList.remove("dark");
      localStorage.theme = "light";
      setTheme("light");
    }
  };

  const redirectUrl = searchParams.get("redirect") || "/";

  useEffect(() => {
    if (!loading && user) {
      router.replace(redirectUrl);
    }
  }, [user, loading, router, redirectUrl]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password || !confirmPassword) {
      setError("Please fill in all fields");
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters long.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }
    setError("");
    setAuthLoading(true);
    try {
      await signupWithEmail(email, password);
      router.push(redirectUrl);
    } catch (err: any) {
      console.error(err);
      let errMsg = "Failed to create account.";
      if (err.code === "auth/email-already-in-use") {
        errMsg = "This email is already registered.";
      } else if (err.code === "auth/invalid-email") {
        errMsg = "Invalid email address format.";
      } else if (err.code === "auth/weak-password") {
        errMsg = "Password is too weak. Must be at least 6 characters.";
      }
      setError(errMsg);
    } finally {
      setAuthLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setError("");
    setAuthLoading(true);
    try {
      await loginWithGoogle();
      router.push(redirectUrl);
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Failed to sign in with Google.");
    } finally {
      setAuthLoading(false);
    }
  };

  if (loading || (user && !authLoading)) {
    return (
      <div className="min-h-screen bg-background text-foreground flex items-center justify-center">
        <CircleNotch size={32} className="text-primary animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col justify-between font-sans relative selection:bg-primary selection:text-white">
      {/* Header */}
      <header className="w-full h-18 border-b border-border-custom flex items-center justify-between px-6 md:px-12">
        <Link href="/" className="text-xl font-bold tracking-tight text-primary">
          ifon<span className="text-accent">.</span>
        </Link>
        <button
          onClick={toggleTheme}
          className="w-9 h-9 rounded-md border border-border-custom flex items-center justify-center text-secondary-text hover:text-primary hover:border-primary transition-all duration-200 bg-background dark:bg-zinc-900/50 cursor-pointer"
          aria-label="Toggle color theme"
        >
          {theme === "light" ? <Moon size={18} /> : <Sun size={18} />}
        </button>
      </header>

      {/* Main container */}
      <main className="flex-1 flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-md bg-zinc-200/40 dark:bg-zinc-900/40 p-2.5 rounded-[2rem] border border-zinc-200/50 dark:border-zinc-800/50 shadow-lg">
          <div className="bg-white dark:bg-zinc-900 rounded-[calc(2rem-0.625rem)] border border-zinc-200/30 dark:border-zinc-800/30 p-8 md:p-10 flex flex-col gap-6">
            <div className="flex flex-col gap-2">
              <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-secondary-text">
                STUDIO REGISTRATION
              </span>
              <h1 className="text-2xl font-bold tracking-tight text-primary">
                Create ifon Account.
              </h1>
              <p className="text-xs text-secondary-text leading-relaxed">
                Register a new studio profile to manage your tech acquisitions and checkout.
              </p>
            </div>

            {error && (
              <div className="p-3 bg-red-50 dark:bg-red-950/20 border border-red-200/50 dark:border-red-900/50 text-red-600 dark:text-red-400 text-xs rounded-sm font-medium">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="email" className="text-[10px] font-mono uppercase tracking-wider text-secondary-text">
                  Email Address
                </label>
                <input
                  type="email"
                  id="email"
                  placeholder="name@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={authLoading}
                  className="text-sm border border-border-custom rounded-sm px-3 py-2 bg-background focus:border-primary outline-none disabled:opacity-50 transition-colors"
                  required
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="password" className="text-[10px] font-mono uppercase tracking-wider text-secondary-text">
                  Password
                </label>
                <input
                  type="password"
                  id="password"
                  placeholder="•••••••• (Min 6 chars)"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={authLoading}
                  className="text-sm border border-border-custom rounded-sm px-3 py-2 bg-background focus:border-primary outline-none disabled:opacity-50 transition-colors"
                  required
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="confirmPassword" className="text-[10px] font-mono uppercase tracking-wider text-secondary-text">
                  Confirm Password
                </label>
                <input
                  type="password"
                  id="confirmPassword"
                  placeholder="••••••••"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  disabled={authLoading}
                  className="text-sm border border-border-custom rounded-sm px-3 py-2 bg-background focus:border-primary outline-none disabled:opacity-50 transition-colors"
                  required
                />
              </div>

              <button
                type="submit"
                disabled={authLoading}
                className="bg-primary hover:bg-primary-hover text-white dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-100 text-xs font-semibold uppercase tracking-widest py-3 px-4 rounded-sm transition-all duration-200 active:scale-98 cursor-pointer flex items-center justify-center gap-2 font-sans disabled:opacity-50"
              >
                {authLoading ? (
                  <CircleNotch size={14} className="animate-spin" />
                ) : (
                  <>
                    Sign Up
                    <ArrowRight size={14} />
                  </>
                )}
              </button>
            </form>

            <div className="relative flex items-center justify-center my-1">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-border-custom"></div>
              </div>
              <span className="relative bg-white dark:bg-zinc-900 px-3 text-[10px] font-mono text-secondary-text uppercase">
                or
              </span>
            </div>

            <button
              onClick={handleGoogleSignIn}
              disabled={authLoading}
              className="w-full border border-border-custom hover:border-primary dark:hover:border-white text-secondary-text hover:text-primary dark:hover:text-white bg-background dark:bg-zinc-900/50 text-xs font-semibold uppercase tracking-widest py-3 px-4 rounded-sm transition-all duration-200 active:scale-98 cursor-pointer flex items-center justify-center gap-2 font-sans disabled:opacity-50"
            >
              <svg className="w-4 h-4 flex-shrink-0" viewBox="0 0 24 24" fill="currentColor">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" fill="#FBBC05"/>
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" fill="#EA4335"/>
              </svg>
              Continue with Google
            </button>

            <div className="text-center text-xs text-secondary-text mt-2 font-sans">
              Already have an account?{" "}
              <Link href={`/login?redirect=${encodeURIComponent(redirectUrl)}`} className="text-primary font-semibold underline hover:text-primary-hover dark:hover:text-white">
                Sign in
              </Link>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="w-full py-6 border-t border-border-custom flex items-center justify-center text-[10px] text-secondary-text">
        <span>&copy; {new Date().getFullYear()} ifon Kenya. Secure Studio Access.</span>
      </footer>
    </div>
  );
}

export default function SignupPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-background text-foreground flex items-center justify-center">
        <CircleNotch size={32} className="text-primary animate-spin" />
      </div>
    }>
      <SignupForm />
    </Suspense>
  );
}
