import type { NextConfig } from "next";
// Allow a public project reference to override the legacy URL at build time.
const projectRef = process.env.VAULT_SUPABASE_PROJECT_REF?.trim();
if (projectRef && !/^[a-z0-9]{20}$/.test(projectRef)) throw new Error('Invalid Supabase project reference');
const nextConfig: NextConfig = {
  ...(projectRef ? { env: { NEXT_PUBLIC_SUPABASE_URL: 'https://' + projectRef + '.supabase.co' } } : {}),
  images: { remotePatterns: [{ protocol: "https", hostname: "**" }] } };
export default nextConfig;
