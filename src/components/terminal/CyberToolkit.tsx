"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Braces,
  Check,
  Copy,
  Dices,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  ShieldCheck,
} from "lucide-react";
import {
  computeDigestHex,
  decodeBase64Utf8,
  encodeBase64Utf8,
  generateStrongPassword,
  hasWebCrypto,
} from "@/lib/crypto";
import {
  decodeJwt,
  getJwtExpiryStatus,
  type DecodedJwt,
  type JwtExpiryStatus,
} from "@/lib/jwt";
import { cn } from "@/lib/cn";

type CodecMode = "base64" | "url";

// Demo-only token: header+payload encode a sample identity; signature is a placeholder.
const SAMPLE_JWT =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJhdWxpYUBrYWxpIiwicm9sZSI6InNlY3VyaXR5LWxlYXJuZXIiLCJpYXQiOjE3NjY0NDAwMDAsImV4cCI6MTg5MzQ1NjAwMH0.c2FtcGxlLXNpZ25hdHVyZQ";

function formatJwtExpiry(expiry: JwtExpiryStatus): {
  text: string;
  className: string;
} {
  switch (expiry.state) {
    case "valid":
      return {
        text: `exp ${expiry.expiresAt.toISOString().slice(0, 16).replace("T", " ")} UTC · valid`,
        className: "text-emerald-300",
      };
    case "expired":
      return {
        text: `exp ${expiry.expiresAt.toISOString().slice(0, 16).replace("T", " ")} UTC · expired`,
        className: "text-rose-300",
      };
    case "invalid":
      return {
        text: "exp claim is not a valid numeric timestamp",
        className: "text-amber-300",
      };
    default:
      return {
        text: "no exp claim",
        className: "text-slate-500",
      };
  }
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

  // 3. JWT Inspector (decode-only, never verifies signatures)
  const [jwtInput, setJwtInput] = useState(SAMPLE_JWT);

  // 4. Password Entropy Estimator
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

      if (!hasWebCrypto()) {
        setHashDigest("");
        setHashError("Web Crypto API requires HTTPS or localhost.");
        return;
      }

      try {
        const hex = await computeDigestHex(hashInput, "SHA-256");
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

  const jwtResult = useMemo<{
    decoded: DecodedJwt | null;
    error: string | null;
    expiry: JwtExpiryStatus | null;
  }>(() => {
    if (!jwtInput.trim()) {
      return { decoded: null, error: null, expiry: null };
    }
    try {
      const decoded = decodeJwt(jwtInput);
      return {
        decoded,
        error: null,
        expiry: getJwtExpiryStatus(decoded.payload),
      };
    } catch (error) {
      return {
        decoded: null,
        error:
          error instanceof Error ? error.message : "Unable to decode JWT.",
        expiry: null,
      };
    }
  }, [jwtInput]);

  const jwtExpiry = jwtResult.expiry
    ? formatJwtExpiry(jwtResult.expiry)
    : null;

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

  const handleGeneratePassword = () => {
    try {
      setPwInput(generateStrongPassword(20));
      setShowPw(true);
    } catch {
      // Secure randomness unavailable; leave the current input untouched.
    }
  };

  return (
    <div className="cyber-card overflow-hidden rounded-xl">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.07] bg-[#080C16] px-4 py-2.5">
        <div className="inline-flex items-center gap-2 font-mono text-xs text-slate-300">
          <ShieldCheck className="h-3.5 w-3.5 text-[#367BF0]" aria-hidden="true" />
          <span>crypto-utils</span>
        </div>
        <span className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
          local web crypto
        </span>
      </div>

      <div className="grid grid-cols-1 gap-4 p-5 lg:grid-cols-2">
        {/* Tool 1: SHA-256 Hasher */}
        <div className="rounded-lg border border-white/[0.07] bg-[#05070D] p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="inline-flex items-center gap-2 font-mono text-xs font-medium text-slate-200">
              <Lock className="h-3.5 w-3.5 text-[#367BF0]" aria-hidden="true" />
              <span>SHA-256 Digest</span>
            </h3>
            <button
              type="button"
              onClick={copyDigest}
              disabled={!hashDigest}
              className="inline-flex items-center gap-1 rounded border border-white/10 bg-[#080C16] px-2 py-1 font-mono text-[10px] text-slate-300 hover:border-white/25 hover:text-white disabled:opacity-40 transition-colors"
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
              className="w-full rounded-md border border-white/10 bg-[#080C16] px-3 py-2 font-mono text-xs text-slate-100 placeholder:text-slate-600 focus:border-[#367BF0] focus:outline-none"
            />
          </label>

          <div className="rounded-md border border-white/[0.06] bg-[#080C16] p-2.5 font-mono text-[11px] break-all min-h-[48px]">
            {hashError ? (
              <span className="text-rose-300">{hashError}</span>
            ) : hashDigest ? (
              <span className="text-slate-200">{hashDigest}</span>
            ) : (
              <span className="text-slate-600">Digest output will appear here...</span>
            )}
          </div>
        </div>

        {/* Tool 2: Base64 / URL Codec */}
        <div className="rounded-lg border border-white/[0.07] bg-[#05070D] p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-mono text-xs font-medium text-slate-200">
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
                      ? "border-white/25 bg-white/[0.07] text-slate-50"
                      : "border-white/[0.06] bg-transparent text-slate-500 hover:text-slate-300"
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
                      ? "border-[#367BF0]/60 bg-[#367BF0]/15 text-slate-50"
                      : "border-white/[0.06] bg-transparent text-slate-500 hover:text-slate-300"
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
              className="w-full rounded-md border border-white/10 bg-[#080C16] px-3 py-2 font-mono text-xs text-slate-100 placeholder:text-slate-600 focus:border-[#367BF0] focus:outline-none"
            />
          </label>

          <div className="rounded-md border border-white/[0.06] bg-[#080C16] p-2.5 font-mono text-[11px] break-all min-h-[48px]">
            {codecResult.error ? (
              <span className="text-rose-300">{codecResult.error}</span>
            ) : codecResult.output ? (
              <span className="text-slate-200">{codecResult.output}</span>
            ) : (
              <span className="text-slate-600">Codec output will appear here...</span>
            )}
          </div>
        </div>

        {/* Tool 3: JWT Inspector */}
        <div className="rounded-lg border border-white/[0.07] bg-[#05070D] p-4 space-y-3 lg:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="inline-flex items-center gap-2 font-mono text-xs font-medium text-slate-200">
              <Braces className="h-3.5 w-3.5 text-[#367BF0]" aria-hidden="true" />
              <span>JWT Inspector</span>
            </h3>
            <span className="font-mono text-[10px] text-slate-500">
              decode only · signature not verified
            </span>
          </div>

          <label className="block">
            <span className="sr-only">JSON Web Token to inspect</span>
            <textarea
              value={jwtInput}
              onChange={(e) => setJwtInput(e.target.value)}
              rows={2}
              maxLength={2048}
              spellCheck={false}
              placeholder="Paste a three-segment JWT (header.payload.signature)..."
              className="w-full resize-y rounded-md border border-white/10 bg-[#080C16] px-3 py-2 font-mono text-[11px] leading-relaxed text-slate-100 placeholder:text-slate-600 focus:border-[#367BF0] focus:outline-none"
            />
          </label>

          {jwtResult.error ? (
            <div className="rounded-md border border-rose-500/25 bg-rose-500/[0.06] p-2.5 font-mono text-[11px] text-rose-300">
              {jwtResult.error}
            </div>
          ) : jwtResult.decoded ? (
            <div className="space-y-3">
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                <div className="rounded-md border border-white/[0.06] bg-[#080C16] p-3">
                  <p className="mb-1.5 font-mono text-[10px] uppercase tracking-wider text-slate-500">
                    Header
                  </p>
                  <pre className="overflow-x-auto whitespace-pre-wrap break-all font-mono text-[11px] leading-relaxed text-cyan-200">
                    {JSON.stringify(jwtResult.decoded.header, null, 2)}
                  </pre>
                </div>
                <div className="rounded-md border border-white/[0.06] bg-[#080C16] p-3">
                  <p className="mb-1.5 font-mono text-[10px] uppercase tracking-wider text-slate-500">
                    Payload
                  </p>
                  <pre className="overflow-x-auto whitespace-pre-wrap break-all font-mono text-[11px] leading-relaxed text-slate-200">
                    {JSON.stringify(jwtResult.decoded.payload, null, 2)}
                  </pre>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] text-slate-500">
                <span>
                  signature:{" "}
                  {jwtResult.decoded.hasSignature
                    ? `present (${jwtResult.decoded.signature.length} chars) — not verified locally`
                    : "missing"}
                </span>
                {jwtExpiry && (
                  <span className={jwtExpiry.className}>{jwtExpiry.text}</span>
                )}
              </div>
            </div>
          ) : (
            <div className="rounded-md border border-white/[0.06] bg-[#080C16] p-2.5 font-mono text-[11px] text-slate-600">
              Paste a token above to inspect its decoded header and payload...
            </div>
          )}
        </div>

        {/* Tool 4: Password Entropy Estimator */}
        <div className="rounded-lg border border-white/[0.07] bg-[#05070D] p-4 space-y-3 lg:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="inline-flex items-center gap-2 font-mono text-xs font-medium text-slate-200">
              <KeyRound className="h-3.5 w-3.5 text-[#367BF0]" aria-hidden="true" />
              <span>Password Entropy Estimator</span>
            </h3>
            <span className="font-mono text-[10px] text-slate-500">
              Evaluated &amp; generated locally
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
                className="w-full rounded-md border border-white/10 bg-[#080C16] py-2 pr-10 pl-3 font-mono text-xs text-slate-100 placeholder:text-slate-600 focus:border-[#367BF0] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPw((prev) => !prev)}
                aria-label={showPw ? "Hide sample passphrase" : "Show sample passphrase"}
                className="absolute inset-y-0 right-2 flex items-center text-slate-400 hover:text-slate-100"
              >
                {showPw ? (
                  <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                )}
              </button>
            </div>

            <button
              type="button"
              onClick={handleGeneratePassword}
              aria-label="Generate a strong random password"
              className="inline-flex w-full shrink-0 items-center justify-center gap-1.5 rounded-md border border-white/10 bg-[#080C16] px-3 py-2 font-mono text-[11px] text-slate-300 hover:border-[#367BF0]/60 hover:text-white transition-colors sm:w-auto"
            >
              <Dices className="h-3.5 w-3.5 text-[#367BF0]" aria-hidden="true" />
              <span>Generate</span>
            </button>

            <div className="flex items-center gap-2.5 font-mono text-xs shrink-0">
              <span className="text-slate-400">
                ~{entropy.bits} bits
              </span>
              <span className="text-slate-700">|</span>
              <span className="text-slate-400">pool {entropy.poolSize}</span>
              <span
                className={cn(
                  "rounded border px-2 py-0.5 text-[10px] uppercase tracking-wider",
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
