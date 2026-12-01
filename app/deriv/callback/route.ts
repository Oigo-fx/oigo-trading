
import { NextRequest, NextResponse } from "next/server";
import { createHash, randomBytes } from "crypto";

export async function GET(request: NextRequest) {
  const appId = process.env.NEXT_PUBLIC_DERIV_APP_ID;

  if (!appId) {
    return NextResponse.json(
      { error: "Deriv App ID is missing." },
      { status: 500 }
    );
  }

  // This must exactly match the callback registered with Deriv.
  const redirectUri =
    "https://oigo-trading-git-main-gideonoigo3-4522.vercel.app/deriv/callback";

  // Generate secure OAuth state and PKCE verifier.
  const state = randomBytes(32).toString("hex");
  const verifier = randomBytes(64).toString("base64url");

  const challenge = createHash("sha256")
    .update(verifier)
    .digest("base64url");

  // Build Deriv authorization URL.
  const authUrl = new URL("https://auth.deriv.com/oauth2/auth");

  authUrl.searchParams.set("response_type", "code");
  authUrl.searchParams.set("client_id", appId);
  authUrl.searchParams.set("redirect_uri", redirectUri);
  authUrl.searchParams.set("scope", "trade");
  authUrl.searchParams.set("state", state);
  authUrl.searchParams.set("code_challenge", challenge);
  authUrl.searchParams.set("code_challenge_method", "S256");

  const response = NextResponse.redirect(authUrl);

  response.cookies.set("deriv_state", state, {
    httpOnly: true,
    secure: true,
    sameSite: "lax",
    path: "/",
    maxAge: 600,
  });

  response.cookies.set("deriv_verifier", verifier, {
    httpOnly: true,
    secure: true,
    sameSite: "lax",
    path: "/",
    maxAge: 600,
  });

  return response;
}
