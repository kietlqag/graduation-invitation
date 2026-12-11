import { createHmac, timingSafeEqual } from "crypto";
import type { NextRequest } from "next/server";

const COOKIE_NAME = "graduation_admin_session";
const SESSION_MAX_AGE = 60 * 60 * 12;

function sessionSecret() {
  const secret = process.env.RSVP_TOKEN_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error("RSVP_TOKEN_SECRET must have at least 32 characters");
  }
  return secret;
}

function sign(value: string) {
  return createHmac("sha256", sessionSecret()).update(value).digest("base64url");
}

export function verifyAdminCredentials(username: string, password: string) {
  const expectedUsername = process.env.ADMIN_USERNAME;
  const expectedPassword = process.env.ADMIN_PASSWORD;
  if (!expectedUsername || !expectedPassword) return false;

  const safeEqual = (provided: string, expected: string) => {
    const providedBuffer = Buffer.from(provided);
    const expectedBuffer = Buffer.from(expected);
    return providedBuffer.length === expectedBuffer.length && timingSafeEqual(providedBuffer, expectedBuffer);
  };

  return safeEqual(username, expectedUsername) && safeEqual(password, expectedPassword);
}

export function createAdminSession() {
  const expiresAt = Math.floor(Date.now() / 1000) + SESSION_MAX_AGE;
  const value = String(expiresAt);
  return { value: `${value}.${sign(value)}`, maxAge: SESSION_MAX_AGE };
}

export function hasAdminSession(request: NextRequest) {
  const session = request.cookies.get(COOKIE_NAME)?.value;
  if (!session) return false;

  const [expiresAt, signature] = session.split(".");
  if (!expiresAt || !signature || Number(expiresAt) < Math.floor(Date.now() / 1000)) return false;

  try {
    const expected = Buffer.from(sign(expiresAt));
    const received = Buffer.from(signature);
    return expected.length === received.length && timingSafeEqual(expected, received);
  } catch {
    return false;
  }
}

export const adminSessionCookieName = COOKIE_NAME;
