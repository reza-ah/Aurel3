import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { client, writeClient } from "@/lib/sanity";
import { requireAdminAuth } from "@/lib/api-auth";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

const contactSchema = z.object({
    name: z.string().trim().min(1).max(120),
    email: z.string().trim().email().max(254),
    phone: z.string().trim().max(40).optional().default(""),
    subject: z.string().trim().max(200).optional().default(""),
    message: z.string().trim().min(1).max(5000),
    honeypot: z.string().optional(),
    timeSpent: z.union([z.number(), z.string()]).optional(),
});

export async function GET() {
    const authError = await requireAdminAuth();
    if (authError) return authError;

    try {
        const messages = await client.fetch(
            `*[_type == "contactMessage"] | order(date_created desc) {
                _id,
                name,
                email,
                phone,
                subject,
                message,
                date_created
            }`
        );

        return NextResponse.json(messages);
    } catch (error) {
        console.error("Contact messages error:", error);
        return NextResponse.json({ error: "Failed to load contact messages" }, { status: 500 });
    }
}

export async function POST(request: NextRequest) {
    try {
        const limit = await checkRateLimit(
            `contact:${getClientIp(request)}`,
            5,
            60 * 60
        );
        if (!limit.allowed) {
            return NextResponse.json(
                { error: "Too many submissions. Try again later." },
                {
                    status: 429,
                    headers: { "Retry-After": String(limit.retryAfterSeconds) },
                }
            );
        }

        const parsed = contactSchema.safeParse(await request.json());
        if (!parsed.success) {
            return NextResponse.json({ error: "Invalid submission" }, { status: 400 });
        }
        const { name, email, phone, subject, message, honeypot, timeSpent } = parsed.data;

        if (honeypot) {
            return NextResponse.json({ error: "Spam detected" }, { status: 400 });
        }

        if (!timeSpent || Number.parseInt(String(timeSpent), 10) < 4) {
            return NextResponse.json({ error: "Too fast" }, { status: 400 });
        }

        await writeClient.create({
            _type: "contactMessage",
            name,
            email,
            phone: phone || "",
            subject: subject || "",
            message,
            date_created: new Date().toISOString(),
        });

        return NextResponse.json({ message: "Success" });
    } catch (error) {
        console.error("Contact POST error:", error);
        return NextResponse.json({ error: "Failed to save" }, { status: 500 });
    }
}