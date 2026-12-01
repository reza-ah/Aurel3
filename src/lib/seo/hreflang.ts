const BASE_URL = "https://www.aureldesign.ir";

/**
 * hreflang صحیح برای یک مسیر بدون پیشوند زبان.
 * مثال: "/about" یا "/portfolio/ruby-ring" یا "" برای خانه.
 */
export function languageAlternates(path: string = "") {
    const normalized =
        path === "" || path === "/"
            ? ""
            : `/${path.replace(/^\/+/, "").replace(/\/+$/, "")}`;

    return {
        fa: `${BASE_URL}/fa${normalized}`,
        en: `${BASE_URL}/en${normalized}`,
        "x-default": `${BASE_URL}/en${normalized}`,
    };
}