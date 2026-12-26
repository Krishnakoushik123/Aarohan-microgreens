export interface KnowledgeChunk {
  slug: string;
  title: string;
  category:
    | "varieties"
    | "nutrition"
    | "cultivation"
    | "harvesting"
    | "storage"
    | "food_safety"
    | "recipes"
    | "pricing_ordering"
    | "faq";
  content: string;
  tags: string[];
}

export const KNOWLEDGE_BASE_CHUNKS: KnowledgeChunk[] = [
  {
    slug: "variety-radish",
    title: "Radish Microgreens Profile & Culinary Uses",
    category: "varieties",
    tags: ["radish", "raphanus sativus", "peppery", "spicy", "vitamin c", "dosa", "salad"],
    content:
      "Radish microgreens (Raphanus sativus) grow vibrant rose-tinted stems and emerald cotyledon leaves in a 7-9 day harvest window. Flavor profile: crisp, clean, and lively peppery spice similar to fresh radish root. Key nutrients: Vitamin C, Vitamin B6, and Folate. Best enjoyed raw on crispy masala or millet dosas off-heat, avocado or chutney sandwiches, kathi wraps, and bright vegetable salads. Standard pricing: Individual Single Pack 20g is ₹30 (Mixed 45g ₹50); B2B Single Pack 45g is ₹50 (Mixed 70g ₹70), unless customized per variety by Admin.",
  },
  {
    slug: "variety-broccoli",
    title: "Broccoli Microgreens Profile & Mild Smoothies",
    category: "varieties",
    tags: ["broccoli", "brassica oleracea", "mild", "earthy", "smoothie", "beginner", "sulforaphane"],
    content:
      "Broccoli microgreens (Brassica oleracea) are tender brassica shoots harvested at 8-10 days with a mild, gentle fresh-cabbage sweetness and zero harsh spice. Ideal for beginners, kids, green smoothies with banana/mango/coconut water, warm grain bowls, and sandwiches. Key nutrients: Vitamin C, Vitamin K, and natural brassica plant compounds (glucoraphanin/sulforaphane precursors).",
  },
  {
    slug: "variety-sunflower",
    title: "Sunflower Microgreens Profile & Crunch",
    category: "varieties",
    tags: ["sunflower", "helianthus annuus", "nutty", "crunchy", "protein", "vitamin e", "zinc"],
    content:
      "Sunflower microgreens (Helianthus annuus) feature substantial, juicy stems and broad green leaves harvested at 9-11 days. Flavor & texture: deeply crunchy with a subtle toasted-seed, nutty richness that holds up inside toasted sandwiches, wraps, and hearty grain salads without wilting. Key nutrients: Vitamin E, Plant Protein, and Zinc.",
  },
  {
    slug: "variety-mustard",
    title: "Mustard Microgreens Profile & Tangy Heat",
    category: "varieties",
    tags: ["mustard", "brassica juncea", "zesty", "tangy", "spicy", "wraps", "indian"],
    content:
      "Mustard microgreens (Brassica juncea) harvest at 7-9 days with aromatic leaves carrying a bright, zesty warmth reminiscent of freshly ground rai/kasundi mustard. Excellent for cutting richness in paneer wraps, egg rolls, boiled-potato chaats, curries finished off-heat, and dosa toppings with coconut chutney. Key nutrients: Vitamin A, Vitamin C, and Calcium.",
  },
  {
    slug: "variety-fenugreek",
    title: "Fenugreek (Methi) Microgreens Profile",
    category: "varieties",
    tags: ["fenugreek", "methi", "trigonella", "iron", "fiber", "dosa", "indian kitchen"],
    content:
      "Fenugreek microgreens (Trigonella foenum-graecum, young methi shoots) harvest at 8-10 days and deliver warm, familiar Indian herbaceous methi aroma with mild, pleasant earthiness and far gentler bitterness than mature leaves. Rich in Iron, Dietary Fiber, and Vitamin K. Beloved on ghee roast or millet dosas, dal-chawal bowls, khichdi, besan chilla, and yogurt raita.",
  },
  {
    slug: "variety-pea-shoots",
    title: "Pea Shoots Profile & Sweet Tendrils",
    category: "varieties",
    tags: ["pea shoots", "pisum sativum", "sweet", "crisp", "tendrils", "salad", "garnish"],
    content:
      "Pea Shoots (Pisum sativum) harvest at 10-12 days into graceful curling tendrils and plump leaves tasting distinctly like freshly shelled garden peas with a crisp snap. Great in cafe salads, sourdough open toasts, cold-pressed green smoothies, stir-fries tossed at the end, and fine-dining plating. Key nutrients: Vitamin A, Vitamin C, and Folate.",
  },
  {
    slug: "nutrition-whole-food",
    title: "Microgreens Everyday Nutrition & Honest Health Guidance",
    category: "nutrition",
    tags: ["nutrition", "vitamins", "minerals", "antioxidants", "phytonutrients", "raw", "health"],
    content:
      "Harvested at the cotyledon to first-true-leaf stage, microgreens pack concentrated plant phytonutrients, antioxidants, and everyday vitamins—Vitamin C, Vitamin E, Vitamin K, beta-carotene (Vitamin A precursor), folate, iron, potassium, zinc, and gentle dietary fiber—into a small culinary handful. Eat raw or added after cooking so heat-sensitive Vitamin C and delicate enzymes remain intact. Responsible framing: microgreens complement balanced daily Indian and modern diets as whole fresh vegetables; they are not medicine or a substitute for medical diagnosis or treatment.",
  },
  {
    slug: "cultivation-small-batch",
    title: "Aarohan Clean Small-Batch Cultivation Method",
    category: "cultivation",
    tags: ["cultivation", "growing", "seeds", "cocopeat", "water", "pesticide free", "blackout"],
    content:
      "Aarohan Microgreens are cultivated locally in controlled small batches using clean, untreated high-germination seeds, food-grade growing media (clean buffered cocopeat or food-safe natural fiber mats), and clean filtered water—with zero synthetic chemical pesticides or sprays. Growing cycle: clean seed rinse (and overnight soak only for larger seeds like sunflower and peas, while mucilaginous/small seeds like radish, broccoli, mustard go straight onto moist media), 2-4 day covered germination/blackout phase with gentle top weight for sturdy stems, followed by diffused/full-spectrum grow lighting and steady cross-airflow until harvest.",
  },
  {
    slug: "harvesting-freshness",
    title: "Harvest Window, Cutting & Morning Freshness",
    category: "harvesting",
    tags: ["harvest", "harvesting", "7 to 12 days", "morning", "cotyledon", "fresh"],
    content:
      "Most Aarohan varieties reach peak vitality between 7 and 12 days after sowing—right when cotyledon leaves are fully unfurled and the first tiny true leaves begin to appear. Shoots are harvested in cool morning hours when plant turgor and natural essential oils are highest, cut cleanly with sanitized food-grade blades just above the root mat so stems remain crisp, dry, and grit-free for packing.",
  },
  {
    slug: "storage-shelf-life",
    title: "Home & Kitchen Storage, Washing & Shelf Life Guide",
    category: "storage",
    tags: ["storage", "refrigerator", "wash", "rinse", "shelf life", "crisp", "wilting"],
    content:
      "To keep fresh microgreens crisp for 5-7 days: store dry and unwashed inside their breathable clamshell or container lined with a clean dry paper towel at 2-5°C (standard refrigerator crisper, never freezer). Excess standing water accelerates wilting, so rinse ONLY the portion you plan to plate right before eating—gently swish in cool clean water for 10 seconds and pat dry on a clean kitchen cloth. Use delicate varieties (broccoli, radish) within 4-5 days and sturdier sunflower or pea shoots within 6-7 days.",
  },
  {
    slug: "food-safety-quality",
    title: "Food Safety, Clean Handling & Root Hairs vs Mold",
    category: "food_safety",
    tags: ["food safety", "mold", "root hairs", "hygiene", "washing", "contamination"],
    content:
      "Food safety starts with clean seed sourcing, sanitized shallow trays, balanced airflow, and clean water bottom-watering so foliage stays dry during growth. Note for growers/inspectors: tiny white fuzzy fibers right at the root base that vanish when misted with water and smell fresh/earthy are harmless root hairs—whereas web-like gray/white growth spreading across stems or leaves with a musty odor is mold and should be discarded. Always keep packs refrigerated, handle with clean hands/tongs, and discard any pack showing sliminess or sour odor.",
  },
  {
    slug: "recipes-indian-fusion",
    title: "Everyday Indian & Cafe Recipes Using Microgreens",
    category: "recipes",
    tags: ["recipe", "dosa", "paratha", "chutney", "toast", "smoothie", "dal", "khichdi", "wrap"],
    content:
      "Microgreens elevate everyday Indian and cafe dishes effortlessly in 30 seconds: (1) Crispy Millet or Masala Dosa: finish off-tawa with gunpowder podi, ghee, and fenugreek + radish microgreens before folding. (2) Dal Bowl / Khichdi / Poha / Upma: crown hot bowls at the table with aromatic methi or zesty mustard shoots. (3) Mint Chutney Sourdough / Grilled Paneer Sandwich: layer crunchy sunflower shoots and pea tendrils after toasting. (4) Green Smoothie: blend 1/2 cup broccoli + 1/4 cup pea shoots with banana, mango, mint, and coconut water. (5) B2B Cafe/Juice Bar: garnish avocado toasts, cold-pressed green juices, hummus bowls, and gourmet kathi rolls.",
  },
  {
    slug: "pricing-ordering-pickup",
    title: "Aarohan Pricing, Pack Weights & Hub Pickup Ordering Rules",
    category: "pricing_ordering",
    tags: ["price", "pricing", "cost", "weight", "20g", "45g", "70g", "30", "50", "70", "b2b", "delivery", "pickup", "24 hours"],
    content:
      "Standard Aarohan Microgreens pack pricing and weights: For Individual households — Single Variety Normal Pack (20g) is ₹30 and Mixed Assorted Pack (45g) is ₹50. For B2B outlets (restaurants, cafes, juice shops) — Single Variety Normal Pack (45g) is ₹50 and Mixed Assorted Pack (70g) is ₹70. Admin can also configure custom variety-specific prices, pack weights, stock quantities, and Premium specialty varieties in the database (historical orders always keep their snapshot prices). Ordering rules: Aarohan does NOT offer door delivery or charge delivery fees. Submit an order request with your name, phone number, locality, and packs; every new request starts in Pending status, and our team calls/messages within 24 hours to confirm stock and share the nearest authorised local selling hub for direct pickup.",
  },
  {
    slug: "faq-wholesale-and-general",
    title: "FAQs: Beginners, Wholesale Partnerships & Unknown Requests",
    category: "faq",
    tags: ["faq", "wholesale", "partner", "cafe", "restaurant", "beginner", "allergy", "cooking"],
    content:
      "Frequently Asked Questions: (1) Can microgreens be cooked? Add them raw at the very end off-heat—prolonged frying or boiling wilts leaves and reduces Vitamin C. (2) Best beginner choices? Broccoli and Pea Shoots are mild and sweet; Sunflower adds crunch; Radish and Mustard bring peppery spice. (3) Wholesale / recurring cafe supply? Use the Wholesale Enquiry form or B2B Order modal; outlets can request weekly recurring trays/packs and selling-hub partnerships. (4) Seed allergies? Microgreens share allergens with their parent plant (e.g., mustard or sunflower seeds), so check variety names if someone has specific seed sensitivities.",
  },
];
