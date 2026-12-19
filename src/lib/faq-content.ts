// src/lib/faq-content.ts  (NEW FILE)
//
// Shared helpers for the FAQ page. The visible accordion and the FAQPage
// JSON-LD are built from the SAME data, so they can never drift apart.
//
// Matches the existing project behaviour:
//  - strict per-language fields (question_fa/answer_fa on /fa, *_en on /en),
//    exactly like the old accordion and the old schema component
//  - items without a question or an answer are skipped
//  - answers are plain text from the dashboard <textarea>; blank lines
//    separate paragraphs; <a>, <strong>/<b>, <em>/<i> and <br> are understood,
//    every other tag is removed

export type FaqItem = {
    _id: string;
    question_en?: string;
    question_fa?: string;
    answer_en?: string;
    answer_fa?: string;
    enabled?: boolean;
    sort?: number;
};

export type FaqBlock =
    | { type: "p"; text: string }
    | { type: "ul"; items: string[] };

export type Inline =
    | { kind: "text"; value: string }
    | { kind: "strong"; value: string }
    | { kind: "em"; value: string }
    | { kind: "link"; href: string; label: string; external: boolean };

export const SITE_URL = "https://www.aureldesign.ir";

/* ----------------------------- locale helpers ----------------------------- */

export function getQuestion(item: FaqItem, locale: string): string {
    return ((locale === "fa" ? item.question_fa : item.question_en) ?? "").trim();
}

export function getAnswer(item: FaqItem, locale: string): string {
    return ((locale === "fa" ? item.answer_fa : item.answer_en) ?? "").trim();
}

/** Keeps items that have both a question and an answer in this language.
 *  The order from Sanity is kept (Array.sort is stable for equal `sort`). */
export function prepareItems(items: FaqItem[], locale: string): FaqItem[] {
    return items
        .filter(
            (i) =>
                i.enabled !== false &&
                getQuestion(i, locale) !== "" &&
                getAnswer(i, locale) !== ""
        )
        .sort((a, b) => (a.sort ?? 0) - (b.sort ?? 0));
}

/** "/contact" -> "/en/contact"  (links typed in Sanity have no locale prefix). */
export function localizeHref(href: string, locale: string): string {
    if (/^(https?:|mailto:|tel:|#)/i.test(href)) return href;
    const path = href.startsWith("/") ? href : `/${href}`;
    if (path === `/${locale}` || path.startsWith(`/${locale}/`)) return path;
    return `/${locale}${path}`;
}

/* ------------------------------ text parsing ------------------------------ */

const ENTITIES: Record<string, string> = {
    "&amp;": "&",
    "&lt;": "<",
    "&gt;": ">",
    "&quot;": '"',
    "&#39;": "'",
    "&nbsp;": " ",
};

/** Normalises Sanity text: <br> and </p><p> become line breaks, every tag except
 *  a / strong / b / em / i is removed, a few common entities are decoded. */
function clean(raw: string): string {
    return raw
        .replace(/\r\n?/g, "\n")
        .replace(/<br\s*\/?>/gi, "\n")
        .replace(/<\/p>\s*<p[^>]*>/gi, "\n\n")
        .replace(/<\/?(?!(?:a|strong|b|em|i)[\s>])[a-z][^>]*>/gi, "")
        .replace(/&(amp|lt|gt|quot|#39|nbsp);/g, (m) => ENTITIES[m] ?? m);
}

const stripTags = (s: string) => s.replace(/<[^>]+>/g, "");

// groups: 1 href, 2 link label | 3 strong tag, 4 strong text | 5 em tag, 6 em text
const INLINE_RE =
    /<a\s+[^>]*?href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>|<(strong|b)>([\s\S]*?)<\/\3>|<(em|i)>([\s\S]*?)<\/\5>/gi;

/** Splits already-cleaned text into plain text, bold, italic and links
 *  (so React can render it without dangerouslySetInnerHTML). */
export function parseInline(text: string, locale: string): Inline[] {
    const out: Inline[] = [];
    let last = 0;
    let m: RegExpExecArray | null;
    const re = new RegExp(INLINE_RE.source, "gi");

    while ((m = re.exec(text)) !== null) {
        if (m.index > last) {
            out.push({ kind: "text", value: text.slice(last, m.index) });
        }
        if (m[1] !== undefined) {
            out.push({
                kind: "link",
                href: localizeHref(m[1], locale),
                label: stripTags(m[2]),
                external: /^https?:/i.test(m[1]),
            });
        } else if (m[3] !== undefined) {
            out.push({ kind: "strong", value: stripTags(m[4]) });
        } else {
            out.push({ kind: "em", value: stripTags(m[6]) });
        }
        last = m.index + m[0].length;
    }
    if (last < text.length) out.push({ kind: "text", value: text.slice(last) });
    return out;
}

// A "list item" paragraph: short, single line, not a sentence.
const isListItem = (s: string) =>
    s.length <= 90 && !s.includes("\n") && !/[.!?:]$/.test(s);

/**
 * Splits an answer into paragraphs (blank lines). A paragraph ending with ":"
 * followed by 2+ short non-sentence paragraphs becomes a bullet list.
 */
export function toBlocks(raw: string): FaqBlock[] {
    const paras = clean(raw)
        .split(/\n{2,}/)
        .map((s) => s.trim())
        .filter(Boolean);

    const blocks: FaqBlock[] = [];
    for (let i = 0; i < paras.length; i++) {
        const p = paras[i];
        blocks.push({ type: "p", text: p });

        if (p.endsWith(":")) {
            const items: string[] = [];
            let j = i + 1;
            while (j < paras.length && isListItem(paras[j])) {
                items.push(paras[j]);
                j++;
            }
            if (items.length >= 2) {
                blocks.push({ type: "ul", items });
                i = j - 1;
            }
        }
    }
    return blocks;
}

/* -------------------------------- JSON-LD --------------------------------- */

const esc = (s: string) =>
    s
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");

function inlineToHtml(text: string, locale: string): string {
    return parseInline(text, locale)
        .map((seg) => {
            switch (seg.kind) {
                case "text":
                    return esc(seg.value).replace(/\n/g, "<br>");
                case "strong":
                    return `<strong>${esc(seg.value)}</strong>`;
                case "em":
                    return `<em>${esc(seg.value)}</em>`;
                default:
                    return `<a href="${esc(
                        seg.external ? seg.href : SITE_URL + seg.href
                    )}">${esc(seg.label)}</a>`;
            }
        })
        .join("");
}

function answerToHtml(raw: string, locale: string): string {
    return toBlocks(raw)
        .map((b) =>
            b.type === "p"
                ? `<p>${inlineToHtml(b.text, locale)}</p>`
                : `<ul>${b.items
                    .map((it) => `<li>${inlineToHtml(it, locale)}</li>`)
                    .join("")}</ul>`
        )
        .join("");
}

export function buildFaqJsonLd(items: FaqItem[], locale: string) {
    return {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        inLanguage: locale === "fa" ? "fa-IR" : "en",
        mainEntity: prepareItems(items, locale).map((item) => ({
            "@type": "Question",
            name: getQuestion(item, locale),
            acceptedAnswer: {
                "@type": "Answer",
                text: answerToHtml(getAnswer(item, locale), locale),
            },
        })),
    };
}

/** Safe to place inside <script type="application/ld+json">. */
export function serializeJsonLd(data: unknown): string {
    return JSON.stringify(data).replace(/</g, "\\u003c");
}