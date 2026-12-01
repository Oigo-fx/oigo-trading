
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const url = new URL(request.url);

  const code = url.searchParams.get("code");
  const returnedState = url.searchParams.get("state");
  const error = url.searchParams.get("error");

  const savedState = request.cookies.get("deriv_state")?.value;
  const verifier = request.cookies.get("deriv_verifier")?.value;

  const fail = (message: string) => {
    const response = NextResponse.redirect(
      new URL("/?deriv_error=" + encodeURIComponent(message), request.url)
    );
    response.cookies.delete("deriv_state");
    response.cookies.delete("deriv_verifier");
    return response;
  };

  if (error) return fail("Deriv authorisation was cancelled or denied.");

  if (!code || !returnedState || !savedState ||
      returnedState !== savedState || !verifier) {
    return fail("Deriv security verification failed. Please try again.");
  }

  const appId = process.env.NEXT_PUBLIC_DERIV_APP_ID;

  if (!appId) return fail("Deriv App ID is missing.");

  const redirectUri =
    "https://oigo-trading-git-main-gideonoigo3-4522.vercel.app/deriv/callback";

  try {
    const tokenResponse = await fetch(
      "https://auth.deriv.com/oauth2/token",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: new URLSearchParams({
          grant_type: "authorization_code",
          client_id: appId,
          code,
          code_verifier: verifier,
          redirect_uri: redirectUri,
        }),
        cache: "no-store",
      }
    );

    const tokenData = await tokenResponse.json();

    if (!tokenResponse.ok || !tokenData.access_token) {
      return fail("Deriv token exchange failed. Please try again.");
    }

    const response = NextResponse.redirect(
      new URL("/?deriv_connected=true", request.url)
    );

    response.cookies.set("deriv_access_token", tokenData.access_token, {
      httpOnly: true,
      secure: true,
      sameSite: "lax",
      path: "/",
      maxAge: Number(tokenData.expires_in) || 3600,
    });

    response.cookies.delete("deriv_state");
    response.cookies.delete("deriv_verifier");

    return response;
  } catch {
    return fail("Could not connect to Deriv. Please try again.");
  }
}
