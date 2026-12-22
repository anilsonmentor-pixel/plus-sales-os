export async function verifyTurnstile(token: string, expectedAction: "login" | "inquiry") {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret || !token || token.length > 2048) return false;

  try {
    const body = new URLSearchParams({ secret, response: token });
    const response = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      body,
      cache: "no-store",
    });
    if (!response.ok) return false;

    const result = await response.json() as { success?: boolean; action?: string };
    return result.success === true && result.action === expectedAction;
  } catch {
    return false;
  }
}
