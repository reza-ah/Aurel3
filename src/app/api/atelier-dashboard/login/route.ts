import { NextRequest, NextResponse } from "next/server";
import { createAdminToken, createRefreshToken } from "@/lib/auth/verify-session";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import bcrypt from "bcryptjs";

export async function POST(request: NextRequest) {
    try {
        // Max 5 attempts per 15 minutes per IP (shared via Upstash when
        // configured; in-memory fallback otherwise).
        const limit = await checkRateLimit(
            `login:${getClientIp(request)}`,
            5,
            15 * 60
        );
        if (!limit.allowed) {
            return NextResponse.json(
                { success: false, message: "Too many attempts. Try again later." },
                {
                    status: 429,
                    headers: { "Retry-After": String(limit.retryAfterSeconds) },
                }
            );
        }

        const { password } = await request.json();
        if (typeof password !== "string" || password.length === 0 || password.length > 200) {
            return NextResponse.json(
                { success: false, message: "Invalid request" },
                { status: 400 }
            );
        }
        const adminPasswordHash = process.env.ADMIN_PASSWORD_HASH;

        if (!adminPasswordHash) {
            console.error("ADMIN_PASSWORD_HASH environment variable is not set");
            return NextResponse.json({ success: false }, { status: 500 });
        }

        const isValid = await bcrypt.compare(password, adminPasswordHash);

        if (!isValid) {
            return NextResponse.json(
                { success: false, message: "Incorrect password" },
                { status: 401 }
            );
        }

        const accessToken = await createAdminToken();
        const refreshToken = await createRefreshToken();
        const response = NextResponse.json({ success: true });

        response.cookies.set("admin_auth", accessToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "strict",
            path: "/",
            maxAge: 60 * 60,
        });

        response.cookies.set("admin_refresh", refreshToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "strict",
            path: "/",
            maxAge: 60 * 60 * 24 * 7,
        });

        return response;
    } catch (error) {
        console.error("Login error:", error);
        return NextResponse.json({ success: false }, { status: 500 });
    }
}