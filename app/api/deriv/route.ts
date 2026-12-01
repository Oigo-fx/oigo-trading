
import { NextResponse } from "next/server";
import { createHash, randomBytes } from "crypto";

export async function GET() {
  const appId = process.env.NEXT_PUBLIC_DERIV_APP_ID;

  if (!appId) {
    return NextResponse.json(
      { error: "Deriv App ID is missing" },
      { status: 500 }
    );
  }

  const redirectUri =
    "https://oigo-trading-git-main-gideonoigo3-4522.vercel.app/deriv/callback";

  const verifier = randomBytes(32).toString("base64url");

  const challenge = createHash("sha256")
    .update(verifier)
    .digest("base64url");

  const state = randomBytes(16).toString("hex");

  const params = new URLSearchParams({
    response_type: "code",
    client_id: appId,
    redirect_uri: redirectUri,
    scope: "trade",
    state,
    code_challenge: challenge,
    code_challenge_method: "S256",
  });

  const response = NextResponse.redirect(
    `https://auth.deriv.com/oauth2/auth?${params.toString()}`
  );

  response.cookies.set("deriv_verifier", verifier, {
    httpOnly: true,
    secure: true,
    sameSite: "lax",
    path: "/",
    maxAge: 600,
  });

  response.cookies.set("deriv_state", state, {
    httpOnly: true,
    secure: true,
    sameSite: "lax",
    path: "/",
    maxAge: 600,
  });

  return response;
}
