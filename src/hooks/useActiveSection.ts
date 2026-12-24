"use client";

import { useEffect, useState } from "react";

const OBSERVER_OPTIONS: IntersectionObserverInit = {
  rootMargin: "-25% 0px -55% 0px",
  threshold: [0.1, 0.25, 0.5],
};

/**
 * Tracks which page section currently occupies the reading band.
 * Pass a stable array of section ids to avoid re-creating the observer.
 */
export function useActiveSection(
  sectionIds: readonly string[],
  initialId?: string
): [string, (id: string) => void] {
  const [activeId, setActiveId] = useState(initialId ?? sectionIds[0] ?? "");

  useEffect(() => {
    const elements = sectionIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0) return;

    const observer = new IntersectionObserver((entries) => {
      const visible = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
      if (visible[0]?.target.id) {
        setActiveId(visible[0].target.id);
      }
    }, OBSERVER_OPTIONS);

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [sectionIds]);

  return [activeId, setActiveId];
}
