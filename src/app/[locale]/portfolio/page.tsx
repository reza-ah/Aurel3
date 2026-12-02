// src/app/[locale]/portfolio/page.tsx
import type { Metadata } from "next";
import { languageAlternates, xDefaultAlternate } from "@/lib/seo/hreflang";
export const dynamic = 'force-dynamic';
import { getPortfolioItems } from "@/lib/sanity";

import PortfolioGrid from "@/features/portfolio/components/portfolio-grid";

const BASE_URL = "https://www.aureldesign.ir";

export async function generateMetadata({
    params,
}: {
    params: Promise<{ locale: "en" | "fa" }>;
}): Promise<Metadata> {
    const { locale } = await params;
    const isFa = locale === "fa";
    const currentUrl = `${BASE_URL}/${locale}/portfolio`;

    return {
        title: isFa
            ? "نمونه‌کارها | استودیو طراحی جواهرات آرل"
            : "Portfolio | Aurel Jewelry Design Studio",
        description: isFa
            ? "نمونه‌کارهای طراحی و ساخت جواهرات آرل. مدل‌های سه‌بعدی طلا و جواهر دست‌ساز"
            : "Aurel jewelry design portfolio. CAD models, 3D printed and cast jewelry pieces",
        alternates: {
            canonical: currentUrl,
            languages: {
                ...languageAlternates("/portfolio"),
                "x-default": xDefaultAlternate("/portfolio"),
            },
        },
        openGraph: {
            title: isFa ? "نمونه‌کارها | استودیو آرل" : "Portfolio | Aurel Design Studio",
            description: isFa
                ? "نمونه‌کارهای طراحی و ساخت جواهرات "
                : "Professional jewelry design portfolio",
            url: currentUrl,
            siteName: "Aurel Jewelry Design Studio",
            type: "website",
        },
    };
}

type PortfolioItem = {
    id: number;
    slug: string;

    title_fa: string;
    title_en: string;

    category_fa: string;
    category_en: string;

    featured: boolean;

    cover_image?: {
        id: string;
    };

    tags?: {
        portfolio_tags_id?: {
            id: number;
            slug: string;
            title?: string;
        };
    }[];
};

type Props = {
    params: Promise<{
        locale: string;
    }>;
};

export default async function PortfolioPage({
    params,
}: Props) {

    const { locale } = await params;

    const isFa =
        locale === "fa";

    const portfolioItems:
        PortfolioItem[] =
        await getPortfolioItems();

    return (

        <main className="
            min-h-screen
            bg-transparent
            text-white
        ">

            <section className="
                max-w-7xl
                mx-auto
                px-6
                py-24
            ">

                {/* HEADER */}

                <div className="mb-20">

                    {/* ✅ اصلاح شد: text-zinc-400 → text-[#a3a3a3] و text-sm → text-base */}
                    <p className="
                        text-[#a3a3a3]
                        uppercase
                        tracking-[0.35em]
                        text-base
                        mb-4
                    ">
                        {isFa
                            ? "نمونه‌کارها"
                            : "Portfolio"}
                    </p>

                    <h1 className="
                        text-5xl
                        md:text-7xl
                        font-light
                        leading-tight
                        text-white
                    ">
                        {isFa
                            ? "مجموعه پروژه‌ها"
                            : "Selected Projects"}
                    </h1>

                </div>

                {/* FILTERABLE GRID */}

                <PortfolioGrid
                    locale={locale}
                    items={portfolioItems}
                />

            </section>

        </main>

    );

}