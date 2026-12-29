import Link from "next/link";

// بخش خدمت CAD برای مشتری خارجی — فقط در نسخه انگلیسی صفحه تماس/سفارش نمایش داده می‌شود.
const services = [
    {
        title: "3D Jewelry Modeling",
        desc: "Production-ready Rhino and MatrixGold models from your sketch, photo or reference piece — rings, pendants, earrings, bracelets and full sets.",
    },
    {
        title: "White-Label CAD for Brands",
        desc: "Overflow CAD capacity for jewelers, boutiques and emerging brands. Your clients see your brand; we stay invisible in the background.",
    },
    {
        title: "Sculptural & Organic Design",
        desc: "Complex organic forms and artistic pieces sculpted in ZBrush, engineered so they can actually be cast, set and finished.",
    },
    {
        title: "File Repair & Preparation",
        desc: "Fixing meshes, naked edges and bad objects, checking wall thickness and stone seats, and preparing files for printing and casting.",
    },
];

const terms = [
    { label: "Turnaround", value: "4–7 days for most designs, depending on complexity" },
    { label: "Deliverables", value: "STL, 3DM and photorealistic renders — as you need them" },
    { label: "Corrections", value: "If we make an error, corrections are free until it is right" },
    { label: "Revisions", value: "Brief changes are discussed and agreed before extra work starts" },
    { label: "Pricing", value: "Quoted per project from your sketch or photo, before we start" },
    { label: "Communication", value: "Email and WhatsApp, with progress renders at every stage" },
];

const faqs = [
    {
        q: "How do I start a jewelry CAD design order?",
        a: "Send a sketch, photo or reference image with the key dimensions and stone sizes through the form below or by email. You receive a fixed quote and timeline before any work begins.",
    },
    {
        q: "Which files do I receive?",
        a: "Deliverables can include print-ready STL files, editable 3DM source files and photorealistic renders, depending on what your workshop or manufacturer needs.",
    },
    {
        q: "How long does jewelry CAD design take?",
        a: "Typical turnaround is 4–7 days depending on complexity. Larger collections and sculptural pieces are scheduled individually and confirmed with the quote.",
    },
    {
        q: "What if the model has an error?",
        a: "If we make an error, corrections are free until it is right. Changes that come from a changed brief are discussed and agreed first, so there are no surprise costs.",
    },
    {
        q: "Do you work white-label for jewelry brands?",
        a: "Yes. We provide overflow CAD capacity for jewelers, boutiques and brands under your name, with confidential handling of your designs and client information.",
    },
];

export default function CadServiceSection() {
    const jsonLd = {
        "@context": "https://schema.org",
        "@graph": [
            {
                "@type": "Service",
                name: "Jewelry CAD Design Service",
                serviceType: "Jewelry CAD design and 3D modeling",
                url: "https://www.aureldesign.ir/en/contact",
                provider: {
                    "@type": "Organization",
                    name: "Aurel Jewelry Design Studio",
                    url: "https://www.aureldesign.ir",
                    email: "info@aureldesign.ir",
                },
                areaServed: "Worldwide",
            },
            {
                "@type": "FAQPage",
                mainEntity: faqs.map((faq) => ({
                    "@type": "Question",
                    name: faq.q,
                    acceptedAnswer: { "@type": "Answer", text: faq.a },
                })),
            },
        ],
    };

    return (
        <section className="container-lux py-16">
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
            />

            <div className="mx-auto max-w-3xl text-center">
                <p className="mb-4 text-sm uppercase tracking-[0.3em] text-[#D4AF37]">
                    For Jewelers &amp; Brands Worldwide
                </p>
                <h2 className="text-3xl font-light text-white md:text-5xl">
                    Jewelry CAD Design Service
                </h2>
                <p className="mx-auto mt-6 max-w-2xl text-base leading-8 text-[#a3a3a3]">
                    Aurel Design Studio provides professional jewelry CAD design and 3D
                    modeling for jewelers, boutiques and brands. Send a sketch or photo,
                    receive a fixed quote, and get production-ready files with renders
                    for approval before manufacturing.
                </p>
            </div>

            <div className="mt-14 grid gap-6 sm:grid-cols-2">
                {services.map((service) => (
                    <div
                        key={service.title}
                        className="rounded-3xl border border-white/10 bg-white/[0.02] p-8 transition-all duration-300 hover:border-[#D4AF37]/40"
                    >
                        <h3 className="mb-3 text-xl font-medium text-white">{service.title}</h3>
                        <p className="text-sm leading-7 text-[#a3a3a3]">{service.desc}</p>
                    </div>
                ))}
            </div>

            <div className="mt-14 rounded-3xl border border-[#D4AF37]/25 bg-white/[0.02] p-8">
                <h3 className="mb-6 text-2xl font-light text-white">How Working With Us Works</h3>
                <dl className="grid gap-x-10 gap-y-5 sm:grid-cols-2">
                    {terms.map((term) => (
                        <div key={term.label}>
                            <dt className="text-sm uppercase tracking-[0.2em] text-[#D4AF37]">
                                {term.label}
                            </dt>
                            <dd className="mt-1 text-sm leading-7 text-[#e5e5e5]">{term.value}</dd>
                        </div>
                    ))}
                </dl>
                <p className="mt-8 text-sm text-[#a3a3a3]">
                    See indicative pricing on our{" "}
                    <Link href="/en/pricing" className="text-[#D4AF37] underline-offset-4 hover:underline">
                        pricing page
                    </Link>
                    , or send your sketch below for an exact quote.
                </p>
            </div>

            <div className="mx-auto mt-14 max-w-3xl">
                <h3 className="mb-6 text-center text-2xl font-light text-white">
                    Frequently Asked Questions
                </h3>
                <div className="space-y-4">
                    {faqs.map((faq) => (
                        <details
                            key={faq.q}
                            className="rounded-2xl border border-white/10 bg-white/[0.02] px-6 py-4"
                        >
                            <summary className="cursor-pointer text-base text-white">
                                {faq.q}
                            </summary>
                            <p className="mt-3 text-sm leading-7 text-[#a3a3a3]">{faq.a}</p>
                        </details>
                    ))}
                </div>
            </div>
        </section>
    );
}
