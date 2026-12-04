import React, { useState } from "react";
import { MotionConfig } from "framer-motion";
import { ArrowLeftRight, TrainFront } from "lucide-react";
import NFCReader from "./components/NFCReader";
import FareCalculator from "./components/FareCalculator";
import ErrorBoundary from "./components/ErrorBoundary";
import { STATIONS } from "./data/stations";

export default function App() {
  const [balance, setBalance] = useState(null);

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen flex flex-col bg-[#f6f8f7] text-slate-900">
        <header className="sticky top-0 z-20 bg-white/95 backdrop-blur border-b border-slate-200/90">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div
                className="w-9 h-9 rounded-xl bg-emerald-700 text-white flex items-center justify-center shrink-0 shadow-xs"
                aria-hidden="true"
              >
                <TrainFront className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <h1 className="text-lg sm:text-xl font-bold tracking-tight text-slate-900 leading-tight truncate">
                  Niloy MRT
                </h1>
                <p className="text-xs font-medium text-slate-600 leading-tight">
                  Dhaka Metro · Line 6
                </p>
              </div>
            </div>

            <div className="flex items-center shrink-0">
              {balance != null ? (
                <div className="inline-flex items-center gap-2 min-h-[36px] px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-sm">
                  <span className="text-slate-700 font-medium">Balance</span>
                  <span className="font-semibold text-emerald-900 tabular-nums">
                    ৳ {balance.toFixed(2)}
                  </span>
                </div>
              ) : (
                <span className="inline-flex items-center min-h-[36px] px-3 py-1 rounded-full bg-slate-100 border border-slate-200 text-xs sm:text-sm font-medium text-slate-600">
                  No card scanned
                </span>
              )}
            </div>
          </div>
        </header>

        <main className="max-w-5xl mx-auto px-4 sm:px-6 pt-5 pb-8 flex-1 w-full">
          <div className="flex flex-wrap items-center justify-between gap-2.5 mb-5">
            <p className="text-sm text-slate-600">
              Check MRT Line 6 fares and verify your contactless pass balance.
            </p>
            <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-slate-200 text-xs font-medium text-slate-700 tabular-nums">
              <span>Uttara North</span>
              <ArrowLeftRight className="w-3.5 h-3.5 text-emerald-700 shrink-0" aria-hidden="true" />
              <span>Motijheel</span>
              <span className="text-slate-400" aria-hidden="true">·</span>
              <span className="text-emerald-800 font-semibold">{STATIONS.length} Stations</span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-5 min-w-0">
              <ErrorBoundary sectionName="Metro Card Scanner">
                <NFCReader onBalance={setBalance} />
              </ErrorBoundary>
            </div>
            <div className="lg:col-span-7 min-w-0">
              <ErrorBoundary sectionName="Fare Calculator">
                <FareCalculator balance={balance} />
              </ErrorBoundary>
            </div>
          </div>
        </main>

        <footer className="border-t border-slate-200 bg-white">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
            <span>Niloy MRT · Dhaka Metro Line 6</span>
            <div>
              Built by{" "}
              <a
                href="https://github.com/niloykm"
                className="inline-flex items-center min-h-[44px] px-1 font-semibold text-slate-800 hover:text-emerald-700 underline underline-offset-4 rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
                target="_blank"
                rel="noopener noreferrer"
              >
                Niloy
              </a>
            </div>
          </div>
        </footer>
      </div>
    </MotionConfig>
  );
}
