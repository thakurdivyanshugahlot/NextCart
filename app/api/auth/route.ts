import { db } from "@/db";
import { users } from "@/db/schema";
import { registerSchema, loginSchema } from "@/lib/validations/auth";
import { NextResponse } from "next/server";
import crypto from "crypto";
import { eq } from "drizzle-orm";
import { encrypt } from "@/lib/jwt";
import { setAuthCookies, clearAuthCookies } from "@/lib/auth-cookies";

// Helper to hash password with salt
function hashPassword(password: string, salt: string) {
  return crypto.pbkdf2Sync(password, salt, 600000, 64, "sha512").toString("hex");
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { action } = body;

    if (action === "register") {
      const validation = registerSchema.safeParse(body);
      if (!validation.success) {
        return NextResponse.json(
          { success: false, message: "Validation failed", errors: validation.error.flatten().fieldErrors },
          { status: 400 }
        );
      }

      const { name, email, password } = validation.data;

      const existingUser = await db.select().from(users).where(eq(users.email, email)).limit(1);
      if (existingUser.length > 0) {
        return NextResponse.json({ success: false, message: "User already exists" }, { status: 400 });
      }

      const salt = crypto.randomBytes(16).toString("hex");
      const hashedPassword = hashPassword(password, salt);

      const newUser = await db
        .insert(users)
        .values({
          name,
          email,
          password: hashedPassword,
          salt,
          role: "user",
        })
        .returning();

      const user = newUser[0];
      const payload = { id: user.id, email: user.email, role: user.role };
      
      const accessToken = await encrypt(payload, "15m");
      const refreshToken = await encrypt(payload, "1d");

      await setAuthCookies(accessToken, refreshToken);

      return NextResponse.json(
        {
          success: true,
          message: "User registered successfully",
          data: {
            user: { 
              id: user.id, 
              name: user.name, 
              email: user.email, 
              role: user.role,
              profileIcon: user.profileIcon 
            }
          },
        },
        { status: 201 }
      );
    } 
    
    if (action === "login") {
      const validation = loginSchema.safeParse(body);
      if (!validation.success) {
        return NextResponse.json(
          { success: false, message: "Validation failed", errors: validation.error.flatten().fieldErrors },
          { status: 400 }
        );
      }

      const { email, password } = validation.data;

      const userResult = await db.select().from(users).where(eq(users.email, email)).limit(1);
      if (userResult.length === 0) {
        return NextResponse.json({ success: false, message: "Invalid email or password" }, { status: 401 });
      }

      const user = userResult[0];

      const hashedInput = hashPassword(password, user.salt);
      if (hashedInput !== user.password) {
        return NextResponse.json({ success: false, message: "Invalid email or password" }, { status: 401 });
      }

      const payload = { id: user.id, email: user.email, role: user.role };
      
      const accessToken = await encrypt(payload, "15m");
      const refreshToken = await encrypt(payload, "1d");

      await setAuthCookies(accessToken, refreshToken);

      return NextResponse.json({
        success: true,
        message: "Logged in successfully",
        data: {
          user: { 
            id: user.id, 
            name: user.name, 
            email: user.email, 
            role: user.role,
            profileIcon: user.profileIcon 
          }
        },
      });
    }

    if (action === "logout") {
      await clearAuthCookies();
      return NextResponse.json({ success: true, message: "Logged out successfully" });
    }

    return NextResponse.json({ success: false, message: "Invalid action" }, { status: 400 });
  } catch (error) {
    console.error("Auth error:", error);
    return NextResponse.json({ success: false, message: "Internal server error" }, { status: 500 });
  }
}
