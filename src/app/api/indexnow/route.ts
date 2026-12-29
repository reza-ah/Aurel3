import { NextRequest, NextResponse } from "next/server";
import { requireAdminAuth } from "@/lib/api-auth";

const INDEXNOW_KEY = "1632c73e94a848f0b0fc8c20f04e851d";
const HOST = "www.aureldesign.ir";

export async function POST(request: NextRequest) {
    const authError = await requireAdminAuth();
    if (authError) return authError;

    try {
        const { urls } = await request.json();

        if (!Array.isArray(urls) || urls.length === 0 || urls.length > 100) {
            return NextResponse.json(
                { error: "urls array (1-100 items) is required" },
                { status: 400 }
            );
        }

        const invalid = urls.filter(
            (u) => typeof u !== "string" || !u.startsWith(`https://${HOST}/`)
        );
        if (invalid.length > 0) {
            return NextResponse.json(
                { error: "Only aureldesign.ir URLs are allowed" },
                { status: 400 }
            );
        }

        const res = await fetch("https://api.indexnow.org/indexnow", {
            method: "POST",
            headers: { "Content-Type": "application/json; charset=utf-8" },
            body: JSON.stringify({
                host: HOST,
                key: INDEXNOW_KEY,
                keyLocation: `https://${HOST}/${INDEXNOW_KEY}.txt`,
                urlList: urls,
            }),
        });

        return NextResponse.json({ ok: res.ok }, { status: res.status });
    } catch {
        return NextResponse.json({ error: "Failed to submit to IndexNow" }, { status: 500 });
    }
}