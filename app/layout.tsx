// app/layout.tsx
import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Vulnerability Services", // Corrected typo
  keywords: "vulnerability management, cve, cybersecurity",
  description: "vulnerability assessment tool", // Corrected typo
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      {/* Make the body a flex column that takes up at least the full viewport height */}
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased flex flex-col min-h-screen`}>
        {/* Wrap the entire application with AuthProvider if your store uses React Context */}
        
          {/* Navbar now acts as the header AND the main content area wrapper */}
          {/* It needs to flex-grow to take available space */}
          <Navbar >
            {children}
            </Navbar>
          <Footer />
      </body>
    </html>
  );
}