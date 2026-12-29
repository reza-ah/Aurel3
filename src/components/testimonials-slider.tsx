"use client";

import { useEffect, useState } from "react";

export type Testimonial = {
    quote: string;
    label: string;
    image: string;
    imageAlt: string;
};

type Props = {
    items: Testimonial[];
    isFa: boolean;
};

// اسلایدر نظر مشتریان: کارت متنی شیک + امکان مشاهده اسکرین‌شات پیام اصلی.
// متن همه نظرها در صفحه هست تا گوگل آن‌ها را بخواند؛ ظاهری فقط یکی دیده می‌شود.
export default function TestimonialsSlider({ items, isFa }: Props) {
    const [index, setIndex] = useState(0);
    const [showImage, setShowImage] = useState(false);
    const [paused, setPaused] = useState(false);

    useEffect(() => {
        if (paused || showImage || items.length < 2) return;
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        const timer = setInterval(
            () => setIndex((i) => (i + 1) % items.length),
            6000
        );
        return () => clearInterval(timer);
    }, [paused, showImage, items.length]);

    const go = (next: number) => {
        setIndex(((next % items.length) + items.length) % items.length);
        setShowImage(false);
    };

    return (
        <div
            className="mx-auto max-w-xl"
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
        >
            <div className="relative overflow-hidden">
                <div
                    dir="ltr"
                    className="flex transition-transform duration-700 ease-out"
                    style={{
                        transform: `translateX(${-index * 100}%)`,
                    }}
                >
                    {items.map((item, i) => (
                        <figure
                            dir={isFa ? "rtl" : "ltr"}
                            key={i}
                            className="w-full shrink-0 px-1"
                            aria-hidden={i !== index}
                        >
                            <blockquote className="rounded-3xl border border-[#D4AF37]/30 bg-white/[0.02] px-8 py-10 text-center backdrop-blur-sm">
                                <div className="mb-5 text-4xl leading-none text-[#D4AF37]">“</div>
                                <p className="persian-smooth text-lg leading-9 text-[#F5F1E8]">
                                    {item.quote}
                                </p>
                                <figcaption className="mt-6 text-sm text-[#a3a3a3]">
                                    {item.label}
                                </figcaption>
                                <button
                                    type="button"
                                    onClick={() => setShowImage((v) => !v)}
                                    className="mt-4 text-xs text-[#D4AF37] underline-offset-4 hover:underline"
                                >
                                    {showImage
                                        ? isFa ? "بستن پیام اصلی" : "Hide original message"
                                        : isFa ? "مشاهده پیام اصلی" : "View original message"}
                                </button>
                                {showImage && i === index && (
                                    <img
                                        src={item.image}
                                        alt={item.imageAlt}
                                        loading="lazy"
                                        className="mx-auto mt-5 w-full max-w-[300px] rounded-2xl border border-white/10"
                                    />
                                )}
                            </blockquote>
                        </figure>
                    ))}
                </div>
            </div>

            <div className="mt-6 flex items-center justify-center gap-4">
                <button
                    type="button"
                    aria-label={isFa ? "نظر قبلی" : "Previous testimonial"}
                    onClick={() => go(index - 1)}
                    className="flex h-9 w-9 items-center justify-center rounded-full border border-[#D4AF37]/40 text-[#D4AF37] transition-all hover:bg-[#D4AF37] hover:text-black"
                >
                    {isFa ? "›" : "‹"}
                </button>
                <div className="flex items-center gap-2">
                {items.map((_, i) => (
                    <button
                        key={i}
                        type="button"
                        aria-label={isFa ? `نظر ${i + 1}` : `Testimonial ${i + 1}`}
                        onClick={() => go(i)}
                        className={`h-1.5 rounded-full transition-all duration-300 ${
                            i === index ? "w-7 bg-[#D4AF37]" : "w-1.5 bg-white/25 hover:bg-white/50"
                        }`}
                    />
                ))}
                </div>
                <button
                    type="button"
                    aria-label={isFa ? "نظر بعدی" : "Next testimonial"}
                    onClick={() => go(index + 1)}
                    className="flex h-9 w-9 items-center justify-center rounded-full border border-[#D4AF37]/40 text-[#D4AF37] transition-all hover:bg-[#D4AF37] hover:text-black"
                >
                    {isFa ? "‹" : "›"}
                </button>
            </div>
        </div>
    );
}
