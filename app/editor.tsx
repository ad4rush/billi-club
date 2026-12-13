"use client";
import { useState } from "react";
import { Cat } from "./content";
async function compress(photo: File) {
  const img = await createImageBitmap(photo);
  const canvas = document.createElement("canvas");
  const ratio = Math.min(1, 1200 / Math.max(img.width, img.height));
  canvas.width = img.width * ratio;
  canvas.height = img.height * ratio;
  canvas.getContext("2d")!.drawImage(img, 0, 0, canvas.width, canvas.height);
  img.close();
  return new Promise<Blob>((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject()), "image/jpeg", 0.82),
  );
}
export function Editor({ profiles }: { profiles: Cat[] }) {
  const [id, pick] = useState(""),
    [status, change] = useState("adopt"),
    [busy, wait] = useState(false),
    [error, say] = useState("");
  const c = profiles.find((p) => p.id === id);
  async function save(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    wait(true);
    say("");
    try {
      const form = new FormData(e.currentTarget),
        photo = form.get("photo") as File;
      const data = new FormData();
      if (photo?.size) data.set("photo", await compress(photo), "cat.jpg");
      form.delete("photo");
      data.set("id", id);
      data.set(
        "profile",
        JSON.stringify({
          ...Object.fromEntries(form),
          coords: [Number(form.get("lat")), Number(form.get("lng"))],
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
              <option value="adopt">Adoption</option>
              <option value="adopted">Happy tails (photo only)</option>
              <option value="virtual">Virtual adoption</option>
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
            Photo {id ? "(leave blank to keep)" : ""}
            <input type="file" name="photo" accept="image/*" required={!id} />
          </label>
          {(
            [
              "name",
              "age",
              "sex",
              "location",
              "vaccinated",
              "surgery",
              "contact",
            ] as const
          ).map((k) => (
            <label key={k}>
              {
                {
                  location: "Delhi neighbourhood",
                  surgery: "Spay / neuter status",
                  vaccinated: "Vaccination status",
                  name: "Name",
                  age: "Age",
                  sex: "Sex",
                  contact: "Public contact",
                }[k]
              }
              <input name={k} required maxLength={100} defaultValue={c?.[k]} />
            </label>
          ))}
          <label>
            About this cat or treatment
            <textarea
              name="bio"
              maxLength={2000}
              required
              defaultValue={c?.bio}
            />
          </label>
          <label>
            Area latitude
            <input
              name="lat"
              type="number"
              min="-90"
              max="90"
              step="any"
              required
              defaultValue={c?.coords[0]}
            />
          </label>
          <label>
            Area longitude
            <input
              name="lng"
              type="number"
              min="-180"
              max="180"
              step="any"
              required
              defaultValue={c?.coords[1]}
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
