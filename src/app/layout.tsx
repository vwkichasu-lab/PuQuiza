import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = {
  title: "PuQuiza",
  description: "Computer-based examination workspace"
};
export default function RootLayout({children}: Readonly<{children: React.ReactNode}>) {
  return <html lang="en"><body>{children}</body></html>;
}
