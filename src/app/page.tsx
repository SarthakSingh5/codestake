import { redirect } from "next/navigation";
import Link from "next/link";
import { createSupabaseServerClient } from "@/lib/supabase/server-client";

export const metadata = {
  title: "CodeStake",
  description: "Automated Algorithmic Accountability & Interview Discipline.",
};

export default async function Home() {
  const supabase = await createSupabaseServerClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (user) {
    redirect("/extension");
  }
  // If logged out, show the Landing Page
  return (
    <div className="flex-1 flex flex-col items-center px-4 relative font-sans overflow-hidden">
      {/* Hero Section */}
      <div className="relative w-full max-w-6xl mx-auto flex flex-col md:flex-row items-center gap-12 lg:gap-16 z-10 py-16 md:py-24">

        {/* Left column: Copy & CTA */}
        <div className="flex-1 text-center md:text-left flex flex-col items-center md:items-start z-10">
          <div className="inline-flex items-center gap-2 px-4 py-2 border-4 border-black bg-[#ffcc00] text-black text-sm font-black uppercase tracking-widest mb-6 shadow-[4px_4px_0_0_#000]">
            <span className="flex h-3 w-3 border-2 border-black bg-[#ff3333] animate-pulse"></span>
            The Ultimate Coding Arena
          </div>

          <h1 className="text-6xl md:text-7xl lg:text-8xl font-black tracking-tighter text-black mb-8 leading-[0.9] uppercase">
            <span className="block">Commit to</span>
            <span className="block bg-[#00ff66] inline-block px-2 border-4 border-black shadow-[6px_6px_0_0_#000] mt-2 rotate-1">Your Grind.</span>
          </h1>

          <p className="text-xl md:text-2xl text-black font-medium max-w-xl mb-10 leading-relaxed border-l-8 border-[#ff3333] pl-6 bg-white p-4 shadow-[4px_4px_0_0_#000] border-y-4 border-r-4 border-y-black border-r-black">
            Zero excuses. Pure algorithmic discipline. Enforce self-imposed commitment contracts on LeetCode with automated anti-cheat verification. Master your interview prep.
          </p>

          <div className="flex flex-col sm:flex-row gap-6 w-full sm:w-auto">
            <Link
              id="btn-home-signup"
              href="/signup"
              className="nb-btn nb-btn-primary px-10 py-5 text-lg"
            >
              Enter The Arena
            </Link>
            <Link
              id="btn-home-login"
              href="/login"
              className="nb-btn bg-white px-10 py-5 text-lg hover:bg-gray-100"
            >
              Sign In
            </Link>
          </div>
        </div>

        {/* Right column: Visual / Quote */}
        <div className="flex-1 w-full max-w-lg hidden md:block relative group">
          <div className="nb-box p-8 bg-[#00ff66] rotate-2 hover:rotate-0 transition-transform duration-300">
            {/* Decorative block */}
            <div className="flex items-center gap-3 mb-6 border-b-4 border-black pb-4">
              <div className="w-4 h-4 border-2 border-black bg-[#ff3333]"></div>
              <div className="w-4 h-4 border-2 border-black bg-[#ffcc00]"></div>
              <div className="w-4 h-4 border-2 border-black bg-white"></div>
              <div className="ml-auto font-black uppercase text-xs tracking-widest">mindset.exe</div>
            </div>

            <pre className="font-mono text-sm md:text-base text-black font-bold overflow-x-auto bg-white p-4 border-4 border-black shadow-[inset_4px_4px_0_0_#000]">
              <code>
                <span className="text-black">function</span> <span className="bg-[#00ff66] px-1">succeed</span>() {'{\n'}
                {'  '}const mindset = <span className="bg-[#ffcc00] px-1">&quot;unbreakable&quot;</span>;{'\n'}
                {'  '}while (mindset === <span className="bg-[#ffcc00] px-1">&quot;unbreakable&quot;</span>) {'{\n'}
                {'    '}practice();{'\n'}
                {'    '}if (<span className="bg-[#ff3333] text-white px-1">fail()</span>) learn();{'\n'}
                {'    '}else <span className="bg-[#00ff66] px-1">win()</span>;{'\n'}
                {'  }'}{'\n'}
                {'}'}
              </code>
            </pre>

            <div className="mt-8 border-t-4 border-black pt-6 bg-[#ffcc00] -mx-8 px-8 -mb-8 pb-8 border-b-0 border-l-0 border-r-0">
              <blockquote className="text-black font-black uppercase text-2xl leading-snug">
                &ldquo;Burn the ships.&rdquo;
              </blockquote>
              <p className="mt-2 text-xs font-black uppercase tracking-wider text-black">
                — Hernán Cortés (1519)
              </p>
            </div>
          </div>
          {/* Background decorative box */}
          <div className="absolute inset-0 bg-[#00ff66] border-4 border-black -z-10 translate-x-4 translate-y-4 shadow-[4px_4px_0_0_#000]"></div>
        </div>

      </div>

      {/* How It Works & Pricing Section */}
      <section className="w-full max-w-6xl mx-auto pb-20 z-10">
        <div className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b-4 border-black pb-4">
          <div>
            <span className="inline-block bg-[#ffcc00] border-2 border-black px-2.5 py-0.5 text-xs font-black uppercase tracking-widest shadow-[2px_2px_0_0_#000] mb-2">
              Transparent Accountability &amp; Pricing
            </span>
            <h2 className="text-3xl sm:text-4xl font-black uppercase tracking-tighter text-black">
              How CodeStake Works
            </h2>
          </div>
          <p className="text-xs font-mono font-bold uppercase text-neutral-700">
            Skill-Based Behavioral SaaS • $0 Upfront
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="nb-box p-6 bg-white flex flex-col">
            <div className="flex items-center justify-between mb-4">
              <span className="bg-[#00ff66] border-2 border-black px-2.5 py-1 text-xs font-black uppercase shadow-[2px_2px_0_0_#000]">
                01 // Free Tool
              </span>
              <span className="font-mono font-black text-lg text-black">$0</span>
            </div>
            <h3 className="text-lg font-black uppercase tracking-tight text-black mb-2">
              Chrome Extension &amp; Strict Mode
            </h3>
            <p className="text-sm font-medium text-neutral-800 leading-relaxed">
              Use the CodeStake Chrome Extension on LeetCode to simulate interview conditions (clipboard guard and clean boilerplate) completely free.
            </p>
          </div>

          <div className="nb-box p-6 bg-white flex flex-col">
            <div className="flex items-center justify-between mb-4">
              <span className="bg-[#ffcc00] border-2 border-black px-2.5 py-1 text-xs font-black uppercase shadow-[2px_2px_0_0_#000]">
                02 // $0 Upfront
              </span>
              <span className="font-mono font-black text-lg text-black">$0 Deposit</span>
            </div>
            <h3 className="text-lg font-black uppercase tracking-tight text-black mb-2">
              Set Personal Coding Goals
            </h3>
            <p className="text-sm font-medium text-neutral-800 leading-relaxed">
              Commit to daily quotas (Blood Pact), timed sessions, or single-attempt challenges with no prepaid deposit. Solve cleanly to pay $0.00.
            </p>
          </div>

          <div className="nb-box p-6 bg-white flex flex-col">
            <div className="flex items-center justify-between mb-4">
              <span className="bg-[#ff3333] text-white border-2 border-black px-2.5 py-1 text-xs font-black uppercase shadow-[2px_2px_0_0_#000]">
                03 // Post-Pay Tab
              </span>
              <span className="font-mono font-black text-lg text-black">$1 – $50+</span>
            </div>
            <h3 className="text-lg font-black uppercase tracking-tight text-black mb-2">
              Pay Only If You Fail
            </h3>
            <p className="text-sm font-medium text-neutral-800 leading-relaxed">
              If you fail a challenge deadline, your user-selected accountability fee is logged on your Debt Ledger for voluntary settlement via Stripe or Razorpay.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
