/**
 * Minimal allowlist HTML sanitizer for CMS (journal) content.
 * Strips script/style/iframe, event handlers and unsafe URL schemes.
 * Only tags/attributes the journal editor legitimately produces survive.
 */

const ALLOWED_TAGS = new Set([
    "p", "br", "strong", "em", "b", "i", "u", "s", "a",
    "ul", "ol", "li", "blockquote", "h2", "h3", "h4",
    "img", "table", "thead", "tbody", "tr", "td", "th",
    "span", "div", "pre", "code", "hr", "sup", "sub",
]);

const ALLOWED_ATTRS: Record<string, Set<string>> = {
    a: new Set(["href", "title"]),
    img: new Set(["src", "alt", "title", "width", "height"]),
    td: new Set(["colspan", "rowspan"]),
    th: new Set(["colspan", "rowspan"]),
};

const VOID_TAGS = new Set(["br", "img", "hr"]);

function isSafeUrl(value: string): boolean {
    const v = value.trim().toLowerCase();
    return (
        v.startsWith("https://") ||
        v.startsWith("http://") ||
        v.startsWith("mailto:") ||
        v.startsWith("tel:") ||
        v.startsWith("/") ||
        v.startsWith("#")
    );
}

function escapeAttr(value: string): string {
    return value
        .replace(/&/g, "&amp;")
        .replace(/"/g, "&quot;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;");
}

export function sanitizeHtml(html: string): string {
    if (!html) return "";
    // Remove comments and dangerous blocks with their content.
    let input = html
        .replace(/<!--[\s\S]*?-->/g, "")
        .replace(/<(script|style|iframe|object|embed|form|noscript|template|svg|math)[\s\S]*?<\/\1\s*>/gi, "")
        .replace(/<(script|style|iframe|object|embed|form|noscript|template|svg|math)\b[^>]*\/?>/gi, "");

    const tagPattern = /<\s*(\/?)\s*([a-zA-Z][a-zA-Z0-9]*)((?:\s+[^<>]*?)?)\s*(\/?)>/g;
    let result = "";
    let lastIndex = 0;
    let match: RegExpExecArray | null;

    while ((match = tagPattern.exec(input)) !== null) {
        // Text between tags: escape stray angle brackets.
        result += input
            .slice(lastIndex, match.index)
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;");
        lastIndex = tagPattern.lastIndex;

        const [, closing, rawTag, rawAttrs] = match;
        const tag = rawTag.toLowerCase();
        if (!ALLOWED_TAGS.has(tag)) continue;
        if (closing) {
            if (!VOID_TAGS.has(tag)) result += `</${tag}>`;
            continue;
        }

        let attrs = "";
        const allowed = ALLOWED_ATTRS[tag];
        if (allowed && rawAttrs) {
            const attrPattern = /([a-zA-Z-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'`>]+))/g;
            let attrMatch: RegExpExecArray | null;
            while ((attrMatch = attrPattern.exec(rawAttrs)) !== null) {
                const name = attrMatch[1].toLowerCase();
                const value = attrMatch[2] ?? attrMatch[3] ?? attrMatch[4] ?? "";
                if (!allowed.has(name)) continue;
                if ((name === "href" || name === "src") && !isSafeUrl(value)) continue;
                attrs += ` ${name}="${escapeAttr(value)}"`;
            }
        }
        if (tag === "a" && attrs.includes("href=")) {
            attrs += ' rel="noopener noreferrer"';
        }
        result += `<${tag}${attrs}>`;
    }

    result += input
        .slice(lastIndex)
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;");
    return result;
}
