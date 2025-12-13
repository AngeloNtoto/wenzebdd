import { Product, WithContext } from "schema-dts";

export function JsonLd<T extends object>({ data }: { data: T }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}

export function generateProductSchema(product: any, appUrl: string): WithContext<Product> {
    const imageUrl = product.image_url?.startsWith('http') 
        ? product.image_url 
        : `${appUrl}/storage/v1/object/public/products/${product.image_url}`;

    return {
        "@type": "Product",
        "@context": "https://schema.org",
        name: product.title,
        description: product.description || `Acheter ${product.title} sur Wenzebdd`,
        image: imageUrl || `${appUrl}/og-image.png`,
        sku: product.id,
        offers: {
            "@type": "Offer",
            price: product.price,
            priceCurrency: product.currency || "CDF",
            availability: "https://schema.org/InStock",
            url: `${appUrl}/produits/${product.slug}`,
            seller: {
                "@type": "Person",
                name: product.seller?.full_name || "Vendeur Wenzebdd"
            }
        },
        brand: {
             "@type": "Brand",
             name: "Wenzebdd Marketplace" 
        }
    };
}
