// src/components/seo/faq-schema.tsx  (REPLACE the whole file)
//
// Same props as your current component ({ items, locale }) and same behaviour
// (only items with a question AND an answer in this language, nothing rendered
// when there are none). The difference: it is built from the same helpers as
// the accordion, so the schema text always matches what is on the page, links
// carry the locale prefix and an absolute URL, and answers are clean HTML
// (<p>, <ul>, <a>).

import {
    buildFaqJsonLd,
    serializeJsonLd,
    type FaqItem,
} from "@/lib/faq-content";

type Props = {
    items: FaqItem[];
    locale: "en" | "fa";
};

export default function FAQSchema({ items, locale }: Props) {
    const schema = buildFaqJsonLd(items, locale);

    if (schema.mainEntity.length === 0) return null;

    return (
        <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: serializeJsonLd(schema) }}
        />
    );
}