"use client";

import Image from "next/image";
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
        <section
            className="
        relative
        min-h-screen
        overflow-x-hidden
        overflow-y-visible
        bg-transparent
        flex
        flex-col
        items-center
        justify-center
      "
        >
            {/* ✅ LCP Element — <Image> واقعی در flow طبیعی */}
            <div className="relative w-full max-w-5xl px-6 pt-24 lg:pt-32">
                <Image
                    src="/images/jewel-2.jpg"
                    alt="Aurel Jewelry Design Studio - Professional Jewelry Design"
                    width={1200}
                    height={600}
                    priority
                    quality={70}
                    sizes="(max-width: 1024px) 100vw, 1024px"
                    className="
            w-full
            h-[280px]
            sm:h-[360px]
            md:h-[420px]
            object-cover
            object-center
            rounded-3xl
            opacity-[0.18]
          "
                />
            </div>

            <AmbientLights />

            {/* Soft Background Glow */}
            <div className="pointer-events-none absolute inset-0">
                <div
                    className="
            absolute
            left-1/2
            top-0
            h-[500px]
            w-[500px]
            -translate-x-1/2
            rounded-full
            bg-[#D4AF37]/10
            blur-3xl
          "
                />
            </div>

            {/* Content */}
            <div className="relative z-10 mx-auto w-full max-w-5xl text-center px-6 -mt-32 lg:-mt-40">
                <h1
                    className="
            text-5xl
            sm:text-6xl
            md:text-7xl
            font-light
            leading-tight
            mb-8
          "
                >
                    <span
                        className="
              bg-gradient-to-r
              from-white
              via-[#E7C65C]
              to-[#D4AF37]
              bg-clip-text
              text-transparent
            "
                    >
                        {dict.heroTitle}
                    </span>
                </h1>

                <p
                    className="
            mx-auto
            max-w-3xl
            text-base
            sm:text-lg
            md:text-xl
            leading-8
            text-white/75
          "
                >
                    {dict.heroDescription}
                </p>

                <Reveal delay={0.2}>
                    <div className="mt-12">
                        <button
                            className="
                rounded-full
                border
                border-[#D4AF37]/60
                px-10
                py-4
                text-sm
                uppercase
                tracking-wide
                text-[#D4AF37]
                transition-all
                duration-300
                hover:bg-[#D4AF37]
                hover:text-black
              "
                        >
                            {dict.explore}
                        </button>
                    </div>
                </Reveal>
            </div>

            {/* Bottom Fade */}
            <div
                className="
          pointer-events-none
          absolute
          bottom-0
          left-0
          h-32
          w-full
          bg-gradient-to-t
          from-[#070707]
          to-transparent
          z-20
        "
            />
        </section>
    );
}