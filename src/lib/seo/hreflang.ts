const BASE_URL = "https://www.aureldesign.ir";

export function languageAlternates(path: string = "") {
    const normalized =
        path === "" || path === "/"
            ? ""
            : `/${path.replace(/^\/+/, "").replace(/\/+$/, "")}`;

    return {
        fa: `${BASE_URL}/fa${normalized}`,
        en: `${BASE_URL}/en${normalized}`,
    };
}

// ✅ تابع جدید برای x-default
export function xDefaultAlternate(path: string = "") {
    const normalized =
        path === "" || path === "/"
            ? ""
            : `/${path.replace(/^\/+/, "").replace(/\/+$/, "")}`;

    return `${BASE_URL}/en${normalized}`;
}