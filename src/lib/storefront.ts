export const showroomMedia = {
  video: "/media/showroom-tour.mp4",
  poster: "/media/showroom-tour.webp",
};

export const brand = {
  name: "Soni Rameshchandra & Sons",
  tagline: "Vishwas hi Hamari Paramparah hai",
  instagram: "https://www.instagram.com/srs_gold/",
  city: "Mumbai, Maharashtra 400009",
  canonical: (import.meta.env["VITE_SITE_URL"] || "https://ramesh-jwellery.vercel.app").replace(
    /\/$/,
    "",
  ),
  phone: (import.meta.env["VITE_WHATSAPP_NUMBER"] || "919819624399").trim().replace(/[+ ()-]/g, ""),
};

export function whatsapp(message: string) {
  return /^[1-9]\d{6,14}$/.test(brand.phone)
    ? `https://wa.me/${brand.phone}?text=${encodeURIComponent(message)}`
    : undefined;
}

export const areas = {
  "gold-jewellery": {
    title: "Gold Jewellery",
    description:
      "Discover gold jewellery for everyday wear, special occasions and family celebrations.",
    catalog: true,
  },
  "silver-jewellery": {
    title: "Silver Jewellery",
    description: "Explore our silver pieces and ask the showroom about custom designs.",
    catalog: true,
  },
  "bridal-jewellery": {
    title: "Bridal Jewellery",
    description:
      "Explore bridal designs and speak to our showroom team about your wedding jewellery.",
    catalog: true,
  },
  "coins-and-bullion": {
    title: "Coins & Bullion",
    description:
      "Ask the showroom about available gold and silver coins, bullion and current rates.",
    catalog: true,
  },
  "new-arrivals": {
    title: "New Arrivals",
    description: "Discover the latest jewellery additions selected by our showroom.",
    catalog: true,
  },
  favourites: {
    title: "Favourites",
    description: "Your saved pieces are kept on this device.",
    catalog: true,
  },
  "our-legacy": {
    title: "Our Legacy",
    description:
      "Established in Mumbai in 1967, Soni Rameshchandra & Sons is a third-generation family jeweller.",
  },
  contact: {
    title: "Contact Us",
    description:
      "Speak to our showroom team about a piece, current store rates or a planned visit.",
    request: "callback",
  },
  craftsmanship: {
    title: "Craftsmanship",
    description: "Discuss the details of a custom gold or silver piece with our showroom team.",
  },
  "gold-exchange": {
    title: "Gold Exchange & Buyback",
    description:
      "Contact the showroom to discuss an assessment and current exchange or buyback terms.",
    request: "exchange",
  },
  "metal-rates": {
    title: "Gold & Silver Rates",
    description: "Manually updated showroom selling rates in Indian rupees per gram.",
  },
  calculator: {
    title: "Metal Value Calculator",
    description: "Estimate the raw metal value using the store’s published selling rate.",
  },
  showroom: {
    title: "Visit Our Showroom",
    description:
      "Explore the showroom in Mumbai and request a preferred date and time for your visit.",
    request: "appointment",
  },
  "custom-jewellery": {
    title: "Custom Jewellery",
    description: "Tell us about the jewellery you have in mind and our team will get in touch.",
    request: "custom",
  },
} as const;

export type Area = keyof typeof areas;
export type EnquiryKind = "silver" | "appointment" | "callback" | "custom" | "exchange" | "product";
export const enquiryLabels: Record<EnquiryKind, string> = {
  silver: "Silver craftsmanship",
  appointment: "Showroom appointment",
  callback: "Callback",
  custom: "Custom jewellery",
  exchange: "Gold exchange",
  product: "Product enquiry",
};
export const enquiryStatuses = ["new", "contacted", "confirmed", "completed", "cancelled"] as const;

export function pageMetadata(title: string, description: string, path: string) {
  const fullTitle = `${title} — ${brand.name}`;
  const url = `${brand.canonical}${path}`;
  return {
    meta: [
      { title: fullTitle },
      { name: "description", content: description },
      { property: "og:title", content: fullTitle },
      { property: "og:description", content: description },
      { property: "og:url", content: url },
    ],
    links: [{ rel: "canonical", href: url }],
  };
}
