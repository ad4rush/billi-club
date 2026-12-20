import type { Section } from "../../content";
import bill524 from "./bills/524.jpg?inline";
import bill575 from "./bills/575.jpg?inline";
import bill590 from "./bills/590.jpg?inline";
import billDog from "./bills/black-dog.jpg?inline";

// Bills travel with the Worker so an administrator can still make them private.
export const bills: Record<string, string> = {
  "524": bill524,
  "575": bill575,
  "590": bill590,
  "black-dog": billDog,
};
export type Stored = {
  slug?: string;
  name: string;
  animal: "cat" | "dog" | "other";
  sex?: string;
  age?: string;
  area?: string;
  condition?: string;
  clinic?: string;
  progress?: "" | "In treatment" | "Recovering" | "Recovered";
  date?: string;
  bio?: string;
  story?: string;
  total: number;
  covered: number;
  photos: string[];
  sensitive?: string[];
  bills?: string[];
  /** Records saved before a listing could have several bills. */
  bill?: string | null;
  shareBill: boolean;
};
export const billsOf = (r: Stored) => r.bills ?? (r.bill ? [r.bill] : []);
const surgery = (id: string, name: string, date: string, total: number) => ({
  id,
  section: "surgery" as Section,
  record: {
    name,
    animal: "cat",
    condition: "Sterilization",
    date,
    total,
    covered: total,
    photos: ["/cases/" + id + "/1.jpg"],
    bill: id,
    shareBill: true,
  } as Stored,
});
// The handwritten day on bill 524 is unclear, so only its month is shown.
export const initialCases: { id: string; section: Section; record: Stored }[] =
  [
    {
      id: "black-dog",
      section: "treatment",
      record: {
        name: "Black stray dog",
        animal: "dog",
        sex: "Female",
        condition: "TVT (a type of tumour)",
        clinic: "Noble Care Pet Clinic, Gurugram",
        progress: "In treatment",
        date: "2026-12-16",
        bio: "This stray dog is being cared for at a clinic in Gurugram. Her bill covers 32 days of medical boarding and a blood test.",
        total: 17200,
        covered: 10700,
        photos: ["/cases/black-dog/1.jpg", "/cases/black-dog/2.jpg"],
        sensitive: ["/cases/black-dog/2.jpg"],
        bill: "black-dog",
        shareBill: true,
      },
    },
    surgery("590", "Grey tabby", "2026-12-12", 5000),
    surgery("575", "Community cat", "2026-12-06", 4500),
    surgery("524", "Calico cat", "2026-11", 5500),
  ];
