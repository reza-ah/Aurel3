import { ContactHero } from "@/features/contact/components/contact-hero";
import { ContactSection } from "@/features/contact/components/contact-section";
import { ContactTabs } from "@/features/contact/components/contact-tabs";
import CadServiceSection from "@/features/contact/components/cad-service-section";
import type { Metadata } from "next";
import { getDefaultOgImage } from "@/lib/seo/og-image";
const BASE_URL = "https://www.aureldesign.ir";

export async function generateMetadata({
    params,
}: {
    params: Promise<{ locale: "en" | "fa" }>;
}): Promise<Metadata> {
    const { locale } = await params;
    const isFa = locale === "fa";
    const currentUrl = `${BASE_URL}/${locale}/contact`;

    return {
        title: isFa
            ? "سفارش طراحی جواهر | استودیو Aurel"
            : "Jewelry CAD Design Service | Aurel Design Studio",
        description: isFa
            ? "سفارش طراحی و ساخت جواهر اختصاصی. طراحی سه‌بعدی، مدل‌سازی و ریخته‌گری حرفه‌ای جواهرات"
            : "Professional jewelry CAD design service for jewelers and brands: Rhino and MatrixGold 3D modeling, STL and 3DM files, renders, 4-7 day turnaround.",
        alternates: {
            canonical: currentUrl,
            languages: {
                fa: `${BASE_URL}/fa/contact`,
                en: `${BASE_URL}/en/contact`,
                "x-default": `${BASE_URL}/en/contact`,
            },
        },
        openGraph: {
            title: isFa ? "سفارش طراحی جواهر | استودیو Aurel" : "Jewelry CAD Design Service | Aurel Design Studio",
            description: isFa
                ? "سفارش طراحی و ساخت جواهر اختصاصی از استودیو آرل. طراحی سه‌بعدی، مدل‌سازی حرفه‌ای و ریخته‌گری طلا بابیش از ۱۵ سال تجربه."
                : "Order custom jewelry design from Aurel Studio. Professional 3D modeling, CAD design and gold casting with 15+ years of expertise.",
            url: currentUrl,
            siteName: "Aurel Jewelry Design Studio", // ✅ اضافه شد
            type: "website",
            images: [getDefaultOgImage()],
        },
    };
}

export default async function ContactPage({
    params,
}: {
    params: Promise<{ locale: "en" | "fa" }>;
}) {
    const { locale } = await params;

    return (
        <main
            dir={locale === "fa" ? "rtl" : "ltr"}
            className="min-h-screen bg-transparent text-[#F5F1E8]"
        >
            <ContactHero locale={locale} />

            {locale === "en" && <CadServiceSection />}

            <div className="container-lux py-16">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">

                    {/* فیلد دسکتاپ نمایش داده می‌شود */}
                    <div className="hidden lg:block w-full">
                        <ContactSection locale={locale} />
                    </div>

                    <div className="w-full">
                        <ContactTabs locale={locale} />
                    </div>

                </div>
            </div>
        </main>
    );
}