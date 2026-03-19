import type { Metadata } from "next";
import "./globals.css";
import Sidebar from "@/components/Sidebar";
import { StoreProvider } from "@/lib/store";

export const metadata: Metadata = {
  title: "Farm & Forge Academy — Schedule Manager",
  description: "Elite student-athlete scheduling and operations tool",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <link
          href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="antialiased">
        <StoreProvider>
          <Sidebar />
          <main className="ml-60 min-h-screen">
            <div className="max-w-7xl mx-auto px-8 py-8">{children}</div>
          </main>
        </StoreProvider>
      </body>
    </html>
  );
}
