import React, { useMemo, useState } from "react";
import { AnimatePresence, motion as Motion } from "framer-motion";
import {
  AlertTriangle,
  ArrowLeftRight,
  ArrowRight,
  CheckCircle2,
  Info,
  Ticket,
} from "lucide-react";
import {
  PASS_DISCOUNT_RATE,
  STATIONS,
  computeFareBreakdown,
} from "../data/stations";

const POPULAR_ROUTES = [
  { from: "Uttara North", to: "Motijheel" },
  { from: "Mirpur 10", to: "Farmgate" },
  { from: "Agargaon", to: "Dhaka University" },
];

export default function FareCalculator({ balance }) {
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [ticketType, setTicketType] = useState("single");

  const { stops, standardFare, passFare, savings } = useMemo(
    () => computeFareBreakdown(from, to),
    [from, to]
  );

  const passDiscountPercent = Math.round(PASS_DISCOUNT_RATE * 100);
  const usePass = ticketType === "pass";
  const activeFare = usePass ? passFare : standardFare;

  const hasBothStations = Boolean(from && to);
  const isSameStation = hasBothStations && from === to;
  const isValidRoute = hasBothStations && !isSameStation && activeFare > 0;
  const canTravel = isValidRoute && balance != null ? balance >= activeFare : null;
  const remaining = isValidRoute && balance != null ? balance - activeFare : null;
  const shortfall =
    isValidRoute && balance != null && balance < activeFare ? activeFare - balance : null;

  function handleSwapStations() {
    setFrom(to);
    setTo(from);
  }

  function handleClearStations() {
    setFrom("");
    setTo("");
  }

  function handleSelectQuickRoute(route) {
    setFrom(route.from);
    setTo(route.to);
  }

  const eligibilityKey = !hasBothStations
    ? "incomplete"
    : isSameStation
    ? "same-station"
    : balance == null
    ? "no-balance"
    : canTravel
    ? "sufficient"
    : "insufficient";

  return (
    <section
      aria-labelledby="fare-calculator-heading"
      className="p-4 sm:p-5 rounded-2xl bg-white shadow-xs border border-slate-200"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <div className="flex items-center gap-2 min-w-0">
          <Ticket className="w-5 h-5 text-emerald-700 shrink-0" aria-hidden="true" />
          <h2
            id="fare-calculator-heading"
            className="text-lg font-semibold text-slate-900 truncate"
          >
            Fare Calculator
          </h2>
        </div>
        {(from || to) && (
          <button
            type="button"
            onClick={handleClearStations}
            className="min-h-[44px] px-2.5 text-xs font-medium text-slate-600 hover:text-slate-900 rounded-lg hover:bg-slate-100 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 cursor-pointer"
          >
            Clear stations
          </button>
        )}
      </div>

      {/* Quick Popular Routes */}
      <div className="mb-4">
        <div className="text-xs font-medium text-slate-600 mb-2">
          Popular Routes
        </div>
        <div className="flex flex-wrap gap-2">
          {POPULAR_ROUTES.map((route) => {
            const isActive = from === route.from && to === route.to;
            return (
              <button
                key={`${route.from}-${route.to}`}
                type="button"
                onClick={() => handleSelectQuickRoute(route)}
                className={`inline-flex items-center gap-1.5 min-h-[40px] px-3 py-1.5 rounded-full border text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 cursor-pointer ${
                  isActive
                    ? "bg-emerald-50 border-emerald-300 text-emerald-900"
                    : "bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100 hover:text-slate-900"
                }`}
              >
                <span>{route.from}</span>
                <ArrowRight className="w-3 h-3 text-emerald-700 shrink-0" aria-hidden="true" />
                <span>{route.to}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto_1fr] gap-3 items-end">
        <div className="min-w-0">
          <label
            htmlFor="station-from"
            className="block text-sm font-medium text-slate-700 mb-1"
          >
            From
          </label>
          <select
            id="station-from"
            value={from}
            onChange={(e) => setFrom(e.target.value)}
            className="w-full min-h-[44px] border border-slate-300 rounded-xl px-3 py-2 bg-white text-slate-900 text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
          >
            <option value="">Select station</option>
            {STATIONS.map((station) => (
              <option key={station} value={station}>
                {station}
              </option>
            ))}
          </select>
        </div>

        <div className="flex justify-center">
          <button
            type="button"
            onClick={handleSwapStations}
            disabled={!from && !to}
            aria-label="Swap origin and destination stations"
            title="Swap stations"
            className="min-h-[44px] min-w-[44px] w-full sm:w-11 inline-flex items-center justify-center gap-2 px-3 rounded-xl border border-slate-300 bg-slate-50 text-slate-700 hover:bg-slate-100 transition-colors disabled:opacity-40 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 cursor-pointer"
          >
            <ArrowLeftRight className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span className="text-xs font-medium sm:hidden">Swap Stations</span>
          </button>
        </div>

        <div className="min-w-0">
          <label
            htmlFor="station-to"
            className="block text-sm font-medium text-slate-700 mb-1"
          >
            To
          </label>
          <select
            id="station-to"
            value={to}
            onChange={(e) => setTo(e.target.value)}
            className="w-full min-h-[44px] border border-slate-300 rounded-xl px-3 py-2 bg-white text-slate-900 text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
          >
            <option value="">Select station</option>
            {STATIONS.map((station) => (
              <option key={station} value={station}>
                {station}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Ticket Type Toggle */}
      <div className="mt-4">
        <div
          role="radiogroup"
          aria-label="Ticket type"
          className="grid grid-cols-2 p-1 rounded-xl bg-slate-100 border border-slate-200 gap-1"
        >
          {[
            { id: "single", label: "Single Journey" },
            { id: "pass", label: `MRT / Rapid Pass (-${passDiscountPercent}%)` },
          ].map((option) => {
            const active = ticketType === option.id;
            return (
              <button
                key={option.id}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => setTicketType(option.id)}
                className={`min-h-[44px] px-2.5 py-2 rounded-lg text-xs sm:text-sm font-medium leading-tight text-center transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 cursor-pointer ${
                  active
                    ? "bg-white text-slate-900 shadow-xs border border-slate-200"
                    : "text-slate-600 hover:text-slate-900 border border-transparent"
                }`}
              >
                {option.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Fare & Route Summary */}
      <div className="mt-3 p-4 rounded-xl bg-slate-50 border border-slate-200">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <div className="text-xs font-medium text-slate-600">
              {usePass
                ? `MRT / Rapid Pass Fare (${passDiscountPercent}% off)`
                : "Single Journey Fare"}
            </div>
            <div className="text-3xl font-bold text-slate-900 tabular-nums mt-0.5">
              ৳ {activeFare.toFixed(2)}
            </div>
          </div>
          {isValidRoute && (
            <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-white border border-slate-200 text-slate-700 tabular-nums">
              {stops} {stops === 1 ? "stop" : "stops"}
            </span>
          )}
        </div>

        {isValidRoute && (
          <div className="mt-3 pt-3 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
            <span className="inline-flex items-center gap-1.5 font-medium text-slate-800">
              <span>{from}</span>
              <ArrowRight className="w-3.5 h-3.5 text-emerald-700 shrink-0" aria-hidden="true" />
              <span>{to}</span>
            </span>
            <span className="tabular-nums">
              {usePass
                ? `Single Journey: ৳ ${standardFare.toFixed(2)} · You save ৳ ${savings.toFixed(0)} (${passDiscountPercent}% off)`
                : `MRT / Rapid Pass (${passDiscountPercent}% off): ৳ ${passFare.toFixed(2)} (save ৳ ${savings.toFixed(0)})`}
            </span>
          </div>
        )}
      </div>

      <div className="mt-3">
        <AnimatePresence mode="wait">
          {!hasBothStations && (
            <Motion.div
              key={eligibilityKey}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.16 }}
              className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-700 flex items-start gap-2"
            >
              <Info className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" aria-hidden="true" />
              <span>Select origin and destination stations to calculate fare.</span>
            </Motion.div>
          )}

          {isSameStation && (
            <Motion.div
              key={eligibilityKey}
              role="status"
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.16 }}
              className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-sm text-amber-900 flex items-start gap-2"
            >
              <AlertTriangle
                className="w-4 h-4 text-amber-700 shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <span>Origin and destination must be different stations.</span>
            </Motion.div>
          )}

          {isValidRoute && balance == null && (
            <Motion.div
              key={eligibilityKey}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.16 }}
              className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-700 flex items-start gap-2"
            >
              <Info className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" aria-hidden="true" />
              <span>
                Scan a card or use Mock Mode to check if your balance covers this trip.
              </span>
            </Motion.div>
          )}

          {isValidRoute && canTravel === true && (
            <Motion.div
              key={eligibilityKey}
              role="status"
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.16 }}
              className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 flex items-start gap-2"
            >
              <CheckCircle2
                className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <div className="text-sm">
                <div className="font-semibold">You can travel.</div>
                <div className="text-emerald-800 tabular-nums mt-0.5">
                  Remaining after fare: <strong>৳ {remaining.toFixed(2)}</strong>
                </div>
              </div>
            </Motion.div>
          )}

          {isValidRoute && canTravel === false && (
            <Motion.div
              key={eligibilityKey}
              role="status"
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.16 }}
              className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-900 flex items-start gap-2"
            >
              <AlertTriangle
                className="w-4 h-4 text-red-700 shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <div className="text-sm tabular-nums">
                Insufficient balance. Please recharge at least{" "}
                <strong>৳ {shortfall.toFixed(2)}</strong>.
              </div>
            </Motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
