"use client";

import { useEffect, useRef, useState, ReactNode } from "react";

type RevealProps = {
    children: ReactNode;
    className?: string;
    delay?: number;
    disableAnimation?: boolean;
};

export default function Reveal({
    children,
    className = "",
    delay = 0,
    disableAnimation = false,
}: RevealProps) {
    const ref = useRef<HTMLDivElement>(null);

    // ✅ محتوا به‌صورت پیش‌فرض مرئی است (SSR / بدون JS / خزنده‌ها).
    // انیمیشن فقط بعد از mount و برای بخش‌های زیر fold فعال می‌شود.
    const [isHidden, setIsHidden] = useState(false);

    useEffect(() => {
        if (disableAnimation) return;
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

        const el = ref.current;
        if (!el) return;

        // اگر از همین حالا داخل یا نزدیک viewport است، مرئی بماند
        const rect = el.getBoundingClientRect();
        if (rect.top < window.innerHeight * 0.95) return;

        setIsHidden(true);

        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    setIsHidden(false);
                    observer.unobserve(entry.target);
                }
            },
            {
                // آستانه پایین تا بخش‌های بلند هم حتماً ظاهر شوند
                threshold: 0.05,
                rootMargin: "0px 0px -40px 0px",
            }
        );

        observer.observe(el);
        return () => observer.disconnect();
    }, [disableAnimation]);

    if (disableAnimation) {
        return (
            <div ref={ref} className={`overflow-visible pt-2 pb-2 ${className}`}>
                {children}
            </div>
        );
    }

    return (
        <div
            ref={ref}
            className={`overflow-visible pt-2 pb-2 ${className}`}
            style={{
                opacity: isHidden ? 0 : 1,
                transform: isHidden ? "translateY(24px)" : "translateY(0)",
                transition: `opacity 0.8s ease-out ${delay}s, transform 0.8s ease-out ${delay}s`,
            }}
        >
            {children}
        </div>
    );
}
