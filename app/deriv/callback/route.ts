
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const url = new URL(request.url);

  const code = url.searchParams.get("code");
  const returnedState = url.searchParams.get("state");
  const error = url.searchParams.get("error");

  const savedState = request.cookies.get("deriv_state")?.value;
  const verifier = request.cookies.get("deriv_verifier")?.value;

  const fail = (message: string) => {
    return NextResponse.json(
      { success: false, message },
      { status: 400 }
    );
  };

  if (error) {
    return fail("Deriv authorization was denied or cancelled.");
  }

  if (
    !code ||
    !returnedState ||
    !savedState ||
    returnedState !== savedState ||
    !verifier
  ) {
    return fail("Authorization verification failed. Please restart.");
  }

  const appId = process.env.NEXT_PUBLIC_DERIV_APP_ID;

  if (!appId) {
    return fail("Deriv App ID is missing.");
  }

  const redirectUri =
    "https://oigo-trading-git-main-gideonoigo3-4522.vercel.app/deriv/callback";

  try {
    const responseFromDeriv = await fetch(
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

    const tokenData = await responseFromDeriv.json();

    if (!responseFromDeriv.ok || !tokenData.access_token) {
      return fail("Deriv token exchange failed. Check OAuth settings.");
    }

    const dashboard = NextResponse.redirect(
      new URL("/?deriv_connected=true", request.url)
    );

    dashboard.cookies.set(
      "deriv_access_token",
      tokenData.access_token,
      {
        httpOnly: true,
        secure: true,
        sameSite: "lax",
        path: "/",
        maxAge: Number(tokenData.expires_in) || 3600,
      }
    );

    dashboard.cookies.delete("deriv_state");
    dashboard.cookies.delete("deriv_verifier");

    return dashboard;
  } catch {
    return fail("Unable to complete Deriv connection.");
  }
}
