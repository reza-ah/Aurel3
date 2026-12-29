import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { client, writeClient } from "@/lib/sanity";
import { requireAdminAuth } from "@/lib/api-auth";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

const orderSchema = z.object({
    full_name: z.string().trim().min(1).max(120),
    email: z.string().trim().email().max(254),
    phone: z.string().trim().max(40).optional().default(""),
    details: z.string().trim().min(1).max(5000),
    service: z.string().trim().max(300).optional().default(""),
    jewelry_type: z.string().trim().max(120).optional().default(""),
    // Sanity asset ids only, max 10 files
    files: z
        .array(z.string().regex(/^(image|file)-[A-Za-z0-9-]+$/))
        .max(10)
        .optional()
        .default([]),
    honeypot: z.string().optional(),
    timeSpent: z.union([z.number(), z.string()]).optional(),
});

export async function GET() {
    const authError = await requireAdminAuth();
    if (authError) return authError;

    try {
        const orders = await client.fetch(
            `*[_type == "order"] | order(date_created desc) {
                _id,
                name,
                email,
                phone,
                message,
                service,
                jewelry_type,
                files,
                status,
                tracking_code,
                date_created
            }`
        );

        return NextResponse.json(orders);
    } catch (error) {
        console.error("Get orders error:", error);
        return NextResponse.json({ error: "Failed to load orders" }, { status: 500 });
    }
}

export async function POST(request: NextRequest) {
    try {
        const limit = await checkRateLimit(
            `order:${getClientIp(request)}`,
            5,
            60 * 60
        );
        if (!limit.allowed) {
            return NextResponse.json(
                { success: false, error: "Too many submissions. Try again later." },
                {
                    status: 429,
                    headers: { "Retry-After": String(limit.retryAfterSeconds) },
                }
            );
        }

        const parsed = orderSchema.safeParse(await request.json());
        if (!parsed.success) {
            return NextResponse.json(
                { success: false, error: "Invalid submission" },
                { status: 400 }
            );
        }
        const body = parsed.data;

        // ❌ حذف: console.log اطلاعات مشتری

        if (body.honeypot) {
            console.error("Spam detected - honeypot filled");
            return NextResponse.json(
                { success: false, error: "Spam detected" },
                { status: 400 }
            );
        }

        const timeSpent = Number.parseInt(String(body.timeSpent), 10);
        // ❌ حذف: console.log timeSpent

        if (isNaN(timeSpent) || timeSpent < 4) {
            console.error("Too fast submission detected");
            return NextResponse.json(
                { success: false, error: "Too fast" },
                { status: 400 }
            );
        }


        const tracking_code = `AUR-${Date.now().toString(36).toUpperCase()}`;

        const filesArray = body.files.map((ref, index) => ({
            _key: `file-${Date.now()}-${index}`,
            _type: "file",
            asset: { _type: "reference", _ref: ref },
        }));

        // ❌ حذف: console.log files array

        await writeClient.create({
            _type: "order",
            name: body.full_name,
            email: body.email,
            phone: body.phone || "",
            message: body.details,
            service: body.service || "",
            jewelry_type: body.jewelry_type || "",
            files: filesArray,
            status: "new",
            tracking_code: tracking_code,
            date_created: new Date().toISOString(),
        });

        // ❌ حذف: console.log order created

        return NextResponse.json({ success: true, tracking_code });
    } catch (error) {
        console.error("Create order error:", error);
        return NextResponse.json(
            { success: false, error: "Failed to create order" },
            { status: 500 }
        );
    }
}

export async function PATCH(request: NextRequest) {
    const authError = await requireAdminAuth();
    if (authError) return authError;

    try {
        const body = await request.json();

        if (!body._id || !body.status) {
            return NextResponse.json(
                { success: false, error: "Missing _id or status" },
                { status: 400 }
            );
        }

        await writeClient
            .patch(body._id)
            .set({ status: body.status })
            .commit();

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error("Update order error:", error);
        return NextResponse.json(
            { success: false, error: "Failed to update order" },
            { status: 500 }
        );
    }
}

export async function DELETE(request: NextRequest) {
    const authError = await requireAdminAuth();
    if (authError) return authError;

    try {
        const id = request.nextUrl.searchParams.get("id");
        if (!id) {
            return NextResponse.json(
                { success: false, error: "Missing id" },
                { status: 400 }
            );
        }

        await writeClient.delete(id);
        return NextResponse.json({ success: true });
    } catch (error) {
        console.error("Delete order error:", error);
        return NextResponse.json(
            { success: false, error: "Failed to delete order" },
            { status: 500 }
        );
    }
}