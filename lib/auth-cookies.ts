import { cookies } from "next/headers";

export const AUTHENTICATION_COOKIE_NAME = "accessToken";
export const REFRESH_TOKEN_COOKIE_NAME = "refreshToken";

const ONE_MINUTE = 60;
const ONE_HOUR = 60 * ONE_MINUTE;
const ONE_DAY = 24 * ONE_HOUR;

export const ACCESS_TOKEN_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/",
  maxAge: 15 * ONE_MINUTE, // 15 minutes
};

export const REFRESH_TOKEN_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/",
  maxAge: ONE_DAY, // 1 day
};

export async function setAuthCookies(accessToken: string, refreshToken: string) {
  const cookieStore = await cookies();
  cookieStore.set(AUTHENTICATION_COOKIE_NAME, accessToken, ACCESS_TOKEN_OPTIONS);
  cookieStore.set(REFRESH_TOKEN_COOKIE_NAME, refreshToken, REFRESH_TOKEN_OPTIONS);
}

export async function getAccessToken() {
  const cookieStore = await cookies();
  return cookieStore.get(AUTHENTICATION_COOKIE_NAME)?.value;
}

export async function getRefreshToken() {
  const cookieStore = await cookies();
  return cookieStore.get(REFRESH_TOKEN_COOKIE_NAME)?.value;
}

export async function clearAuthCookies() {
  const cookieStore = await cookies();
  cookieStore.delete(AUTHENTICATION_COOKIE_NAME);
  cookieStore.delete(REFRESH_TOKEN_COOKIE_NAME);
}

export async function getSession() {
  const token = await getAccessToken();
  if (!token) return null;
  const { decrypt } = await import("@/lib/jwt");
  try {
    return await decrypt(token);
  } catch (error) {
    return null;
  }
}

export async function verifyAdmin() {
  const session = await getSession();
  if (!session || session.role !== "admin") {
    return null;
  }
  return session;
}
