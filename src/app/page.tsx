import Link from "next/link";
import { ArrowRight, ShieldCheck } from "lucide-react";

export default function Home() {
  return (
    <section className="bg-brand-navy relative isolate flex min-h-[680px] items-center overflow-hidden text-white">
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_80%_20%,rgba(201,169,110,0.18),transparent_28%),linear-gradient(135deg,var(--brand-navy),#172238)]" />
      <div className="mx-auto w-full max-w-7xl px-6 py-20 lg:px-8">
        <div className="max-w-3xl">
          <div className="text-brand-sand mb-6 flex items-center gap-2 text-sm font-semibold">
            <ShieldCheck className="size-5" aria-hidden="true" />
            Verified property ownership
          </div>
          <h1 className="text-5xl leading-[1.02] font-semibold sm:text-6xl lg:text-7xl">
            Own something that outlives you.
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-8 text-white/80 sm:text-xl">
            Move beyond rent and uncertain savings. Find carefully vetted land
            and homes you can inspect, purchase securely, and pass on with
            confidence.
          </p>
          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <Link
              href="/properties"
              className="bg-brand-maroon inline-flex min-h-12 items-center justify-center gap-2 rounded-md px-6 font-semibold text-white transition hover:opacity-90"
            >
              Explore Properties
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
            <Link
              href="#how-it-works"
              className="inline-flex min-h-12 items-center justify-center rounded-md border border-white/35 px-6 font-semibold text-white transition hover:border-white"
            >
              See how it works
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
