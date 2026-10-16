import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";

const COOKIE = "booklinao_session";
const key = () => new TextEncoder().encode(process.env.SESSION_SECRET);

export async function createSession(staff) {
  const token = await new SignJWT({
    staffId: staff.staff_id,
    name: staff.name,
    role: staff.role,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("8h")
    .sign(key());

  const jar = await cookies();
  jar.set(COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 8,
  });
}

export async function getSession() {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, key());
    if (!payload.staffId) return null;
    return payload;
  } catch {
    return null;
  }
}

export async function destroySession() {
  const jar = await cookies();
  jar.delete(COOKIE);
}