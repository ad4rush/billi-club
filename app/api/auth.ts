import { env } from "cloudflare:workers";
import { createRemoteJWKSet, jwtVerify } from "jose";

const { ACCESS_TEAM, ACCESS_AUD } = env as unknown as {
  ACCESS_TEAM?: string;
  ACCESS_AUD?: string;
};
const issuer =
  ACCESS_TEAM && /^[a-z0-9-]+$/.test(ACCESS_TEAM)
    ? "https://" + ACCESS_TEAM + ".cloudflareaccess.com"
    : "";
const keys =
  issuer && createRemoteJWKSet(new URL(issuer + "/cdn-cgi/access/certs"));
const admins = ["adarsh22024@iiitd.ac.in", "catadoptdelhi@gmail.com"];

export function onSites(req: Request) {
  return (
    !ACCESS_TEAM &&
    !ACCESS_AUD &&
    new URL(req.url).hostname ===
      "billi-club-rescue.shimmeringwalnut32.chatgpt.site"
  );
}

export async function identity(req: Request) {
  if (onSites(req)) {
    const email = req.headers
      .get("oai-authenticated-user-email")
      ?.trim()
      .toLowerCase();
    const signedIn = !!req.headers.get("oai-authenticated-user-id");
    if (!email || !signedIn) return { signedIn, editor: false };
    const digest = await crypto.subtle.digest(
      "SHA-256",
      new TextEncoder().encode(email),
    );
    const owner =
      Array.from(new Uint8Array(digest), (b) =>
        b.toString(16).padStart(2, "0"),
      ).join("") ===
      "41f68b74b2db87e4a6526cf4656b42b532347579459225b4e4660696d9c9b4d4";
    return { signedIn, editor: owner || admins.includes(email) };
  }
  // Access protects /admin. Its signed cookie also accompanies public API requests.
  const token =
    req.headers.get("cf-access-jwt-assertion") ||
    req.headers.get("cookie")?.match(/(?:^|;\s*)CF_Authorization=([^;]+)/)?.[1];
  if (keys && token && ACCESS_AUD) {
    try {
      const { payload } = await jwtVerify(token, keys, {
        issuer,
        audience: ACCESS_AUD,
        algorithms: ["RS256"],
        requiredClaims: ["exp", "sub", "email"],
      });
      return {
        signedIn: true,
        editor:
          typeof payload.email === "string" &&
          admins.includes(payload.email.toLowerCase()),
      };
    } catch {
      /* Expired or invalid sessions have public access only. */
    }
  }
  return { signedIn: false, editor: false };
}

export async function canWrite(req: Request) {
  return (
    req.headers.get("origin") === new URL(req.url).origin &&
    (await identity(req)).editor
  );
}
