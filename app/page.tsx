
"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { createClient } from "./lib/supabase/client";

export default function Home() {
  const [loggedIn, setLoggedIn] = useState(false);

  useEffect(() => {
    const supabase = createClient();

    supabase.auth.getClaims().then(({ data }) => {
      setLoggedIn(!!data?.claims);
    });
  }, []);

  return (
    <main className="min-h-screen bg-[#07111f] text-white">
      <nav className="flex items-center justify-between border-b border-white/10 px-6 py-5 md:px-12">
        <Link href="/" className="text-2xl font-black tracking-wider text-green-400">
          OIGO TRADING
        </Link>

        <div className="flex items-center gap-3">
          {loggedIn ? (
            <Link
              href="/dashboard"
              className="rounded-lg bg-green-500 px-5 py-3 font-bold text-black hover:bg-green-400"
            >
              Dashboard
            </Link>
          ) : (
            <>
              <Link href="/login" className="rounded-lg px-4 py-2 font-semibold hover:bg-white/10">
                Log in
              </Link>
              <Link
                href="/signup"
                className="rounded-lg bg-green-500 px-5 py-3 font-bold text-black hover:bg-green-400"
              >
                Get Started
              </Link>
            </>
          )}
        </div>
      </nav>

      <section className="mx-auto grid max-w-7xl items-center gap-12 px-6 py-24 md:grid-cols-2 md:px-12">
        <div>
          <div className="mb-6 inline-block rounded-full border border-green-400/30 bg-green-400/10 px-4 py-2 text-sm text-green-300">
            YOUR MARKETS. YOUR STRATEGY. YOUR CONTROL.
          </div>

          <h1 className="text-5xl font-black leading-tight md:text-7xl">
            Trade Smarter.
            <span className="block text-green-400">Think Bigger.</span>
          </h1>

          <p className="mt-7 max-w-xl text-lg leading-8 text-gray-300">
            Explore the markets with OIGO TRADING. Access demo trading,
            market charts, trading signals, strategy tools and automated
            bot experiments in one platform.
          </p>

          <div className="mt-9 flex flex-wrap gap-4">
            <Link
              href={loggedIn ? "/dashboard" : "/signup"}
              className="rounded-xl bg-green-500 px-8 py-4 font-bold text-black transition hover:bg-green-400"
            >
              {loggedIn ? "Open Dashboard" : "Create Free Account"}
            </Link>

            <Link
              href="/login"
              className="rounded-xl border border-white/20 px-8 py-4 font-semibold transition hover:bg-white/10"
            >
              Log In
            </Link>
          </div>

          <p className="mt-5 text-sm text-gray-500">
            Start with demo trading. No real-money trading is enabled here.
          </p>
        </div>

        <div className="rounded-3xl border border-green-400/20 bg-gradient-to-br from-[#102a32] to-[#101b2d] p-7 shadow-2xl">
          <div className="mb-8 flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-400">OIGO MARKET CENTRE</p>
              <h2 className="mt-1 text-2xl font-bold">Trading Dashboard</h2>
            </div>
            <span className="rounded-full bg-green-400/10 px-3 py-2 text-xs font-bold text-green-400">
              DEMO
            </span>
          </div>

          <div className="rounded-2xl border border-white/10 bg-black/20 p-5">
            <p className="text-sm text-gray-400">Platform features</p>
            <div className="mt-5 space-y-5">
              {[
                ["Live Market Charts", "View market price movements"],
                ["Demo Trading", "Practise with virtual funds"],
                ["Trading Bots", "Build and test strategies"],
                ["Market Signals", "Explore trading opportunities"],
              ].map(([name, description]) => (
                <div key={name} className="flex items-center gap-4">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-green-400/10 text-green-400">
                    ✓
                  </div>
                  <div>
                    <p className="font-semibold">{name}</p>
                    <p className="text-sm text-gray-400">{description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-4">
            <div className="rounded-xl bg-black/20 p-4">
              <p className="text-sm text-gray-400">Platform</p>
              <p className="mt-2 font-bold text-green-400">OIGO TRADING</p>
            </div>
            <div className="rounded-xl bg-black/20 p-4">
              <p className="text-sm text-gray-400">Trading mode</p>
              <p className="mt-2 font-bold text-green-400">Demo</p>
            </div>
          </div>
        </div>
      </section>

      <section className="border-t border-white/10 bg-[#0a1727] px-6 py-20 md:px-12">
        <div className="mx-auto max-w-7xl">
          <div className="text-center">
            <p className="font-semibold tracking-widest text-green-400">EXPLORE OIGO</p>
            <h2 className="mt-4 text-3xl font-black md:text-4xl">
              Everything in one trading platform
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-gray-400">
              Tools to help you explore, practise and develop your trading strategies.
            </p>
          </div>

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[
              ["Live Charts", "Follow supported market price movements and chart trends."],
              ["Demo Trading", "Practise buying and selling using virtual funds."],
              ["Bot Centre", "Experiment with automated demo trading strategies."],
              ["Bot Builder", "Configure your own demo trading bots."],
              ["Risk Management", "Set demo trading risk limits and monitor activity."],
              ["Performance Centre", "Review your demo bots and trading results."],
            ].map(([title, description]) => (
              <div
                key={title}
                className="rounded-2xl border border-white/10 bg-[#101f32] p-7 transition hover:border-green-400/50"
              >
                <h3 className="text-xl font-bold text-green-400">{title}</h3>
                <p className="mt-3 leading-7 text-gray-400">{description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="px-6 py-20 text-center">
        <h2 className="text-3xl font-black md:text-4xl">
          Your trading journey starts here.
        </h2>
        <p className="mt-4 text-gray-400">
          Create your OIGO account and explore the platform.
        </p>
        <Link
          href={loggedIn ? "/dashboard" : "/signup"}
          className="mt-8 inline-block rounded-xl bg-green-500 px-9 py-4 font-bold text-black hover:bg-green-400"
        >
          {loggedIn ? "Go to Dashboard" : "Join OIGO Trading"}
        </Link>
      </section>

      <footer className="border-t border-white/10 px-6 py-8 text-center text-sm text-gray-500">
        © {new Date().getFullYear()} OIGO TRADING. All rights reserved.
        <p className="mt-2">
          Demo trading platform. Trading involves risk. No real-money broker
          execution is currently enabled.
        </p>
      </footer>
    </main>
  );
}
