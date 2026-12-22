import type { Metadata } from "next";
import { Archivo } from "next/font/google";
import "../styles/globals.css";

const archivo = Archivo({ subsets: ["latin"], axes: ["wdth"], display: "swap" });

const title = "Kevin Atapattu, software engineer";
const description =
  "Software engineering intern at IBM, founding engineer at Musaic and competitive powerlifter. Graduating from Carleton in 2027.";

export const metadata: Metadata = {
  metadataBase: new URL("https://kev-ata-dot-dev.vercel.app"),
  title,
  description,
  openGraph: { title, description, url: "/", type: "website" }
};

// Runs before the first paint, so the page never flashes the wrong theme.
const setTheme = `
let theme;
try { theme = localStorage.theme } catch {}
document.documentElement.dataset.theme =
  theme || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: setTheme }} />
      </head>
      <body className={archivo.className}>{children}</body>
    </html>
  );
}
