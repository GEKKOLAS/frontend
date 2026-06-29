import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import { ClerkProvider } from "@clerk/nextjs";
import { shadcn } from "@clerk/ui/themes";
import { Toaster } from "sonner";
import "./globals.css";
import "@clerk/ui/themes/shadcn.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Skylift — Drone Delivery Control",
  description:
    "Dispatch, track, and manage autonomous drone deliveries in real time.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className="dark">
      <body
        className={`${inter.variable} ${jetbrains.variable} font-sans antialiased`}
      >
        <ClerkProvider
          appearance={{
            theme: shadcn,
            variables: {
              colorPrimary: "#22D3EE",
              colorBackground: "#0B0E14",
              colorText: "#E6EAF0",
              colorInputBackground: "#11151D",
              borderRadius: "0.5rem",
            },
          }}
        >
          {children}
          <Toaster
            theme="dark"
            position="bottom-right"
            toastOptions={{
              style: {
                background: "hsl(220 28% 9%)",
                border: "1px solid hsl(217 22% 18%)",
                color: "hsl(210 20% 92%)",
              },
            }}
          />
        </ClerkProvider>
      </body>
    </html>
  );
}
