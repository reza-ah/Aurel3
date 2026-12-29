export default function LocaleLoading() {
  return (
    <section
      className="flex min-h-[60vh] items-center justify-center px-6 py-24"
      aria-busy="true"
      aria-live="polite"
    >
      <div className="text-center">
        <div
          className="mx-auto h-12 w-12 animate-spin rounded-full border border-white/15 border-t-[#D4AF37]"
          aria-hidden="true"
        />
        <p className="mt-6 text-xs uppercase tracking-[0.35em] text-[#d8d8d8]">
          Aurel Design Studio
        </p>
        <span className="sr-only">Loading / در حال بارگذاری</span>
      </div>
    </section>
  );
}
