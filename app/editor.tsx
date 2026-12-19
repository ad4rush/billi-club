"use client";
import { useState, useEffect, useRef } from "react";
import { Cat } from "./content";
export async function compress(
  photo: File,
  preview: boolean | "square" = false,
) {
  const img = await createImageBitmap(photo);
  const canvas = document.createElement("canvas");
  const ratio = Math.min(
    1,
    (preview ? 480 : 1200) / Math.max(img.width, img.height),
  );
  const side = Math.min(img.width, img.height);
  const width = preview === "square" ? side : img.width;
  const height = preview === "square" ? side : img.height;
  canvas.width = preview === "square" ? Math.min(208, side) : img.width * ratio;
  canvas.height = preview === "square" ? canvas.width : img.height * ratio;
  canvas
    .getContext("2d")!
    .drawImage(
      img,
      (img.width - width) / 2,
      (img.height - height) / 2,
      width,
      height,
      0,
      0,
      canvas.width,
      canvas.height,
    );
  img.close();
  return new Promise<Blob>((resolve, reject) =>
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject()),
      "image/jpeg",
      preview ? 0.69 : 0.82,
    ),
  );
}
export function Editor({ profiles }: { profiles: Cat[] }) {
  const [id, pick] = useState(""),
    [status, change] = useState("adopt"),
    [busy, wait] = useState(false),
    [error, say] = useState("");
  const c = profiles.find((p) => p.id === id);
  type Item = { url: string; file?: File };
  const [pictures, show] = useState<Item[]>([]);
  const created = useRef<string[]>([]);
  useEffect(
    () => () => {
      for (const url of created.current) URL.revokeObjectURL(url);
      created.current = [];
    },
    [id],
  );
  async function save(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    wait(true);
    say("");
    try {
      const form = new FormData(e.currentTarget);
      if (!pictures.length || pictures.length > 20) {
        say("Choose between one and twenty photos.");
        wait(false);
        return;
      }
      const data = new FormData();
      const order = [];
      for (const [i, picture] of pictures.entries()) {
        if (!picture.file) {
          order.push(picture.url);
          continue;
        }
        const key = "file" + i;
        data.set(key, await compress(picture.file), "photo.jpg");
        data.set(
          key + "-preview",
          await compress(picture.file, true),
          "preview.jpg",
        );
        order.push(key);
      }
      data.set("order", JSON.stringify(order));
      data.set("id", id);
      data.set(
        "profile",
        JSON.stringify({
          ...Object.fromEntries(form),
          kittenCount: form.has("bondedPair")
            ? undefined
            : Number(form.get("kittenCount")) || undefined,
          bondedPair: form.has("bondedPair"),
          whatsappOnly: form.has("whatsappOnly"),
          post: String(form.get("post") || "")
            .trim()
            .split(/[?#]/)[0],
          coords:
            form.get("lat") && form.get("lng")
              ? [Number(form.get("lat")), Number(form.get("lng"))]
              : undefined,
          goal: status === "treatment" ? Number(form.get("goal")) : undefined,
        }),
      );
      const response = await fetch("/api/cats", { method: "POST", body: data });
      if (!response.ok) throw Error();
      location.hash =
        status === "adopted"
          ? "happy"
          : status === "hidden"
            ? "manage"
            : status;
      location.reload();
    } catch {
      say("Could not save. Check the photo and fields, then try again.");
      wait(false);
    }
  }
  return (
    <div className="wrap narrow block">
      <h1>Manage cats</h1>
      <a href="#records" className="btn orange small">
        Manage surgery records
      </a>
      <p>
        Choose a profile to edit or add a new cat. Only publish contact details
        you have permission to share. Use neighbourhood coordinates, never a
        home address.
      </p>
      <div className="manage">
        <label>
          Profile
          <select
            value={id}
            onChange={(e) => {
              pick(e.target.value);
              say("");
              show(
                (
                  profiles.find((p) => p.id === e.target.value)?.images || []
                ).map((url) => ({ url })),
              );
              change(
                profiles.find((p) => p.id === e.target.value)?.status ||
                  "adopt",
              );
            }}
          >
            <option value="">Add a cat</option>
            {profiles.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name} · {p.status}
              </option>
            ))}
          </select>
        </label>
        <form onSubmit={save} key={id}>
          <label>
            Show in
            <select
              name="status"
              value={status}
              onChange={(e) => change(e.target.value)}
            >
              <option value="adopt">Adoption and virtual adoption</option>
              <option value="adopted">Happy tails</option>
              <option value="virtual">Virtual adoption only</option>
              <option value="treatment">Treatment fundraiser</option>
              <option value="hidden">Hidden from listings</option>
            </select>
          </label>
          {status === "treatment" && (
            <label>
              Goal (₹)
              <input
                type="number"
                required
                min={1}
                max={10000000}
                name="goal"
                defaultValue={c?.goal}
              />
            </label>
          )}

          <label>
            Add photos (up to 20)
            <input
              type="file"
              accept="image/*"
              multiple
              onChange={(e) => {
                const added = Array.from(e.target.files || []).map((file) => {
                  const url = URL.createObjectURL(file);
                  created.current.push(url);
                  return { file, url };
                });
                show([...pictures, ...added]);
                e.target.value = "";
              }}
            />
          </label>
          <div className="editPhotos">
            {pictures.map((pic, i) => (
              <figure key={pic.url}>
                <img alt={"Photo " + (i + 1)} src={pic.url} />
                <figcaption>
                  {i === 0 ? (
                    <b>Cover photo</b>
                  ) : (
                    <button
                      type="button"
                      onClick={() =>
                        show([pic, ...pictures.filter((p) => p !== pic)])
                      }
                    >
                      Use as cover
                    </button>
                  )}
                  <button
                    type="button"
                    className="under"
                    onClick={() => show(pictures.filter((p) => p !== pic))}
                  >
                    Remove
                  </button>
                </figcaption>
              </figure>
            ))}
          </div>
          {(
            [
              "name",
              "age",
              "sex",
              "location",
              "vaccinated",
              "surgery",
              "contactName",
              "contact",
              "secondName",
              "secondPhone",
              "dewormed",
              "litter",
              "instagram",
            ] as const
          ).map((k) => (
            <label key={k}>
              {
                {
                  location: "City or neighbourhood",
                  dewormed: "Dewormed",
                  litter: "Litter trained",
                  instagram: "Instagram handle",
                  surgery: "Spay / neuter status",
                  vaccinated: "Vaccination status",
                  name: "Name",
                  age: "Age",
                  sex: "Sex",
                  contactName: "Contact name",
                  contact: "Public phone",
                  secondName: "Second contact name",
                  secondPhone: "Second phone",
                }[k]
              }
              <input
                name={k}
                required={k === "name"}
                maxLength={k === "instagram" ? 30 : 100}
                defaultValue={
                  c?.[k] ??
                  (k === "contactName"
                    ? "Shivam"
                    : k === "contact"
                      ? "+91 84482 81925"
                      : "")
                }
              />
            </label>
          ))}
          <label>
            Kittens in a shared listing (optional)
            <input
              type="number"
              min="2"
              max="30"
              name="kittenCount"
              defaultValue={c?.kittenCount}
            />
          </label>
          <label className="check">
            <input
              type="checkbox"
              name="bondedPair"
              defaultChecked={c?.bondedPair}
            />
            Bonded pair · adopt together
          </label>
          <label className="check">
            <input
              type="checkbox"
              name="whatsappOnly"
              defaultChecked={c?.whatsappOnly}
            />{" "}
            WhatsApp only for the primary contact
          </label>
          <label>
            About this cat or treatment
            <textarea name="bio" maxLength={2000} defaultValue={c?.bio} />
          </label>
          <label>
            Rescue story
            <textarea name="story" maxLength={5000} defaultValue={c?.story} />
          </label>
          <fieldset hidden={status !== "adopted"}>
            <legend>Happy tails timeline</legend>
            <label>
              Month shared (optional)
              <input type="month" name="posted" defaultValue={c?.posted} />
            </label>
            <label>
              Instagram post or reel link (optional)
              <input type="url" name="post" defaultValue={c?.post} />
            </label>
            <label>
              Public adoption update (optional)
              <textarea
                name="happyStory"
                maxLength={600}
                defaultValue={c?.happyStory}
              />
            </label>
            <p>
              Only the cover photo and timeline details appear in Happy tails.
            </p>
          </fieldset>
          <label>
            Area latitude (optional)
            <input
              name="lat"
              type="number"
              min="-90"
              max="90"
              step="any"
              defaultValue={c?.coords?.[0]}
            />
          </label>
          <label>
            Area longitude (optional)
            <input
              name="lng"
              type="number"
              min="-180"
              max="180"
              step="any"
              defaultValue={c?.coords?.[1]}
            />
          </label>
          <button className="btn dark" disabled={busy}>
            {busy ? "Saving…" : "Save profile"}
          </button>
          {error && <p role="alert">{error}</p>}
        </form>
      </div>
    </div>
  );
}
