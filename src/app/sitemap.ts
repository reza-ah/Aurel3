import { MetadataRoute } from 'next';
import { client } from '@/lib/sanity';

function safeDate(dateString: string | null | undefined): Date {
    if (!dateString) return new Date();
    const date = new Date(dateString);
    return isNaN(date.getTime()) ? new Date() : date;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
    const baseUrl = 'https://www.aureldesign.ir';

    // ✅ صفحات استاتیک — با alternates زبانی و lastModified ثابت
    // (new Date() در هر درخواست یعنی «همین حالا» و گوگل نادیده‌اش می‌گیرد؛
    //  هنگام تغییر واقعی محتوای صفحات استاتیک این تاریخ را به‌روز کنید)
    const STATIC_LAST_MODIFIED = new Date("2026-12-29");
    const staticRoutes: Array<{
        path: string;
        changeFrequency: "weekly" | "monthly" | "yearly";
        priority: number;
    }> = [
        { path: "", changeFrequency: "weekly", priority: 1 },
        { path: "/custom-order", changeFrequency: "monthly", priority: 0.9 },
        { path: "/portfolio", changeFrequency: "monthly", priority: 0.8 },
        { path: "/journal", changeFrequency: "weekly", priority: 0.8 },
        { path: "/pricing", changeFrequency: "monthly", priority: 0.7 },
        { path: "/contact", changeFrequency: "monthly", priority: 0.6 },
        { path: "/faq", changeFrequency: "monthly", priority: 0.5 },
        { path: "/about", changeFrequency: "yearly", priority: 0.4 },
    ];

    const staticPages: MetadataRoute.Sitemap = staticRoutes.flatMap(
        ({ path, changeFrequency, priority }) => {
            const languages = {
                fa: `${baseUrl}/fa${path}`,
                en: `${baseUrl}/en${path}`,
                "x-default": `${baseUrl}/en${path}`,
            };
            return (["en", "fa"] as const).map((locale) => ({
                url: `${baseUrl}/${locale}${path}`,
                lastModified: STATIC_LAST_MODIFIED,
                changeFrequency,
                priority,
                alternates: { languages },
            }));
        }
    );

    // ✅ اصلاح: try-catch برای جلوگیری از crash در build
    let portfolioPages: MetadataRoute.Sitemap = [];
    let journalPages: MetadataRoute.Sitemap = [];

    try {
        const portfolioItems = await client.fetch(
            `*[_type == "portfolio" && status == "published"] { _id, slug, date_created }`
        );

        portfolioPages = portfolioItems.flatMap((item: any) => {
            const slug = item.slug?.current || item._id;
            const languages = {
                fa: `${baseUrl}/fa/portfolio/${slug}`,
                en: `${baseUrl}/en/portfolio/${slug}`,
                "x-default": `${baseUrl}/en/portfolio/${slug}`,
            };
            return (["en", "fa"] as const).map((locale) => ({
                url: `${baseUrl}/${locale}/portfolio/${slug}`,
                lastModified: safeDate(item.date_created),
                changeFrequency: "monthly" as const,
                priority: 0.6,
                alternates: { languages },
            }));
        });
    } catch (error) {
        console.warn('⚠️ Could not fetch portfolio items for sitemap:', error);
    }

    try {
        const journalPosts = await client.fetch(
            `*[_type == "journal" && status == "published"] {
                _id, slug, date_created, _updatedAt,
                "hasFa": defined(content_fa) && length(content_fa) > 0 && defined(title_fa) && length(title_fa) > 0,
                "hasEn": defined(content_en) && length(content_en) > 0 && defined(title_en) && length(title_en) > 0
            }`
        );

        journalPages = journalPosts.flatMap((item: any) => {
            const slug = item.slug?.current || item._id;
            const faUrl = `${baseUrl}/fa/journal/${slug}`;
            const enUrl = `${baseUrl}/en/journal/${slug}`;
            const lastModified = safeDate(item._updatedAt || item.date_created);

            const languages: Record<string, string> = {};
            if (item.hasFa) languages.fa = faUrl;
            if (item.hasEn) languages.en = enUrl;
            if (item.hasFa || item.hasEn) languages["x-default"] = item.hasEn ? enUrl : faUrl;

            // فقط نسخه‌هایی که محتوای واقعی دارند وارد sitemap می‌شوند
            const entries: MetadataRoute.Sitemap = [];
            if (item.hasEn) {
                entries.push({ url: enUrl, lastModified, changeFrequency: "yearly" as const, priority: 0.5, alternates: { languages } });
            }
            if (item.hasFa) {
                entries.push({ url: faUrl, lastModified, changeFrequency: "yearly" as const, priority: 0.5, alternates: { languages } });
            }
            return entries;
        });
    } catch (error) {
        console.warn('⚠️ Could not fetch journal posts for sitemap:', error);
    }

    return [...staticPages, ...portfolioPages, ...journalPages];
}