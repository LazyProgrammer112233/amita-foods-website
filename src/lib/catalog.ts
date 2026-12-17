import data from "@/data/catalog.json";

export type Product = {
  slug: string;
  file: string;
  n: number;
  cat: "atta" | "dal" | "snack";
  hi: string;
  en: string;
  over: string;
  desc: string;
  claims: string[];
  form: "flour" | "grain";
  tint: string | null;
  speck: string | null;
  grain: string;
};

export const products = data.products as Product[];
export const grainSize = data.grainSize as Record<string, number>;

export const ranges = [
  {
    id: "atta" as const,
    hi: "आटा",
    en: "Atta and millet flours",
    short: "Atta",
    line: "Single grains, milled one at a time. Maize, millets, barley, buckwheat, rice and whole wheat.",
  },
  {
    id: "dal" as const,
    hi: "दालें",
    en: "Dals and pulses",
    short: "Dals",
    line: "Split and whole: toor, moong, urad, masoor, chana and rajma, cleaned and sorted for the everyday pot.",
  },
  {
    id: "snack" as const,
    hi: "फलाहार",
    en: "Makhana, sabudana and peanuts",
    short: "Specialty",
    line: "For fasting days, festive kheer and the evening snack.",
  },
];

export const byRange = (id: Product["cat"]) => products.filter((p) => p.cat === id);
export const bySlug = (slug: string) => products.find((p) => p.slug === slug);

export const img = {
  pouch: (p: Product, side: "front" | "back" = "front") => `/pouch/${p.file}-${side}.webp`,
  /** 560px-wide front, for cards and rails */
  card: (p: Product) => `/pouch-sm/${p.file}-front.webp`,
  label: (p: Product, side: "front" | "back" = "front") => `/labels/${p.file}_${side}.webp`,
  art: (p: Product) => `/art/${p.file}.svg`,
};

/** colour of a product's fill, for dust and UI accents */
export const GRAIN_COLOUR: Record<string, string> = {
  corn: "#F6BB3C", arhar: "#F2B12A", chanadal: "#EFC23C", moongdhuli: "#F1D46A", masoormalka: "#EE8A3A", chilka: "#5F8F33",
  moongsabut: "#5C8A2E", uradkali: "#2B2420", uradhari: "#3E4A2A", masoorkali: "#6B4A33", kabuli: "#E6C68C", desi: "#7A4A25",
  roastchana: "#9A6432", rajmalal: "#8A1C22", rajmachitra: "#E2C096", safedmatar: "#E9DDB0", peanut: "#C77A4A", makhana: "#F1E8D8",
  sabudana: "#F4F0E6", rice: "#F5F0E2", wheat: "#D6A353", barley: "#E6C478", bajra: "#A6A38A", ragi: "#8B4A33", jowar: "#EADDB4",
  kuttu: "#7A6A5A", singhada: "#EFE4CC", multi: "#C8A070",
};

export const USES: Record<string, string[]> = {
  "makka-atta": ["Makki di roti with sarson da saag", "Crisp makki pakoras", "Cornmeal cheela"],
  "bajra-atta": ["Bajra roti with white butter", "Bajra khichdi", "Winter bajra laddoo"],
  "ragi-atta": ["Ragi dosa", "Ragi porridge for breakfast", "Soft ragi rotis"],
  "jau-atta": ["Jau roti", "Barley sattu drink", "Mixed with wheat for daily rotis"],
  "jowar-atta": ["Jowar bhakri", "Jowar roti", "Jowar dhokla"],
  "chana-atta": ["Chana atta roti", "Besan-style cheela", "Missi roti"],
  "kuttu-atta": ["Kuttu pooris for vrat", "Kuttu pakoras", "Kuttu cheela"],
  "singhada-atta": ["Singhada pooris for vrat", "Singhada halwa", "Singhada pakoras"],
  "chawal-atta": ["Soft rice rotis", "Appam and idiyappam", "Crisp chakli and murukku"],
  "chana-sattu": ["Sattu sharbat in summer", "Litti chokha stuffing", "Sattu paratha"],
  "whole-wheat-atta": ["Everyday phulkas", "Layered parathas", "Soft pooris"],
  "multigrain-atta": ["Everyday multigrain rotis", "Thepla", "Stuffed parathas"],
  besan: ["Pakoras and bhajiyas", "Kadhi", "Besan laddoo"],
  peanuts: ["Poha with peanuts", "Peanut chikki", "Peanut chutney"],
  sabudana: ["Sabudana khichdi", "Sabudana vada", "Sabudana kheer"],
  makhana: ["Roasted masala makhana", "Makhana kheer", "Makhana curry"],
  "arhar-dal": ["Everyday tadka dal", "Sambar", "Dal chawal"],
  "moong-chilka-dal": ["Moong chilka khichdi", "Chilka dal tadka", "Moong cheela"],
  "moong-sabut": ["Sprouted moong salad", "Whole moong dal", "Moong cheela"],
  "moong-dhuli": ["Moong dal khichdi", "Moong dal halwa", "Light yellow dal"],
  "urad-kali": ["Dal makhani", "Urad dal vada", "Black urad tadka"],
  "urad-hari": ["Everyday urad dal", "Urad dal pakoras", "Sabut urad"],
  "kabuli-chana": ["Chole bhature", "Chana salad", "Hummus"],
  "rajma-chitra": ["Rajma chawal", "Rajma curry", "Rajma tikki"],
  "rajma-lal": ["Rajma chawal", "Rajma masala", "Kidney bean salad"],
  "desi-chana": ["Kala chana curry", "Sprouts chaat", "Roasted chana"],
  "safed-matar": ["Ragda pattice", "Matar chaat", "Safed matar curry"],
  "masoor-malka": ["Masoor dal tadka", "Masoor soup", "Dal chawal"],
  "masoor-kali": ["Sabut masoor dal", "Masoor curry", "Masoor khichdi"],
  "chana-dal": ["Chana dal tadka", "Chana dal halwa", "Chana dal namkeen"],
};

export const COMPANY = {
  name: "Amita Foods Corporation",
  street: "B-06, Ayodhyapuri, Bijnor Road",
  city: "Lucknow",
  pin: "226002",
  state: "Uttar Pradesh",
  phone: "7054112326",
  phoneIntl: "917054112326",
  promiseHi: "माँ का भरोसा, हर दाने में",
  promiseEn: "A mother's trust, in every grain.",
};
