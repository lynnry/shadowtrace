"use client";

import { useEffect, useMemo, useState } from "react";
import { Check, Copy, Eye, EyeOff, KeyRound, Lock, ShieldCheck } from "lucide-react";
import { cn } from "@/lib/cn";

type CodecMode = "base64" | "url";

function encodeBase64Utf8(value: string): string {
  const bytes = new TextEncoder().encode(value);
  let binary = "";
  for (const b of bytes) {
    binary += String.fromCharCode(b);
  }
  return btoa(binary);
}

function decodeBase64Utf8(value: string): string {
  const binary = atob(value.trim());
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
}

function estimateEntropy(pw: string): {
  bits: number;
  poolSize: number;
  tier: "Empty" | "Weak" | "Moderate" | "Strong" | "Very Strong";
  tierClass: string;
} {
  if (!pw) {
    return {
      bits: 0,
      poolSize: 0,
      tier: "Empty",
      tierClass: "border-slate-700 bg-slate-900 text-slate-400",
    };
  }

  let poolSize = 0;
  if (/[a-z]/.test(pw)) poolSize += 26;
  if (/[A-Z]/.test(pw)) poolSize += 26;
  if (/[0-9]/.test(pw)) poolSize += 10;
  if (/[^a-zA-Z0-9]/.test(pw)) poolSize += 32;
  if (poolSize === 0) poolSize = 1;

  const bits = Math.round(pw.length * Math.log2(poolSize));

  if (bits < 36) {
    return {
      bits,
      poolSize,
      tier: "Weak",
      tierClass: "border-rose-500/45 bg-rose-500/12 text-rose-200",
    };
  }
  if (bits < 60) {
    return {
      bits,
      poolSize,
      tier: "Moderate",
      tierClass: "border-amber-400/45 bg-amber-500/12 text-amber-200",
    };
  }
  if (bits < 80) {
    return {
      bits,
      poolSize,
      tier: "Strong",
      tierClass: "border-cyan-400/45 bg-cyan-400/12 text-cyan-200",
    };
  }
  return {
    bits,
    poolSize,
    tier: "Very Strong",
    tierClass: "border-emerald-400/45 bg-emerald-500/12 text-emerald-200",
  };
}

export function CyberToolkit() {
  // 1. SHA-256 Hasher
  const [hashInput, setHashInput] = useState("shadowtrace");
  const [hashDigest, setHashDigest] = useState("");
  const [hashError, setHashError] = useState<string | null>(null);
  const [copiedHash, setCopiedHash] = useState(false);

  // 2. Base64 / URL Codec
  const [codecMode, setCodecMode] = useState<CodecMode>("base64");
  const [codecInput, setCodecInput] = useState("aulia@kali:~/shadowtrace");
  const [codecDirection, setCodecDirection] = useState<"encode" | "decode">("encode");

  // 3. Password Entropy Estimator
  const [pwInput, setPwInput] = useState("");
  const [showPw, setShowPw] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function computeSha256() {
      if (!hashInput) {
        setHashDigest("");
        setHashError(null);
        return;
      }

      if (typeof window === "undefined" || !window.crypto?.subtle) {
        setHashDigest("");
        setHashError("Web Crypto API requires HTTPS or localhost.");
        return;
      }

      try {
        const encoded = new TextEncoder().encode(hashInput);
        const buf = await window.crypto.subtle.digest("SHA-256", encoded);
        const hex = Array.from(new Uint8Array(buf))
          .map((b) => b.toString(16).padStart(2, "0"))
          .join("");
        if (!cancelled) {
          setHashDigest(hex);
          setHashError(null);
        }
      } catch {
        if (!cancelled) {
          setHashDigest("");
          setHashError("Unable to compute SHA-256 in this browser context.");
        }
      }
    }

    computeSha256();
    return () => {
      cancelled = true;
    };
  }, [hashInput]);

  const codecResult = useMemo(() => {
    if (!codecInput) return { output: "", error: null as string | null };
    try {
      if (codecMode === "base64") {
        return {
          output:
            codecDirection === "encode"
              ? encodeBase64Utf8(codecInput)
              : decodeBase64Utf8(codecInput),
          error: null,
        };
      }
      return {
        output:
          codecDirection === "encode"
            ? encodeURIComponent(codecInput)
            : decodeURIComponent(codecInput),
        error: null,
      };
    } catch {
      return {
        output: "",
        error: `Invalid ${codecMode === "base64" ? "Base64" : "URL-encoded"} input.`,
      };
    }
  }, [codecInput, codecMode, codecDirection]);

  const entropy = useMemo(() => estimateEntropy(pwInput), [pwInput]);

  const copyDigest = async () => {
    if (!hashDigest) return;
    try {
      await navigator.clipboard.writeText(hashDigest);
      setCopiedHash(true);
      setTimeout(() => setCopiedHash(false), 1800);
    } catch {
      setCopiedHash(false);
    }
  };

  return (
    <div className="cyber-card overflow-hidden rounded-2xl">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-sky-400/15 bg-[#070C18] px-4 py-3">
        <div className="inline-flex items-center gap-2 font-mono text-xs text-cyan-300">
          <ShieldCheck className="h-4 w-4 text-[#367BF0]" aria-hidden="true" />
          <span>crypto-utils // 100% client-side Web Crypto Lab</span>
        </div>
        <span className="rounded border border-emerald-400/25 bg-emerald-500/10 px-2 py-0.5 font-mono text-[10px] text-emerald-200">
          zero network calls
        </span>
      </div>

      <div className="grid grid-cols-1 gap-5 p-5 lg:grid-cols-2">
        {/* Tool 1: SHA-256 Hasher */}
        <div className="rounded-xl border border-sky-400/15 bg-[#05070D]/75 p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="inline-flex items-center gap-2 font-mono text-xs font-semibold text-cyan-300">
              <Lock className="h-3.5 w-3.5 text-[#367BF0]" aria-hidden="true" />
              <span>SHA-256 Digest</span>
            </h3>
            <button
              type="button"
              onClick={copyDigest}
              disabled={!hashDigest}
              className="inline-flex items-center gap-1 rounded border border-sky-400/20 bg-[#0D1526] px-2 py-1 font-mono text-[10px] text-slate-200 hover:border-cyan-400/50 disabled:opacity-40 transition-colors"
            >
              {copiedHash ? (
                <>
                  <Check className="h-3 w-3 text-emerald-300" aria-hidden="true" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="h-3 w-3" aria-hidden="true" />
                  <span>Copy</span>
                </>
              )}
            </button>
          </div>

          <label className="block">
            <span className="sr-only">Text to hash with SHA-256</span>
            <input
              type="text"
              value={hashInput}
              onChange={(e) => setHashInput(e.target.value)}
              maxLength={256}
              placeholder="Enter plaintext to hash..."
              className="w-full rounded-lg border border-slate-800 bg-[#0A101E] px-3 py-2 font-mono text-xs text-slate-100 placeholder:text-slate-600 focus:border-[#367BF0] focus:outline-none"
            />
          </label>

          <div className="rounded-lg border border-slate-800/90 bg-[#070C18] p-2.5 font-mono text-[11px] break-all min-h-[48px]">
            {hashError ? (
              <span className="text-rose-300">{hashError}</span>
            ) : hashDigest ? (
              <span className="text-cyan-200">{hashDigest}</span>
            ) : (
              <span className="text-slate-600">Digest output will appear here...</span>
            )}
          </div>
        </div>

        {/* Tool 2: Base64 / URL Codec */}
        <div className="rounded-xl border border-sky-400/15 bg-[#05070D]/75 p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-mono text-xs font-semibold text-cyan-300">
              Encoding Codec
            </h3>
            <div className="flex items-center gap-1 font-mono text-[10px]">
              {(["base64", "url"] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setCodecMode(mode)}
                  className={cn(
                    "rounded border px-2 py-0.5 uppercase transition-colors",
                    codecMode === mode
                      ? "border-[#367BF0]/60 bg-[#367BF0]/20 text-cyan-200"
                      : "border-slate-800 bg-[#0A101E] text-slate-400"
                  )}
                >
                  {mode}
                </button>
              ))}
              {(["encode", "decode"] as const).map((dir) => (
                <button
                  key={dir}
                  type="button"
                  onClick={() => setCodecDirection(dir)}
                  className={cn(
                    "rounded border px-2 py-0.5 capitalize transition-colors",
                    codecDirection === dir
                      ? "border-cyan-400/55 bg-cyan-400/15 text-cyan-200"
                      : "border-slate-800 bg-[#0A101E] text-slate-400"
                  )}
                >
                  {dir}
                </button>
              ))}
            </div>
          </div>

          <label className="block">
            <span className="sr-only">Codec input text</span>
            <input
              type="text"
              value={codecInput}
              onChange={(e) => setCodecInput(e.target.value)}
              maxLength={256}
              placeholder="Enter text or encoded string..."
              className="w-full rounded-lg border border-slate-800 bg-[#0A101E] px-3 py-2 font-mono text-xs text-slate-100 placeholder:text-slate-600 focus:border-[#367BF0] focus:outline-none"
            />
          </label>

          <div className="rounded-lg border border-slate-800/90 bg-[#070C18] p-2.5 font-mono text-[11px] break-all min-h-[48px]">
            {codecResult.error ? (
              <span className="text-rose-300">{codecResult.error}</span>
            ) : codecResult.output ? (
              <span className="text-slate-200">{codecResult.output}</span>
            ) : (
              <span className="text-slate-600">Codec output will appear here...</span>
            )}
          </div>
        </div>

        {/* Tool 3: Password Entropy Estimator */}
        <div className="rounded-xl border border-sky-400/15 bg-[#05070D]/75 p-4 space-y-3 lg:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="inline-flex items-center gap-2 font-mono text-xs font-semibold text-cyan-300">
              <KeyRound className="h-3.5 w-3.5 text-[#367BF0]" aria-hidden="true" />
              <span>Password Entropy Estimator</span>
            </h3>
            <span className="font-mono text-[10px] text-slate-500">
              100% local — never stored or sent over network
            </span>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <input
                type={showPw ? "text" : "password"}
                value={pwInput}
                onChange={(e) => setPwInput(e.target.value)}
                maxLength={128}
                autoComplete="off"
                placeholder="Type a sample passphrase to inspect charset entropy..."
                aria-label="Sample passphrase for local entropy check"
                className="w-full rounded-lg border border-slate-800 bg-[#0A101E] py-2 pr-10 pl-3 font-mono text-xs text-slate-100 placeholder:text-slate-600 focus:border-[#367BF0] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPw((prev) => !prev)}
                aria-label={showPw ? "Hide sample passphrase" : "Show sample passphrase"}
                className="absolute inset-y-0 right-2 flex items-center text-slate-400 hover:text-cyan-300"
              >
                {showPw ? (
                  <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                )}
              </button>
            </div>

            <div className="flex items-center gap-2.5 font-mono text-xs shrink-0">
              <span className="text-slate-400">
                ~{entropy.bits} bits
              </span>
              <span className="text-slate-600">|</span>
              <span className="text-slate-400">pool {entropy.poolSize}</span>
              <span
                className={cn(
                  "rounded-md border px-2.5 py-1 text-[10px] uppercase tracking-wider",
                  entropy.tierClass
                )}
              >
                {entropy.tier}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
