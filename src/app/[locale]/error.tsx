"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

export default function LocaleError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const pathname = usePathname();
  const isFa = pathname === "/fa" || pathname.startsWith("/fa/");

  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <section className="flex min-h-[60vh] items-center justify-center px-6 py-24">
      <div className="mx-auto max-w-xl text-center">
        <p className="text-xs uppercase tracking-[0.35em] text-[#D4AF37]">
          Aurel Design Studio
        </p>
        <h1 className="mt-6 text-3xl font-light text-white md:text-5xl">
          {isFa ? "مشکلی پیش آمد" : "Something went wrong"}
        </h1>
        <p className="mt-5 leading-8 text-[#d8d8d8]">
          {isFa
            ? "بارگذاری این بخش کامل نشد. لطفاً دوباره تلاش کنید."
            : "This section could not be loaded. Please try again."}
        </p>
        <button
          type="button"
          onClick={() => reset()}
          className="mt-10 rounded-full border border-[#D4AF37]/50 px-8 py-3 text-sm uppercase tracking-[0.2em] text-[#D4AF37] transition hover:bg-[#D4AF37] hover:text-black focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D4AF37]"
        >
          {isFa ? "تلاش دوباره" : "Try again"}
        </button>
      </div>
    </section>
  );
}
