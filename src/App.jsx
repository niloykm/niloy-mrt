import React, { useState } from "react";
import { MotionConfig } from "framer-motion";
import { TrainFront } from "lucide-react";
import NFCReader from "./components/NFCReader";
import FareCalculator from "./components/FareCalculator";

export default function App() {
  const [balance, setBalance] = useState(null);

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
        <header className="sticky top-0 z-10 bg-white/95 backdrop-blur border-b border-slate-200">
          <div className="max-w-5xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <TrainFront
                className="w-5 h-5 text-emerald-700 shrink-0"
                aria-hidden="true"
              />
              <h1 className="text-xl font-bold tracking-tight text-emerald-700">
                MRT BRO
              </h1>
            </div>

            <div className="text-sm text-slate-700 flex items-center gap-1.5 whitespace-nowrap">
              {balance != null ? (
                <>
                  <span>Balance:</span>
                  <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 font-semibold text-emerald-800 tabular-nums">
                    ৳ {balance.toFixed(2)}
                  </span>
                </>
              ) : (
                <span className="text-slate-600">Scan a card to see balance</span>
              )}
            </div>
          </div>
        </header>

        <main className="max-w-5xl mx-auto px-4 py-6 flex-1 w-full">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
            <NFCReader onBalance={setBalance} />
            <FareCalculator balance={balance} />
          </div>
        </main>

        <footer className="py-4 px-4 text-center text-xs text-slate-600 border-t border-slate-200 bg-white">
          Developed by{" "}
          <a
            href="https://durjoy-kundu.github.io/Portfolio/"
            className="inline-flex items-center min-h-[44px] px-1 font-semibold text-slate-800 hover:text-emerald-700 underline underline-offset-2 rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
            target="_blank"
            rel="noopener noreferrer"
          >
            Durjoy
          </a>
        </footer>
      </div>
    </MotionConfig>
  );
}
