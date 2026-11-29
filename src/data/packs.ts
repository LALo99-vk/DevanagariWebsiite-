import ennegayi from "../assets/packs/ennegayi-premix.webp";
import hm200 from "../assets/packs/health-mix-200g.webp";
import hm500 from "../assets/packs/health-mix-500g.webp";
import hm1kg from "../assets/packs/health-mix-1kg.webp";
import ennegayiBack from "../assets/packs/ennegayi-premix-back.webp";
import hm200Back from "../assets/packs/health-mix-200g-back.webp";
import hm500Back from "../assets/packs/health-mix-500g-back.webp";
import hm1kgBack from "../assets/packs/health-mix-1kg-back.webp";
import ennegayiQr from "../assets/packs/ennegayi-premix-qr.png";
import hm200Qr from "../assets/packs/health-mix-200g-qr.png";
import hm500Qr from "../assets/packs/health-mix-500g-qr.png";
import hm1kgQr from "../assets/packs/health-mix-1kg-qr.png";

/** The four packs the client sells, with their transparent pack cutouts. */
export type PackKey = "ennegayi-100" | "health-200" | "health-500" | "health-1000";

type Pack = {
  label: string;
  size: string;
  image: string;
  back: string;
  accent: string;
  line: ProductLine;
  /** GS1 barcode number printed on the pack */
  gtin: string;
  /** The pack's "Scan to know about product" QR (GS1 India Smart Consumer) */
  qr: string;
  isNew?: boolean;
};

export const PACKS: Record<PackKey, Pack> = {
  "ennegayi-100": { label: "Ennegayi Premix", size: "100 g", image: ennegayi, back: ennegayiBack, accent: "#B98BCB", line: "ennegayi", isNew: true,
    gtin: "8908028019054",
    qr: ennegayiQr },
  "health-200": { label: "Health Mix", size: "200 g", image: hm200, back: hm200Back, accent: "#E6B73C", line: "health",
    gtin: "8908028019047",
    qr: hm200Qr },
  "health-500": { label: "Health Mix", size: "500 g", image: hm500, back: hm500Back, accent: "#3A90B4", line: "health",
    gtin: "8908028019023",
    qr: hm500Qr },
  "health-1000": { label: "Health Mix", size: "1 kg", image: hm1kg, back: hm1kgBack, accent: "#C4373B", line: "health",
    gtin: "8908028019030",
    qr: hm1kgQr },
};

/** What the client lists for each product line (WEBSITE.pptx, 2026-11-29). */
export type ProductLine = "health" | "ennegayi";

export const PRODUCT_LINES: Record<ProductLine, { name: string; promises: string[]; ingredients: string[] }> = {
  health: {
    name: "Health Mix",
    promises: [
      "Suitable for all ages",
      "Zero Sugar",
      "Zero Cholesterol",
      "Zero Trans Fat",
      "No Artificial Flavours",
      "No Added Preservatives",
    ],
    ingredients: [
      "Jowar", "Finger Millet", "Wheat", "Pearl Millet", "Corn", "Red Rice", "Foxtail Millet",
      "Barley", "Tapioca Pearls", "Little Millet", "Chick Peas", "Green Gram", "Peanuts",
      "Boiled Rice", "Oats", "Cashews", "Almonds", "Soya Bean", "Cardamom", "Salt", "Fenugreek",
    ],
  },
  ennegayi: {
    name: "Ennegayi Premix",
    promises: ["Ready to cook", "Simple recipe", "Authentic North Karnataka taste"],
    ingredients: [
      "Dry Coconut", "Roasted Channa Dal", "Groundnut", "Curry Leaves", "Tamarind", "Jaggery",
      "Garlic", "Turmeric", "Garam Masala", "Red Chilli Powder", "Salt", "Cumin", "Niger Seeds",
    ],
  },
};

/** The order the client lists them in (his Shop mockup). */
export const PACK_ORDER: PackKey[] = ["ennegayi-100", "health-200", "health-500", "health-1000"];

type ProductLike = { name?: string | null; weight?: number | null };

/** Match a products-table row to one of the known packs, if it is one. */
export function packKeyFor(product: ProductLike): PackKey | null {
  const name = (product.name || "").toLowerCase();
  const weight = Number(product.weight || 0);
  if (name.includes("ennegayi")) return "ennegayi-100";
  if (name.includes("health")) {
    // small / medium / large pouch (the catalogue has used 450 g and 900 g too)
    if (weight === 1) return "health-1000"; // entered as 1 (kg)
    if (weight > 0 && weight <= 300) return "health-200";
    if (weight > 300 && weight <= 700) return "health-500";
    if (weight > 700) return "health-1000";
  }
  return null;
}

/** "200 g" / "1 kg" from a weight in grams. */
export function formatWeight(grams: number | null | undefined): string {
  const g = Number(grams || 0);
  if (!g) return "";
  return g >= 1000 ? `${g / 1000} kg` : `${g} g`;
}

export const formatRupees = (amount: number) =>
  `₹${amount.toLocaleString("en-IN", {
    minimumFractionDigits: Number.isInteger(amount) ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;

/** "Devanagari Health Mix 900g" → "Devanagari Health Mix" (the size is shown separately). */
export const nameWithoutWeight = (name: string) =>
  name.replace(/\s*\(?\d+(\.\d+)?\s*(g|gm|gms|grams?|kg|kgs)\)?\.?$/i, "").trim() || name;

type ProductImages = { url?: string; side?: string; size?: string }[] | null | undefined;

/** The back-of-pack image stored on a product (products.images, side "back"). */
export const backImageOf = (images: ProductImages): string | null => {
  if (!Array.isArray(images)) return null;
  const back = images.find((i) => i && i.side === "back" && i.size !== "large" && typeof i.url === "string");
  return back?.url && /^https?:\/\//i.test(back.url) ? back.url : null;
};

/** The sharp back-of-pack image for reading (side "back", size "large"), else the normal back. */
export const largeBackImageOf = (images: ProductImages): string | null => {
  if (!Array.isArray(images)) return null;
  const large = images.find((i) => i && i.side === "back" && i.size === "large" && typeof i.url === "string");
  return large?.url && /^https?:\/\//i.test(large.url) ? large.url : backImageOf(images);
};
