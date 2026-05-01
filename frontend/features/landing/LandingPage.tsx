"use client";

import Link from "next/link";
import { motion } from "framer-motion";

const fadeUp = {
  initial: { opacity: 0, y: 20 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-80px" },
  transition: { duration: 0.5 },
};

const features = [
  {
    title: "Documents that breathe",
    body: "Rich text, live cursors, and calm auto-save — your team stays in the same paragraph without the chaos.",
    icon: "◈",
  },
  {
    title: "Chat where work happens",
    body: "Channels for announcements, DMs for decisions, typing indicators that feel human — not robotic.",
    icon: "◇",
  },
  {
    title: "Tasks you can actually move",
    body: "Kanban columns, assignments, and notifications when someone hands you the ball.",
    icon: "▣",
  },
  {
    title: "Presence you can trust",
    body: "See who’s online, who’s in the doc, and who’s mid-thought — presence that reduces “anyone there?” pings.",
    icon: "◎",
  },
];

const steps = [
  { n: "01", t: "Create a workspace", d: "Name it. Own it. You’re the captain." },
  { n: "02", t: "Invite your people", d: "Mock invites today — real email tomorrow. Everyone lands in the same room." },
  { n: "03", t: "Ship together", d: "Write, discuss, and track — without switching six tabs." },
];

export function LandingPage() {
  return (
    <div className="relative min-h-screen text-white/90">
      <header className="sticky top-0 z-50 border-b border-white/[0.06] bg-[#07080f]/70 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 md:px-6">
          <Link href="/" className="flex items-center gap-2 text-sm font-semibold tracking-tight">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500 to-violet-600 text-xs font-bold text-white shadow-glow">
              In
            </span>
            <span>Inix</span>
          </Link>
          <nav className="hidden items-center gap-8 text-sm text-white/55 md:flex">
            <a href="#product" className="transition hover:text-white">
              Product
            </a>
            <a href="#features" className="transition hover:text-white">
              Features
            </a>
            <a href="#workflow" className="transition hover:text-white">
              Workflow
            </a>
          </nav>
          <div className="flex items-center gap-2">
            <Link
              href="/login"
              className="rounded-xl px-3 py-2 text-sm text-white/70 transition hover:bg-white/5 hover:text-white"
            >
              Sign in
            </Link>
            <Link
              href="/register"
              className="rounded-xl bg-gradient-to-r from-indigo-500 to-violet-600 px-4 py-2 text-sm font-medium text-white shadow-lg shadow-indigo-500/25 transition hover:brightness-110"
            >
              Get started free
            </Link>
          </div>
        </div>
      </header>

      <main>
        <section className="relative mx-auto max-w-6xl px-4 pb-24 pt-16 md:px-6 md:pt-24" id="product">
          <div className="grid gap-14 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
            <div>
              <motion.p
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45 }}
                className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-[11px] font-medium uppercase tracking-[0.18em] text-indigo-200/90"
              >
                Collaboration, without the clutter
              </motion.p>
              <motion.h1
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, delay: 0.05 }}
                className="mt-6 text-4xl font-semibold leading-[1.08] tracking-tight md:text-5xl lg:text-[3.35rem]"
              >
                The workspace where{" "}
                <span className="bg-gradient-to-r from-indigo-300 via-violet-300 to-blue-300 bg-clip-text text-transparent">
                  docs, chat, and tasks
                </span>{" "}
                finally share one pulse.
              </motion.h1>
              <motion.p
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, delay: 0.12 }}
                className="mt-5 max-w-xl text-base leading-relaxed text-white/55 md:text-lg"
              >
                Inix is the home base for teams who want Notion-grade clarity, Slack-grade speed, and Linear-grade
                focus — in a single, cinematic interface.
              </motion.p>
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, delay: 0.18 }}
                className="mt-8 flex flex-wrap items-center gap-3"
              >
                <Link
                  href="/register"
                  className="inline-flex items-center justify-center rounded-2xl bg-white px-6 py-3 text-sm font-semibold text-neutral-950 shadow-xl transition hover:bg-white/90"
                >
                  Start building your workspace
                </Link>
                <Link
                  href="/login"
                  className="inline-flex items-center justify-center rounded-2xl border border-white/15 bg-white/[0.04] px-6 py-3 text-sm font-medium text-white/80 transition hover:border-white/25 hover:bg-white/[0.07]"
                >
                  I already have an account
                </Link>
              </motion.div>
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.35, duration: 0.5 }}
                className="mt-6 text-xs text-white/40"
              >
                Free to try · Dark-first · Real-time by default · Your data stays yours
              </motion.p>
            </div>

            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.15 }}
              className="relative"
            >
              <div className="absolute -inset-4 rounded-[2rem] bg-gradient-to-br from-indigo-500/25 via-transparent to-violet-500/20 blur-2xl" />
              <div className="relative overflow-hidden rounded-[1.75rem] border border-white/10 bg-white/[0.04] shadow-2xl backdrop-blur-xl">
                <div className="flex items-center gap-2 border-b border-white/[0.06] px-4 py-3">
                  <span className="h-2.5 w-2.5 rounded-full bg-rose-400/80" />
                  <span className="h-2.5 w-2.5 rounded-full bg-amber-400/80" />
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/80" />
                  <span className="ml-3 text-[10px] uppercase tracking-wider text-white/35">inix.app / launch-deck</span>
                </div>
                <div className="grid gap-0 md:grid-cols-[140px_1fr]">
                  <div className="border-b border-white/[0.06] p-3 md:border-b-0 md:border-r">
                    <div className="space-y-2 text-[11px] text-white/40">
                      <div className="rounded-lg bg-white/10 px-2 py-2 text-white/80">○ Overview</div>
                      <div className="rounded-lg px-2 py-2">▤ Documents</div>
                      <div className="rounded-lg px-2 py-2">▦ Tasks</div>
                      <div className="rounded-lg px-2 py-2">💬 Chat</div>
                    </div>
                  </div>
                  <div className="space-y-4 p-5">
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <p className="text-[10px] uppercase tracking-wider text-white/35">Live document</p>
                        <p className="text-sm font-medium text-white/90">Q2 narrative · final pass</p>
                      </div>
                      <div className="flex -space-x-2">
                        {["A", "K", "M"].map((x) => (
                          <span
                            key={x}
                            className="flex h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-gradient-to-br from-indigo-500/40 to-violet-600/40 text-[10px] font-semibold text-white"
                          >
                            {x}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div className="rounded-xl border border-white/[0.07] bg-black/30 p-4 text-sm leading-relaxed text-white/65">
                      <p className="text-white/90">
                        <span className="rounded bg-indigo-500/25 px-1 text-indigo-100">Intro</span> — We’re not
                        shipping a tweak. We’re shipping a new rhythm for how the team thinks together.
                      </p>
                      <p className="mt-3 text-white/45">
                        <span className="animate-pulse text-emerald-300/90">▍</span> Avery is typing…
                      </p>
                    </div>
                    <div className="grid grid-cols-3 gap-2 text-[10px] text-white/45">
                      <div className="rounded-lg border border-white/[0.06] bg-white/[0.03] p-2">
                        <p className="text-white/60">Todo</p>
                        <p className="mt-1 font-medium text-white/85">Lock narrative</p>
                      </div>
                      <div className="rounded-lg border border-white/[0.06] bg-white/[0.03] p-2">
                        <p className="text-white/60">Doing</p>
                        <p className="mt-1 font-medium text-white/85">Review metrics</p>
                      </div>
                      <div className="rounded-lg border border-white/[0.06] bg-white/[0.03] p-2">
                        <p className="text-white/60">Done</p>
                        <p className="mt-1 font-medium text-white/85">Stakeholder map</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        <section className="border-y border-white/[0.06] bg-white/[0.02] py-14">
          <div className="mx-auto max-w-6xl px-4 md:px-6">
            <p className="text-center text-[11px] font-medium uppercase tracking-[0.2em] text-white/35">
              Built for teams who ship
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-x-10 gap-y-6 text-sm font-medium text-white/35">
              {["Product", "Design", "Engineering", "Ops", "Founders"].map((x) => (
                <span key={x} className="tabular-nums">
                  {x}
                </span>
              ))}
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-4 py-24 md:px-6" id="features">
          <motion.div {...fadeUp} className="max-w-2xl">
            <h2 className="text-3xl font-semibold tracking-tight md:text-4xl">Everything in one orbit.</h2>
            <p className="mt-3 text-white/50">
              Stop stitching tools together with copy-paste. Inix gives you a cockpit: write, align, and execute
              without leaving the flow.
            </p>
          </motion.div>
          <div className="mt-14 grid gap-4 md:grid-cols-2">
            {features.map((f, i) => (
              <motion.div
                key={f.title}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.45, delay: i * 0.06 }}
                className="group elevate glass rounded-2xl p-6"
              >
                <div className="flex items-start gap-4">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500/25 to-violet-500/20 text-lg text-indigo-100">
                    {f.icon}
                  </span>
                  <div>
                    <h3 className="text-lg font-semibold text-white/95">{f.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-white/50">{f.body}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-4 pb-24 md:px-6" id="workflow">
          <div className="glass overflow-hidden rounded-[1.75rem] md:grid md:grid-cols-2">
            <div className="border-b border-white/[0.06] p-8 md:border-b-0 md:border-r">
              <motion.h2 {...fadeUp} className="text-2xl font-semibold tracking-tight md:text-3xl">
                From first spark to final ship.
              </motion.h2>
              <motion.p {...fadeUp} className="mt-3 text-sm text-white/50">
                A simple spine for how modern teams work: shared context, tight feedback loops, and tasks that follow
                the conversation.
              </motion.p>
              <motion.div {...fadeUp} className="mt-8 space-y-5">
                {steps.map((s) => (
                  <div key={s.n} className="flex gap-4">
                    <span className="mt-0.5 font-mono text-xs text-indigo-300/90">{s.n}</span>
                    <div>
                      <p className="font-medium text-white/90">{s.t}</p>
                      <p className="mt-1 text-sm text-white/45">{s.d}</p>
                    </div>
                  </div>
                ))}
              </motion.div>
            </div>
            <div className="relative flex flex-col justify-center bg-gradient-to-br from-indigo-500/10 via-transparent to-violet-500/10 p-8">
              <motion.blockquote
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5 }}
                className="text-lg font-medium leading-relaxed text-white/85 md:text-xl"
              >
                “We replaced three tabs with one calm surface. The doc isn’t a file — it’s where decisions actually
                land.”
              </motion.blockquote>
              <p className="mt-6 text-sm text-white/45">Creative lead · distributed team of 14</p>
              <div className="mt-10">
                <Link
                  href="/register"
                  className="inline-flex rounded-2xl bg-white px-5 py-3 text-sm font-semibold text-neutral-950 shadow-lg transition hover:bg-white/90"
                >
                  Claim your workspace
                </Link>
              </div>
            </div>
          </div>
        </section>

        <section className="border-t border-white/[0.06] bg-white/[0.02] py-20">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="mx-auto max-w-3xl px-4 text-center md:px-6"
          >
            <h2 className="text-3xl font-semibold tracking-tight md:text-4xl">Ready when you are.</h2>
            <p className="mt-3 text-white/50">
              Bring your next project into Inix — write the brief, rally the team, and watch the work move.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/register"
                className="rounded-2xl bg-gradient-to-r from-indigo-500 to-violet-600 px-6 py-3 text-sm font-semibold text-white shadow-xl shadow-indigo-500/30"
              >
                Create free account
              </Link>
              <Link
                href="/login"
                className="rounded-2xl border border-white/15 px-6 py-3 text-sm font-medium text-white/75 hover:border-white/25"
              >
                Sign in to Inix
              </Link>
            </div>
          </motion.div>
        </section>
      </main>

      <footer className="border-t border-white/[0.06] py-10 text-center text-xs text-white/40">
        <p>© {new Date().getFullYear()} Inix. Crafted for focused teams.</p>
        <div className="mt-4 flex justify-center gap-6">
          <Link href="/login" className="hover:text-white/70">
            Login
          </Link>
          <Link href="/register" className="hover:text-white/70">
            Register
          </Link>
        </div>
      </footer>
    </div>
  );
}
