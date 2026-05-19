import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { AuthProvider } from "@/context/AuthContext";
import { ThemeProvider } from "@/context/ThemeContext";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Dnyansagar Classes | IIT JEE, NEET & MHT CET Coaching",
  description:
    "Modern coaching batches for IIT JEE, NEET, and MHT CET aspirants with live classes, mock tests, and expert educators.",
  icons: {
    icon: [{ url: "/favicon.ico", sizes: "64x64", type: "image/x-icon" }],
    shortcut: "/favicon.ico",
    apple: [{ url: "/favicon.ico", sizes: "64x64", type: "image/x-icon" }],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <AuthProvider>
          <ThemeProvider>{children}</ThemeProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
