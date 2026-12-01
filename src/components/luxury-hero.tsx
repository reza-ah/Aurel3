"use client";

import AmbientLights from "./ambient-lights";
import Reveal from "./reveal";

type Props = {
    dict: {
        heroTitle: string;
        heroDescription: string;
        explore: string;
    };
};

export default function LuxuryHero({ dict }: Props) {
    return (
        <section className="relative min-h-screen bg-[#070707] flex flex-col items-center justify-center px-6 py-28">

            {/* ✅ تست قطعی — <img> خالص HTML با opacity بالا */}
            <img
                src="/images/jewel-2.jpg"
                alt="Aurel Jewelry Design Studio"
                className="w-full max-w-5xl h-[300px] object-cover rounded-3xl opacity-100 mb-8"
                style={{ border: "4px solid red" }}
            />

            <AmbientLights />

            <div className="relative z-10 mx-auto w-full max-w-5xl text-center">
                <h1 className="text-5xl sm:text-6xl md:text-7xl font-light leading-tight mb-8 text-white">
                    {dict.heroTitle}
                </h1>
                <p className="mx-auto max-w-3xl text-base sm:text-lg md:text-xl leading-8 text-white/75">
                    {dict.heroDescription}
                </p>
                <Reveal delay={0.2}>
                    <div className="mt-12">
                        <button className="rounded-full border border-[#D4AF37]/60 px-10 py-4 text-sm uppercase tracking-wide text-[#D4AF37]">
                            {dict.explore}
                        </button>
                    </div>
                </Reveal>
            </div>
        </section>
    );
}