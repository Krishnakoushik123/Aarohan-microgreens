export interface MicrogreenVariety {
  id: string;
  name: string;
  botanicalName: string;
  localNote?: string;
  flavorProfile: string;
  harvestWindow: string;
  shortDescription: string;
  keyNutrients: string[];
  bestEnjoyedIn: string[];
  image: string;
  accentTone: string;
}

export interface WhyPillar {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  iconName: "sprout" | "sparkles" | "utensils" | "mapPin";
}

export interface NutritionFact {
  nutrient: string;
  role: string;
  foundIn: string;
}

export interface CulinaryUse {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  suggestedVarieties: string[];
  prepTip: string;
}

export interface RecipeOrVideo {
  id: string;
  type: "recipe" | "video";
  title: string;
  durationOrTime: string;
  microgreensUsed: string[];
  summary: string;
  image: string;
  steps: string[];
  ingredients?: string[];
}

export interface PurchaseStep {
  step: string;
  title: string;
  description: string;
}

export interface AiPreviewPrompt {
  id: string;
  category: "Microgreens Info" | "Nutrition" | "Recipes" | "Product Suggestions";
  prompt: string;
  responseTitle: string;
  responseBody: string;
  recommendedVarieties: string[];
}

export const NAV_LINKS = [
  { label: "Varieties", href: "#microgreens" },
  { label: "Nutrition", href: "#nutrition" },
  { label: "Recipes", href: "#recipes" },
  { label: "How to Order", href: "#how-to-purchase" },
  { label: "Wholesale", href: "#wholesale" },
  { label: "AI Guide", href: "#ai-assistant" },
  { label: "About", href: "#about" },
] as const;

export const MICROGREENS: MicrogreenVariety[] = [
  {
    id: "radish",
    name: "Radish",
    botanicalName: "Raphanus sativus",
    flavorProfile: "Crisp & Peppery",
    harvestWindow: "7–9 days",
    shortDescription:
      "Vibrant rose-tinted stems and emerald leaves offering a clean, lively peppery bite that wakes up any plate.",
    keyNutrients: ["Vitamin C", "Vitamin B6", "Folate"],
    bestEnjoyedIn: ["Dosa Toppings", "Salads", "Wraps"],
    image: "/images/radish.jpg",
    accentTone: "from-rose-900/20 to-emerald-950/30",
  },
  {
    id: "broccoli",
    name: "Broccoli",
    botanicalName: "Brassica oleracea",
    flavorProfile: "Mild & Earthy",
    harvestWindow: "8–10 days",
    shortDescription:
      "Tender, delicate brassica shoots with a gentle fresh-cabbage sweetness—easy to fold into everyday Indian and global meals.",
    keyNutrients: ["Vitamin C", "Vitamin K", "Plant Compounds"],
    bestEnjoyedIn: ["Smoothies", "Sandwiches", "Salads"],
    image: "/images/broccoli.jpg",
    accentTone: "from-emerald-900/20 to-teal-950/30",
  },
  {
    id: "sunflower",
    name: "Sunflower",
    botanicalName: "Helianthus annuus",
    flavorProfile: "Nutty & Crunchy",
    harvestWindow: "9–11 days",
    shortDescription:
      "Substantial, juicy stems and broad green leaves with a satisfying crunch and subtle toasted-seed richness.",
    keyNutrients: ["Vitamin E", "Plant Protein", "Zinc"],
    bestEnjoyedIn: ["Sandwiches", "Salads", "Wraps"],
    image: "/images/sunflower.jpg",
    accentTone: "from-amber-900/20 to-emerald-950/30",
  },
  {
    id: "mustard",
    name: "Mustard",
    botanicalName: "Brassica juncea",
    flavorProfile: "Zesty & Warm",
    harvestWindow: "7–9 days",
    shortDescription:
      "Fragrant green leaves carrying a bright, tangy warmth reminiscent of freshly ground mustard—made for bold kitchens.",
    keyNutrients: ["Vitamin A", "Vitamin C", "Calcium"],
    bestEnjoyedIn: ["Dosa Toppings", "Wraps", "Salads"],
    image: "/images/mustard.jpg",
    accentTone: "from-lime-900/20 to-emerald-950/30",
  },
  {
    id: "fenugreek",
    name: "Fenugreek",
    botanicalName: "Trigonella foenum-graecum",
    localNote: "Methi Shoots",
    flavorProfile: "Aromatic & Mildly Bitter",
    harvestWindow: "8–10 days",
    shortDescription:
      "Beloved in Indian kitchens—young methi shoots deliver gentle herbaceous aroma without overpowering bitterness.",
    keyNutrients: ["Iron", "Dietary Fiber", "Vitamin K"],
    bestEnjoyedIn: ["Dosa Toppings", "Wraps", "Sandwiches"],
    image: "/images/fenugreek.jpg",
    accentTone: "from-green-900/20 to-emerald-950/30",
  },
  {
    id: "pea-shoots",
    name: "Pea Shoots",
    botanicalName: "Pisum sativum",
    flavorProfile: "Sweet & Crisp",
    harvestWindow: "10–12 days",
    shortDescription:
      "Graceful curling tendrils with the unmistakable sweetness of freshly shelled garden peas and tender snap.",
    keyNutrients: ["Vitamin A", "Vitamin C", "Folate"],
    bestEnjoyedIn: ["Salads", "Smoothies", "Sandwiches"],
    image: "/images/pea-shoots.jpg",
    accentTone: "from-emerald-800/20 to-green-950/30",
  },
];

export const WHY_PILLARS: WhyPillar[] = [
  {
    id: "freshness",
    title: "Harvested at Peak Vitality",
    subtitle: "Freshness First",
    description:
      "Grown and stocked close to your neighbourhood selling hub so leaves reach your kitchen crisp, aromatic, and vibrant—never wilted from long-haul transit.",
    iconName: "sprout",
  },
  {
    id: "nutrition",
    title: "Concentrated Plant Goodness",
    subtitle: "Everyday Nutrition",
    description:
      "Harvested just days after germination, microgreens pack bright colour, natural micronutrients, and phytonutrients into a small, effortless handful.",
    iconName: "sparkles",
  },
  {
    id: "versatility",
    title: "Made for Indian & Modern Plates",
    subtitle: "Kitchen Versatility",
    description:
      "No elaborate prep required—rinse gently and scatter raw over hot dosas, parathas, sandwiches, dal bowls, salads, or morning smoothies.",
    iconName: "utensils",
  },
  {
    id: "local",
    title: "Grown & Shared Locally",
    subtitle: "Local Production",
    description:
      "Cultivated in small controlled batches using clean water and minimal land, then routed directly to trusted local retail hubs near you.",
    iconName: "mapPin",
  },
];

export const NUTRITION_FACTS: NutritionFact[] = [
  {
    nutrient: "Vitamins C, E & K",
    role: "Naturally occurring antioxidant and everyday wellness micronutrients present in young cotyledon leaves.",
    foundIn: "Radish, Broccoli, Sunflower & Pea Shoots",
  },
  {
    nutrient: "Beta-Carotene & Folate",
    role: "Plant pigments and B-vitamins that contribute to vibrant leaf colour and balanced daily meals.",
    foundIn: "Pea Shoots, Mustard & Broccoli",
  },
  {
    nutrient: "Trace Minerals & Fiber",
    role: "Gentle plant roughage along with naturally present minerals such as iron, potassium, and zinc.",
    foundIn: "Fenugreek (Methi), Sunflower & Radish",
  },
];

export const CULINARY_USES: CulinaryUse[] = [
  {
    id: "salads",
    title: "Salads",
    subtitle: "Crisp Base or Finishing Layer",
    description:
      "Toss sweet pea shoots and crunchy sunflower greens with cucumber, roasted peanuts, lemon juice, and cold-pressed oil for a bright five-minute bowl.",
    suggestedVarieties: ["Pea Shoots", "Sunflower", "Radish"],
    prepTip: "Add microgreens right before serving so dressings keep their natural snap intact.",
  },
  {
    id: "sandwiches",
    title: "Sandwiches",
    subtitle: "Fresh Crunch Over Lettuce",
    description:
      "Layer peppery radish or nutty sunflower microgreens inside grilled paneer, chutney, or avocado toast for texture that holds up without sogginess.",
    suggestedVarieties: ["Sunflower", "Radish", "Broccoli"],
    prepTip: "Tuck greens into warm sandwiches after toasting to preserve colour and aroma.",
  },
  {
    id: "smoothies",
    title: "Smoothies",
    subtitle: "Mild, Blendable Greens",
    description:
      "Blend a small handful of mild broccoli or sweet pea shoots with banana, mango, mint, and coconut water for a clean green lift without heavy bitterness.",
    suggestedVarieties: ["Broccoli", "Pea Shoots"],
    prepTip: "Start with half a cup per glass; gentle stems blend smoothly in seconds.",
  },
  {
    id: "dosa-toppings",
    title: "Dosa Toppings",
    subtitle: "Warm South Indian Classic, Elevated",
    description:
      "Finish crisp ghee roast or millet dosa off the tawa with aromatic fenugreek, zesty mustard, or crisp radish microgreens alongside coconut chutney.",
    suggestedVarieties: ["Fenugreek", "Mustard", "Radish"],
    prepTip: "Fold onto the dosa just before rolling so residual steam releases their aroma.",
  },
  {
    id: "wraps",
    title: "Wraps",
    subtitle: "Vibrant Roll & Kathi Companion",
    description:
      "Swap limp shredded cabbage in paneer, hummus, or egg rolls with vibrant mustard and sunflower shoots for bright spice and clean crunch.",
    suggestedVarieties: ["Mustard", "Sunflower", "Fenugreek"],
    prepTip: "Pair zesty mustard shoots with yogurt-mint spreads for balanced flavour.",
  },
];

export const RECIPES_AND_VIDEOS: RecipeOrVideo[] = [
  {
    id: "dosa-bowl",
    type: "recipe",
    title: "Crisp Millet Dosa with Methi & Radish Microgreens",
    durationOrTime: "10 min prep",
    microgreensUsed: ["Fenugreek", "Radish"],
    summary:
      "A familiar breakfast classic finished off-heat with aromatic methi shoots, peppery radish stems, and roasted podi.",
    image: "/images/culinary-indian.jpg",
    ingredients: [
      "2 crisp millet or rice dosas",
      "1 small handful Aarohan Fenugreek microgreens",
      "1 small handful Aarohan Radish microgreens",
      "1 tsp cold-pressed sesame oil or ghee",
      "Fresh coconut chutney & gunpowder podi",
    ],
    steps: [
      "Cook the dosa on a cast-iron tawa until golden and crisp on the edges.",
      "Take the dosa off direct heat and lightly dust with podi.",
      "Scatter freshly rinsed, gently patted-dry fenugreek and radish microgreens across the centre.",
      "Fold immediately and serve warm with coconut chutney.",
    ],
  },
  {
    id: "sunflower-chutney-toast",
    type: "recipe",
    title: "Sourdough Toast with Mint Chutney & Sunflower Crunch",
    durationOrTime: "8 min prep",
    microgreensUsed: ["Sunflower", "Pea Shoots"],
    summary:
      "Nutty sunflower greens meet green coriander-mint chutney and smashed avocado on warm rustic toast.",
    image: "/images/pea-shoots.jpg",
    ingredients: [
      "2 thick slices sourdough or multigrain bread",
      "2 tbsp fresh green coriander-mint chutney",
      "1 ripe avocado or hung curd spread",
      "1 generous handful Aarohan Sunflower & Pea Shoots",
      "Pinch of flaky sea salt and black pepper",
    ],
    steps: [
      "Toast bread slices until crisp outside and tender inside.",
      "Spread a thin layer of coriander-mint chutney followed by mashed avocado or hung curd.",
      "Crown generously with crisp sunflower shoots and curling pea tendrils.",
      "Finish with lemon zest, sea salt, and cracked pepper.",
    ],
  },
  {
    id: "harvest-care-video",
    type: "video",
    title: "Morning Harvest to Kitchen: How to Rinse & Store Microgreens",
    durationOrTime: "2:15 guide",
    microgreensUsed: ["Broccoli", "Mustard"],
    summary:
      "Step-by-step care walkthrough on keeping your microgreens crisp in the fridge and rinsing only what you serve.",
    image: "/images/broccoli.jpg",
    steps: [
      "Keep microgreens chilled in a breathable container lined with a dry kitchen towel.",
      "Rinse only the portion you plan to eat right before plating—never store wet leaves.",
      "Gently swish in cool water for 10 seconds and pat dry on a clean cloth.",
      "Add raw at the very end of cooking to keep both colour and crunch vibrant.",
    ],
  },
  {
    id: "green-smoothie-video",
    type: "video",
    title: "3-Minute Morning Green Smoothie with Broccoli Shoots",
    durationOrTime: "1:45 guide",
    microgreensUsed: ["Broccoli", "Pea Shoots"],
    summary:
      "See how mild broccoli and sweet pea shoots blend cleanly with seasonal fruit for an easy daily habit.",
    image: "/images/radish.jpg",
    ingredients: [
      "1/2 cup Aarohan Broccoli microgreens",
      "1/4 cup Aarohan Pea Shoots",
      "1 ripe banana & 1/2 cup diced mango or pineapple",
      "1 cup chilled coconut water",
      "4–5 fresh mint leaves",
    ],
    steps: [
      "Add coconut water, fruit, and mint leaves to the blender first.",
      "Top with rinsed broccoli microgreens and pea shoots.",
      "Blend on high for 30 seconds until silky smooth and vibrant green.",
      "Pour immediately and enjoy chilled.",
    ],
  },
];

export const PURCHASE_STEPS: PurchaseStep[] = [
  {
    step: "01",
    title: "Submit an Order Request",
    description:
      "Share your name, phone number, locality, and preferred microgreen varieties—no shipping address or online payment needed.",
  },
  {
    step: "02",
    title: "Team Connects Within 24 Hours",
    description:
      "An Aarohan coordinator reviews your request and calls or messages you within 24 hours to confirm fresh stock.",
  },
  {
    step: "03",
    title: "Nearest Selling Hub Shared",
    description:
      "We match your neighbourhood with the closest authorised partner shop carrying fresh Aarohan trays.",
  },
  {
    step: "04",
    title: "Direct Pickup From the Shop",
    description:
      "Visit the local selling hub at your convenience, inspect the fresh greens in person, and purchase directly.",
  },
];

export const AI_PREVIEW_PROMPTS: AiPreviewPrompt[] = [
  {
    id: "dosa-pairing",
    category: "Recipes",
    prompt: "Which microgreen pairs best with crispy masala dosa?",
    responseTitle: "Best Pairings for Crispy Dosa",
    responseBody:
      "Try Fenugreek (Methi) shoots for warm herbaceous aroma, or Radish microgreens if you enjoy a crisp peppery contrast alongside coconut chutney. Always scatter them over the dosa right after lifting it off the tawa so they stay fresh.",
    recommendedVarieties: ["Fenugreek", "Radish", "Mustard"],
  },
  {
    id: "smoothie-choice",
    category: "Product Suggestions",
    prompt: "Suggest mild microgreens for a beginner morning smoothie.",
    responseTitle: "Mild, Sweet Smoothie Blend",
    responseBody:
      "Start with Broccoli microgreens and Pea Shoots. Both have gentle, green-sweet notes with zero harsh pungency, blending effortlessly with banana, pineapple, or coconut water.",
    recommendedVarieties: ["Broccoli", "Pea Shoots"],
  },
  {
    id: "nutrition-info",
    category: "Nutrition",
    prompt: "Why are microgreens harvested so early?",
    responseTitle: "Why Cotyledon-Stage Harvest Matters",
    responseBody:
      "Microgreens are harvested 7 to 12 days after sprouting when their first true leaves emerge. At this stage, the young plant concentrates nutrients and flavour compounds from the seed into tender, easy-to-eat shoots.",
    recommendedVarieties: ["Broccoli", "Sunflower", "Radish"],
  },
  {
    id: "storage-guide",
    category: "Microgreens Info",
    prompt: "How should I store fresh microgreens once I pick them up?",
    responseTitle: "Simple Home Care & Storage",
    responseBody:
      "Keep trays or boxes refrigerated in their dry breathable container, and wash only the portion you are about to serve. Gently pat dry with a clean cloth before garnishing salads, wraps, or sandwiches.",
    recommendedVarieties: ["Sunflower", "Pea Shoots", "Mustard"],
  },
];

