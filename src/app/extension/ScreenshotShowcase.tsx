"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

type ScreenshotItem = {
  id: string;
  src: string;
  width: number;
  height: number;
  alt: string;
  badge: string;
  badgeClass: string;
  title: string;
  description: string;
};

const MODAL_CARDS: ScreenshotItem[] = [
  {
    id: "dashboard",
    src: "/screenshots/command-dashboard.png",
    width: 349,
    height: 497,
    alt: "StrictCode Command Dashboard with Strict Mode Free toggle and challenge modes",
    badge: "Strict Mode • Free",
    badgeClass: "bg-[#00ff66] text-black",
    title: "Command Dashboard",
    description:
      "Toggle free Strict Mode anti-cheat or launch Quick Play, Blood Pact, and Gauntlet sessions directly inside LeetCode.",
  },
  {
    id: "blood-pact",
    src: "/screenshots/blood-pact.png",
    width: 349,
    height: 401,
    alt: "StrictCode contract setup modal showing Blood Pact quotas and local midnight deadline",
    badge: "Contract Setup • Flagship",
    badgeClass: "bg-[#ffcc00] text-black",
    title: "Configure Rules & Deadlines",
    description:
      "Set quotas, timers, and self-selected commitment limits upfront — shown here with Blood Pact (also supports Quick Play & Gauntlet).",
  },
  {
    id: "pay-debt",
    src: "/screenshots/pay-debt.png",
    width: 349,
    height: 495,
    alt: "StrictCode Pay Debt modal showing penalty summary and free Strict Mode toggle",
    badge: "Post-Pay Ledger",
    badgeClass: "bg-[#ff3333] text-white",
    title: "Debt Settlement Modal",
    description:
      "Review any missed-challenge tab transparently, settle via Razorpay or Ledger, or keep practicing in free Strict Mode.",
  },
];

const FEATURED_SCREENSHOT: ScreenshotItem = {
  id: "leetcode-live",
  src: "/screenshots/leetcode-live.png",
  width: 1024,
  height: 544,
  alt: "StrictCode floating timer badge and clean boilerplate active inside LeetCode editor",
  badge: "Live Inside LeetCode",
  badgeClass: "bg-[#00ff66] text-black",
  title: "Live Countdown & Clean Boilerplate",
  description:
    "Automatic clean boilerplate on entry paired with a floating countdown badge that tracks your LeetCode submissions in real time.",
};

/** Renders cropped extension UI screenshots inside Neo-Brutalist frames with click-to-zoom. */
export default function ScreenshotShowcase() {
  const [zoomed, setZoomed] = useState<ScreenshotItem | null>(null);

  useEffect(() => {
    if (!zoomed) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setZoomed(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [zoomed]);

  return (
    <section className="mb-10 space-y-10">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 border-b-4 border-black pb-3">
        <div>
          <span className="inline-block bg-[#ffcc00] border-2 border-black px-2 py-0.5 text-[10px] font-black uppercase tracking-widest mb-1.5 shadow-[2px_2px_0_0_#000]">
            Real Extension Preview
          </span>
          <h2 className="text-2xl sm:text-3xl font-black uppercase tracking-tight text-black">
            What Runs Inside LeetCode
          </h2>
        </div>
        <span className="text-xs font-mono font-bold uppercase text-neutral-600">
          Click any screenshot to zoom 🔍
        </span>
      </div>

      {/* Featured Wide Browser Frame */}
      <div className="nb-box bg-white border-4 border-black shadow-[8px_8px_0_0_#000] overflow-hidden">
        <div className="bg-[#ffcc00] border-b-4 border-black px-4 py-2.5 flex items-center gap-3">
          <div className="flex items-center gap-1.5 shrink-0">
            <span className="w-3.5 h-3.5 border-2 border-black bg-[#ff3333]" />
            <span className="w-3.5 h-3.5 border-2 border-black bg-white" />
            <span className="w-3.5 h-3.5 border-2 border-black bg-[#00ff66]" />
          </div>
          <div className="flex-1 bg-white border-2 border-black px-3 py-1 text-[11px] font-mono font-bold text-black truncate">
            https://leetcode.com/problems/add-two-integers/
          </div>
          <span className="hidden sm:inline-block bg-black text-[#00ff66] border-2 border-black px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wider shrink-0">
            Active Timer Badge
          </span>
        </div>

        <button
          type="button"
          onClick={() => setZoomed(FEATURED_SCREENSHOT)}
          className="block w-full bg-[#1a1a1a] relative group cursor-zoom-in text-left"
          aria-label="Zoom LeetCode live extension screenshot"
        >
          <Image
            src={FEATURED_SCREENSHOT.src}
            width={FEATURED_SCREENSHOT.width}
            height={FEATURED_SCREENSHOT.height}
            alt={FEATURED_SCREENSHOT.alt}
            className="w-full h-auto block"
            priority
          />
          <span className="opacity-0 group-hover:opacity-100 transition-opacity absolute top-3 right-3 bg-[#ffcc00] text-black border-2 border-black px-2.5 py-1 text-[10px] font-black uppercase tracking-wider shadow-[2px_2px_0_0_#000]">
            Click to Expand 🔍
          </span>
        </button>

        <div className="bg-white border-t-4 border-black px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <p className="text-xs font-bold text-black">
            {FEATURED_SCREENSHOT.description}
          </p>
          <span className="text-[10px] font-mono font-black uppercase text-neutral-600 shrink-0">
            Bottom-Right Overlay • Zero Clutter
          </span>
        </div>
      </div>

      {/* 3-Column Modal Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {MODAL_CARDS.map((card) => (
          <div
            key={card.id}
            className="nb-box bg-white border-4 border-black shadow-[6px_6px_0_0_#000] flex flex-col overflow-hidden"
          >
            <button
              type="button"
              onClick={() => setZoomed(card)}
              className="bg-[#f4f4f0] border-b-4 border-black h-[300px] p-3 flex items-center justify-center relative group cursor-zoom-in overflow-hidden"
              aria-label={`Zoom ${card.title} screenshot`}
            >
              <Image
                src={card.src}
                width={card.width}
                height={card.height}
                alt={card.alt}
                className="max-h-full w-auto object-contain transition-transform duration-200 group-hover:scale-[1.03]"
              />
              <span className="opacity-0 group-hover:opacity-100 transition-opacity absolute bottom-2.5 right-2.5 bg-white text-black border-2 border-black px-2 py-0.5 text-[10px] font-black uppercase shadow-[2px_2px_0_0_#000]">
                🔍 Zoom
              </span>
            </button>

            <div className="p-5 flex-1 flex flex-col">
              <span
                className={`inline-block w-fit border-2 border-black px-2 py-0.5 text-[10px] font-black uppercase tracking-wider mb-2.5 shadow-[2px_2px_0_0_#000] ${card.badgeClass}`}
              >
                {card.badge}
              </span>
              <h3 className="text-base font-black uppercase tracking-tight text-black mb-1.5">
                {card.title}
              </h3>
              <p className="text-xs font-medium text-neutral-700 leading-relaxed">
                {card.description}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Lightbox Modal */}
      {zoomed && (
        <div
          className="fixed inset-0 z-[99999] bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setZoomed(null)}
          role="dialog"
          aria-modal="true"
          aria-label={zoomed.title}
        >
          <div
            className="nb-box bg-white border-4 border-black shadow-[10px_10px_0_0_#000] max-w-4xl w-full max-h-[90vh] flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-[#ffcc00] border-b-4 border-black px-4 py-2.5 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 min-w-0">
                <span
                  className={`border-2 border-black px-2 py-0.5 text-[10px] font-black uppercase shrink-0 ${zoomed.badgeClass}`}
                >
                  {zoomed.badge}
                </span>
                <span className="font-black text-sm uppercase tracking-tight text-black truncate">
                  {zoomed.title}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setZoomed(null)}
                className="bg-white hover:bg-[#ff3333] hover:text-white text-black border-2 border-black px-2.5 py-1 text-xs font-black uppercase shadow-[2px_2px_0_0_#000] cursor-pointer"
              >
                Close ✕
              </button>
            </div>

            <div className="bg-[#1a1a1a] p-4 flex items-center justify-center overflow-auto">
              <Image
                src={zoomed.src}
                width={zoomed.width}
                height={zoomed.height}
                alt={zoomed.alt}
                className="max-h-[72vh] w-auto object-contain"
              />
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

