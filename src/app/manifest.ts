import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Aulia Rahmania Falah — Shadowtrace Portfolio",
    short_name: "Shadowtrace",
    description:
      "Cybersecurity-inspired developer portfolio of Aulia Rahmania Falah, Informatics Engineering student at ITERA.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#05070D",
    theme_color: "#05070D",
    lang: "en",
    categories: ["portfolio", "developer", "cybersecurity"],
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "any",
      },
      {
        src: "/favicon.ico",
        sizes: "any",
        type: "image/x-icon",
      },
    ],
  };
}
