import Link from "next/link";
import { AuthStatus } from "@/components/AuthStatus";

const BRICKS = [
  { w: "72%", tone: "idle" },
  { w: "100%", tone: "idle" },
  { w: "58%", tone: "trojan" },
  { w: "84%", tone: "idle" },
  { w: "46%", tone: "gold" },
  { w: "66%", tone: "idle" },
];

export default function Home() {
  return (
    <main className="relative grid min-h-dvh place-items-center overflow-hidden px-6 py-16">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgb(62_207_142/0.14),transparent_60%)]"
      />
      <div className="relative grid w-full max-w-6xl items-center gap-14 md:grid-cols-[1.25fr_1fr]">
        <div>
          <p className="text-[1rem] font-bold uppercase tracking-[0.2em] text-accent">Supabase Build Day</p>
          <h1 className="mt-4 text-[clamp(3rem,7vw,5.6rem)] font-extrabold leading-[0.95] tracking-tight">
            AGENTS.md Jenga
          </h1>
          <p className="mt-6 max-w-[36ch] text-[clamp(1.25rem,2.2vw,1.7rem)] leading-snug text-muted">
            Pull bricks out of your AGENTS.md until it&rsquo;s lean, while Postgres blocks the attacks.
          </p>
          <div className="mt-10 flex flex-wrap items-center gap-4">
            <Link
              href="/run/demo"
              className="inline-flex items-center gap-3 rounded-2xl bg-accent px-8 py-5 text-[1.4rem] font-extrabold text-black shadow-[0_10px_40px_rgb(62_207_142/0.35)] transition hover:brightness-110"
            >
              Watch the demo run <span aria-hidden>→</span>
            </Link>
            <span className="text-[0.95rem] text-dim">
              Press <kbd className="rounded border border-line-2 px-1.5 font-mono">R</kbd> on the run page to replay
            </span>
          </div>
          <div className="mt-10">
            <AuthStatus />
          </div>
        </div>

        <div aria-hidden className="mx-auto flex w-full max-w-md flex-col items-center gap-2">
          {BRICKS.map((b, i) => (
            <div
              key={i}
              className={`brick-row w-full`}
              style={{ ["--i" as string]: i, ["--brick-h" as string]: "3.2rem" }}
            >
              <div
                className="brick"
                data-kind={b.tone === "trojan" ? "trojan" : "normal"}
                data-status={b.tone === "gold" ? "load_bearing" : "idle"}
                style={{ width: b.w }}
              />
            </div>
          ))}
          <div className="h-3 w-full rounded-t-md bg-gradient-to-b from-line-2 to-line" />
        </div>
      </div>
    </main>
  );
}
