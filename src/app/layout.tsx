import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { FontPreviewProvider } from "@/stores/FontPreviewContext";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "FontPlay | Live Google Fonts Preview",
  description: "Preview any Google Font live on any website URL.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.className} antialiased`}>
        <FontPreviewProvider>
          {children}
        </FontPreviewProvider>
      </body>
    </html>
  );
}

