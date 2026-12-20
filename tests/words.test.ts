import assert from "node:assert/strict";
import test from "node:test";
import type { Case, Cat } from "../app/content.ts";
import * as w from "../app/words.ts";

const cat = (x: Partial<Cat>) => ({ name: "", ...x }) as Cat;
const rumi = cat({
  name: "Fanta & Rumi", kittenCount: 2, age: "8-9 months", sex: "Male and Female",
  location: "Greater Noida", nature: "Friendly, playful, intelligent and obedient",
  reason: "Rescued kittens, looking for home", vaccinated: "Yes", dewormed: "Yes",
  surgery: "Male is neutered", litter: "Yes", contact: "8447199149", instagram: "@vishi_s2",
});
const kase = (x: Partial<Case>) =>
  ({ name: "", animal: "dog", section: "treatment", total: 0, covered: 0, ...x }) as Case;

test("a full adoption listing", () => {
  assert.equal(w.catIntro(rumi), "Fanta and Rumi are two rescued kittens, 8–9 months old, looking for a home. One is male and one is female. They’re friendly, playful, intelligent and obedient. They’re in Greater Noida.");
  assert.equal(w.catStory(rumi), "Reason for adoption: rescued kittens.\n\nThey’re vaccinated, dewormed and litter trained. The male is neutered.");
});
test("text follows a box when it changes", () => {
  const s = (x: Partial<Cat>) => w.catStory({ ...rumi, reason: "", ...x });
  assert.match(s({ vaccinated: "No" }), /dewormed and litter trained\..*They haven’t been vaccinated yet\./);
  assert.match(s({ vaccinated: "no", dewormed: "Not yet" }), /haven’t been vaccinated or dewormed yet/);
  assert.match(s({ litter: "No" }), /They aren’t litter trained yet\./);
  assert.match(s({ vaccinated: "First dose done" }), /Vaccination: first dose done\./);
  assert.match(s({ surgery: "" }), /We don’t have details about neutering yet/);
  assert.match(w.catStory(cat({ name: "Ivy" })), /^We don’t have any health details yet/);
  assert.match(w.catIntro({ ...rumi, bondedPair: true }), /need to go home together/);
  assert.match(w.catIntro({ ...rumi, kittenCount: 3, sex: "Male" }), /three rescued kittens.*All are male\./);
});
test("one cat, and missing details", () => {
  assert.equal(w.catIntro(cat({ name: "Cheeku", sex: "Male", age: "1 year" })), "Cheeku is a male cat, 1 year old, looking for a home.");
  assert.equal(w.catIntro(cat({})), "This cat is looking for a home.");
  assert.equal(w.catIntro(cat({ name: "Kittens", kittenCount: 4 })), "These four kittens are looking for a home.");
  assert.equal(w.catIntro(cat({ name: "Azadpur kittens", kittenCount: 3, age: "3 months" })), "The Azadpur kittens, 3 months old, are looking for a home.");
  const ivy = cat({ name: "Ivy", sex: "Female", vaccinated: "No", surgery: "Yes", dewormed: "Yes", litter: "No" });
  assert.equal(w.catStory(ivy), "She’s dewormed and spayed. She hasn’t been vaccinated yet. She isn’t litter trained yet.");
});
test("contacts: own number, no number, Shivam’s number", () => {
  const own = w.catContacts(rumi);
  assert.deepEqual(own.lines.map((l) => l.phone), ["+91 84471 99149"]);
  assert.match(own.note, /adoption contact for Fanta and Rumi\. It isn’t Shivam’s/);
  const none = w.catContacts({ ...rumi, contact: "", instagram: "" });
  assert.deepEqual(none.lines, [{ name: "Shivam", phone: "+91 84482 81925" }]);
  assert.match(none.note, /^This is Shivam’s contact number\./);
  assert.match(w.catContacts({ ...rumi, contact: "" }).note, /^You can message @vishi_s2 on Instagram\. This is Shivam’s/);
  assert.match(w.catContacts({ ...rumi, contact: "", contactName: "Vishi" }).note, /^We don’t have a number for Vishi yet\. This is Shivam’s/);
  for (const contact of ["8448281925", "+918448281925", "08448281925"]) {
    const s = w.catContacts({ ...rumi, contact });
    assert.deepEqual([s.lines[0].name, s.lines[0].phone], ["Shivam", "+91 84482 81925"]);
    assert.match(s.note, /Shivam’s contact number/);
  }
});
test("treatment and surgery follow progress and the bill", () => {
  const dog = kase({ name: "Black stray dog", condition: "TVT (a type of tumour)", clinic: "Noble Care", progress: "In treatment", date: "2026-12-16", total: 17200, covered: 10700 });
  assert.equal(w.caseIntro(dog), "This black stray dog is being treated for TVT (a type of tumour) at Noble Care.");
  assert.equal(w.caseIntro({ ...dog, progress: "Recovered" }), "This black stray dog has recovered from TVT (a type of tumour).");
  assert.match(w.caseStory(dog), /₹17,200\. ₹10,700 is covered and ₹6,500 is still needed/);
  assert.match(w.caseStory({ ...dog, covered: 0 }), /Nothing is covered yet/);
  assert.match(w.caseStory({ ...dog, covered: 17200 }), /₹17,200 bill is fully covered/);
  assert.match(w.caseStory({ ...dog, total: 0, covered: 0 }), /No bill amount/);
  assert.match(w.caseStory({ ...dog, bills: ["a", "b", "c"] }), /The 3 bills come to ₹17,200\./);
  assert.match(w.caseStory({ ...dog, bills: ["a", "b"], covered: 17200 }), /All 2 bills are fully covered, ₹17,200 in total/);
  assert.match(w.caseStory({ ...dog, bills: ["a"] }), /The bill is ₹17,200/);
  assert.equal(w.caseIntro(kase({ section: "surgery", animal: "cat", name: "Grey tabby", condition: "Sterilization" })), "This grey tabby had sterilization surgery.");
  assert.equal(w.caseIntro(kase({ name: "Tommy", sex: "Male", condition: "Broken leg", area: "Saket" })), "Tommy, a male dog, needed treatment for a broken leg. Found in Saket.");
  assert.equal(w.caseIntro(kase({})), "This dog needed a vet’s help.");
});
