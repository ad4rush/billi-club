import assert from "node:assert/strict";
import test from "node:test";
import { areaNames, coordsFor, locationHelp, nearest } from "../app/areas.ts";
import { byLink, freeSlug, linkOf, slugify } from "../app/slug.ts";

test("names become links", () => {
  assert.equal(slugify("Fanta & Rumi", "cat"), "fanta-rumi");
  assert.equal(slugify("  Mr. O’Malley #2! ", "cat"), "mr-omalley-2");
  assert.equal(slugify("Chloé", "cat"), "chloe");
  assert.equal(slugify("बिल्ली", "cat"), "cat");
  assert.equal(slugify("", "kittens"), "kittens");
  assert.ok(slugify("a b".repeat(60), "cat").length <= 50);
});
test("a taken name gets a number", () => {
  assert.equal(freeSlug("momo", []), "momo");
  assert.equal(freeSlug("momo", ["momo"]), "momo-2");
  assert.equal(freeSlug("momo", ["momo", "momo-2"]), "momo-3");
  assert.equal(freeSlug("surgery", []), "surgery-2");
});
test("old and new links find the same listing", () => {
  const cats = [{ id: "9d4c", slug: "fanta-rumi" }, { id: "ivy" }];
  assert.equal(byLink(cats, "9d4c"), cats[0]);
  assert.equal(byLink(cats, linkOf(cats[0])), cats[0]);
  assert.equal(byLink(cats, "ivy"), cats[1]);
  assert.equal(byLink(cats, ""), undefined);
});
test("location help matches the problem", () => {
  assert.match(locationHelp(1, "iPhone Safari"), /Settings/);
  assert.match(locationHelp(1, "Android Chrome"), /Permissions/);
  assert.match(locationHelp(3, "Android Chrome"), /try again/);
  assert.match(locationHelp(1, "iPhone Instagram 300"), /Instagram/);
  assert.ok(areaNames.every((a) => coordsFor(a)));
});
test("choosing a place narrows the list", () => {
  const by = (n: number) => n;
  assert.deepEqual(nearest([24, 14, 3, Infinity], by), { cats: [3, 14], close: true });
  assert.deepEqual(nearest([48, 17, 24], by), { cats: [17, 24], close: false });
  assert.deepEqual(nearest([Infinity], by), { cats: [], close: false });
});
