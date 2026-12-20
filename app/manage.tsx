"use client";
import { useEffect, useRef, useState } from "react";
import { EyeOff, PawPrint, Plus, Star } from "lucide-react";
import { areas, coordsFor } from "./areas";
import { type Case, type Cat, type Section, thumbnail } from "./content";
import {
  caseIntro,
  caseNote,
  caseStory,
  catContacts,
  catIntro,
  catStory,
  shivam,
} from "./words";

async function compress(photo: Blob, size: number, quality: number) {
  const img = await createImageBitmap(photo);
  const ratio = Math.min(1, size / Math.max(img.width, img.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(img.width * ratio);
  canvas.height = Math.round(img.height * ratio);
  canvas.getContext("2d")!.drawImage(img, 0, 0, canvas.width, canvas.height);
  img.close();
  return new Promise<Blob>((ok, no) =>
    canvas.toBlob((b) => (b ? ok(b) : no()), "image/jpeg", quality),
  );
}
async function send(path: string, body: Blob) {
  const res = await fetch("/api/uploads" + path, {
    method: "POST",
    headers: { "Content-Type": "image/jpeg" },
    body,
  });
  if (!res.ok) throw Error("upload");
  return ((await res.json()) as { key: string }).key;
}
/** Every photo is shrunk in the browser and gets a small preview. */
async function upload(file: File, bill = false) {
  const key = await send("", await compress(file, bill ? 1800 : 1200, 0.82));
  if (!bill) await send("?preview=" + key, await compress(file, 480, 0.69));
  return key;
}

type Pic = { url: string; file?: File; key?: string; blur?: boolean };
function usePictures(initial: Pic[]) {
  const [pictures, show] = useState(initial);
  const created = useRef<string[]>([]);
  useEffect(
    () => () => created.current.forEach((url) => URL.revokeObjectURL(url)),
    [],
  );
  const add = (files: FileList | null) =>
    show((now) => [
      ...now,
      ...Array.from(files || []).map((file) => {
        const url = URL.createObjectURL(file);
        created.current.push(url);
        return { file, url };
      }),
    ]);
  return { pictures, show, add };
}
async function store(pictures: Pic[], bill = false) {
  const keys: string[] = [];
  for (const pic of pictures) {
    // Remember finished uploads so trying again doesn’t send them twice.
    if (pic.file) pic.key ??= await upload(pic.file, bill);
    keys.push(pic.key ?? pic.url);
  }
  return keys;
}
function Photos({
  pictures,
  show,
  add,
  blur = false,
}: ReturnType<typeof usePictures> & { blur?: boolean }) {
  return (
    <fieldset>
      <legend>Photos</legend>
      <label>
        Add photos (up to 20)
        <input
          type="file"
          accept="image/*"
          multiple
          onChange={(e) => {
            add(e.target.files);
            e.target.value = "";
          }}
        />
      </label>
      {!!pictures.length && (
        <div className="editPhotos">
          {pictures.map((pic, i) => (
            <figure key={pic.url} className={i ? undefined : "mainPhoto"}>
              <img
                alt={"Photo " + (i + 1)}
                src={pic.file ? pic.url : thumbnail(pic.url)}
              />
              <figcaption>
                {i === 0 ? (
                  <b>
                    <Star size={14} fill="currentColor" /> Main photo
                  </b>
                ) : (
                  <button
                    type="button"
                    onClick={() =>
                      show([
                        { ...pic, blur: false },
                        ...pictures.filter((p) => p !== pic),
                      ])
                    }
                  >
                    Make main photo
                  </button>
                )}
                {blur && i > 0 && (
                  <label className="check">
                    <input
                      type="checkbox"
                      checked={!!pic.blur}
                      onChange={(e) =>
                        show(
                          pictures.map((p) =>
                            p === pic ? { ...p, blur: e.target.checked } : p,
                          ),
                        )
                      }
                    />
                    <EyeOff size={14} /> Blur
                  </label>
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
      )}
      {blur && (
        <p>
          Tick Blur for wounds or anything upsetting. Visitors tap to see it.
          Add bills in their own box below, never here.
        </p>
      )}
    </fieldset>
  );
}
function Bills({ pictures, show, add }: ReturnType<typeof usePictures>) {
  return (
    <>
      <label className="wide">
        Bill images (up to 20)
        <input
          type="file"
          accept="image/*"
          multiple
          onChange={(e) => {
            add(e.target.files);
            e.target.value = "";
          }}
        />
      </label>
      {!!pictures.length && (
        <div className="editPhotos">
          {pictures.map((pic, i) => (
            <figure key={pic.url}>
              <a href={pic.url} target="_blank" rel="noreferrer">
                <img alt={"Open bill " + (i + 1)} src={pic.url} />
              </a>
              <figcaption>
                <b>Bill {i + 1}</b>
                <button
                  type="button"
                  className="under"
                  aria-label={"Remove bill " + (i + 1)}
                  onClick={() => show(pictures.filter((p) => p !== pic))}
                >
                  Remove
                </button>
              </figcaption>
            </figure>
          ))}
        </div>
      )}
    </>
  );
}
function Text({
  name,
  label,
  value,
  long,
  ...rest
}: {
  name: string;
  label: string;
  value?: string | number;
  long?: boolean;
} & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className={long ? "wide" : undefined}>
      {label}
      {long ? (
        <textarea
          name={name}
          defaultValue={value}
          maxLength={rest.maxLength}
          placeholder={rest.placeholder}
        />
      ) : (
        <input name={name} defaultValue={value} maxLength={100} {...rest} />
      )}
    </label>
  );
}
/** Text the site writes from the other boxes, unless the admin writes their own. */
function Written({
  name,
  label,
  value,
  auto,
  maxLength,
}: {
  name: string;
  label: string;
  value?: string;
  auto: string;
  maxLength: number;
}) {
  const [own, write] = useState(value || null);
  const start = useRef("");
  return (
    <div className="wide written">
      <div className="between">
        <b id={name + "Label"}>{label}</b>
        <button
          type="button"
          className="under"
          onClick={() => {
            start.current = auto;
            write(own === null ? auto : null);
          }}
        >
          {own === null ? "Write my own" : "Use automatic text"}
        </button>
      </div>
      {own === null ? (
        <div className="autoText" aria-live="polite">
          {auto.split("\n\n").map((p, i) => (
            <p key={i}>{p}</p>
          ))}
          <small>Written from the boxes. It changes when they do.</small>
        </div>
      ) : (
        <textarea
          // Unchanged automatic text isn’t saved, so it keeps following the boxes.
          name={own === start.current ? undefined : name}
          aria-labelledby={name + "Label"}
          maxLength={maxLength}
          value={own}
          onChange={(e) => write(e.target.value)}
        />
      )}
    </div>
  );
}
function Pick({
  name,
  label,
  value,
  options,
}: {
  name: string;
  label: string;
  value?: string;
  options: [string, string][];
}) {
  return (
    <label>
      {label}
      <select name={name} defaultValue={value}>
        {options.map(([v, text]) => (
          <option key={v} value={v}>
            {text}
          </option>
        ))}
      </select>
    </label>
  );
}
function Tick({
  name,
  on,
  children,
}: {
  name: string;
  on?: boolean;
  children: React.ReactNode;
}) {
  return (
    <label className="check wide">
      <input type="checkbox" name={name} defaultChecked={on} /> {children}
    </label>
  );
}
function Area({
  name,
  label,
  value,
}: {
  name: string;
  label: string;
  value?: string;
}) {
  const [text, set] = useState(value || "");
  return (
    <label>
      {label}
      <input
        name={name}
        list="areas"
        maxLength={100}
        value={text}
        onChange={(e) => set(e.target.value)}
      />
      {name === "location" && text && !coordsFor(text) && (
        <small>
          Include an area from the list, such as “Malviya Nagar”, to show this
          cat in nearby search.
        </small>
      )}
    </label>
  );
}
/** Handles saving for every form: upload, post, then open the result. */
function useSave() {
  const [busy, wait] = useState(false);
  const [error, say] = useState("");
  async function save(
    url: string,
    build: () => Promise<unknown>,
    done: string,
  ) {
    wait(true);
    say("");
    try {
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(await build()),
      });
      if (res.status === 409)
        throw Error("This listing changed elsewhere. Reload, then edit again.");
      if (res.status === 403)
        throw Error("Your sign-in has expired. Sign in again, then save.");
      if (!res.ok) throw Error("");
      location.hash = done;
      location.reload();
    } catch (e) {
      const text = e instanceof Error ? e.message : "";
      say(
        text.includes(" ") && text.endsWith(".")
          ? text
          : "Couldn’t save. Check your connection and photos, then try again.",
      );
      wait(false);
    }
  }
  return { busy, error, say, save };
}
function Save({ busy, error }: { busy: boolean; error: string }) {
  return (
    <div className="wide">
      <button className="btn dark" disabled={busy}>
        {busy ? "Saving…" : "Save listing"}
      </button>
      {error && <p role="alert">{error}</p>}
    </div>
  );
}
function Remove({ url, name, back }: { url: string; name: string; back: string }) {
  const [step, go] = useState<"idle" | "ask" | "busy">("idle");
  const [error, say] = useState("");
  async function remove() {
    go("busy");
    say("");
    const res = await fetch(url, { method: "DELETE" }).catch(() => null);
    if (res?.ok || res?.status === 404) {
      location.hash = back;
      return location.reload();
    }
    say(
      res?.status === 403
        ? "Your sign-in has expired. Sign in again, then delete."
        : "Couldn’t delete. Check your connection, then try again.",
    );
    go("ask");
  }
  return (
    <div className="remove">
      {step === "idle" ? (
        <button type="button" className="under" onClick={() => go("ask")}>
          Delete listing
        </button>
      ) : (
        <>
          <p>
            <b>Delete {name}?</b> This removes the listing and its uploaded
            photos. It can’t be undone. To bring it back later, hide it instead.
          </p>
          <div className="actions">
            <button
              type="button"
              className="btn dark small"
              disabled={step === "busy"}
              onClick={remove}
            >
              {step === "busy" ? "Deleting…" : "Yes, delete"}
            </button>
            <button type="button" className="under" onClick={() => go("idle")}>
              Keep it
            </button>
          </div>
        </>
      )}
      {error && <p role="alert">{error}</p>}
    </div>
  );
}
function readCat(form: FormData) {
  const pair = form.has("bondedPair");
  return {
    ...(Object.fromEntries(form) as unknown as Cat),
    virtual: form.has("virtual"),
    bondedPair: pair,
    kittenCount: pair ? undefined : Number(form.get("kittenCount")) || undefined,
    whatsappOnly: form.has("whatsappOnly"),
    post: String(form.get("post") || "")
      .trim()
      .split(/[?#]/)[0],
  };
}
function CatForm({ cat: c }: { cat?: Cat }) {
  const [draft, preview] = useState<Cat>(c ?? ({ name: "" } as Cat));
  const contact = catContacts(draft);
  const pics = usePictures((c?.images || []).map((url) => ({ url })));
  const { busy, error, say, save } = useSave();
  const [status, change] = useState<string>(c?.status || "adopt");
  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    if (pics.pictures.length > 20) return say("Choose up to 20 photos.");
    save(
      "/api/cats",
      async () => ({
        id: c?.id ?? "",
        photos: await store(pics.pictures),
        profile: readCat(form),
      }),
      status === "adopted" ? "happy" : status === "hidden" ? "manage" : status,
    );
  }
  return (
    <form
      onSubmit={submit}
      onChange={(e) => preview(readCat(new FormData(e.currentTarget)))}
    >
      <fieldset>
        <legend>Where it shows</legend>
        <label>
          Show in
          <select
            name="status"
            value={status}
            onChange={(e) => change(e.target.value)}
          >
            <option value="adopt">Adopt & foster</option>
            <option value="virtual">Virtual adoption only</option>
            <option value="adopted">Happy tails (already adopted)</option>
            <option value="hidden">Hidden</option>
          </select>
        </label>
        {status === "adopt" && (
          <Tick name="virtual" on={c?.virtual}>
            Also offer virtual adoption (₹3,000 a month)
          </Tick>
        )}
      </fieldset>
      <Photos {...pics} />
      <fieldset>
        <legend>About the cat</legend>
        <Text name="name" label="Name" value={c?.name} />
        <Text name="age" label="Age" value={c?.age} />
        <Text name="sex" label="Sex" value={c?.sex} />
        <Area name="location" label="Area" value={c?.location} />
        <Text
          name="kittenCount"
          label="Number of kittens, if shared"
          type="number"
          min={2}
          max={30}
          value={c?.kittenCount}
        />
        <Tick name="bondedPair" on={c?.bondedPair}>
          Bonded pair, adopt together
        </Tick>
        <Text
          name="nature"
          label="Nature"
          value={c?.nature}
          maxLength={300}
          placeholder="Friendly, playful and calm"
        />
        <Text
          name="reason"
          label="Reason for adoption"
          value={c?.reason}
          maxLength={300}
          placeholder="Rescued, looking for a home"
        />
      </fieldset>
      <fieldset>
        <legend>Health</legend>
        <Text name="vaccinated" label="Vaccinated" value={c?.vaccinated} />
        <Text name="dewormed" label="Dewormed" value={c?.dewormed} />
        <Text name="surgery" label="Spayed / neutered" value={c?.surgery} />
        <Text name="litter" label="Litter trained" value={c?.litter} />
      </fieldset>
      <fieldset>
        <legend>Who to contact</legend>
        <Text
          name="contactName"
          label="Contact name"
          value={c?.contactName}
        />
        <Text
          name="contact"
          label="Public phone"
          type="tel"
          value={c?.contact}
          placeholder={shivam.phone}
        />
        <Text name="secondName" label="Second contact" value={c?.secondName} />
        <Text
          name="secondPhone"
          label="Second phone"
          type="tel"
          value={c?.secondPhone}
        />
        <Text
          name="instagram"
          label="Instagram handle"
          value={c?.instagram}
          maxLength={30}
        />
        <Tick name="whatsappOnly" on={c?.whatsappOnly}>
          First number is WhatsApp only
        </Tick>
        <div className="wide autoText" aria-live="polite">
          <p>{contact.note}</p>
          {contact.lines.map((l) => (
            <p key={l.phone}>
              <b>{[l.name, l.phone].filter(Boolean).join(" · ")}</b>
            </p>
          ))}
          <small>
            Visitors see this. Leave the phone blank to use Shivam’s number.
          </small>
        </div>
      </fieldset>
      <fieldset>
        <legend>What the page says</legend>
        <Written
          name="bio"
          label="Introduction"
          value={c?.bio}
          auto={catIntro(draft)}
          maxLength={2000}
        />
        <Written
          name="story"
          label="Story"
          value={c?.story}
          auto={catStory(draft)}
          maxLength={5000}
        />
      </fieldset>
      <fieldset hidden={status !== "adopted"}>
        <legend>Happy tails</legend>
        <Text
          name="posted"
          label="Month shared"
          type="month"
          value={c?.posted}
        />
        <Text
          name="post"
          label="Instagram post link"
          type="url"
          maxLength={300}
          value={c?.post}
        />
        <Text
          long
          name="happyStory"
          label="Adoption update"
          maxLength={600}
          value={c?.happyStory}
        />
      </fieldset>
      <Save busy={busy} error={error} />
    </form>
  );
}
function CaseForm({ item: c, section }: { item?: Case; section: Section }) {
  const [draft, preview] = useState<Case>(
    c ?? ({ name: "", animal: "cat", section, total: 0, covered: 0, shareBill: true } as Case),
  );
  const surgery = section === "surgery";
  const pics = usePictures(
    (c?.images || []).map((url) => ({
      url,
      blur: c!.sensitive.includes(url),
    })),
  );
  const billPics = usePictures((c?.bills || []).map((url) => ({ url })));
  const shown: Case = {
    ...draft,
    bills: draft.shareBill ? billPics.pictures.map((p) => p.url) : [],
  };
  const { busy, error, say, save } = useSave();
  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const total = Number(form.get("total")) || 0;
    const covered = Number(form.get("covered")) || 0;
    if (pics.pictures.length > 20) return say("Choose up to 20 photos.");
    if (covered > total)
      return say("The amount covered can’t be more than the total bill.");
    if (billPics.pictures.length > 20) return say("Choose up to 20 bills.");
    const published = form.has("published");
    save(
      "/api/cases",
      async () => {
        const photos = await store(pics.pictures);
        return {
          ...Object.fromEntries(form),
          id: c?.id ?? "",
          edited: c?.edited ?? 0,
          section,
          total,
          covered,
          photos,
          sensitive: photos.filter((_, i) => i && pics.pictures[i].blur),
          bills: await store(billPics.pictures, true),
          shareBill: form.has("shareBill"),
          published,
        };
      },
      published ? section : "manage/" + section,
    );
  }
  const manual = c ? c.covered - c.online : undefined;
  return (
    <form
      onSubmit={submit}
      onChange={(e) => {
        const form = new FormData(e.currentTarget);
        preview({
          ...(Object.fromEntries(form) as unknown as Case),
          section,
          total: Number(form.get("total")) || 0,
          covered: (Number(form.get("covered")) || 0) + (c?.online ?? 0),
        });
      }}
    >
      <Photos {...pics} blur />
      <fieldset>
        <legend>About the animal</legend>
        <Text name="name" label="Name or description" value={c?.name} maxLength={80} />
        <Pick
          name="animal"
          label="Animal"
          value={c?.animal}
          options={[
            ["cat", "Cat"],
            ["dog", "Dog"],
            ["other", "Other"],
          ]}
        />
        <Text name="sex" label="Sex" value={c?.sex} />
        <Text name="age" label="Age" value={c?.age} />
        <Area name="area" label="Area found" value={c?.area} />
      </fieldset>
      <fieldset>
        <legend>{surgery ? "Surgery" : "Treatment"}</legend>
        <Text
          name="condition"
          label={surgery ? "Type of surgery" : "Condition or diagnosis"}
          value={c?.condition}
          placeholder={surgery ? "Spay, neuter, fracture…" : undefined}
        />
        <Text name="clinic" label="Clinic or vet" value={c?.clinic} />
        <Pick
          name="progress"
          label="Progress"
          value={c?.progress}
          options={[
            ["", "Not stated"],
            ["In treatment", "In treatment"],
            ["Recovering", "Recovering"],
            ["Recovered", "Recovered"],
          ]}
        />
        <Text
          name="date"
          label={surgery ? "Surgery or bill date" : "Bill date"}
          type={c?.date?.length === 7 ? "month" : "date"}
          value={c?.date}
        />
      </fieldset>
      <fieldset>
        <legend>Bills</legend>
        <Text
          name="total"
          label="Total of all bills (₹)"
          type="number"
          min={0}
          max={10000000}
          value={c?.total || undefined}
        />
        <Text
          name="covered"
          label="Amount covered (₹)"
          type="number"
          min={0}
          max={10000000}
          value={manual || undefined}
        />
        <Bills {...billPics} />
        <Tick name="shareBill" on={c ? c.shareBill : true}>
          Let visitors open the bills
        </Tick>
        <p className="wide">
          Bills only ever appear as links. Cover bank details, phone numbers
          and signatures before you upload them.
        </p>
      </fieldset>
      <fieldset>
        <legend>What the page says</legend>
        <Written
          name="bio"
          label="Introduction"
          value={c?.bio}
          auto={caseIntro(shown)}
          maxLength={2000}
        />
        <Written
          name="story"
          label="Story"
          value={c?.story}
          auto={caseStory(shown)}
          maxLength={5000}
        />
        <div className="wide autoText">
          <p>{caseNote(shown)}</p>
          <p>
            <b>
              {shivam.name} · {shivam.phone}
            </b>
          </p>
        </div>
      </fieldset>
      <fieldset>
        <legend>Where it shows</legend>
        <Tick name="published" on={c ? c.published : true}>
          Show on the {surgery ? "Surgeries" : "Treatment"} page
        </Tick>
      </fieldset>
      <Save busy={busy} error={error} />
    </form>
  );
}
const tabs = [
  ["adopt", "Adoption"],
  ["treatment", "Treatment"],
  ["surgery", "Surgeries"],
] as const;
const places = {
  adopt: "Adoption",
  virtual: "Virtual only",
  adopted: "Happy tails",
  hidden: "Hidden",
};
export function Manage({
  tab,
  cats,
  cases,
}: {
  tab: string;
  cats: Cat[];
  cases: Case[];
}) {
  const current = tabs.find(([id]) => id === tab)?.[0] ?? "adopt";
  const [id, pick] = useState<string>();
  const form = useRef<HTMLDivElement>(null);
  const mine = cases.filter((c) => c.section === current);
  const tiles =
    current === "adopt"
      ? cats.map((c) => ({
          id: c.id,
          name: c.name,
          image: String(c.image || ""),
          note: places[c.status] + (c.virtual ? " + virtual" : ""),
        }))
      : mine.map((c) => ({
          id: c.id,
          name: c.name,
          image: c.images[0] || "",
          note: !c.published
            ? "Hidden"
            : c.covered < c.total
              ? "Needs funding"
              : c.total
                ? "Covered"
                : "Published",
        }));
  useEffect(() => {
    if (id !== undefined) form.current?.scrollIntoView({ block: "start" });
  }, [id]);
  return (
    <div className="wrap block manage">
      <h1>Manage listings</h1>
      <nav className="manageTabs" aria-label="Listing type">
        {tabs.map(([key, label]) => (
          <a
            key={key}
            href={"#manage/" + key}
            aria-current={key === current ? "page" : undefined}
          >
            {label}
          </a>
        ))}
      </nav>
      <div className="tiles">
        <button
          type="button"
          className="addTile"
          aria-pressed={id === ""}
          onClick={() => pick("")}
        >
          <Plus />
          <b>
            Add {current === "adopt" ? "a cat" : "a " + current}
          </b>
        </button>
        {tiles.map((t) => (
          <button
            type="button"
            key={t.id}
            aria-pressed={id === t.id}
            onClick={() => pick(t.id)}
          >
            {t.image ? (
              <img src={thumbnail(t.image)} alt="" loading="lazy" />
            ) : (
              <span className="noPhoto">
                <PawPrint />
              </span>
            )}
            <b>{t.name}</b>
            <small>{t.note}</small>
          </button>
        ))}
      </div>
      {id !== undefined && (
        <div ref={form} className="editing" key={current + id}>
          <h2>
            {id ? "Edit " + (tiles.find((t) => t.id === id)?.name ?? "") : "New listing"}
          </h2>
          <p>
            Nothing is compulsory. Fill in what you have and the page text is
            written for you. Only share
            contact details you have permission to publish, and never a home
            address.
          </p>
          {current === "adopt" ? (
            <CatForm cat={cats.find((c) => c.id === id)} />
          ) : (
            <CaseForm
              section={current}
              item={mine.find((c) => c.id === id)}
            />
          )}
          {id && (
            <Remove
              url={
                (current === "adopt" ? "/api/cats?id=" : "/api/cases?id=") +
                encodeURIComponent(id)
              }
              name={tiles.find((t) => t.id === id)?.name ?? "this listing"}
              back={"manage/" + current}
            />
          )}
        </div>
      )}
      <datalist id="areas">
        {Object.keys(areas).map((a) => (
          <option key={a} value={a} />
        ))}
      </datalist>
    </div>
  );
}
