import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = {
  title: "PuQuiza",
  description: "Create, customize and preview quizzes with PuQuiza"
};
export default function RootLayout({children}: Readonly<{children: React.ReactNode}>) {
  return <html lang="en"><body>{children}</body></html>;
}
