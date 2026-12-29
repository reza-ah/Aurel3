import { NextRequest, NextResponse } from "next/server";
import { writeClient } from "@/lib/sanity";
import { isAdminAuthenticated } from "@/lib/api-auth";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

const ALLOWED_EXTENSIONS = [
    ".png", ".jpg", ".jpeg", ".webp",
    ".pdf",
    ".3dm",
    ".stl",
    ".zip",
];

const ALLOWED_MIME_TYPES = [
    "image/jpeg",
    "image/png",
    "image/webp",
    "application/pdf",
    "application/zip",
    "application/x-zip-compressed",
    "application/octet-stream",
    "model/stl",
    "",
];

// Magic-byte signatures per extension (binary CAD formats have none reliable)
const MAGIC_BYTES: Record<string, number[][]> = {
    ".jpg": [[0xff, 0xd8, 0xff]],
    ".jpeg": [[0xff, 0xd8, 0xff]],
    ".png": [[0x89, 0x50, 0x4e, 0x47]],
    ".webp": [[0x52, 0x49, 0x46, 0x46]], // RIFF
    ".pdf": [[0x25, 0x50, 0x44, 0x46]], // %PDF
    ".zip": [[0x50, 0x4b, 0x03, 0x04], [0x50, 0x4b, 0x05, 0x06]],
};

export async function POST(request: NextRequest) {
    try {
        // This endpoint serves both the public order form and the dashboard.
        // Guests get a much tighter budget than the signed-in admin.
        const isAdmin = await isAdminAuthenticated();
        const limit = await checkRateLimit(
            `upload:${getClientIp(request)}`,
            isAdmin ? 60 : 10,
            60 * 60
        );
        if (!limit.allowed) {
            return NextResponse.json(
                { error: "Too many uploads. Try again later." },
                {
                    status: 429,
                    headers: { "Retry-After": String(limit.retryAfterSeconds) },
                }
            );
        }
        const maxSize = (isAdmin ? 20 : 10) * 1024 * 1024;

        const formData = await request.formData();
        const file = formData.get("file");

        if (!file || !(file instanceof Blob)) {
            return NextResponse.json(
                { error: "No file provided" },
                { status: 400 }
            );
        }

        if (file.size === 0 || file.size > maxSize) {
            return NextResponse.json(
                { error: `File too large. Maximum size is ${maxSize / 1024 / 1024}MB.` },
                { status: 400 }
            );
        }

        const fileName = (file as File).name.toLowerCase();
        const fileExtension = fileName.slice(fileName.lastIndexOf("."));

        if (!ALLOWED_EXTENSIONS.includes(fileExtension)) {
            return NextResponse.json(
                { error: `Invalid file type. Allowed: ${ALLOWED_EXTENSIONS.join(", ")}` },
                { status: 400 }
            );
        }

        if (file.type && !ALLOWED_MIME_TYPES.includes(file.type)) {
            return NextResponse.json(
                { error: "Invalid file type." },
                { status: 400 }
            );
        }

        const arrayBuffer = await file.arrayBuffer();
        const buffer = Buffer.from(arrayBuffer);

        const signatures = MAGIC_BYTES[fileExtension];
        if (
            signatures &&
            !signatures.some((sig) => sig.every((byte, i) => buffer[i] === byte))
        ) {
            return NextResponse.json(
                { error: "File content does not match its extension." },
                { status: 400 }
            );
        }

        const uploadType = request.nextUrl.searchParams.get("type") || "file";
        const isImage = uploadType === "image" || [".png", ".jpg", ".jpeg", ".webp"].includes(fileExtension);

        const asset = await writeClient.assets.upload(isImage ? "image" : "file", buffer, {
            filename: (file as File).name,
            contentType: file.type || "application/octet-stream",
        });

        return NextResponse.json({
            success: true,
            data: {
                _id: asset._id,
                url: asset.url,
                type: isImage ? "image" : "file",
            },
        });
    } catch (error) {
        console.error("Upload error:", error);
        return NextResponse.json(
            { error: "Upload failed" },
            { status: 500 }
        );
    }
}