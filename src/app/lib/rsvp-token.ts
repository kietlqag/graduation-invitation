
import {
  createHmac,
  timingSafeEqual,
} from "crypto";

interface RSVPTokenPayload {
  guestId: string;
  exp: number;
}

function getSecret() {
  const secret = process.env.RSVP_TOKEN_SECRET;

  if (!secret || secret.length < 32) {
    throw new Error("RSVP_TOKEN_SECRET must have at least 32 characters");
  }

  return secret;
}

export function createRSVPToken(guestId: string) {
  const payload: RSVPTokenPayload = {
    guestId,
    exp: Math.floor(Date.now() / 1000) + 60 * 60 * 24 * 7,
  };

  const encoded = Buffer.from(
    JSON.stringify(payload)
  ).toString("base64url");

  const signature = createHmac("sha256", getSecret())
    .update(encoded)
    .digest("base64url");

  return `${encoded}.${signature}`;
}

export function verifyRSVPToken(token: string) {
  try {
    const [encoded, signature] = token.split(".");

    if (!encoded || !signature) return null;

    const expected = createHmac("sha256", getSecret())
      .update(encoded)
      .digest();

    const received = Buffer.from(signature, "base64url");

    if (
      received.length !== expected.length ||
      !timingSafeEqual(received, expected)
    ) {
      return null;
    }

    const payload = JSON.parse(
      Buffer.from(encoded, "base64url").toString("utf8")
    ) as RSVPTokenPayload;

    if (
      typeof payload.guestId !== "string" ||
      typeof payload.exp !== "number" ||
      payload.exp < Math.floor(Date.now() / 1000)
    ) {
      return null;
    }

    return payload;
  } catch {
    return null;
  }
}
