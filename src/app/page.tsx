import Link from "next/link";
import {
  SignInButton,
  SignUpButton,
  SignedIn,
  SignedOut,
  UserButton,
} from "@clerk/nextjs";
import { ArrowRight, Radio, Route, Boxes } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Home() {
  return (
    <div className="relative min-h-screen overflow-hidden bg-background">
      {/* Ambient tactical grid backdrop */}
      <div className="pointer-events-none absolute inset-0 tactical-grid opacity-[0.35]" />
      <div className="pointer-events-none absolute left-1/2 top-0 h-[480px] w-[480px] -translate-x-1/2 rounded-full bg-signal/10 blur-[120px]" />

      {/* Nav */}
      <header className="relative z-10 mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-md bg-signal/15">
            <Radio className="h-4 w-4 text-signal" />
          </div>
          <span className="font-mono text-sm font-semibold tracking-tight">
            SKYLIFT
          </span>
        </div>
        <nav className="flex items-center gap-3">
          <SignedOut>
            <SignInButton mode="modal">
              <Button variant="ghost" size="sm">
                Sign in
              </Button>
            </SignInButton>
            <SignUpButton mode="modal">
              <Button size="sm">Get started</Button>
            </SignUpButton>
          </SignedOut>
          <SignedIn>
            <Button asChild variant="ghost" size="sm">
              <Link href="/dashboard">Console</Link>
            </Button>
            <UserButton />
          </SignedIn>
        </nav>
      </header>

      {/* Hero */}
      <main className="relative z-10 mx-auto max-w-6xl px-6">
        <section className="flex flex-col items-start gap-6 pb-16 pt-20 md:pt-28">
          <div className="inline-flex items-center gap-2 rounded-full border border-signal/20 bg-signal/5 px-3 py-1">
            <span className="relative flex h-1.5 w-1.5">
              <span className="absolute inline-flex h-full w-full animate-pulse-ring rounded-full bg-signal/60" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-signal" />
            </span>
            <span className="font-mono text-[11px] uppercase tracking-wider text-signal">
              Live airspace operations
            </span>
          </div>

          <h1 className="max-w-3xl text-balance text-5xl font-semibold leading-[1.05] tracking-tight md:text-7xl">
            Every package,
            <br />
            <span className="text-signal">tracked through the air.</span>
          </h1>

          <p className="max-w-xl text-pretty text-lg text-muted-foreground">
            Skylift is the control surface for autonomous drone delivery —
            place an order, watch dispatch assign the nearest aircraft, and
            follow it across the sky in real time.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <SignedOut>
              <SignUpButton mode="modal">
                <Button size="lg" className="group">
                  Launch the console
                  <ArrowRight className="transition-transform group-hover:translate-x-0.5" />
                </Button>
              </SignUpButton>
            </SignedOut>
            <SignedIn>
              <Button asChild size="lg" className="group">
                <Link href="/dashboard">
                  Open console
                  <ArrowRight className="transition-transform group-hover:translate-x-0.5" />
                </Link>
              </Button>
            </SignedIn>
          </div>
        </section>

        {/* Capability strip — these are real, not decorative */}
        <section className="grid gap-px overflow-hidden rounded-xl border border-border bg-border md:grid-cols-3">
          <Feature
            icon={Boxes}
            title="Place & confirm"
            body="Build an order with weighted line items. Confirmation reserves a delivery the moment payload checks pass."
          />
          <Feature
            icon={Route}
            title="Auto-dispatch"
            body="The nearest charged drone is reserved and routed automatically — selection happens in the fleet, not by hand."
          />
          <Feature
            icon={Radio}
            title="Live telemetry"
            body="Altitude, speed, heading and position stream over a websocket straight onto the tracking map."
          />
        </section>

        <footer className="py-10 text-center">
          <span className="font-mono text-xs text-muted-foreground">
            Skylift — portfolio build · DDD backend · Next.js console
          </span>
        </footer>
      </main>
    </div>
  );
}

function Feature({
  icon: Icon,
  title,
  body,
}: {
  icon: React.ElementType;
  title: string;
  body: string;
}) {
  return (
    <div className="bg-card p-6">
      <Icon className="h-5 w-5 text-signal" />
      <h3 className="mt-4 text-sm font-semibold">{title}</h3>
      <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
        {body}
      </p>
    </div>
  );
}
