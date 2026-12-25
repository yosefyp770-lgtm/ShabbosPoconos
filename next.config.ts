import type { NextConfig } from "next";

/**
 * NEXT_PUBLIC_ values are sent to every visitor's browser. Stop the build if
 * the two Supabase keys were swapped, so the secret one can never be published.
 */
function isSecretSupabaseKey(key: string): boolean {
  if (key.startsWith("sb_secret_")) return true;
  const payload = key.split(".")[1];
  if (!payload) return false;
  try {
    return JSON.parse(Buffer.from(payload, "base64url").toString()).role === "service_role";
  } catch {
    return false;
  }
}

const publicKey = (process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "").trim();
const secretKey = (process.env.SUPABASE_SERVICE_ROLE_KEY ?? "").trim();
if (publicKey && isSecretSupabaseKey(publicKey)) {
  throw new Error(
    "NEXT_PUBLIC_SUPABASE_ANON_KEY holds the SECRET Supabase key. Put the publishable key there instead."
  );
}
if (secretKey && !isSecretSupabaseKey(secretKey)) {
  throw new Error("SUPABASE_SERVICE_ROLE_KEY does not hold the secret Supabase key.");
}

const nextConfig: NextConfig = {
  /* This site is mostly dynamic (live prices, live availability, admin data),
   * so we don't opt into Cache Components / static prerendering. */
  images: {
    remotePatterns: [],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
