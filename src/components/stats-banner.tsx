"use client";

import { useEffect, useRef, useState } from "react";

const stats = [
  {
    amount: 200,
    prefix: "₦",
    suffix: "M+",
    label: "LAND VALUE MANAGED",
  },
  { amount: 2500, prefix: "", suffix: "+", label: "PLOTS LISTED" },
  { amount: 18, prefix: "", suffix: "+", label: "YEARS ESTABLISHED" },
  { amount: 1200, prefix: "", suffix: "+", label: "HAPPY CLIENTS" },
];

const numberFormatter = new Intl.NumberFormat("en-NG");

export function StatsBanner() {
  const bannerRef = useRef<HTMLElement>(null);
  const [values, setValues] = useState(stats.map((stat) => stat.amount));

  useEffect(() => {
    const banner = bannerRef.current;

    if (!banner) {
      return;
    }

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    if (prefersReducedMotion) {
      return;
    }

    let animationFrame = 0;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) {
          return;
        }

        observer.disconnect();
        setValues(stats.map(() => 0));

        const duration = 2200;
        let startTime: number | undefined;

        const animate = (time: number) => {
          startTime ??= time;
          const progress = Math.min((time - startTime) / duration, 1);
          const easedProgress = 1 - (1 - progress) ** 3;

          setValues(
            stats.map((stat) =>
              Math.round(stat.amount * easedProgress),
            ),
          );

          if (progress < 1) {
            animationFrame = window.requestAnimationFrame(animate);
          }
        };

        animationFrame = window.requestAnimationFrame(animate);
      },
      { threshold: 0.35 },
    );

    observer.observe(banner);

    return () => {
      observer.disconnect();
      window.cancelAnimationFrame(animationFrame);
    };
  }, []);

  const renderStats = (includeAccessibleValues: boolean) =>
    stats.map((stat, index) => (
      <div className="stat-item" key={stat.label}>
        <span className="stat-value" aria-hidden="true">
          {stat.prefix}
          {numberFormatter.format(values[index])}
          {stat.suffix}
        </span>
        {includeAccessibleValues && (
          <span className="sr-only">
            {stat.prefix}
            {numberFormatter.format(stat.amount)}
            {stat.suffix}
          </span>
        )}
        <span className="stat-label">{stat.label}</span>
      </div>
    ));

  return (
    <section
      className="stats-banner"
      aria-label="Company statistics"
      ref={bannerRef}
    >
      <div className="stats-inner">
        <div className="stats-group">{renderStats(true)}</div>
        <div className="stats-group stats-group-duplicate" aria-hidden="true">
          {renderStats(false)}
        </div>
      </div>
    </section>
  );
}
