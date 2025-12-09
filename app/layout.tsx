import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

import { UserProvider } from "@/app/context/UserContext";
import ServiceWorkerRegister from "@/app/components/ServiceWorkerRegister";
import NotificationSetup from "./components/NotificationSetup";
import 'leaflet/dist/leaflet.css'

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const viewport: Viewport = {
  themeColor: "#ffffff",
};

export const metadata: Metadata = {
  title: "Magang Management",
  description: "Aplikasi PWA untuk sistem pelaporan magang SMK",
  manifest: "/manifest.json",
  icons: {
    icon: "/icon/icon-192.png",
    apple: "/icon/icon-192.png",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="bg-white text-black">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
        suppressHydrationWarning
      >
        {/* Global state */}
        <UserProvider>
          
          {/* Registrasi SW & Notifikasi tetap client component */}
          <ServiceWorkerRegister />
          
          {/* Halaman / layout spesifik akan dirender di sini */}
          {children}
        </UserProvider>
      </body>
    </html>
  );
}
