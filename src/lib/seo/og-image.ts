const BASE_URL = "https://www.aureldesign.ir";

export function getDefaultOgImage() {
    return {
        url: `${BASE_URL}/og-image.jpg`,
        width: 1200,
        height: 630,
        alt: "Aurel Jewelry Design Studio",
        type: "image/jpeg",
    };
}