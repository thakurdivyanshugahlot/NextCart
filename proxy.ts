import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { decrypt, encrypt } from "@/lib/jwt";
import { 
  AUTHENTICATION_COOKIE_NAME, 
  REFRESH_TOKEN_COOKIE_NAME,
  ACCESS_TOKEN_OPTIONS,
  REFRESH_TOKEN_OPTIONS 
} from "@/lib/auth-cookies";

// 1. Specify protected and public routes
const protectedRoutes = ["/admin", "/cart", "/orders", "/profile", "/api/cart", "/api/checkout", "/api/products"];
const publicRoutes = ["/login", "/register", "/", "/api/auth"];

/**
 * NEXT.JS 16 PROXY (formerly Middleware)
 */
export async function proxy(req: NextRequest) {
  const path = req.nextUrl.pathname;
  const isProtectedRoute = protectedRoutes.some((route) => path.startsWith(route));
  const isPublicRoute = publicRoutes.includes(path);

  // --- 1. CSRF PROTECTION (CENTRALIZED) ---
  // Verify Origin for state-changing methods
  if (["POST", "PUT", "DELETE", "PATCH"].includes(req.method)) {
    const origin = req.headers.get("origin");
    const host = req.headers.get("host");
    
    // In production, we strictly check that Origin matches Host
    if (origin) {
      try {
        const originUrl = new URL(origin);
        if (originUrl.host !== host) {
          return NextResponse.json(
            { success: false, message: "CSRF Security Violation: Invalid Origin" }, 
            { status: 403 }
          );
        }
      } catch (e) {
        return NextResponse.json({ success: false, message: "Invalid Origin Header" }, { status: 400 });
      }
    }
  }

  const accessToken = req.cookies.get(AUTHENTICATION_COOKIE_NAME)?.value;
  const refreshToken = req.cookies.get(REFRESH_TOKEN_COOKIE_NAME)?.value;

  let session = null;
  let response = NextResponse.next();

  // --- 2. SESSION VALIDATION ---
  if (accessToken) {
    try {
      session = await decrypt(accessToken);
    } catch (error) {
      session = null;
    }
  }

  // --- 3. TOKEN ROTATION (SLIDING WINDOW) ---
  if (!session && refreshToken) {
    try {
      const refreshPayload = await decrypt(refreshToken);
      if (refreshPayload) {
        const newPayload = { 
          id: refreshPayload.id, 
          email: refreshPayload.email, 
          role: refreshPayload.role 
        };
        
        const newAccessToken = await encrypt(newPayload, "15m");
        const newRefreshToken = await encrypt(newPayload, "1d");
        
        session = newPayload;
        
        response.cookies.set(AUTHENTICATION_COOKIE_NAME, newAccessToken, ACCESS_TOKEN_OPTIONS);
        response.cookies.set(REFRESH_TOKEN_COOKIE_NAME, newRefreshToken, REFRESH_TOKEN_OPTIONS);
      }
    } catch (error) {
      session = null;
    }
  }

  // --- 4. AUTHORIZATION LOGIC ---
  
  // Redirect to login or return 401 if unauthenticated for protected routes
  if (isProtectedRoute && !session) {
    if (path.startsWith("/api/")) {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
    }
    return NextResponse.redirect(new URL("/login", req.nextUrl));
  }

  // Admin-only check
  if (path.startsWith("/admin") && session?.role !== "admin") {
    return NextResponse.redirect(new URL("/", req.nextUrl));
  }
  
  // Protect Admin APIs
  if (path.startsWith("/api/products") && req.method !== "GET" && session?.role !== "admin") {
    return NextResponse.json({ success: false, message: "Forbidden: Admin access required" }, { status: 403 });
  }

  // Redirect authenticated users away from auth pages
  if (isPublicRoute && session && (path.startsWith("/login") || path.startsWith("/register"))) {
    return NextResponse.redirect(new URL("/", req.nextUrl));
  }

  return response;
}

// Routes Proxy should run on (now including /api)
export const config = {
  matcher: ["/((?!_next/static|_next/image|.*\\.png$).*)"],
};
