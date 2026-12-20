import type { Case, Cat } from "./content";

/**
 * Text the site writes for a listing. It is worked out from the boxes each time a
 * page opens, so it always matches them. An administrator’s own words replace it.
 */
export const shivam = { name: "Shivam", phone: "+91 84482 81925" };

const counts = ["", "", "two", "three", "four", "five", "six"];
const rupees = (n: number) => "₹" + n.toLocaleString("en-IN");
const lower = (s: string) =>
  /^[A-Z][a-z]/.test(s) ? s[0].toLowerCase() + s.slice(1) : s;
const upper = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const clean = (s?: string) => (s || "").trim().replace(/\s+/g, " ");
const stop = (s: string) => (/[.!?]$/.test(s) ? s : s + ".");
function list(items: string[], word = "and") {
  return items.length < 2
    ? items.join("")
    : items.slice(0, -1).join(", ") + " " + word + " " + items.at(-1);
}
const digits = (phone?: string) => (phone || "").replace(/\D/g, "").slice(-10);
/** Shows any Indian mobile number in one style. Other numbers stay as typed. */
export function phoneText(phone?: string) {
  const all = (phone || "").replace(/\D/g, ""),
    ten = all.slice(-10);
  return /^(91|0)?[6-9]\d{9}$/.test(all)
    ? "+91 " + ten.slice(0, 5) + " " + ten.slice(5)
    : clean(phone);
}
export function dateOf(value = "") {
  if (!value) return "";
  const full = value.length === 10;
  return new Date(
    (full ? value : value + "-01") + "T12:00:00Z",
  ).toLocaleDateString("en-IN", {
    day: full ? "numeric" : undefined,
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

const groupSize = (c: Cat) => (c.bondedPair ? 2 : c.kittenCount || 0);
const many = (n: number) => counts[n] || String(n);
/** How the cat is named inside a sentence, such as “Fanta and Rumi”. */
export function catName(c: Cat) {
  const name = clean(c.name).replace(/ ?& ?/g, " and "),
    n = groupSize(c);
  if (!name || /^(unnamed cat|kittens)$/i.test(name))
    return n ? "these " + many(n) + " kittens" : "this cat";
  return /\b(kittens|cats)$/i.test(name) ? "the " + name : name;
}
const plural = (c: Cat) => !!groupSize(c) || / (and|&) /.test(c.name || "");
function pronoun(c: Cat) {
  if (!plural(c) && /^male$/i.test(clean(c.sex))) return "He’s";
  if (!plural(c) && /^female$/i.test(clean(c.sex))) return "She’s";
  return "They’re";
}
export function catIntro(c: Cat) {
  const n = groupSize(c),
    they = pronoun(c),
    who = catName(c),
    reason = clean(c.reason),
    sex = clean(c.sex).toLowerCase();
  const rescued = /\brescued?\b/i.test(reason) ? "rescued " : "";
  const typed = clean(c.age).replace(/(\d) ?- ?(\d)/g, "$1–$2");
  const age = /\d.*(day|week|month|year)/i.test(typed)
    ? typed.replace(/ old$/i, "") + " old"
    : "";
  const aside = age ? ", " + age + "," : "";
  const out: string[] = [];
  if (/^(these|this|the) /.test(who))
    out.push(
      upper(who) + aside + (plural(c) ? " are" : " is") + " looking for a home.",
    );
  else
    out.push(
      who +
        (n
          ? " are " + many(n) + " " + rescued + "kittens"
          : plural(c)
            ? " are " + rescued + "cats"
            : " is a " +
              rescued +
              (/^(fe)?male$/.test(sex) ? sex + " " : "") +
              "cat") +
        (aside || "") +
        " looking for a home.",
    );
  if (n === 2 && /^(male and female|female and male)$/.test(sex))
    out.push("One is male and one is female.");
  else if (n && /^(fe)?males?$/.test(sex))
    out.push((n === 2 ? "Both" : "All") + " are " + sex.replace(/s$/, "") + ".");
  const nature = clean(c.nature);
  if (nature)
    out.push(
      /[.!?]$|^(he|she|they|it|very)\b/i.test(nature) || nature.length > 120
        ? stop(upper(nature))
        : they + " " + lower(nature) + ".",
    );
  if (clean(c.location)) out.push(they + " in " + clean(c.location) + ".");
  if (c.bondedPair)
    out.push("They’re a bonded pair and need to go home together.");
  return out.join(" ");
}

const yes = /^(yes|y|done|true|complete|completed|fully)$/i;
const no =
  /^(no|n|none|pending|not (yet|done)|not (yet )?(vaccinated|dewormed|spayed|neutered|trained|litter trained))$/i;
function health(c: Cat) {
  const they = pronoun(c),
    group = plural(c),
    sex = clean(c.sex).toLowerCase();
  const fixed =
    !group && sex === "female"
      ? "spayed"
      : group || sex === "male"
        ? "neutered"
        : "spayed or neutered";
  const good: string[] = [],
    due: string[] = [],
    unknown: string[] = [],
    other: string[] = [];
  let trained = true;
  for (const [value, label, word] of [
    [c.vaccinated, "Vaccination", "vaccinated"],
    [c.dewormed, "Deworming", "dewormed"],
    [c.surgery, "Neutering", fixed],
    [c.litter, "Litter training", "litter trained"],
  ]) {
    const v = clean(value);
    if (!v) unknown.push(label!.toLowerCase());
    else if (yes.test(v) || new RegExp("^" + word + "$", "i").test(v))
      good.push(word!);
    else if (/^(spayed|neutered|sterili[sz]ed)$/i.test(v))
      good.push(v.toLowerCase());
    else if (no.test(v)) {
      if (label === "Litter training") trained = false;
      else due.push(word!);
    } else if (/^(the )?(fe)?male (is|has)\b/i.test(v))
      other.push(stop("The " + lower(v.replace(/^the /i, ""))));
    else other.push(label + ": " + stop(lower(v)));
  }
  const not =
    they === "They’re" ? "They haven’t" : they.replace("’s", "") + " hasn’t";
  const isnt =
    they === "They’re" ? "They aren’t" : they.replace("’s", "") + " isn’t";
  if (unknown.length === 4)
    return "We don’t have any health details yet, so please ask before you decide.";
  return [
    good.length && they + " " + list(good) + ".",
    ...other,
    due.length && not + " been " + list(due, "or") + " yet.",
    !trained && isnt + " litter trained yet.",
    unknown.length &&
      "We don’t have details about " + list(unknown, "or") + " yet, so please ask.",
  ]
    .filter(Boolean)
    .join(" ");
}
export function catStory(c: Cat) {
  // The introduction already says they’re looking for a home.
  const reason = clean(c.reason).replace(
    /[,.;–-]*\s*(and )?(looking|searching) for (a |new |loving |good |forever )*homes?\.?$/i,
    "",
  );
  return [
    reason &&
      (/[.!?]$/.test(reason)
        ? upper(reason)
        : "Reason for adoption: " + lower(reason) + "."),
    health(c),
  ]
    .filter(Boolean)
    .join("\n\n");
}

export type ContactLine = { name: string; phone: string; whatsapp?: boolean };
const helper = (about: string) =>
  "This is Shivam’s contact number. Shivam runs Cat Adopt Delhi and can answer questions about " +
  about +
  ".";
/** Who visitors should contact. Without a number, that is always Shivam. */
export function catContacts(c: Cat): { lines: ContactLine[]; note: string } {
  const about = catName(c),
    name = clean(c.contactName),
    second = clean(c.secondPhone);
  const lines: ContactLine[] = [];
  if (digits(c.contact))
    lines.push({
      name: digits(c.contact) === digits(shivam.phone) ? shivam.name : name,
      phone: phoneText(c.contact),
      whatsapp: c.whatsappOnly,
    });
  if (second)
    lines.push({ name: clean(c.secondName), phone: phoneText(second) });
  const own = lines.filter((l) => digits(l.phone) !== digits(shivam.phone));
  if (own.length)
    return {
      lines,
      note:
        (own.length > 1
          ? "These are the adoption contacts for "
          : "This is the adoption contact for ") +
        about +
        (lines.length > own.length
          ? ". Shivam’s number is listed too."
          : own.length > 1
            ? ". They aren’t Shivam’s numbers."
            : ". It isn’t Shivam’s number."),
    };
  const handle = clean(c.instagram).replace(/^@/, "");
  const missing =
    !lines.length && name && !/^shivam$/i.test(name)
      ? "We don’t have a number for " + name + " yet. "
      : !lines.length && handle && handle !== "catadoptdelhi"
        ? "You can message @" + handle + " on Instagram. "
        : "";
  return {
    lines: lines.length ? lines : [{ ...shivam }],
    note: missing + helper(about),
  };
}

/** How a treatment or surgery record is named inside a sentence. */
export function caseName(c: Case) {
  const name = clean(c.name);
  if (!name || /^unnamed/i.test(name))
    return "this " + (c.animal === "other" ? "animal" : c.animal);
  return /\b(cat|dog|kitten|puppy|pup|stray|tabby|calico|bird|cow|animal)\b/i.test(
    name,
  )
    ? "this " + lower(name)
    : name;
}
export function caseIntro(c: Case) {
  const name = caseName(c),
    what = clean(c.condition),
    clinic = clean(c.clinic),
    sex = clean(c.sex).toLowerCase();
  const about =
    name.startsWith("this ") || c.animal === "other"
      ? ""
      : ", a " + (/^(fe)?male$/.test(sex) ? sex + " " : "") + c.animal + ",";
  const injury =
    /^(broken|fractured|injured|infected|dislocated) (leg|paw|tail|jaw|eye|ear|hip|pelvis|bone)$/i;
  const thing =
    c.section === "treatment"
      ? (injury.test(what) ? (/^i/i.test(what) ? "an " : "a ") : "") +
        lower(what)
      : !what
        ? "surgery"
        : /surgery|operation|amputation/i.test(what)
          ? lower(what)
          : lower(what) + " surgery";
  const treatment: Record<string, [string, string]> = {
    "In treatment": ["is being treated for ", "is being treated"],
    Recovering: ["is recovering from ", "is recovering after treatment"],
    Recovered: ["has recovered from ", "has recovered after treatment"],
    "": ["needed treatment for ", "needed a vet’s help"],
  };
  const surgery: Record<string, string> = {
    "In treatment": "is being cared for around ",
    Recovering: "is recovering from ",
    Recovered: "has recovered from ",
    "": "had ",
  };
  const now = c.progress || "";
  const [withThing, alone] = treatment[now] ?? treatment[""];
  const verb =
    c.section === "surgery"
      ? (surgery[now] ?? "had ") + thing
      : thing
        ? withThing + thing
        : alone;
  const at = now === "In treatment" && clinic ? " at " + clinic : "";
  return [
    stop(upper(name) + about + " " + verb + at),
    clean(c.area) && "Found in " + clean(c.area) + ".",
  ]
    .filter(Boolean)
    .join(" ");
}
export function caseStory(c: Case) {
  const left = c.total - c.covered,
    clinic = clean(c.clinic),
    date = dateOf(c.date),
    several = (c.bills?.length ?? 0) > 1 && c.bills.length;
  const place = [
    clinic && "The clinic is " + clinic + ".",
    date &&
      (c.section === "surgery"
        ? "The surgery or bill date is "
        : several
          ? "The bill date is "
          : "The bill is dated ") +
        date +
        ".",
  ]
    .filter(Boolean)
    .join(" ");
  const bill = !c.total
    ? "No bill amount has been added yet."
    : left <= 0
      ? several
        ? "All " +
          several +
          " bills are fully covered, " +
          rupees(c.total) +
          " in total. Thank you."
        : "The " + rupees(c.total) + " bill is fully covered. Thank you."
      : (several ? "The " + several + " bills come to " : "The bill is ") +
        rupees(c.total) +
        ". " +
        (c.covered
          ? rupees(c.covered) + " is covered and " + rupees(left) + " is still needed."
          : "Nothing is covered yet, so all of it is still needed.");
  return [place, bill].filter(Boolean).join("\n\n");
}
export const caseNote = (c: Case) => helper(caseName(c));
