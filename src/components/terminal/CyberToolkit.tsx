"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  Braces,
  Check,
  Copy,
  Dices,
  Eye,
  EyeOff,
  FileText,
  Fingerprint,
  KeyRound,
  Link2,
  Lock,
  RefreshCw,
  ShieldCheck,
} from "lucide-react";
import {
  computeBufferDigestHex,
  computeDigestHex,
  computeHmacHex,
  decryptTextWithPassphrase,
  decodeBase64Utf8,
  encodeBase64Utf8,
  encryptTextWithPassphrase,
  generateHexToken,
  generateStrongPassword,
  generateUuidV4,
  hasVaultCrypto,
  hasWebCrypto,
  VAULT_DEFAULT_ITERATIONS,
  type DigestAlgorithm,
} from "@/lib/crypto";
import {
  decodeBase32Utf8,
  encodeBase32Utf8,
} from "@/lib/base32";
import { decodeHexUtf8, encodeHexUtf8 } from "@/lib/hex";
import {
  decodeJwt,
  getJwtExpiryStatus,
  type DecodedJwt,
  type JwtExpiryStatus,
} from "@/lib/jwt";
import { useCopyToClipboard } from "@/hooks/useCopyToClipboard";
import {
  compareChecksum,
  formatFileSize,
  type ChecksumComparisonStatus,
} from "@/lib/checksum";
import {
  generateTotp,
  getTotpRemainingSeconds,
  TOTP_DEFAULT_PERIOD,
  type TotpAlgorithm,
  type TotpResult,
} from "@/lib/totp";
import {
  derivePbkdf2,
  PBKDF2_DEFAULT_ITERATIONS,
  PBKDF2_MAX_ITERATIONS,
  PBKDF2_MIN_ITERATIONS,
  type KdfHash,
  type Pbkdf2Result,
} from "@/lib/kdf";
import {
  inspectUrl,
  type UrlInspection,
  type UrlWarningSeverity,
} from "@/lib/url";
import { cn } from "@/lib/cn";

type CodecMode = "base64" | "base32" | "hex" | "url";

const CODEC_LABEL: Record<CodecMode, string> = {
  base64: "Base64",
  base32: "Base32",
  hex: "Hex",
  url: "URL-encoded",
};
type VaultMode = "encrypt" | "decrypt";

const URL_WARNING_CLASS: Record<UrlWarningSeverity, string> = {
  high: "border-rose-500/25 bg-rose-500/[0.06] text-rose-200",
  medium: "border-amber-400/25 bg-amber-500/[0.06] text-amber-200",
  low: "border-white/10 bg-white/[0.03] text-slate-300",
  info: "border-cyan-400/20 bg-cyan-400/[0.05] text-cyan-200",
};

const CHECKSUM_STATUS_TEXT: Record<
  ChecksumComparisonStatus,
  { label: string; className: string }
> = {
  empty: {
    label: "Paste an expected SHA-256 digest to compare.",
    className: "text-slate-500",
  },
  match: {
    label: "Checksum verified — digests match.",
    className: "text-emerald-300",
  },
  mismatch: {
    label: "Checksum mismatch — digests differ.",
    className: "text-rose-300",
  },
  invalid: {
    label: "Expected digest must be 64 hexadecimal characters.",
    className: "text-amber-300",
  },
};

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

  // 2. Base64 / Base32 / URL Codec
  const [codecMode, setCodecMode] = useState<CodecMode>("base64");
  const [codecInput, setCodecInput] = useState("aulia@kali:~/shadowtrace");
  const [codecDirection, setCodecDirection] = useState<"encode" | "decode">("encode");

  // 3. URL Inspector (offline heuristics)
  const [urlInput, setUrlInput] = useState(
    "https://github.com/lynnry/shadowtrace?tab=readme#top"
  );

  // 4. Token Forge (UUID v4 + hex tokens)
  const [uuidValue, setUuidValue] = useState("");
  const [tokenBytes, setTokenBytes] = useState<16 | 24 | 32>(24);
  const [tokenValue, setTokenValue] = useState("");
  const [tokenError, setTokenError] = useState<string | null>(null);
  const [regenerateNonce, setRegenerateNonce] = useState(0);

  // 5. HMAC Signer
  const [hmacSecret, setHmacSecret] = useState("local-demo-secret");
  const [hmacMessage, setHmacMessage] = useState("aulia@kali");
  const [hmacAlgorithm, setHmacAlgorithm] =
    useState<DigestAlgorithm>("SHA-256");
  const [hmacDigest, setHmacDigest] = useState("");
  const [hmacError, setHmacError] = useState<string | null>(null);

  // 6. Passphrase Vault (AES-256-GCM + PBKDF2)
  const [vaultMode, setVaultMode] = useState<VaultMode>("encrypt");
  const [vaultPassphrase, setVaultPassphrase] = useState("demo-passphrase");
  const [showVaultPassphrase, setShowVaultPassphrase] = useState(false);
  const [vaultInput, setVaultInput] = useState("Shadowtrace local vault note.");
  const [vaultOutput, setVaultOutput] = useState("");
  const [vaultError, setVaultError] = useState<string | null>(null);
  const [vaultBusy, setVaultBusy] = useState(false);

  // 7. JWT Inspector (decode-only, never verifies signatures)
  const [jwtInput, setJwtInput] = useState(SAMPLE_JWT);

  // 8. Password Entropy Estimator
  const [pwInput, setPwInput] = useState("");
  const [showPw, setShowPw] = useState(false);

  // 9. Local File Checksum Verifier
  const [checksumFileName, setChecksumFileName] = useState<string | null>(null);
  const [checksumFileSize, setChecksumFileSize] = useState(0);
  const [checksumDigest, setChecksumDigest] = useState("");
  const [checksumExpected, setChecksumExpected] = useState("");
  const [checksumError, setChecksumError] = useState<string | null>(null);
  const [checksumBusy, setChecksumBusy] = useState(false);
  const checksumRequestRef = useRef(0);

  // 10. TOTP Preview (RFC 6238)
  const [totpSecret, setTotpSecret] = useState("JBSWY3DPEHPK3PXP");
  const [totpDigits, setTotpDigits] = useState<6 | 8>(6);
  const [totpAlgorithm, setTotpAlgorithm] = useState<TotpAlgorithm>("SHA-1");
  const [totpResult, setTotpResult] = useState<TotpResult | null>(null);
  const [totpError, setTotpError] = useState<string | null>(null);
  const [totpNow, setTotpNow] = useState(0);

  // 11. PBKDF2 Key Derivation
  const [kdfPassphrase, setKdfPassphrase] = useState("demo-passphrase");
  const [kdfSalt, setKdfSalt] = useState("shadowtrace-salt");
  const [kdfIterations, setKdfIterations] = useState("100000");
  const [kdfHash, setKdfHash] = useState<KdfHash>("SHA-256");
  const [kdfResult, setKdfResult] = useState<Pbkdf2Result | null>(null);
  const [kdfError, setKdfError] = useState<string | null>(null);
  const [kdfBusy, setKdfBusy] = useState(false);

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
      if (codecMode === "base32") {
        return {
          output:
            codecDirection === "encode"
              ? encodeBase32Utf8(codecInput)
              : decodeBase32Utf8(codecInput),
          error: null,
        };
      }
      if (codecMode === "hex") {
        return {
          output:
            codecDirection === "encode"
              ? encodeHexUtf8(codecInput)
              : decodeHexUtf8(codecInput),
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
        error: `Invalid ${CODEC_LABEL[codecMode]} input.`,
      };
    }
  }, [codecInput, codecMode, codecDirection]);

  useEffect(() => {
    let cancelled = false;

    async function generateTokens() {
      try {
        const nextUuid = generateUuidV4();
        const nextToken = generateHexToken(tokenBytes);
        if (!cancelled) {
          setUuidValue(nextUuid);
          setTokenValue(nextToken);
          setTokenError(null);
        }
      } catch {
        if (!cancelled) {
          setUuidValue("");
          setTokenValue("");
          setTokenError("Secure random source unavailable in this browser.");
        }
      }
    }

    generateTokens();
    return () => {
      cancelled = true;
    };
  }, [tokenBytes, regenerateNonce]);

  useEffect(() => {
    let cancelled = false;

    async function computeHmac() {
      if (!hmacSecret) {
        setHmacDigest("");
        setHmacError("Enter a secret key to sign the message.");
        return;
      }
      if (!hasWebCrypto()) {
        setHmacDigest("");
        setHmacError("Web Crypto API requires HTTPS or localhost.");
        return;
      }

      try {
        const hex = await computeHmacHex(hmacMessage, hmacSecret, hmacAlgorithm);
        if (!cancelled) {
          setHmacDigest(hex);
          setHmacError(null);
        }
      } catch {
        if (!cancelled) {
          setHmacDigest("");
          setHmacError(`Unable to compute HMAC-${hmacAlgorithm} locally.`);
        }
      }
    }

    computeHmac();
    return () => {
      cancelled = true;
    };
  }, [hmacMessage, hmacSecret, hmacAlgorithm]);

  const urlResult = useMemo<{
    inspection: UrlInspection | null;
    error: string | null;
  }>(() => {
    if (!urlInput.trim()) {
      return { inspection: null, error: null };
    }
    try {
      return { inspection: inspectUrl(urlInput), error: null };
    } catch (error) {
      return {
        inspection: null,
        error: error instanceof Error ? error.message : "Unable to inspect URL.",
      };
    }
  }, [urlInput]);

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

  const checksumComparison = useMemo(() => {
    if (!checksumDigest) return null;
    return compareChecksum(checksumExpected, checksumDigest);
  }, [checksumDigest, checksumExpected]);

  const totpBucket =
    totpNow > 0
      ? Math.floor(totpNow / 1000 / TOTP_DEFAULT_PERIOD) *
        TOTP_DEFAULT_PERIOD *
        1000
      : 0;

  useEffect(() => {
    const tick = () => setTotpNow(Date.now());
    const initialId = setTimeout(tick, 0);
    const intervalId = setInterval(tick, 1000);
    return () => {
      clearTimeout(initialId);
      clearInterval(intervalId);
    };
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function computeTotpCode() {
      if (totpBucket <= 0) return;
      if (!totpSecret.trim()) {
        setTotpResult(null);
        setTotpError("Enter a Base32 secret to preview a TOTP code.");
        return;
      }
      if (!hasWebCrypto()) {
        setTotpResult(null);
        setTotpError("Web Crypto API requires HTTPS or localhost.");
        return;
      }

      try {
        const result = await generateTotp(totpSecret, {
          digits: totpDigits,
          algorithm: totpAlgorithm,
          timestamp: totpBucket,
        });
        if (!cancelled) {
          setTotpResult(result);
          setTotpError(null);
        }
      } catch (error) {
        if (!cancelled) {
          setTotpResult(null);
          setTotpError(
            error instanceof Error
              ? error.message
              : "Unable to generate TOTP code locally."
          );
        }
      }
    }

    computeTotpCode();
    return () => {
      cancelled = true;
    };
  }, [totpSecret, totpDigits, totpAlgorithm, totpBucket]);

  const totpRemaining =
    totpNow > 0
      ? getTotpRemainingSeconds(totpNow, TOTP_DEFAULT_PERIOD)
      : TOTP_DEFAULT_PERIOD;

  const formattedTotpCode = totpResult
    ? totpResult.code.length === 6
      ? `${totpResult.code.slice(0, 3)} ${totpResult.code.slice(3)}`
      : `${totpResult.code.slice(0, 4)} ${totpResult.code.slice(4)}`
    : "";

  useEffect(() => {
    let cancelled = false;

    async function computeDerivedKey() {
      const iterations = Number(kdfIterations);
      if (!kdfPassphrase || !kdfSalt) {
        setKdfResult(null);
        setKdfError("Enter both a passphrase and a salt.");
        setKdfBusy(false);
        return;
      }
      if (
        !/^\d+$/.test(kdfIterations) ||
        !Number.isInteger(iterations) ||
        iterations < PBKDF2_MIN_ITERATIONS ||
        iterations > PBKDF2_MAX_ITERATIONS
      ) {
        setKdfResult(null);
        setKdfError(
          `Iterations must be between ${PBKDF2_MIN_ITERATIONS.toLocaleString("en-US")} and ${PBKDF2_MAX_ITERATIONS.toLocaleString("en-US")}.`
        );
        setKdfBusy(false);
        return;
      }
      if (!hasWebCrypto()) {
        setKdfResult(null);
        setKdfError("Web Crypto API requires HTTPS or localhost.");
        setKdfBusy(false);
        return;
      }

      setKdfBusy(true);
      try {
        const result = await derivePbkdf2(kdfPassphrase, kdfSalt, {
          iterations,
          hash: kdfHash,
          length: 32,
        });
        if (!cancelled) {
          setKdfResult(result);
          setKdfError(null);
        }
      } catch (error) {
        if (!cancelled) {
          setKdfResult(null);
          setKdfError(
            error instanceof Error
              ? error.message
              : "Unable to derive key locally."
          );
        }
      } finally {
        if (!cancelled) setKdfBusy(false);
      }
    }

    computeDerivedKey();
    return () => {
      cancelled = true;
    };
  }, [kdfPassphrase, kdfSalt, kdfIterations, kdfHash]);

  const { copiedKey, copy } = useCopyToClipboard();

  const handleChecksumFile = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const requestId = checksumRequestRef.current + 1;
    checksumRequestRef.current = requestId;
    setChecksumFileName(file.name);
    setChecksumFileSize(file.size);
    setChecksumDigest("");
    setChecksumError(null);

    if (!hasWebCrypto()) {
      setChecksumError("Web Crypto API requires HTTPS or localhost.");
      return;
    }

    setChecksumBusy(true);
    try {
      const buffer = await file.arrayBuffer();
      const digest = await computeBufferDigestHex(buffer, "SHA-256");
      if (checksumRequestRef.current !== requestId) return;
      setChecksumDigest(digest);
    } catch {
      if (checksumRequestRef.current !== requestId) return;
      setChecksumError("Unable to read or hash this local file.");
    } finally {
      if (checksumRequestRef.current === requestId) {
        setChecksumBusy(false);
      }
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

  const handleVaultModeChange = (nextMode: VaultMode) => {
    if (nextMode === vaultMode) return;
    setVaultMode(nextMode);
    setVaultError(null);
    setVaultOutput("");
    setVaultInput(vaultOutput);
  };

  const handleVaultRun = async () => {
    setVaultError(null);
    if (!vaultInput.trim()) {
      setVaultOutput("");
      setVaultError(
        vaultMode === "encrypt"
          ? "Enter text to encrypt."
          : "Paste a stvault:v1 payload to decrypt."
      );
      return;
    }
    if (!hasVaultCrypto()) {
      setVaultOutput("");
      setVaultError("Web Crypto API requires HTTPS or localhost.");
      return;
    }

    setVaultBusy(true);
    try {
      const result =
        vaultMode === "encrypt"
          ? await encryptTextWithPassphrase(vaultInput, vaultPassphrase)
          : await decryptTextWithPassphrase(vaultInput, vaultPassphrase);
      setVaultOutput(result);
    } catch (error) {
      setVaultOutput("");
      setVaultError(
        error instanceof Error
          ? error.message
          : "Unable to complete the local vault operation."
      );
    } finally {
      setVaultBusy(false);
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
              onClick={() => copy(hashDigest, "hash")}
              disabled={!hashDigest}
              className="inline-flex items-center gap-1 rounded border border-white/10 bg-[#080C16] px-2 py-1 font-mono text-[10px] text-slate-300 hover:border-white/25 hover:text-white disabled:opacity-40 transition-colors"
            >
              {copiedKey === "hash" ? (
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

        {/* Tool 2: Base64 / Base32 / URL Codec */}
        <div className="rounded-lg border border-white/[0.07] bg-[#05070D] p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-mono text-xs font-medium text-slate-200">
              Encoding Codec
            </h3>
            <div className="flex items-center gap-1 font-mono text-[10px]">
              {(["base64", "base32", "hex", "url"] as const).map((mode) => (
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

        {/* Tool 3: URL Inspector */}
        <div className="rounded-lg border border-white/[0.07] bg-[#05070D] p-4 space-y-3 lg:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="inline-flex items-center gap-2 font-mono text-xs font-medium text-slate-200">
              <Link2 className="h-3.5 w-3.5 text-[#367BF0]" aria-hidden="true" />
              <span>URL Inspector</span>
            </h3>
            <div className="flex items-center gap-2">
              <span className="font-mono text-[10px] text-slate-500">
                heuristic · offline
              </span>
              <button
                type="button"
                onClick={() =>
                  copy(urlResult.inspection?.normalizedUrl ?? "", "url")
                }
                disabled={!urlResult.inspection}
                className="inline-flex items-center gap-1 rounded border border-white/10 bg-[#080C16] px-2 py-1 font-mono text-[10px] text-slate-300 hover:border-white/25 hover:text-white disabled:opacity-40 transition-colors"
              >
                {copiedKey === "url" ? (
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
          </div>

          <label className="block">
            <span className="sr-only">URL to inspect</span>
            <input
              type="text"
              inputMode="url"
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              maxLength={1024}
              autoComplete="off"
              spellCheck={false}
              placeholder="https://example.com/path?key=value#fragment"
              className="w-full rounded-md border border-white/10 bg-[#080C16] px-3 py-2 font-mono text-xs text-slate-100 placeholder:text-slate-600 focus:border-[#367BF0] focus:outline-none"
            />
          </label>

          {urlResult.error ? (
            <div className="rounded-md border border-rose-500/25 bg-rose-500/[0.06] p-2.5 font-mono text-[11px] text-rose-300">
              {urlResult.error}
            </div>
          ) : urlResult.inspection ? (
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-2 lg:grid-cols-4">
                <div className="min-w-0 rounded-md border border-white/[0.06] bg-[#080C16] p-2.5">
                  <p className="mb-1 font-mono text-[10px] uppercase tracking-wider text-slate-500">
                    Host
                  </p>
                  <p className="break-all font-mono text-[11px] text-cyan-200">
                    {urlResult.inspection.host}
                  </p>
                </div>
                <div className="min-w-0 rounded-md border border-white/[0.06] bg-[#080C16] p-2.5">
                  <p className="mb-1 font-mono text-[10px] uppercase tracking-wider text-slate-500">
                    Scheme
                  </p>
                  <p className="flex items-center gap-1.5 font-mono text-[11px] text-slate-200">
                    <span>{urlResult.inspection.protocol}</span>
                    <span
                      className={cn(
                        "rounded border px-1 py-0.5 text-[9px] uppercase",
                        urlResult.inspection.secure
                          ? "border-emerald-400/30 bg-emerald-500/10 text-emerald-200"
                          : "border-rose-400/30 bg-rose-500/10 text-rose-200"
                      )}
                    >
                      {urlResult.inspection.secure ? "tls" : "plain"}
                    </span>
                  </p>
                </div>
                <div className="min-w-0 rounded-md border border-white/[0.06] bg-[#080C16] p-2.5">
                  <p className="mb-1 font-mono text-[10px] uppercase tracking-wider text-slate-500">
                    Port
                  </p>
                  <p className="font-mono text-[11px] text-slate-200">
                    {urlResult.inspection.port ||
                      (urlResult.inspection.secure ? "443 default" : "80 default")}
                  </p>
                </div>
                <div className="min-w-0 rounded-md border border-white/[0.06] bg-[#080C16] p-2.5">
                  <p className="mb-1 font-mono text-[10px] uppercase tracking-wider text-slate-500">
                    Path
                  </p>
                  <p className="break-all font-mono text-[11px] text-slate-200">
                    {urlResult.inspection.pathname}
                    {urlResult.inspection.hash && (
                      <span className="text-slate-500">
                        {urlResult.inspection.hash}
                      </span>
                    )}
                  </p>
                </div>
              </div>

              {urlResult.inspection.warnings.length > 0 ? (
                <ul className="space-y-1.5" aria-label="URL heuristic warnings">
                  {urlResult.inspection.warnings.map((warning) => (
                    <li
                      key={warning.code}
                      className={cn(
                        "flex items-start gap-2 rounded-md border px-2.5 py-2 font-mono text-[11px] leading-relaxed",
                        URL_WARNING_CLASS[warning.severity]
                      )}
                    >
                      <span className="shrink-0 rounded border border-current/30 px-1 py-0.5 text-[9px] uppercase tracking-wider">
                        {warning.severity}
                      </span>
                      <span>{warning.message}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="rounded-md border border-emerald-400/20 bg-emerald-500/[0.04] px-2.5 py-2 font-mono text-[11px] text-emerald-200">
                  No heuristic warnings for this URL.
                </p>
              )}

              {urlResult.inspection.query.length > 0 && (
                <div className="rounded-md border border-white/[0.06] bg-[#080C16] p-2.5">
                  <p className="mb-1.5 font-mono text-[10px] uppercase tracking-wider text-slate-500">
                    Query parameters ({urlResult.inspection.query.length})
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {urlResult.inspection.query.map((param, index) => (
                      <span
                        key={`${param.key}-${index}`}
                        className="max-w-full break-all rounded border border-white/10 bg-[#05070D] px-2 py-0.5 font-mono text-[10px] text-slate-300"
                      >
                        <span className="text-cyan-300">{param.key}</span>
                        {param.value && ` = ${param.value}`}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="rounded-md border border-white/[0.06] bg-[#080C16] p-2.5 font-mono text-[11px] text-slate-600">
              Paste a URL above to inspect its components and risk heuristics...
            </div>
          )}
        </div>

        {/* Tool 4: Token Forge */}
        <div className="rounded-lg border border-white/[0.07] bg-[#05070D] p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="inline-flex items-center gap-2 font-mono text-xs font-medium text-slate-200">
              <Fingerprint className="h-3.5 w-3.5 text-[#367BF0]" aria-hidden="true" />
              <span>Token Forge</span>
            </h3>
            <button
              type="button"
              onClick={() => setRegenerateNonce((value) => value + 1)}
              className="inline-flex items-center gap-1 rounded border border-white/10 bg-[#080C16] px-2 py-1 font-mono text-[10px] text-slate-300 hover:border-white/25 hover:text-white transition-colors"
            >
              <RefreshCw className="h-3 w-3 text-[#367BF0]" aria-hidden="true" />
              <span>Regenerate</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 font-mono text-[10px]">
            <span className="text-slate-500">token bytes</span>
            {([16, 24, 32] as const).map((bytes) => (
              <button
                key={bytes}
                type="button"
                aria-pressed={tokenBytes === bytes}
                onClick={() => setTokenBytes(bytes)}
                className={cn(
                  "rounded border px-2 py-0.5 transition-colors",
                  tokenBytes === bytes
                    ? "border-[#367BF0]/60 bg-[#367BF0]/15 text-slate-50"
                    : "border-white/[0.06] bg-transparent text-slate-500 hover:text-slate-300"
                )}
              >
                {bytes}
              </button>
            ))}
            <span className="ml-auto text-slate-600">
              {tokenBytes * 8} bits
            </span>
          </div>

          {tokenError ? (
            <div className="rounded-md border border-rose-500/25 bg-rose-500/[0.06] p-2.5 font-mono text-[11px] text-rose-300">
              {tokenError}
            </div>
          ) : (
            <div className="space-y-2">
              <div className="rounded-md border border-white/[0.06] bg-[#080C16] p-2.5 space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
                    UUID v4
                  </span>
                  <button
                    type="button"
                    onClick={() => copy(uuidValue, "uuid")}
                    disabled={!uuidValue}
                    aria-label="Copy generated UUID v4"
                    className="inline-flex items-center gap-1 rounded border border-white/10 px-1.5 py-0.5 font-mono text-[10px] text-slate-400 hover:border-white/25 hover:text-white disabled:opacity-40 transition-colors"
                  >
                    {copiedKey === "uuid" ? (
                      <Check className="h-3 w-3 text-emerald-300" aria-hidden="true" />
                    ) : (
                      <Copy className="h-3 w-3" aria-hidden="true" />
                    )}
                    <span>{copiedKey === "uuid" ? "Copied" : "Copy"}</span>
                  </button>
                </div>
                <p className="font-mono text-[11px] break-all text-cyan-200">
                  {uuidValue || "generating locally..."}
                </p>
              </div>

              <div className="rounded-md border border-white/[0.06] bg-[#080C16] p-2.5 space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
                    Hex token
                  </span>
                  <button
                    type="button"
                    onClick={() => copy(tokenValue, "token")}
                    disabled={!tokenValue}
                    aria-label="Copy generated hex token"
                    className="inline-flex items-center gap-1 rounded border border-white/10 px-1.5 py-0.5 font-mono text-[10px] text-slate-400 hover:border-white/25 hover:text-white disabled:opacity-40 transition-colors"
                  >
                    {copiedKey === "token" ? (
                      <Check className="h-3 w-3 text-emerald-300" aria-hidden="true" />
                    ) : (
                      <Copy className="h-3 w-3" aria-hidden="true" />
                    )}
                    <span>{copiedKey === "token" ? "Copied" : "Copy"}</span>
                  </button>
                </div>
                <p className="font-mono text-[11px] break-all text-slate-200">
                  {tokenValue || "generating locally..."}
                </p>
              </div>
            </div>
          )}

          <p className="font-mono text-[10px] text-slate-600">
            Generated locally via Web Crypto — never sent to a server.
          </p>
        </div>

        {/* Tool 5: HMAC Signer */}
        <div className="rounded-lg border border-white/[0.07] bg-[#05070D] p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="inline-flex items-center gap-2 font-mono text-xs font-medium text-slate-200">
              <ShieldCheck className="h-3.5 w-3.5 text-[#367BF0]" aria-hidden="true" />
              <span>HMAC Signer</span>
            </h3>
            <span className="font-mono text-[10px] text-slate-500">
              non-extractable key
            </span>
          </div>

          <div className="space-y-2">
            <label className="block">
              <span className="sr-only">HMAC secret key</span>
              <input
                type="text"
                value={hmacSecret}
                onChange={(e) => setHmacSecret(e.target.value)}
                maxLength={128}
                autoComplete="off"
                spellCheck={false}
                placeholder="Secret key (demo only)..."
                className="w-full rounded-md border border-white/10 bg-[#080C16] px-3 py-2 font-mono text-xs text-slate-100 placeholder:text-slate-600 focus:border-[#367BF0] focus:outline-none"
              />
            </label>
            <label className="block">
              <span className="sr-only">HMAC message to sign</span>
              <input
                type="text"
                value={hmacMessage}
                onChange={(e) => setHmacMessage(e.target.value)}
                maxLength={256}
                autoComplete="off"
                spellCheck={false}
                placeholder="Message to authenticate..."
                className="w-full rounded-md border border-white/10 bg-[#080C16] px-3 py-2 font-mono text-xs text-slate-100 placeholder:text-slate-600 focus:border-[#367BF0] focus:outline-none"
              />
            </label>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1 font-mono text-[10px]">
              {(["SHA-256", "SHA-512"] as const).map((algorithm) => (
                <button
                  key={algorithm}
                  type="button"
                  aria-pressed={hmacAlgorithm === algorithm}
                  onClick={() => setHmacAlgorithm(algorithm)}
                  className={cn(
                    "rounded border px-2 py-0.5 transition-colors",
                    hmacAlgorithm === algorithm
                      ? "border-white/25 bg-white/[0.07] text-slate-50"
                      : "border-white/[0.06] bg-transparent text-slate-500 hover:text-slate-300"
                  )}
                >
                  {algorithm}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => copy(hmacDigest, "hmac")}
              disabled={!hmacDigest}
              className="inline-flex items-center gap-1 rounded border border-white/10 bg-[#080C16] px-2 py-1 font-mono text-[10px] text-slate-300 hover:border-white/25 hover:text-white disabled:opacity-40 transition-colors"
            >
              {copiedKey === "hmac" ? (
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

          <div className="rounded-md border border-white/[0.06] bg-[#080C16] p-2.5 font-mono text-[11px] break-all min-h-[48px]">
            {hmacError ? (
              <span className="text-rose-300">{hmacError}</span>
            ) : hmacDigest ? (
              <span className="text-slate-200">{hmacDigest}</span>
            ) : (
              <span className="text-slate-600">
                HMAC output will appear here...
              </span>
            )}
          </div>

          <p className="font-mono text-[10px] text-slate-600">
            Demo values only — never paste real production secrets.
          </p>
        </div>

        {/* Tool 6: Passphrase Vault */}
        <div className="rounded-lg border border-white/[0.07] bg-[#05070D] p-4 space-y-3 lg:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="inline-flex items-center gap-2 font-mono text-xs font-medium text-slate-200">
              <Lock className="h-3.5 w-3.5 text-[#367BF0]" aria-hidden="true" />
              <span>Passphrase Vault</span>
            </h3>
            <span className="font-mono text-[10px] text-slate-500">
              AES-256-GCM · PBKDF2-SHA256
            </span>
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-1.5 font-mono text-[10px]">
                {(["encrypt", "decrypt"] as const).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    aria-pressed={vaultMode === mode}
                    onClick={() => handleVaultModeChange(mode)}
                    className={cn(
                      "rounded border px-2.5 py-1 capitalize transition-colors",
                      vaultMode === mode
                        ? "border-[#367BF0]/60 bg-[#367BF0]/15 text-slate-50"
                        : "border-white/[0.06] bg-transparent text-slate-500 hover:text-slate-300"
                    )}
                  >
                    {mode}
                  </button>
                ))}
                <span className="ml-auto text-slate-600">
                  local only
                </span>
              </div>

              <label className="block">
                <span className="sr-only">Vault passphrase</span>
                <div className="relative">
                  <input
                    type={showVaultPassphrase ? "text" : "password"}
                    value={vaultPassphrase}
                    onChange={(e) => setVaultPassphrase(e.target.value)}
                    maxLength={128}
                    autoComplete="new-password"
                    spellCheck={false}
                    placeholder="Passphrase (min 8 characters)..."
                    className="w-full rounded-md border border-white/10 bg-[#080C16] px-3 py-2 pr-9 font-mono text-xs text-slate-100 placeholder:text-slate-600 focus:border-[#367BF0] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowVaultPassphrase((value) => !value)}
                    aria-label={
                      showVaultPassphrase
                        ? "Hide vault passphrase"
                        : "Show vault passphrase"
                    }
                    className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-slate-500 transition-colors hover:text-slate-200"
                  >
                    {showVaultPassphrase ? (
                      <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                      <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                  </button>
                </div>
              </label>

              <label className="block">
                <span className="mb-1 block font-mono text-[10px] uppercase tracking-wider text-slate-500">
                  {vaultMode === "encrypt" ? "Plaintext" : "Vault payload"}
                </span>
                <textarea
                  value={vaultInput}
                  onChange={(e) => setVaultInput(e.target.value)}
                  rows={4}
                  maxLength={vaultMode === "encrypt" ? 4096 : 8192}
                  spellCheck={false}
                  placeholder={
                    vaultMode === "encrypt"
                      ? "Type a note to encrypt locally..."
                      : "Paste a stvault:v1 envelope..."
                  }
                  className="w-full resize-y rounded-md border border-white/10 bg-[#080C16] px-3 py-2 font-mono text-[11px] leading-relaxed text-slate-100 placeholder:text-slate-600 focus:border-[#367BF0] focus:outline-none"
                />
              </label>

              <button
                type="button"
                onClick={handleVaultRun}
                disabled={vaultBusy}
                className="inline-flex items-center gap-2 rounded-lg border border-[#367BF0]/50 bg-[#367BF0]/15 px-3.5 py-2 font-mono text-xs font-medium text-slate-50 transition-colors hover:border-[#367BF0] hover:bg-[#367BF0]/25 disabled:opacity-50"
              >
                <Lock className="h-3.5 w-3.5 text-[#60A5FA]" aria-hidden="true" />
                <span>
                  {vaultBusy
                    ? "Working locally..."
                    : vaultMode === "encrypt"
                      ? "Encrypt locally"
                      : "Decrypt locally"}
                </span>
              </button>
            </div>

            <div className="flex flex-col rounded-md border border-white/[0.06] bg-[#080C16] p-3">
              <div className="mb-2 flex items-center justify-between gap-2">
                <p className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
                  {vaultMode === "encrypt" ? "Ciphertext envelope" : "Recovered plaintext"}
                </p>
                <button
                  type="button"
                  onClick={() => copy(vaultOutput, "vault")}
                  disabled={!vaultOutput}
                  className="inline-flex items-center gap-1 rounded border border-white/10 px-1.5 py-0.5 font-mono text-[10px] text-slate-400 transition-colors hover:border-white/25 hover:text-white disabled:opacity-40"
                >
                  {copiedKey === "vault" ? (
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

              <div className="flex-1 rounded border border-white/[0.05] bg-[#05070D] p-2.5 font-mono text-[11px] leading-relaxed min-h-[168px]">
                {vaultError ? (
                  <span className="text-rose-300">{vaultError}</span>
                ) : vaultOutput ? (
                  <span
                    className={cn(
                      "whitespace-pre-wrap",
                      vaultMode === "encrypt"
                        ? "break-all text-cyan-200"
                        : "text-slate-200"
                    )}
                  >
                    {vaultOutput}
                  </span>
                ) : (
                  <span className="text-slate-600">
                    {vaultMode === "encrypt"
                      ? "Encrypted envelope will appear here..."
                      : "Recovered text will appear here..."}
                  </span>
                )}
              </div>

              <p className="mt-2.5 font-mono text-[10px] leading-relaxed text-slate-600">
                {VAULT_DEFAULT_ITERATIONS.toLocaleString("en-US")} PBKDF2
                iterations · AES-256-GCM · demo passphrase only.
              </p>
            </div>
          </div>
        </div>

        {/* Tool 7: JWT Inspector */}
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

        {/* Tool 8: Password Entropy Estimator */}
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

        {/* Tool 9: Local File Checksum Verifier */}
        <div className="rounded-lg border border-white/[0.07] bg-[#05070D] p-4 space-y-3 lg:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="inline-flex items-center gap-2 font-mono text-xs font-medium text-slate-200">
              <FileText className="h-3.5 w-3.5 text-[#367BF0]" aria-hidden="true" />
              <span>File Checksum Verifier</span>
            </h3>
            <span className="font-mono text-[10px] text-slate-500">
              SHA-256 · hashed locally, never uploaded
            </span>
          </div>

          <div className="grid gap-3 lg:grid-cols-2">
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center gap-2">
                <label
                  className={cn(
                    "inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-white/10 bg-[#080C16] px-3 py-2 font-mono text-[11px] text-slate-300 transition-colors hover:border-[#367BF0]/60 hover:text-white",
                    checksumBusy && "pointer-events-none opacity-60"
                  )}
                >
                  <FileText className="h-3.5 w-3.5 text-[#367BF0]" aria-hidden="true" />
                  <span>{checksumBusy ? "Hashing locally..." : "Choose local file"}</span>
                  <input
                    type="file"
                    onChange={handleChecksumFile}
                    className="sr-only"
                    aria-label="Choose a local file to hash with SHA-256"
                  />
                </label>
                {checksumFileName && (
                  <span className="min-w-0 truncate font-mono text-[10px] text-slate-500">
                    {checksumFileName} · {formatFileSize(checksumFileSize)}
                  </span>
                )}
              </div>

              <div className="rounded-md border border-white/[0.06] bg-[#080C16] p-2.5 font-mono text-[11px] break-all min-h-[48px]">
                {checksumError ? (
                  <span className="text-rose-300">{checksumError}</span>
                ) : checksumDigest ? (
                  <span className="text-slate-200">{checksumDigest}</span>
                ) : (
                  <span className="text-slate-600">
                    {checksumBusy
                      ? "Reading file bytes and computing SHA-256..."
                      : "File digest will appear here..."}
                  </span>
                )}
              </div>

              <button
                type="button"
                onClick={() => copy(checksumDigest, "file-hash")}
                disabled={!checksumDigest}
                className="inline-flex items-center gap-1 rounded border border-white/10 bg-[#080C16] px-2 py-1 font-mono text-[10px] text-slate-300 transition-colors hover:border-white/25 hover:text-white disabled:opacity-40"
              >
                {copiedKey === "file-hash" ? (
                  <>
                    <Check className="h-3 w-3 text-emerald-300" aria-hidden="true" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3 w-3" aria-hidden="true" />
                    <span>Copy file digest</span>
                  </>
                )}
              </button>
            </div>

            <div className="space-y-2.5">
              <label className="block">
                <span className="mb-1 block font-mono text-[10px] uppercase tracking-wider text-slate-500">
                  Expected SHA-256 digest
                </span>
                <input
                  type="text"
                  value={checksumExpected}
                  onChange={(e) => setChecksumExpected(e.target.value)}
                  maxLength={160}
                  spellCheck={false}
                  autoComplete="off"
                  placeholder="Paste a published checksum to verify..."
                  className="w-full rounded-md border border-white/10 bg-[#080C16] px-3 py-2 font-mono text-xs text-slate-100 placeholder:text-slate-600 focus:border-[#367BF0] focus:outline-none"
                />
              </label>

              {checksumComparison ? (
                <p
                  aria-live="polite"
                  className={cn(
                    "rounded-md border border-white/[0.06] bg-[#080C16] px-2.5 py-2 font-mono text-[11px]",
                    CHECKSUM_STATUS_TEXT[checksumComparison.status].className
                  )}
                >
                  {CHECKSUM_STATUS_TEXT[checksumComparison.status].label}
                </p>
              ) : (
                <p className="rounded-md border border-white/[0.06] bg-[#080C16] px-2.5 py-2 font-mono text-[11px] text-slate-600">
                  Select a file above, then compare it against an expected hash.
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Tool 10: TOTP Preview */}
        <div className="rounded-lg border border-white/[0.07] bg-[#05070D] p-4 space-y-3 lg:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="inline-flex items-center gap-2 font-mono text-xs font-medium text-slate-200">
              <Lock className="h-3.5 w-3.5 text-[#367BF0]" aria-hidden="true" />
              <span>TOTP Preview</span>
            </h3>
            <span className="font-mono text-[10px] text-slate-500">
              RFC 6238 · 30s period · local only
            </span>
          </div>

          <div className="grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
            <div className="space-y-3">
              <label className="block">
                <span className="mb-1 block font-mono text-[10px] uppercase tracking-wider text-slate-500">
                  Base32 secret
                </span>
                <input
                  type="text"
                  value={totpSecret}
                  onChange={(e) => setTotpSecret(e.target.value)}
                  maxLength={256}
                  spellCheck={false}
                  autoComplete="off"
                  placeholder="JBSWY3DPEHPK3PXP"
                  className="w-full rounded-md border border-white/10 bg-[#080C16] px-3 py-2 font-mono text-xs text-slate-100 placeholder:text-slate-600 focus:border-[#367BF0] focus:outline-none"
                />
              </label>

              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 font-mono text-[10px]">
                <div className="flex items-center gap-1.5">
                  <span className="uppercase tracking-wider text-slate-500">
                    digits
                  </span>
                  {([6, 8] as const).map((digits) => (
                    <button
                      key={digits}
                      type="button"
                      aria-pressed={totpDigits === digits}
                      onClick={() => setTotpDigits(digits)}
                      className={cn(
                        "rounded border px-2 py-0.5 transition-colors",
                        totpDigits === digits
                          ? "border-[#367BF0]/60 bg-[#367BF0]/15 text-slate-50"
                          : "border-white/[0.06] bg-transparent text-slate-500 hover:text-slate-300"
                      )}
                    >
                      {digits}
                    </button>
                  ))}
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="uppercase tracking-wider text-slate-500">
                    algo
                  </span>
                  {(["SHA-1", "SHA-256", "SHA-512"] as const).map((algorithm) => (
                    <button
                      key={algorithm}
                      type="button"
                      aria-pressed={totpAlgorithm === algorithm}
                      onClick={() => setTotpAlgorithm(algorithm)}
                      className={cn(
                        "rounded border px-2 py-0.5 transition-colors",
                        totpAlgorithm === algorithm
                          ? "border-[#367BF0]/60 bg-[#367BF0]/15 text-slate-50"
                          : "border-white/[0.06] bg-transparent text-slate-500 hover:text-slate-300"
                      )}
                    >
                      {algorithm}
                    </button>
                  ))}
                </div>
              </div>

              <p className="font-mono text-[10px] leading-relaxed text-slate-600">
                Demo secret only. Paste any Base32 authenticator secret to
                preview its current code locally; nothing is transmitted.
              </p>
            </div>

            <div className="flex flex-col rounded-md border border-white/[0.06] bg-[#080C16] p-3.5">
              <div className="flex items-center justify-between gap-2">
                <p className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
                  Current code
                </p>
                <button
                  type="button"
                  onClick={() => copy(totpResult?.code ?? "", "totp")}
                  disabled={!totpResult}
                  className="inline-flex items-center gap-1 rounded border border-white/10 px-1.5 py-0.5 font-mono text-[10px] text-slate-300 transition-colors hover:border-white/25 hover:text-white disabled:opacity-40"
                >
                  {copiedKey === "totp" ? (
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

              <div className="flex flex-1 flex-col justify-center py-3">
                {totpError ? (
                  <p className="font-mono text-[11px] text-rose-300">
                    {totpError}
                  </p>
                ) : totpResult ? (
                  <>
                    <p
                      aria-live="polite"
                      className="font-mono text-2xl font-medium tracking-[0.22em] text-slate-50 sm:text-3xl"
                    >
                      {formattedTotpCode}
                    </p>
                    <div className="mt-3 h-px w-full overflow-hidden bg-white/10">
                      <div
                        className="h-full bg-[#367BF0] transition-[width] duration-1000 ease-linear"
                        style={{
                          width: `${(totpRemaining / TOTP_DEFAULT_PERIOD) * 100}%`,
                        }}
                      />
                    </div>
                    <div className="mt-2 flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] text-slate-500">
                      <span>
                        {totpResult.algorithm} · {totpResult.digits} digits
                      </span>
                      <span>resets in {totpRemaining}s</span>
                    </div>
                  </>
                ) : (
                  <p className="font-mono text-[11px] text-slate-600">
                    Waiting for local clock...
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Tool 11: PBKDF2 Key Derivation */}
        <div className="rounded-lg border border-white/[0.07] bg-[#05070D] p-4 space-y-3 lg:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="inline-flex items-center gap-2 font-mono text-xs font-medium text-slate-200">
              <KeyRound className="h-3.5 w-3.5 text-[#367BF0]" aria-hidden="true" />
              <span>PBKDF2 Key Derivation</span>
            </h3>
            <span className="font-mono text-[10px] text-slate-500">
              Web Crypto · 32 bytes · local only
            </span>
          </div>

          <div className="grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
            <div className="space-y-3">
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="block">
                  <span className="mb-1 block font-mono text-[10px] uppercase tracking-wider text-slate-500">
                    Passphrase
                  </span>
                  <input
                    type="text"
                    value={kdfPassphrase}
                    onChange={(e) => setKdfPassphrase(e.target.value)}
                    maxLength={128}
                    spellCheck={false}
                    autoComplete="off"
                    className="w-full rounded-md border border-white/10 bg-[#080C16] px-3 py-2 font-mono text-xs text-slate-100 placeholder:text-slate-600 focus:border-[#367BF0] focus:outline-none"
                  />
                </label>
                <label className="block">
                  <span className="mb-1 block font-mono text-[10px] uppercase tracking-wider text-slate-500">
                    Salt
                  </span>
                  <input
                    type="text"
                    value={kdfSalt}
                    onChange={(e) => setKdfSalt(e.target.value)}
                    maxLength={128}
                    spellCheck={false}
                    autoComplete="off"
                    className="w-full rounded-md border border-white/10 bg-[#080C16] px-3 py-2 font-mono text-xs text-slate-100 placeholder:text-slate-600 focus:border-[#367BF0] focus:outline-none"
                  />
                </label>
              </div>

              <div className="flex flex-wrap items-end gap-4">
                <label className="block">
                  <span className="mb-1 block font-mono text-[10px] uppercase tracking-wider text-slate-500">
                    Iterations
                  </span>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={kdfIterations}
                    onChange={(e) => setKdfIterations(e.target.value)}
                    maxLength={9}
                    spellCheck={false}
                    autoComplete="off"
                    className="w-32 rounded-md border border-white/10 bg-[#080C16] px-3 py-2 font-mono text-xs text-slate-100 focus:border-[#367BF0] focus:outline-none"
                  />
                </label>
                <div className="flex items-center gap-1.5 font-mono text-[10px]">
                  <span className="uppercase tracking-wider text-slate-500">
                    hash
                  </span>
                  {(["SHA-256", "SHA-512"] as const).map((hash) => (
                    <button
                      key={hash}
                      type="button"
                      aria-pressed={kdfHash === hash}
                      onClick={() => setKdfHash(hash)}
                      className={cn(
                        "rounded border px-2 py-1 transition-colors",
                        kdfHash === hash
                          ? "border-[#367BF0]/60 bg-[#367BF0]/15 text-slate-50"
                          : "border-white/[0.06] bg-transparent text-slate-500 hover:text-slate-300"
                      )}
                    >
                      {hash}
                    </button>
                  ))}
                </div>
                <div className="flex items-center gap-1.5 font-mono text-[10px]">
                  {[10_000, PBKDF2_DEFAULT_ITERATIONS].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setKdfIterations(String(preset))}
                      className="rounded border border-white/[0.06] px-2 py-1 text-slate-500 transition-colors hover:text-slate-300"
                    >
                      {preset.toLocaleString("en-US")}
                    </button>
                  ))}
                </div>
              </div>

              <p className="font-mono text-[10px] leading-relaxed text-slate-600">
                Demonstration inputs only. Key material is derived in memory
                with PBKDF2 and never leaves this browser tab.
              </p>
            </div>

            <div className="flex flex-col rounded-md border border-white/[0.06] bg-[#080C16] p-3.5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <p className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
                  Derived key
                </p>
                <span className="font-mono text-[10px] text-slate-500">
                  {kdfBusy
                    ? "deriving..."
                    : kdfResult
                      ? `${kdfResult.hash} · ${kdfResult.length} bytes`
                      : "—"}
                </span>
              </div>

              {kdfError ? (
                <p className="font-mono text-[11px] text-rose-300">{kdfError}</p>
              ) : kdfResult ? (
                <>
                  <div className="space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
                        hex
                      </span>
                      <button
                        type="button"
                        onClick={() => copy(kdfResult.hex, "kdf-hex")}
                        className="inline-flex items-center gap-1 rounded border border-white/10 px-1.5 py-0.5 font-mono text-[10px] text-slate-300 transition-colors hover:border-white/25 hover:text-white"
                      >
                        {copiedKey === "kdf-hex" ? (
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
                    <p className="break-all rounded border border-white/[0.06] bg-[#05070D] px-2.5 py-2 font-mono text-[11px] text-slate-200">
                      {kdfResult.hex}
                    </p>
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
                        base64
                      </span>
                      <button
                        type="button"
                        onClick={() => copy(kdfResult.base64, "kdf-b64")}
                        className="inline-flex items-center gap-1 rounded border border-white/10 px-1.5 py-0.5 font-mono text-[10px] text-slate-300 transition-colors hover:border-white/25 hover:text-white"
                      >
                        {copiedKey === "kdf-b64" ? (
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
                    <p className="break-all rounded border border-white/[0.06] bg-[#05070D] px-2.5 py-2 font-mono text-[11px] text-slate-200">
                      {kdfResult.base64}
                    </p>
                  </div>
                  <p className="font-mono text-[10px] text-slate-600">
                    {kdfResult.iterations.toLocaleString("en-US")} iterations
                  </p>
                </>
              ) : (
                <p className="font-mono text-[11px] text-slate-600">
                  {kdfBusy ? "Deriving key..." : "Derived key will appear here."}
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
