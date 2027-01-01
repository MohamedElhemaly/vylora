import localFont from "next/font/local";

export const almarai = localFont({
  src: [
    { path: "../fonts/almarai-arabic-300-normal.woff2", weight: "300", style: "normal" },
    { path: "../fonts/almarai-arabic-400-normal.woff2", weight: "400", style: "normal" },
    { path: "../fonts/almarai-arabic-700-normal.woff2", weight: "700", style: "normal" },
    { path: "../fonts/almarai-arabic-800-normal.woff2", weight: "800", style: "normal" },
    { path: "../fonts/almarai-latin-400-normal.woff2", weight: "400", style: "normal" },
  ],
  variable: "--font-almarai",
  display: "swap",
});

export const marcellus = localFont({
  src: [
    { path: "../fonts/marcellus-latin-400-normal.woff2", weight: "400", style: "normal" },
  ],
  variable: "--font-marcellus",
  display: "swap",
});

export const ibmPlexArabic = localFont({
  src: [
    { path: "../fonts/ibm-plex-sans-arabic-arabic-400-normal.woff2", weight: "400", style: "normal" },
    { path: "../fonts/ibm-plex-sans-arabic-arabic-500-normal.woff2", weight: "500", style: "normal" },
    { path: "../fonts/ibm-plex-sans-arabic-arabic-700-normal.woff2", weight: "700", style: "normal" },
    { path: "../fonts/ibm-plex-sans-arabic-latin-400-normal.woff2", weight: "400", style: "normal" },
  ],
  variable: "--font-ibm-plex-ar",
  display: "swap",
});

export const jost = localFont({
  src: [
    { path: "../fonts/jost-latin-300-normal.woff2", weight: "300", style: "normal" },
    { path: "../fonts/jost-latin-400-normal.woff2", weight: "400", style: "normal" },
    { path: "../fonts/jost-latin-500-normal.woff2", weight: "500", style: "normal" },
  ],
  variable: "--font-jost",
  display: "swap",
});

export const fontVariables = [
  almarai.variable,
  marcellus.variable,
  ibmPlexArabic.variable,
  jost.variable,
].join(" ");
