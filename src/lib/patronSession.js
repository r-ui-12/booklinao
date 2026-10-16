import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";

const COOKIE = "booklinao_patron";
const key = () => new TextEncoder().encode(process.env.SESSION_SECRET);

export async function createPatronSession(patron) {
  const token = await new SignJWT({
    patronId: patron.patron_id,
    name: patron.full_name,
    card: patron.digital_card_number,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(key());

  const jar = await cookies();
  jar.set(COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
}

export async function getPatronSession() {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, key());
    if (!payload.patronId) return null;
    return payload;
  } catch {
    return null;
  }
}

export async function destroyPatronSession() {
  const jar = await cookies();
  jar.delete(COOKIE);
}