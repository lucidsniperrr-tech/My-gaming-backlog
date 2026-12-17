import type { Metadata, Viewport } from "next";
import "./globals.css";
export const viewport: Viewport = {themeColor:'#0b1731',width:'device-width',initialScale:1};
export const metadata: Metadata = { manifest:'/vault-assets/manifest.webmanifest', icons:{icon:'/vault-assets/192.png',apple:'/vault-assets/180.png'}, appleWebApp:{capable:true,title:'Vault',statusBarStyle:'default'}, title: "PlayStation Vault — Your Personal Game Universe", description: "A private, cloud-synced PlayStation game backlog and collection tracker." };
export default function RootLayout({children}:{children:React.ReactNode}) { return <html lang="en"><body>{children}</body></html>; }
