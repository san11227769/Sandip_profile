import type { Metadata } from "next";
import { getSiteCopy } from "@/lib/portfolio-content";
import "./globals.css";

export async function generateMetadata(): Promise<Metadata> {
  const copy = await getSiteCopy();
  return {
    title: copy.siteMetaTitle,
    description: copy.siteMetaDescription,
    openGraph: {
      title: copy.siteMetaTitle,
      description: copy.siteOgDescription,
      type: "website",
    },
  };
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body>{children}</body>
    </html>
  );
}
