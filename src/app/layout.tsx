import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import Navbar from "./Navbar";
import { AuthProvider } from "../contexts/AuthContext";
import { ActivityProvider } from '../contexts/ActivityContext';

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "ForensIQ - AI-Powered Speech & Debate Coach",
  description: "Master the art of public speaking and debate with AI-powered feedback and coaching.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
      </head>
      <body className={`${inter.className} bg-black text-white`}>
        <ActivityProvider>
          <AuthProvider>
            <Navbar />
            {children}
          </AuthProvider>
        </ActivityProvider>
      </body>
    </html>
  );
}
