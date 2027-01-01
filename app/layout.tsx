
import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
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
  metadataBase: new URL("https://civicintel.world"),

  title: {
    default: "Civic Intelligence Lab | Making Invisible Systems Visible",
    template: "%s | Civic Intelligence Lab",
  },

  description:
    "Civic Intelligence Lab explores how public policy, economic incentives, institutions, and networks shape communities through interactive, evidence-based research.",
 
openGraph: {
  title: "Civic Intelligence Lab | Making Invisible Systems Visible",
  description:
    "Civic Intelligence Lab explores how public policy, economics, engineering, and environmental systems shape communities through evidence-based research and interactive visualizations.",
  url: "https://civicintel.world",
  siteName: "Civic Intelligence Lab",
  type: "website",
  locale: "en_US",
},

  twitter: {
    card: "summary_large_image",
    title: "Civic Intelligence Lab | Making Invisible Systems Visible",
    description:
      "Independent research making complex economic, political, and institutional networks visible.",
  },
};

export default function RootLayout({
  children,
}: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        {children}
      </body>
    </html>
  );
}
