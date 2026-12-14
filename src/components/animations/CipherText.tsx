"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { cn } from "@/lib/cn";

const GLYPHS = "0123456789ABCDEF#/_-";

interface CipherTextProps {
  text: string;
  className?: string;
  triggerOnHover?: boolean;
  triggerOnMount?: boolean;
}

export function CipherText({
  text,
  className,
  triggerOnHover = true,
  triggerOnMount = false,
}: CipherTextProps) {
  const reducedMotion = useReducedMotion();
  const [display, setDisplay] = useState(text);
  const rafRef = useRef<number>(0);

  const runDecode = useCallback(() => {
    if (reducedMotion) {
      setDisplay(text);
      return;
    }

    if (rafRef.current) cancelAnimationFrame(rafRef.current);

    let iteration = 0;
    const totalLength = text.length;
    const stepRate = Math.max(0.45, totalLength / 28);

    const frame = () => {
      const next = text
        .split("")
        .map((char, idx) => {
          if (char === " " || char === "|" || char === "." || idx < iteration) {
            return char;
          }
          return GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
        })
        .join("");

      setDisplay(next);
      iteration += stepRate;

      if (iteration < totalLength) {
        rafRef.current = requestAnimationFrame(frame);
      } else {
        setDisplay(text);
        rafRef.current = 0;
      }
    };

    rafRef.current = requestAnimationFrame(frame);
  }, [reducedMotion, text]);

  useEffect(() => {
    if (triggerOnMount && !reducedMotion) {
      const id = requestAnimationFrame(runDecode);
      return () => cancelAnimationFrame(id);
    }
    return undefined;
  }, [triggerOnMount, reducedMotion, runDecode]);

  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  return (
    <span
      onMouseEnter={triggerOnHover ? runDecode : undefined}
      className={cn("inline-block", className)}
    >
      {reducedMotion ? text : display}
    </span>
  );
}
