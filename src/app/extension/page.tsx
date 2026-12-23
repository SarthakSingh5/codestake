import Link from "next/link";
import { createSupabaseServerClient } from "@/lib/supabase/server-client";
import Navbar from "@/app/components/Navbar";
import ExtensionSync from "@/app/components/ExtensionSync";
import ScreenshotShowcase from "./ScreenshotShowcase";

const CHROME_WEB_STORE_URL =
  "https://chromewebstore.google.com/detail/pkmpgflkemjjfpailciliclkcikeifef";

export const metadata = {
  title: "Chrome Extension — StrictCode",
  description: "Connect your StrictCode Chrome Extension to start accountable coding sessions on LeetCode.",
};

export default async function ExtensionPage() {
  const supabase = await createSupabaseServerClient();
  const { data: { user } } = await supabase.auth.getUser();

  return (
    <div className="flex-1 flex flex-col font-sans">
      <Navbar />
      {user && <ExtensionSync userId={user.id} />}

      <div className="mx-auto w-full max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
        {/* Hero Header */}
        <div className="text-center mb-10 flex flex-col items-center">
          <div className="inline-block bg-[#00ff66] border-4 border-black px-5 py-2.5 shadow-[6px_6px_0_0_#000] -rotate-1 mb-5">
            <h1 className="text-3xl font-black tracking-tighter text-black sm:text-5xl uppercase">
              Take StrictCode to{" "}
              <span className="text-white bg-black px-2.5 py-0.5 ml-1 border-2 border-black">
                LeetCode
              </span>
            </h1>
          </div>
          <p className="max-w-2xl text-sm sm:text-base text-black font-bold bg-white border-4 border-black px-5 py-3 shadow-[4px_4px_0_0_#000]">
            Run strict interview simulation and automated commitment contracts directly inside{" "}
            <span className="underline decoration-2">leetcode.com</span>.
          </p>
        </div>

        {/* Auth / Setup Card */}
        {user ? (
          <div className="nb-box p-6 sm:p-8 max-w-xl mx-auto mb-14 bg-white border-4 border-black shadow-[8px_8px_0_0_#000] relative">
            <div className="absolute top-0 left-0 w-full h-2.5 bg-[#00ff66] border-b-4 border-black" />

            <div className="flex items-center justify-between gap-3 mt-2 mb-6 pb-4 border-b-4 border-black">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-[#00ff66] border-4 border-black flex items-center justify-center shadow-[3px_3px_0_0_#000] shrink-0">
                  <svg className="w-5 h-5 text-black" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={3}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <div className="text-left">
                  <span className="inline-block bg-[#ffcc00] border-2 border-black px-2 py-0.5 text-[10px] font-black uppercase tracking-widest mb-1">
                    Account Ready to Sync
                  </span>
                  <h2 className="text-xl font-black uppercase tracking-tight text-black">
                    2-Step Extension Setup
                  </h2>
                </div>
              </div>
            </div>

            <div className="space-y-4 text-left mb-6">
              {/* Step 1 */}
              <div className="border-4 border-black bg-[#f8f8f8] p-4 shadow-[3px_3px_0_0_#000]">
                <span className="block text-xs font-black uppercase tracking-wider text-black mb-1.5">
                  Step 1 — Install Chrome Extension
                </span>
                <p className="text-xs font-bold text-neutral-700 leading-relaxed mb-3">
                  Supports Google Chrome, Brave, Arc, and Edge. Once installed, keep or revisit this tab briefly so the extension automatically syncs your signed-in session.
                </p>
                <a
                  href={CHROME_WEB_STORE_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-block bg-[#ffcc00] hover:bg-[#00ff66] text-black border-2 border-black px-3.5 py-2 text-xs font-black uppercase tracking-wider shadow-[3px_3px_0_0_#000] transition-colors"
                >
                  Add StrictCode to Chrome ↗
                </a>
              </div>

              {/* Step 2 */}
              <div className="border-4 border-black bg-white p-4 shadow-[3px_3px_0_0_#000]">
                <span className="block text-xs font-black uppercase tracking-wider text-black mb-1.5">
                  Step 2 — Open Any Problem on LeetCode
                </span>
                <p className="text-xs font-bold text-neutral-700 leading-relaxed">
                  Open the LeetCode problemset, click the StrictCode floating badge, and pick a free Strict Mode session or commitment challenge.
                </p>
              </div>
            </div>

            <a
              href="https://leetcode.com/problemset/"
              target="_blank"
              rel="noreferrer"
              className="nb-btn nb-btn-primary w-full py-3.5 px-5 text-sm font-black uppercase tracking-wider text-center block shadow-[4px_4px_0_0_#000]"
            >
              Go to LeetCode ↗
            </a>
          </div>
        ) : (
          <div className="nb-box p-6 sm:p-8 max-w-lg mx-auto mb-14 bg-white border-4 border-black shadow-[8px_8px_0_0_#000] relative text-center">
            <div className="absolute top-0 left-0 w-full h-2.5 bg-[#ff3333] border-b-4 border-black" />
            <div className="mt-2">
              <span className="inline-block bg-black text-white px-3 py-1 border-2 border-black text-xs font-black uppercase tracking-widest mb-3 shadow-[2px_2px_0_0_#000]">
                Login Required
              </span>
              <h2 className="text-2xl font-black uppercase tracking-tight text-black mb-2">
                Connect Your Account
              </h2>
              <p className="text-xs sm:text-sm font-bold text-neutral-700 mb-6 leading-relaxed">
                Sign in with Google or GitHub to link your StrictCode accountability ledger with the Chrome Extension.
              </p>
              <div className="space-y-3">
                <Link
                  href="/login"
                  className="nb-btn nb-btn-primary w-full py-3.5 text-base inline-block text-center shadow-[4px_4px_0_0_#000]"
                >
                  Sign In / Sign Up
                </Link>
                <a
                  href={CHROME_WEB_STORE_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="nb-btn bg-[#ffcc00] hover:bg-[#00ff66] w-full py-3 text-sm font-black uppercase tracking-wider inline-block text-center shadow-[4px_4px_0_0_#000]"
                >
                  Install Chrome Extension ↗
                </a>
              </div>
            </div>
          </div>
        )}

        {/* Feature Preview inside LeetCode */}
        <ScreenshotShowcase />
      </div>
    </div>
  );
}
