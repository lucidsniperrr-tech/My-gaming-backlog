import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = { title: "PlayStation Vault — Your Personal Game Universe", description: "A private, cloud-synced PlayStation game backlog and collection tracker." };
export default function RootLayout({children}:{children:React.ReactNode}) { return <html lang="en"><body>{children}</body></html>; }