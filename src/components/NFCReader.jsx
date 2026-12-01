import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion as Motion } from "framer-motion";
import {
  AlertCircle,
  CheckCircle2,
  ChevronDown,
  Info,
  Loader2,
  Nfc,
  RotateCcw,
  Square,
} from "lucide-react";
import { parseBalanceFromNDEFMessage } from "../utils/ndef";

const MOCK_PRESET_BALANCES = [20, 50, 150, 300];
const SCAN_TIMEOUT_MS = 8000;

function formatReadingError(error) {
  if (!error) {
    return (
      "Generic NFC reading error.\n\nSolutions:\n" +
      "• Hold card steady for 3-4 seconds\n" +
      "• Try different positions on phone\n" +
      "• Ensure card is clean and undamaged\n" +
      "• Make sure NFC is enabled and retry"
    );
  }

  switch (error.name) {
    case "NotAllowedError":
      return (
        "NFC permission denied.\n\nSolutions:\n" +
        "• Allow NFC access in browser\n" +
        "• Check device NFC permissions\n" +
        "• Restart browser and try again"
      );
    case "NotSupportedError":
      return (
        "NFC not supported.\n\nRequirements:\n" +
        "• Android device with NFC hardware\n" +
        "• Chrome browser (latest)\n" +
        "• NFC enabled in settings"
      );
    case "InvalidStateError":
      return (
        "NFC scanner state error.\n\nSolutions:\n" +
        "• Close other NFC apps\n" +
        "• Restart browser\n" +
        "• Toggle NFC off and on in settings"
      );
    case "NotReadableError":
      return (
        "Card data not readable.\n\nPossible causes:\n" +
        "• Card is encrypted or protected\n" +
        "• Card does not use NDEF format\n" +
        "• Physical damage to card\n\n" +
        "Many transit and bank cards use proprietary or encrypted sectors (e.g. MIFARE)."
      );
    case "AbortError":
      return "Scan was cancelled.";
    default:
      return (
        `${error.name || "NFC"} error.\n\nGeneral solutions:\n` +
        "• Hold card steady for 3-4 seconds\n" +
        "• Try different positions\n" +
        "• Ensure card is clean and NFC is enabled"
      );
  }
}

/**
 * NFC Reader component for checking Dhaka Metro card balances via Web NFC
 * or simulated Mock Mode on desktop devices.
 */
export default function NFCReader({ onBalance }) {
  const [supported] = useState(
    () => typeof window !== "undefined" && "NDEFReader" in window
  );
  const [scanning, setScanning] = useState(false);
  const [error, setError] = useState("");
  const [mockMode, setMockMode] = useState(false);
  const [lastBalance, setLastBalance] = useState(null);
  const [cardId, setCardId] = useState(null);
  const [debugInfo, setDebugInfo] = useState("");
  const [cardDetected, setCardDetected] = useState(false);
  const [scanAttempts, setScanAttempts] = useState(0);

  const readerRef = useRef(null);
  const scanTimeoutRef = useRef(null);
  const mockTimeoutRef = useRef(null);
  const abortControllerRef = useRef(null);
  const scanningRef = useRef(false);

  const clearTimers = useCallback(() => {
    if (scanTimeoutRef.current) {
      clearTimeout(scanTimeoutRef.current);
      scanTimeoutRef.current = null;
    }
    if (mockTimeoutRef.current) {
      clearTimeout(mockTimeoutRef.current);
      mockTimeoutRef.current = null;
    }
  }, []);

  const cleanupReader = useCallback(() => {
    if (readerRef.current) {
      readerRef.current.onreading = null;
      readerRef.current.onreadingerror = null;
      readerRef.current = null;
    }
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
  }, []);

  const stopScan = useCallback(
    ({ logStop = true } = {}) => {
      const wasScanning = scanningRef.current;
      clearTimers();
      cleanupReader();
      scanningRef.current = false;
      setScanning(false);

      if (logStop && wasScanning) {
        setDebugInfo((prev) =>
          prev ? `${prev}\nScan stopped by user.` : "Scan stopped by user."
        );
      }
    },
    [cleanupReader, clearTimers]
  );

  useEffect(() => {
    return () => {
      stopScan({ logStop: false });
    };
  }, [stopScan]);

  const status = useMemo(() => {
    if (scanning) return mockMode ? "Simulating..." : "Scanning...";
    if (mockMode) return "Mock Mode";
    if (!supported) return "Web NFC unsupported";
    return "Ready";
  }, [supported, scanning, mockMode]);

  const statusBadgeClass = useMemo(() => {
    if (scanning) return "bg-emerald-50 text-emerald-800 border-emerald-200";
    if (mockMode) return "bg-sky-50 text-sky-900 border-sky-200";
    if (!supported) return "bg-amber-50 text-amber-900 border-amber-200";
    return "bg-slate-100 text-slate-700 border-slate-200";
  }, [scanning, mockMode, supported]);

  function handleModeChange(nextMockMode) {
    if (nextMockMode === mockMode) return;
    if (scanningRef.current) {
      stopScan({ logStop: false });
    }
    setMockMode(nextMockMode);
    setError("");
  }

  function handleReset() {
    stopScan({ logStop: false });
    setScanAttempts(0);
    setDebugInfo("");
    setError("");
    setCardDetected(false);
    setLastBalance(null);
    setCardId(null);
    onBalance?.(null);
  }

  async function startScan(presetBalance = null) {
    if (scanningRef.current) return;

    clearTimers();
    cleanupReader();

    const attemptNumber = scanAttempts + 1;
    setError("");
    setCardDetected(false);
    setScanAttempts(attemptNumber);

    if (mockMode) {
      scanningRef.current = true;
      setScanning(true);
      setDebugInfo(
        `Mock scan attempt #${attemptNumber}\nSimulating contactless card read...`
      );

      mockTimeoutRef.current = setTimeout(() => {
        const fakeBalance =
          typeof presetBalance === "number"
            ? presetBalance
            : Math.round((Math.random() * 400 + 50) * 100) / 100;
        const fakeCardId = `MOCK-${Math.random()
          .toString(36)
          .slice(2, 8)
          .toUpperCase()}`;

        mockTimeoutRef.current = null;
        scanningRef.current = false;
        setScanning(false);
        setCardDetected(true);
        setLastBalance(fakeBalance);
        setCardId(fakeCardId);
        onBalance?.(fakeBalance);
        setDebugInfo(
          (prev) =>
            `${prev}\nMock card ${fakeCardId} read: ৳ ${fakeBalance.toFixed(2)}`
        );
      }, 450);
      return;
    }

    if (!supported) {
      setError(
        "This device or browser does not support Web NFC. Use Android Chrome (89+) over HTTPS, or switch to Mock Mode to test on desktop."
      );
      setDebugInfo("Web NFC unavailable: NDEFReader is not present in window.");
      return;
    }

    try {
      setDebugInfo(`Scan attempt #${attemptNumber}\nInitializing NFC scanner...`);

      const controller = new AbortController();
      abortControllerRef.current = controller;

      const reader = new window.NDEFReader();
      readerRef.current = reader;

      scanningRef.current = true;
      setScanning(true);

      scanTimeoutRef.current = setTimeout(() => {
        if (!scanningRef.current) return;
        clearTimers();
        cleanupReader();
        scanningRef.current = false;
        setScanning(false);
        setError(
          "Scan timeout — no NFC card detected within 8 seconds.\n\nTry:\n" +
            "• Holding the card flat against the back NFC antenna\n" +
            "• Removing thick phone cases\n" +
            "• Verifying NFC is enabled in device settings"
        );
        setDebugInfo(
          (prev) => `${prev}\nTimeout: No card detected within 8 seconds.`
        );
      }, SCAN_TIMEOUT_MS);

      reader.onreadingerror = (event) => {
        if (readerRef.current !== reader) return;
        clearTimers();
        cleanupReader();
        scanningRef.current = false;
        setScanning(false);

        const errorType = event?.error?.name || "Unknown";
        setError(formatReadingError(event?.error));
        setDebugInfo(
          (prev) =>
            `${prev}\nReading error: ${errorType}${
              event?.error?.message ? ` — ${event.error.message}` : ""
            }`
        );
      };

      reader.onreading = (event) => {
        if (readerRef.current !== reader) return;
        clearTimers();
        cleanupReader();
        scanningRef.current = false;
        setScanning(false);
        setCardDetected(true);

        try {
          const { message, serialNumber } = event;
          const recordCount = message?.records?.length || 0;
          const parsedBalance = parseBalanceFromNDEFMessage(message);

          setCardId(serialNumber || "(unknown)");
          setDebugInfo(
            (prev) =>
              `${prev}\nCard detected (Serial: ${
                serialNumber || "Unknown"
              }, Records: ${recordCount})`
          );

          if (parsedBalance !== null) {
            setLastBalance(parsedBalance);
            onBalance?.(parsedBalance);
            setError("");
            setDebugInfo(
              (prev) => `${prev}\nBalance loaded: ৳ ${parsedBalance.toFixed(2)}`
            );
          } else {
            const recordTypes =
              message?.records?.map((r) => r.recordType).join(", ") || "none";
            setLastBalance(null);
            onBalance?.(null);
            setError(
              `NFC card detected, but no balance record was found.\n\n` +
                `• Serial: ${serialNumber || "Unknown"}\n` +
                `• Records: ${recordCount} (${recordTypes})\n\n` +
                "The card works with NFC, but uses an encrypted or unsupported format."
            );
            setDebugInfo(
              (prev) =>
                `${prev}\nBalance parsing returned null (record types: ${recordTypes}).`
            );
          }
        } catch (err) {
          setError(`Failed to process NFC data: ${err.message}`);
          setDebugInfo((prev) => `${prev}\nProcessing error: ${err.message}`);
        }
      };

      await reader.scan({ signal: controller.signal });

      if (scanningRef.current && readerRef.current === reader) {
        setDebugInfo(
          (prev) => `${prev}\nNFC scanner active — hold card near device.`
        );
      }
    } catch (err) {
      clearTimers();
      cleanupReader();
      scanningRef.current = false;
      setScanning(false);

      if (err?.name === "AbortError") {
        setDebugInfo((prev) => `${prev}\nScan aborted.`);
        return;
      }

      let message = "Failed to start NFC scan.\n\n";
      if (err?.name === "NotAllowedError") {
        message +=
          "Permission denied. Allow NFC permissions in browser settings and retry.";
      } else if (err?.name === "NotSupportedError") {
        message +=
          "NFC is not supported or disabled on this device. Enable NFC in settings or use Android Chrome.";
      } else {
        message += err?.message || "Unknown error. Refresh the page and retry.";
      }

      setError(message);
      setDebugInfo(
        (prev) =>
          `${prev ? `${prev}\n` : ""}Start error: ${err?.name || "Error"} — ${
            err?.message || "Unknown"
          }`
      );
    }
  }

  const resultKey =
    lastBalance != null
      ? `balance-${lastBalance}`
      : cardDetected
      ? "detected-unparsed"
      : error
      ? "error"
      : "idle";

  return (
    <section
      aria-labelledby="nfc-scanner-heading"
      className="p-4 sm:p-5 rounded-2xl bg-white shadow-xs border border-slate-200"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <div className="flex items-center gap-2 min-w-0">
          <Nfc className="w-5 h-5 text-emerald-700 shrink-0" aria-hidden="true" />
          <h2
            id="nfc-scanner-heading"
            className="text-lg font-semibold text-slate-900 truncate"
          >
            Metro Card Scanner
          </h2>
        </div>
        <span
          className={`text-xs font-medium px-2.5 py-1 rounded-full border whitespace-nowrap ${statusBadgeClass}`}
        >
          {status}
        </span>
      </div>

      {/* Visual Transit Pass Card */}
      <div className="mb-4 rounded-2xl bg-slate-900 text-white p-4 sm:p-5 border border-slate-800 shadow-xs">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-semibold tracking-[0.14em] text-emerald-300 uppercase">
            Niloy MRT Pass
          </span>
          <Nfc className="w-5 h-5 text-emerald-300 shrink-0" aria-hidden="true" />
        </div>

        <div className="mt-4">
          <div className="text-xs text-slate-300">Current Balance</div>
          <div className="mt-1 text-3xl font-bold tracking-tight text-white tabular-nums">
            {lastBalance != null ? `৳ ${lastBalance.toFixed(2)}` : "—"}
          </div>
        </div>

        <div className="mt-4 pt-3 border-t border-slate-800 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="text-[11px] text-slate-400">Card ID</div>
            <div className="font-mono text-xs text-slate-200 truncate">
              {cardId || "Tap card or simulate"}
            </div>
          </div>
          <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-slate-800 text-slate-200 border border-slate-700 shrink-0">
            {lastBalance != null ? "Loaded" : scanning ? "Reading" : "Standby"}
          </span>
        </div>
      </div>

      <div className="flex flex-col gap-3">
        <div
          role="tablist"
          aria-label="Scanner mode"
          className="grid grid-cols-2 p-1 rounded-xl bg-slate-100 border border-slate-200 gap-1"
        >
          {[
            { id: "live", label: "Live NFC", isMock: false },
            { id: "mock", label: "Mock Mode", isMock: true },
          ].map((option) => {
            const active = mockMode === option.isMock;
            return (
              <button
                key={option.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => handleModeChange(option.isMock)}
                className={`relative min-h-[44px] px-3 py-2 rounded-lg text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 cursor-pointer ${
                  active
                    ? "text-slate-900"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {active && (
                  <Motion.span
                    layoutId="nfc-mode-pill"
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                    className="absolute inset-0 rounded-lg bg-white shadow-xs border border-slate-200"
                  />
                )}
                <span className="relative z-10">{option.label}</span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => startScan()}
            disabled={scanning}
            className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 rounded-xl bg-emerald-700 text-white text-sm font-semibold hover:bg-emerald-800 transition-colors disabled:bg-slate-300 disabled:text-slate-600 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 cursor-pointer"
          >
            {scanning ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                <span>{mockMode ? "Simulating..." : "Scanning..."}</span>
              </>
            ) : (
              <>
                <Nfc className="w-4 h-4" aria-hidden="true" />
                <span className="tabular-nums">
                  {mockMode
                    ? "Simulate Scan"
                    : `Start Scan${scanAttempts > 0 ? ` (${scanAttempts})` : ""}`}
                </span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => stopScan()}
            disabled={!scanning}
            className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2 rounded-xl border border-slate-300 bg-white text-slate-800 text-sm font-medium hover:bg-slate-100 transition-colors disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 cursor-pointer"
          >
            <Square className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Stop</span>
          </button>

          {(scanAttempts > 0 || lastBalance != null || error || debugInfo) && (
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-300 bg-slate-100 text-slate-800 text-sm font-medium hover:bg-slate-200 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Reset</span>
            </button>
          )}
        </div>

        {mockMode && (
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
            <div className="text-xs font-medium text-slate-700 mb-2">
              Quick Mock Balances
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {MOCK_PRESET_BALANCES.map((amount) => (
                <button
                  key={amount}
                  type="button"
                  disabled={scanning}
                  onClick={() => startScan(amount)}
                  className="min-h-[44px] px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-slate-800 text-sm font-semibold tabular-nums hover:bg-slate-100 hover:border-slate-400 transition-colors disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 cursor-pointer"
                >
                  ৳ {amount}
                </button>
              ))}
            </div>
          </div>
        )}

        <AnimatePresence mode="wait">
          {lastBalance != null && (
            <Motion.div
              key={resultKey}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.18 }}
              className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900"
            >
              <div className="flex items-center gap-2 text-sm font-semibold text-emerald-900">
                <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" aria-hidden="true" />
                <span>Card Balance Loaded</span>
              </div>
              <p className="text-xs text-emerald-800 mt-1 tabular-nums">
                Ready to verify trips against ৳ {lastBalance.toFixed(2)} pass balance.
              </p>
            </Motion.div>
          )}

          {cardDetected && lastBalance == null && !error && (
            <Motion.div
              key="detected-unparsed"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.18 }}
              className="p-3.5 rounded-xl bg-sky-50 border border-sky-200 text-sky-900"
            >
              <div className="flex items-center gap-2 text-sm font-medium">
                <Info className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>NFC Card Detected</span>
              </div>
              <p className="text-xs text-sky-800 mt-1">
                Your card responds to NFC, but uses a data format we cannot parse yet.
              </p>
            </Motion.div>
          )}

          {error && (
            <Motion.div
              key="scan-error"
              role="alert"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.18 }}
              className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-900 text-sm whitespace-pre-line break-words"
            >
              <div className="flex items-start gap-2">
                <AlertCircle
                  className="w-4 h-4 text-red-700 shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <div className="min-w-0 flex-1">{error}</div>
              </div>
            </Motion.div>
          )}
        </AnimatePresence>

        {debugInfo && (
          <details className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1">
            <summary className="min-h-[44px] flex items-center justify-between gap-2 text-xs font-medium text-slate-700 cursor-pointer select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 rounded">
              <span className="tabular-nums">
                Debug Information
                {scanAttempts > 0 ? ` (${scanAttempts} attempts)` : ""}
              </span>
              <ChevronDown className="w-4 h-4 text-slate-500 shrink-0" aria-hidden="true" />
            </summary>
            <div className="pb-2.5 pt-1 text-xs font-mono text-slate-700 whitespace-pre-line break-words max-h-40 overflow-y-auto border-t border-slate-200">
              {debugInfo}
            </div>
          </details>
        )}

        {!supported && !mockMode && (
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700 space-y-1.5">
            <div className="flex items-center gap-1.5 font-semibold text-slate-800">
              <Info className="w-3.5 h-3.5 text-slate-600 shrink-0" aria-hidden="true" />
              <span>Web NFC Requirements</span>
            </div>
            <ul className="list-disc list-inside space-y-0.5 text-slate-600">
              <li>Android Chrome (version 89+) over HTTPS</li>
              <li>NFC enabled in device settings</li>
              <li>NDEF-compatible card (proprietary MIFARE transit cards may not expose NDEF)</li>
            </ul>
            <p className="text-slate-600 pt-0.5">
              Testing on desktop? Switch to <strong>Mock Mode</strong> above.
            </p>
          </div>
        )}

        {supported && !mockMode && (
          <div className="p-3.5 rounded-xl bg-sky-50 border border-sky-200 text-xs text-sky-900 space-y-1.5">
            <div className="flex items-center gap-1.5 font-semibold">
              <Info className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>NFC Scanning Tips</span>
            </div>
            <ul className="list-disc list-inside space-y-0.5 text-sky-800">
              <li>Hold the card steady against the back of your phone for 2-3 seconds</li>
              <li>Remove thick phone cases if the tag does not trigger</li>
              <li>Many transit cards use encrypted MIFARE rather than Web NFC NDEF</li>
            </ul>
          </div>
        )}
      </div>
    </section>
  );
}
