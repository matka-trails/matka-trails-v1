import type { Metadata } from "next";
import { Suspense } from "react";
import { Toaster } from "react-hot-toast";
import localFont from "next/font/local";
import FloatingWidgets from "@/components/public/layout/FloatingWidgets";
import QueryProvider from "@/components/shared/QueryProvider";
import TopProgressBar from "@/components/shared/TopProgressBar";
import "./globals.css";


const pfReminder = localFont({
  src: "../public/PF Reminder Pro Regular.otf",
  variable: "--font-reminder",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Matka Trails — Weekend Group Travel & Trekking",
  description: "Explore winding trails, meet your group, and travel solo in a curated small group experience led by expert captains.",
  icons: {
    icon: "/favicon.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${pfReminder.variable} h-full`} suppressHydrationWarning>
      <body className="min-h-full flex flex-col font-sans" suppressHydrationWarning>
        <QueryProvider>
          <Suspense fallback={null}>
            <TopProgressBar />
          </Suspense>
          <Toaster
            position="bottom-right"
            toastOptions={{
              duration: 4000,
              style: {
                background: "#111111",
                color: "#ffffff",
                fontFamily: "var(--font-montserrat), sans-serif",
                borderRadius: "var(--radius-md)",
              },
              success: {
                iconTheme: {
                  primary: "#ff6600",
                  secondary: "#ffffff",
                },
              },
            }}
          />
          {children}
          <FloatingWidgets />
        </QueryProvider>
      </body>
    </html>
  );
}
