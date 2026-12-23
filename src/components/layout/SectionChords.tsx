"use client";

import { useEffect } from "react";
import { useReducedMotion } from "@/hooks/useReducedMotion";

/**
 * Two-key vim-style navigation chords: press `g`, then a section key.
 * Never intercepts typing, modifier combinations, or open modal dialogs.
 */
const SECTION_CHORDS: Record<string, string> = {
  h: "home",
  a: "about",
  e: "experience",
  p: "projects",
  s: "skills",
  v: "achievements",
  r: "resume",
  t: "terminal",
  c: "contact",
};

const CHORD_TIMEOUT_MS = 1500;

function isTypingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  if (target.isContentEditable) return true;
  const tag = target.tagName;
  return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT";
}

export function SectionChords() {
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    let armed = false;
    let timeoutId: ReturnType<typeof setTimeout> | null = null;

    const disarm = () => {
      armed = false;
      if (timeoutId) {
        clearTimeout(timeoutId);
        timeoutId = null;
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;
      if (isTypingTarget(e.target)) return;

      if (document.querySelector('[aria-modal="true"]')) {
        disarm();
        return;
      }

      const key = e.key.toLowerCase();

      if (!armed) {
        if (key === "g") {
          armed = true;
          timeoutId = setTimeout(() => {
            armed = false;
            timeoutId = null;
          }, CHORD_TIMEOUT_MS);
        }
        return;
      }

      const sectionId = SECTION_CHORDS[key];
      disarm();
      if (!sectionId) return;

      const section = document.getElementById(sectionId);
      if (!section) return;

      e.preventDefault();
      section.scrollIntoView({
        behavior: reducedMotion ? "auto" : "smooth",
        block: "start",
      });
      window.history.replaceState(null, "", `#${sectionId}`);
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      disarm();
    };
  }, [reducedMotion]);

  return null;
}
