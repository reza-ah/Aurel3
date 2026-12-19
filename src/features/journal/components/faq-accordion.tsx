// src/features/journal/components/faq-accordion.tsx  (REPLACE the whole file)
//
// Same markup, classes and behaviour as your current component (one answer open
// at a time, gold title when open, plus/minus icon, 0.5s open/close), with one
// real change: every answer is now rendered in the HTML from the start.
// Closed answers are only collapsed visually (zero height + invisible), so
// crawlers and AI bots can read them and keyboard users cannot tab into hidden
// links.
//
// Also changed: answers are split into paragraphs / lists (blank lines in the
// dashboard textarea now show as separate paragraphs), links get the locale
// prefix, dangerouslySetInnerHTML is no longer used, and the `ttext-` typo is
// fixed. Link styling still comes from your `.faq-content a` rules in
// globals.css.

"use client";

import { useState } from "react";
import Link from "next/link";
import {
    getAnswer,
    getQuestion,
    parseInline,
    prepareItems,
    toBlocks,
    type FaqItem,
} from "@/lib/faq-content";

type Props = {
    locale: string;
    items: FaqItem[];
};

function Inline({ text, locale }: { text: string; locale: string }) {
    return (
        <>
            {parseInline(text, locale).map((seg, i) => {
                switch (seg.kind) {
                    case "text":
                        return <span key={i}>{seg.value}</span>;
                    case "strong":
                        return <strong key={i}>{seg.value}</strong>;
                    case "em":
                        return <em key={i}>{seg.value}</em>;
                    default:
                        return seg.external ? (
                            <a
                                key={i}
                                href={seg.href}
                                target="_blank"
                                rel="noopener noreferrer"
                            >
                                {seg.label}
                            </a>
                        ) : (
                            <Link key={i} href={seg.href}>
                                {seg.label}
                            </Link>
                        );
                }
            })}
        </>
    );
}

export default function FAQAccordion({ locale, items }: Props) {
    const [openIndex, setOpenIndex] = useState<number | null>(null);
    const list = prepareItems(items, locale);

    return (
        <div className="max-w-4xl mx-auto space-y-4">
            {list.map((item, index) => {
                const isOpen = openIndex === index;
                const blocks = toBlocks(getAnswer(item, locale));
                const buttonId = `faq-q-${item._id}`;
                const panelId = `faq-a-${item._id}`;

                return (
                    <div key={item._id} className="group border-b border-white/5">
                        {/* QUESTION */}
                        <button
                            id={buttonId}
                            type="button"
                            aria-expanded={isOpen}
                            aria-controls={panelId}
                            onClick={() => setOpenIndex(isOpen ? null : index)}
                            className="flex w-full items-center justify-between py-8 transition-all group-hover:px-3"
                        >
                            <div className="flex flex-col items-start gap-2 text-left">
                                <span className="text-[10px] tracking-[0.35em] text-[#d4af37] opacity-0 group-hover:opacity-100 transition">
                                    {index + 1 < 10 ? `0${index + 1}` : index + 1}
                                </span>

                                <h3
                                    className={`text-xl md:text-2xl font-light transition ${isOpen ? "text-[#d4af37]" : "text-[#f5f5f5]"
                                        }`}
                                >
                                    {getQuestion(item, locale)}
                                </h3>
                            </div>

                            {/* ICON */}
                            <div className="relative w-6 h-6" aria-hidden="true">
                                <span
                                    className={`absolute top-1/2 left-0 w-full h-[1px] bg-white transition ${isOpen ? "opacity-0" : ""
                                        }`}
                                />
                                <span
                                    className={`absolute top-1/2 left-0 w-full h-[1px] bg-white transition ${isOpen ? "rotate-0" : "rotate-90"
                                        }`}
                                />
                            </div>
                        </button>

                        {/* ANSWER: always in the DOM, collapsed with a grid-rows transition */}
                        <div
                            id={panelId}
                            role="region"
                            aria-labelledby={buttonId}
                            className={`grid transition-[grid-template-rows,opacity,visibility] duration-500 ease-out ${isOpen
                                ? "grid-rows-[1fr] opacity-100 visible"
                                : "grid-rows-[0fr] opacity-0 invisible"
                                }`}
                        >
                            <div className="overflow-hidden">
                                <div className="pb-8 pt-2 max-w-3xl">
                                    <div className="faq-content space-y-4 text-[#e5e5e5] text-sm md:text-base leading-relaxed">
                                        {blocks.map((block, i) =>
                                            block.type === "p" ? (
                                                <p key={i} className="whitespace-pre-line">
                                                    <Inline text={block.text} locale={locale} />
                                                </p>
                                            ) : (
                                                <ul
                                                    key={i}
                                                    className="list-disc space-y-2 ps-6 marker:text-[#d4af37]"
                                                >
                                                    {block.items.map((li, k) => (
                                                        <li key={k}>
                                                            <Inline text={li} locale={locale} />
                                                        </li>
                                                    ))}
                                                </ul>
                                            )
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                );
            })}
        </div>
    );
}