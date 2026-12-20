export function thumbnail(id: number | string) {
  const file = typeof id === "number" ? "/" + id + ".jpg" : id;
  if (file.startsWith("/api/")) return file + "&preview=1";
  return "/previews" + file.replace(/\.[^.]+$/, ".webp");
}
export const surgerySponsorship = 5000;
export const wish =
  "https://www.amazon.in/hz/wishlist/ls/OSH1K2BOCLSG?ref_=wl_share";
export function form(foster = false, name = "") {
  return (
    "https://docs.google.com/forms/d/e/1FAIpQLSe7PK9y9ebVIEGnoSCQfgOF3KobD3yllwCUtd-VWFJvnkL1Qw/viewform?usp=pp_url&entry.1182769756=" +
    (foster ? "FOSTER" : "ADOPT") +
    (name ? "&entry.617104196=" + encodeURIComponent(name) : "")
  );
}
export const photos = [
  "",
  "A ginger and white kitten curled up asleep",
  "A white cat winking in the evening sun",
  "A curious tabby peeking into the camera",
  "A white kitten nestled between blankets and soft toys",
  "A tuxedo cat lounging on a scratching post",
  "A calico kitten on a blue blanket",
  "A tuxedo kitten with a pink nose and white socks",
  "A ginger kitten tucked into a soft blanket",
  "A tiny kitten in an orange bed",
  "A tabby and white cat asleep on a patterned blanket",
  "A black and white cat in an orange harness",
  "A tabby perched on a refrigerator",
  "A cat napping with one paw over its face",
  "A striped kitten dozing on a woven blanket",
];
export const adopted = [10, 14, 11, 12, 13, 6, 2, 9, 5, 1, 3, 8, 4, 7];
export const position = [
  "",
  "50% 53%",
  "50% 75%",
  "50% 48%",
  "50% 46%",
  "52% 27%",
  "63% 49%",
  "57% 60%",
  "44% 50%",
  "45% 45%",
  "50% 44%",
  "50% 57%",
  "50% 38%",
  "50% 42%",
  "50% 50%",
];
export type Cat = {
  id: string;
  slug?: string;
  name: string;
  image: number | string;
  bio: string;
  age: string;
  sex: string;
  location: string;
  coords?: [number, number];
  story?: string;
  images?: string[];
  dewormed?: string;
  litter?: string;
  instagram?: string;
  contactName?: string;
  secondName?: string;
  secondPhone?: string;
  video?: string;
  posted?: string;
  post?: string;
  happyStory?: string;
  vaccinated: string;
  surgery: string;
  nature?: string;
  reason?: string;
  contact: string;
  kittenCount?: number;
  bondedPair?: boolean;
  whatsappOnly?: boolean;
  status: "adopt" | "virtual" | "adopted" | "hidden";
  virtual?: boolean;
};
/** Virtual adoption is chosen per cat. It doesn’t follow from being adoptable. */
export const sponsored = (c: Cat) =>
  c.status === "virtual" || (c.status === "adopt" && !!c.virtual);
export type Section = "treatment" | "surgery";
export type Case = {
  id: string;
  slug?: string;
  section: Section;
  name: string;
  animal: "cat" | "dog" | "other";
  sex?: string;
  age?: string;
  area?: string;
  condition?: string;
  clinic?: string;
  progress?: string;
  date?: string;
  bio?: string;
  story?: string;
  total: number;
  covered: number;
  online: number;
  images: string[];
  sensitive: string[];
  bills: string[];
  shareBill: boolean;
  published: boolean;
  edited: number;
};
export const adoptedPhotos = adopted;
export const guides = [
  [
    "I found a tiny kitten. What can I feed it?",
    "If the kitten is cold, weak or struggling to breathe, seek urgent veterinary care. Warm a chilled kitten gently before feeding. For an orphan, use commercial kitten milk replacer (KMR) instead of cow’s milk. Follow the label for mixing and ask a vet for a feeding schedule based on weight and age. Offer warm formula with the kitten belly down, letting it suckle at its own pace. Never squeeze milk into its mouth.",
    "VCA Animal Hospitals",
    "https://vcahospitals.com/know-your-pet/feeding-orphaned-kittens",
  ],
  [
    "Sneezing, runny eyes and respiratory infections",
    "Viruses such as feline herpesvirus and calicivirus can cause sneezing, eye discharge and a loss of appetite. Keep the cat away from other cats, offer water and food, and call a vet. Treatment depends on the cause and can include fluids, nutritional support and prescribed medication. Trouble breathing is an emergency.",
    "Cornell Feline Health Center",
    "https://www.vet.cornell.edu/departments-centers-and-institutes/cornell-feline-health-center/health-information/respiratory-infections",
  ],
  [
    "Vomiting, weakness and feline panleukopenia",
    "A kitten that suddenly becomes weak, vomits or stops eating needs urgent assessment. Panleukopenia is one possible cause and spreads easily between cats. Keep the kitten separate and call the clinic before arrival. Hospital care may include IV fluids, nausea control and nutritional support.",
    "Cornell Feline Health Center",
    "https://www.vet.cornell.edu/departments-centers-and-institutes/cornell-feline-health-center/health-information/feline-health-topics/feline-panleukopenia-virus",
  ],
  [
    "When do kittens need vaccinations?",
    "Ask a vet about starting the FVRCP series at around 6–8 weeks. This protects against feline herpesvirus, calicivirus and panleukopenia. Doses are usually repeated every 3–4 weeks until at least 16 weeks of age. Ask your vet about rabies, FeLV and boosters based on local requirements and your cat’s exposure.",
    "AAHA / AAFP guidelines",
    "https://www.aaha.org/resources/2020-aahaaafp-feline-vaccination-guidelines/core-vaccines-for-pet-cats/",
  ],
  [
    "What are spaying and neutering?",
    "Spaying and neutering are surgeries that prevent cats from having kittens. Talk to your vet early about timing, health checks, anaesthesia and recovery. Follow the clinic’s instructions for rest and wound care after surgery.",
    "American Veterinary Medical Association",
    "https://avma.org/resources-tools/pet-owners/petcare/spaying-and-neutering",
  ],
];
