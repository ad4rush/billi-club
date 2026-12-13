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
];
export const adopted = [6, 2, 9, 5, 1, 3, 8, 4, 7];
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
];
export type Cat = {
  id: string;
  name: string;
  image: number | string;
  bio: string;
  age: string;
  sex: string;
  location: string;
  coords: [number, number];
  vaccinated: string;
  surgery: string;
  contact: string;
  status: "adopt" | "virtual" | "adopted" | "hidden" | "treatment";
  goal?: number;
  sample: boolean;
};
const base = {
  sample: true,
  contact: "To be confirmed",
  vaccinated: "To be confirmed",
  surgery: "To be confirmed",
};
export const cats: Cat[] = [
  {
    ...base,
    id: "miso",
    name: "Miso",
    image: 8,
    bio: "A little ginger explorer who likes a warm lap after a busy afternoon chasing toys.",
    age: "3 months",
    sex: "Male",
    location: "Saket",
    coords: [28.5245, 77.2066],
    status: "adopt",
  },
  {
    ...base,
    id: "dot",
    name: "Dot",
    image: 5,
    bio: "A quiet window watcher who would love a sunny perch and someone to sit beside.",
    age: "2 years",
    sex: "Female",
    location: "Dwarka",
    coords: [28.592, 77.046],
    status: "adopt",
  },
  {
    ...base,
    id: "chai",
    name: "Chai",
    image: 6,
    bio: "Curious about everything, especially crinkly toys and the sound of the food cupboard.",
    age: "6 months",
    sex: "Female",
    location: "Hauz Khas",
    coords: [28.549, 77.201],
    status: "adopt",
  },
  {
    ...base,
    id: "nimboo",
    name: "Nimboo",
    image: 9,
    bio: "Still small enough to fit in a slipper. Monthly support helps the foster family keep up with kitten food and litter.",
    age: "2 months",
    sex: "Male",
    location: "Rohini",
    coords: [28.71, 77.11],
    status: "virtual",
  },
  {
    ...base,
    id: "tuli",
    name: "Tuli",
    image: 3,
    bio: "A curious companion in long-term foster care. A monthly gift helps keep Tuli’s bowl full.",
    age: "3 years",
    sex: "Female",
    location: "Kalkaji",
    coords: [28.54, 77.255],
    status: "virtual",
  },
  {
    ...base,
    id: "noor",
    name: "Noor",
    image: 2,
    bio: "Noor is receiving veterinary care for an eye infection. This example appeal covers clinic visits, prescribed treatment and a follow-up exam.",
    age: "1 year",
    sex: "Male",
    location: "Saket",
    coords: [28.5245, 77.2066],
    status: "treatment",
    goal: 20000,
  },
];
export const adoptedPhotos = [
  ...new Set([
    ...cats.filter((c) => c.status === "adopted").map((c) => c.image),
    ...adopted,
  ]),
];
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
