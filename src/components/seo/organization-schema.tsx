export default function LocalBusinessSchema() {
    const schema = {
        "@context": "https://schema.org",
        "@type": ["ProfessionalService", "Organization"],
        "name": "Aurel Design Studio",
        "alternateName": "استودیو طراحی جواهرات آرل",
        "url": "https://www.aureldesign.ir",
        "logo": {
            "@type": "ImageObject",
            "url": "https://www.aureldesign.ir/icon.svg",
            "width": 512,
            "height": 512
        },
        "description": "Professional jewelry design studio offering CAD design, 3D modeling, resin printing and casting services for jewelry brands and workshops worldwide",
        "foundingDate": "2010",
        "priceRange": "$$",
        "areaServed": {
            "@type": "Country",
            "name": "Worldwide"
        },
        "address": {
            "@type": "PostalAddress",
            "streetAddress": "Golshan Passage, 1st Floor, No. 81, Istanbul Crossroads",
            "addressLocality": "Tehran",
            "postalCode": "1136934511",
            "addressCountry": "IR"
        },
        "geo": {
            "@type": "GeoCoordinates",
            "latitude": 35.67639440068573,
            "longitude": 51.4127901957651
        },
        "contactPoint": [
            {
                "@type": "ContactPoint",
                "telephone": "+98-912-298-7123",
                "contactType": "customer service",
                "email": "info@aureldesign.ir",
                "availableLanguage": ["English", "Persian"]
            }
        ],
        "sameAs": [
            "https://www.instagram.com/aureldesignstudio",
            "https://www.linkedin.com/company/aurel-design-studio"
        ]
    };

    return (
        <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
        />
    );
}