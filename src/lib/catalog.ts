import type { Product } from "./live-data";

const standardCategories = [
  { slug: "rings", label: "Rings", namePattern: /(?<!ear[ -])\brings?\b/i },
  { slug: "bangles", label: "Bangles", namePattern: /\bbangles?\b/i },
  { slug: "chains", label: "Chains", namePattern: /\bchains?\b/i },
  { slug: "earrings", label: "Earrings", namePattern: /\b(?:earrings?|ear rings?|jhumkas?)\b/i },
  { slug: "necklaces", label: "Necklaces", namePattern: /\bnecklaces?\b/i },
  { slug: "pendants", label: "Pendants", namePattern: /\bpendants?\b/i },
  { slug: "bracelets", label: "Bracelets", namePattern: /\bbracelets?\b/i },
];

function sectionSlug(section: string) {
  return section
    .normalize("NFKC")
    .toLowerCase()
    .trim()
    .replace(/[^\p{L}\p{N}]+/gu, "-")
    .replace(/^-|-$/g, "");
}

export function productCategory(product: Product) {
  const slug = sectionSlug(product.section);
  // Use the name for older products saved with the admin form's default section.
  const section = !slug || slug === "featured" ? product.name : product.section;
  const standard = standardCategories.find(({ namePattern }) => namePattern.test(section));
  return standard ?? { slug: slug || "featured", label: product.section.trim() || "Featured" };
}

export function catalogCategories(products: Product[]) {
  const categories = new Map<string, string>(
    standardCategories.map(({ slug, label }) => [slug, label]),
  );
  for (const product of products) {
    const { slug, label } = productCategory(product);
    if (!categories.has(slug)) categories.set(slug, label);
  }
  return Array.from(categories, ([slug, label]) => ({ slug, label }));
}

export const metalGroups = [
  { slug: "gold", label: "Gold" },
  { slug: "silver", label: "Silver" },
] as const;

export function metalCategories(metal: (typeof metalGroups)[number], products: Product[]) {
  const matching = products.filter((product) => belongsToMetal(product, metal.slug));
  return catalogCategories(matching).map(({ slug, label }) => ({
    slug: `${metal.slug}-${slug}`,
    label,
  }));
}

function belongsToMetal(product: Product, metal: "gold" | "silver") {
  return metal === "gold" ? product.metal.startsWith("gold_") : product.metal === "silver";
}

export function categoryProducts(category: string, products: Product[]) {
  const metal = metalGroups.find(({ slug }) => category.startsWith(`${slug}-`));
  if (!metal) {
    const label = catalogCategories(products).find(({ slug }) => slug === category)?.label;
    return { label, products: products.filter((product) => productCategory(product).slug === category) };
  }

  const label = metalCategories(metal, products).find(({ slug }) => slug === category)?.label;
  const section = category.slice(metal.slug.length + 1);
  return {
    label: label ? `${metal.label} ${label}` : undefined,
    products: products.filter(
      (product) => belongsToMetal(product, metal.slug) && productCategory(product).slug === section,
    ),
  };
}
