
"use client";

import { useState } from "react";
import Link from "next/link";
import { createClient } from "../lib/supabase/client";

export default function SignupPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSignup(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    try {
      const supabase = createClient();

      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: `${window.location.origin}/login`,
        },
      });

      if (error) {
        setMessage(error.message);
      } else {
        setMessage(
          "Registration successful! Check your email for the confirmation link."
        );
      }
    } catch {
      setMessage("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-slate-950 flex items-center justify-center p-6 text-white">
      <form
        onSubmit={handleSignup}
        className="bg-slate-900 p-8 rounded-2xl w-full max-w-md"
      >
        <h1 className="text-3xl font-bold text-emerald-400 text-center mb-3">
          OIGO TRADING
        </h1>

        <h2 className="text-xl text-center mb-6">
          Create Your Account
        </h2>

        <label className="block mb-2">Email Address</label>
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full p-3 rounded-lg bg-slate-800 mb-5"
          placeholder="Enter your email"
        />

        <label className="block mb-2">Password</label>
        <input
          type="password"
          required
          minLength={6}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full p-3 rounded-lg bg-slate-800 mb-5"
          placeholder="At least 6 characters"
        />

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-emerald-600 hover:bg-emerald-700 p-3 rounded-lg font-bold disabled:opacity-50"
        >
          {loading ? "Creating account..." : "Sign Up"}
        </button>

        {message && (
          <p className="text-center text-sm mt-5 text-yellow-400">
            {message}
          </p>
        )}

        <p className="text-center text-sm text-slate-400 mt-6">
          Already have an account?
        </p>

        <Link
          href="/login"
          className="block text-center mt-3 bg-slate-800 hover:bg-slate-700 text-emerald-400 p-3 rounded-lg font-bold"
        >
          Login
        </Link>
      </form>
    </main>
  );
}
