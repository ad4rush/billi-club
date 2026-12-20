"use client";
import React, { useEffect, useRef, useState } from "react";
import {
  Heart,
  PawPrint,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Menu,
  X,
  Pause,
  Play,
  Mail,
  Phone,
  LocateFixed,
  House,
  Camera,
  Stethoscope,
  ShoppingBag,
  BookOpen,
  Plus,
} from "lucide-react";
import {
  thumbnail,
  form,
  photos,
  position,
  sponsored,
  Case,
  Cat,
  guides,
  wish,
} from "./content";
import { memories, Timeline, Source } from "./timeline";
import { Portrait } from "./portrait";
import { CaseList, CaseProfile } from "./cases";
import { Manage } from "./manage";
import { Donate } from "./support";
import {
  areaNames,
  areas,
  coordsFor,
  locationHelp,
  nearbyKm,
  nearest,
} from "./areas";
import { byLink, linkOf } from "./slug";
import { WhatsApp } from "./whatsapp";
type Listings = {
  profiles: Cat[];
  /** null when the records could not be loaded */
  cases: Case[] | null;
  editor: boolean;
  signedIn?: boolean;
  cloudflare?: boolean;
};
const nothing: Listings = { profiles: [], cases: null, editor: false };
const Catalog = React.createContext(nothing);
function Logo() {
  return (
    <a className="logo" href="#home">
      <img alt="" src="/favicon.svg" />
      Cat Adopt Delhi
    </a>
  );
}
function Header({ route }: { route: string }) {
  const [open, toggle] = useState(false);
  useEffect(() => {
    function clear() {
      toggle(false);
    }
    function out(e: Event) {
      if (!(e.target as HTMLElement).closest("header")) clear();
    }
    function esc(e: KeyboardEvent) {
      if (e.key === "Escape") clear();
    }
    window.addEventListener("pointerdown", out);
    window.addEventListener("keydown", esc);
    return () => {
      window.removeEventListener("pointerdown", out);
      window.removeEventListener("keydown", esc);
    };
  }, []);
  return (
    <header
      className={route === "home" ? "over" : ""}
      onClick={(e) => {
        if ((e.target as HTMLElement).closest("a")) {
          toggle(false);
        }
      }}
    >
      <div className="wrap bar">
        <Logo />
        <nav className={open ? "show" : ""}>
          {[
            ["adopt", "Adopt & foster"],
            ["treatment", "Treatment"],
            ["surgery", "Surgeries"],
            ["happy", "Happy tails"],
            ["options", "Ways to help"],
            ["about", "Our story"],
            ["care", "Cat care"],
          ].map(([id, label]) => (
            <a
              key={id}
              aria-current={route === id ? "page" : undefined}
              href={"#" + id}
            >
              {label}
            </a>
          ))}
        </nav>
        <a className="btn orange small" href="#donate">
          <Heart size={19} strokeWidth={2.5} /> Donate
        </a>
        <button
          aria-label="Menu"
          aria-expanded={open}
          className="hamburger"
          onClick={() => toggle(!open)}
        >
          {open ? <X /> : <Menu />}
        </button>
      </div>
    </header>
  );
}
function Instagram({ label = "" }: { label?: string }) {
  return (
    <a
      className="igProfile"
      href="https://www.instagram.com/catadoptdelhi/"
      aria-label="Follow @catadoptdelhi on Instagram"
      target="_blank"
      rel="noreferrer"
    >
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        stroke="currentColor"
        fill="none"
        strokeWidth="2"
        aria-hidden="true"
      >
        <rect x="3" y="3" width="18" height="18" rx="5" />
        <circle cx="12" cy="12" r="4.2" />
        <circle cx="17.5" cy="6.7" r="1.15" fill="currentColor" stroke="none" />
      </svg>
      {label}@catadoptdelhi
    </a>
  );
}
function Photo({
  id,
  preview = false,
  alt,
}: {
  id: number | string;
  preview?: boolean;
  alt?: string;
}) {
  const original = typeof id === "number" ? "/" + id + ".jpg" : id;
  return (
    <img
      className="cat"
      src={preview ? thumbnail(id) : original}
      alt={alt || (typeof id === "number" ? photos[id] : "Rescue cat")}
      style={
        typeof id === "number" ? { objectPosition: position[id] } : undefined
      }
      loading={preview ? "lazy" : "eager"}
      decoding="async"
    />
  );
}
const slides = [2, 3, 6];
function Hero() {
  const [current, show] = useState(0),
    [paused, pause] = useState(false);
  const touch = useRef(0);
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reduced.matches) pause(true);
  }, []);
  useEffect(() => {
    if (paused) return;
    const timer = setInterval(() => {
      if (!document.hidden) show((i) => (i + 1) % slides.length);
    }, 8500);
    return () => clearInterval(timer);
  }, [paused]);
  function choose(i: number) {
    show((i + slides.length) % slides.length);
    pause(true);
  }
  return (
    <section
      className="scene"
      aria-label="Adopted cats in their new homes"
      onTouchStart={(e) => (touch.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        const dx = e.changedTouches[0].clientX - touch.current;
        if (Math.abs(dx) > 70) choose(current + (dx > 0 ? -1 : 1));
      }}
    >
      {slides.map((id, i) => (
        <div
          className={"slide slide" + id + (current === i ? " now" : "")}
          key={id}
          aria-hidden={i !== current}
        >
          <img
            fetchPriority={i === 0 ? "high" : "low"}
            src={"/previews/hero-" + id + ".webp"}
            alt={photos[id]}
          />
        </div>
      ))}
      <div className="wrap sceneInner">
        <div className="message">
          <h1>
            Until they find
            <br />
            <em>a home.</em>
          </h1>
          <p>
            Help rescued cats in Delhi get the meals and vet care they need
            while they wait for a family.
          </p>
          <a className="btn gift" href="#donate">
            <Heart size={21} />
            Support a cat
          </a>
        </div>
        <div className="film">
          <div className="controls">
            <button
              className="pause"
              onClick={() => pause(!paused)}
              aria-label={paused ? "Play slideshow" : "Pause slideshow"}
            >
              {paused ? (
                <Play size={15} fill="currentColor" />
              ) : (
                <Pause size={15} fill="currentColor" />
              )}
            </button>
            {slides.map((id, i) => (
              <button
                aria-label={"Show photo " + (i + 1)}
                aria-pressed={i === current}
                className="track"
                key={id}
                onClick={() => choose(i)}
              >
                <span />
              </button>
            ))}
          </div>
          <a href="#happy" className="caption">
            <PawPrint size={18} /> Happily adopted
          </a>
        </div>
      </div>
    </section>
  );
}
function HomeStory() {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          el.classList.add("seen");
          io.disconnect();
        }
      },
      { threshold: 0.12 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <section ref={ref} className="wrap chapter">
      <div>
        <h2>
          Room for <em>one more?</em>
        </h2>
        <p>
          <strong>Adoption is completely free.</strong> You can also foster a
          cat while they wait for a family.
        </p>
      </div>
      <div className="actions">
        <a href="#adopt" className="btn dark">
          Adopt or foster
        </a>
        <a className="under" href="#options">
          Other ways to help
        </a>
      </div>
    </section>
  );
}
function Options() {
  return (
    <div className="wrap block narrow">
      <h1>Ways to help</h1>
      <div className="choices">
        {[
          [
            "donate",
            "Give once",
            "Give ₹250, ₹500, ₹1,000, ₹5,000 or an amount of your choice.",
          ],
          ["supplies", "Send supplies", "Pick food from the Amazon wishlist."],
          [
            "virtual",
            "Adopt virtually",
            "Sponsor a cat in foster care for ₹3,000 a month.",
          ],
          [
            "surgery",
            "Sponsor a surgery",
            "See surgery bills or help cover the next one.",
          ],
          [
            "treatment",
            "Help with treatment",
            "See the cats, dogs and other animals at the vet now.",
          ],
        ].map(([url, label, desc]) => (
          <a key={url} href={"#" + url}>
            <div>
              <h3>{label}</h3>
              <p>{desc}</p>
            </div>
            <ChevronRight />
          </a>
        ))}
      </div>
    </div>
  );
}

function usePhotoLoop(count: number, all: boolean) {
  const rail = useRef<HTMLDivElement>(null);
  const [active, select] = useState(0);
  const [paused, pause] = useState(false);
  const jump = useRef<(index: number) => void>(() => {});
  useEffect(() => {
    const el = rail.current;
    if (!el || all) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reduced.matches) pause(true);
    let step = 0,
      offset = 0,
      previous = 0,
      frame = 0,
      last = 0,
      resume = 0,
      pressing = false,
      visible = false;
    let slide: { start: number; delta: number; time: number } | null = null;
    const wrap = (v: number) => ((v % count) + count) % count;
    function draw() {
      if (!el || !step) return;
      offset = wrap(offset);
      el.scrollLeft = (count + offset) * step;
      previous = el.scrollLeft;
      select(Math.round(offset) % count);
    }
    function measure() {
      if (!el) return;
      step =
        (el.children[count].getBoundingClientRect().left -
          el.children[0].getBoundingClientRect().left) /
        count;
      draw();
    }
    function tick(now: number) {
      if (!el) return;
      const elapsed = Math.min(45, now - last);
      last = now;
      if (
        step &&
        !pressing &&
        !el.closest("section")?.querySelector("dialog[open]")
      ) {
        if (slide) {
          const t = Math.min(1, (now - slide.time) / 430);
          offset = slide.start + slide.delta * (1 - (1 - t) ** 3);
          if (t === 1) slide = null;
          draw();
        } else if (
          now > resume &&
          !el.matches(":has(:focus-visible)") &&
          el.dataset.paused !== "true"
        ) {
          offset += elapsed / 5500;
          draw();
        }
      }
      if (visible) frame = requestAnimationFrame(tick);
    }
    jump.current = (index) => {
      let delta = wrap(index - offset);
      if (delta > count / 2) delta -= count;
      resume = performance.now() + 2700;
      if (reduced.matches) {
        offset = index;
        draw();
      } else slide = { start: offset, delta, time: performance.now() };
    };
    const manual = () => {
      if (el.scrollLeft === previous || !step) return;
      offset = el.scrollLeft / step - count;
      slide = null;
      previous = el.scrollLeft;
      resume = performance.now() + 2500;
      select(Math.round(wrap(offset)) % count);
      if (offset < -count * 0.55 || offset > count * 1.35) draw();
    };
    const touch = () => {
      pressing = true;
      slide = null;
    };
    const end = () => {
      if (!pressing) return;
      pressing = false;
      resume = performance.now() + 1800;
    };
    const motion = () => pause(reduced.matches);
    const resize = new ResizeObserver(measure);
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      cancelAnimationFrame(frame);
      if (visible) {
        last = performance.now();
        frame = requestAnimationFrame(tick);
      }
    });
    measure();
    resize.observe(el);
    observer.observe(el);
    el.addEventListener("scroll", manual);
    el.addEventListener("pointerdown", touch);
    window.addEventListener("pointerup", end);
    window.addEventListener("pointercancel", end);
    reduced.addEventListener("change", motion);
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      observer.disconnect();
      el.removeEventListener("scroll", manual);
      el.removeEventListener("pointerdown", touch);
      window.removeEventListener("pointerup", end);
      window.removeEventListener("pointercancel", end);
      reduced.removeEventListener("change", motion);
    };
  }, [count, all]);
  return { rail, active, paused, pause, jump };
}

function Arrows({ move }: { move: (d: number) => void }) {
  return (
    <div className="arrows">
      {[-1, 1].map((d) => (
        <button
          key={d}
          aria-label={d === 1 ? "Next photo" : "Previous photo"}
          onClick={() => move(d)}
        >
          {d === 1 ? <ChevronRight /> : <ChevronLeft />}
        </button>
      ))}
    </div>
  );
}
function LoopControls({
  name,
  count,
  active,
  paused,
  pause,
  jump,
}: { name: string; count: number } & Omit<
  ReturnType<typeof usePhotoLoop>,
  "rail"
>) {
  return (
    <div className="tailDots" role="group" aria-label={name + " slideshow"}>
      <button
        aria-label={(paused ? "Play " : "Pause ") + name}
        onClick={() => pause(!paused)}
      >
        {paused ? (
          <Play size={14} fill="currentColor" />
        ) : (
          <Pause size={14} fill="currentColor" />
        )}
      </button>
      {Array.from({ length: count }, (_, i) => (
        <button
          key={i}
          className="tailDot"
          aria-label={"Show cat " + (i + 1)}
          aria-pressed={active % count === i}
          onClick={() => jump.current(i)}
        />
      ))}
    </div>
  );
}
/** The one list behind both the Adopt & foster page and the home page strip. */
const adoptable = (profiles: Cat[]) =>
  profiles.filter((c) => c.status === "adopt");
/** Adoptable cats on the home page, scrolling like Happy tails. */
function AdoptStrip() {
  const { profiles } = React.useContext(Catalog);
  const cats = adoptable(profiles);
  // A short list repeats so there is always enough to scroll.
  const still = cats.length < 2;
  const round = still
    ? cats
    : Array.from({ length: Math.ceil(6 / cats.length) }, () => cats).flat();
  const { rail, active, paused, pause, jump } = usePhotoLoop(
    round.length,
    still,
  );
  if (!cats.length) return null;
  return (
    <section className="wrap gallery adoptStrip">
      <div className="heading">
        <div>
          <h2>Looking for a home</h2>
          <p>Pick a cat to see their photos and who to contact.</p>
        </div>
        {!still && <Arrows move={(d) => jump.current(active + d)} />}
      </div>
      <div ref={rail} className="rail" data-paused={paused}>
        {(still ? round : [...round, ...round, ...round]).map((c, i) => {
          const copy =
            !still && (i < round.length || i >= round.length + cats.length);
          return (
            <a
              key={i}
              className="adoptCard"
              href={"#cat/" + linkOf(c)}
              tabIndex={copy ? -1 : undefined}
              aria-hidden={copy || undefined}
            >
              <div className={"cardImage " + c.id}>
                {c.image ? (
                  <Photo id={c.image} preview alt={c.name} />
                ) : (
                  <div className="noPhoto">
                    <PawPrint size={44} />
                  </div>
                )}
              </div>
              <h3>{c.name}</h3>
              <p>{[c.age, c.location].filter(Boolean).join(" · ")}</p>
            </a>
          );
        })}
      </div>
      {!still && (
        <LoopControls
          name="cats for adoption"
          count={cats.length}
          {...{ active, paused, pause, jump }}
        />
      )}
      <a className="under timelineLink" href="#adopt">
        See all cats for adoption
      </a>
    </section>
  );
}
function Gallery({ all = false }: { all?: boolean }) {
  const { profiles } = React.useContext(Catalog);
  const collection = React.useMemo(() => memories(profiles), [profiles]);
  const entries = all ? collection : collection.slice(0, 12);
  const gallery = entries.map((e) => e.image);
  function show(i: number) {
    set(i);
    open(true);
    dialog.current?.showModal();
  }
  const { rail, active, paused, pause, jump } = usePhotoLoop(
    gallery.length,
    all,
  );
  const dialog = useRef<HTMLDialogElement>(null);
  const [n, set] = useState(0);
  const [opened, open] = useState(false);
  const cycle = (d: number) => set((n + d + gallery.length) % gallery.length);
  return (
    <section className="wrap gallery">
      <div className="heading">
        <div>
          <h2>
            Happy tails <PawPrint className="paw" fill="currentColor" />
          </h2>
          <p>
            {all
              ? "These cats found homes. Photos are grouped by the month we shared them on Instagram."
              : "Meet some of the cats who’ve already found their people."}
          </p>
          <Instagram />
        </div>
        {!all && <Arrows move={(d) => jump.current(active + d)} />}
      </div>
      {all ? (
        <Timeline
          entries={entries}
          photo={(id, alt) => <Photo id={id} alt={alt} preview />}
          show={show}
        />
      ) : (
        <div ref={rail} className="rail" data-paused={paused}>
          {[...gallery, ...gallery, ...gallery].map((id, i) => (
            <button
              className="frame"
              key={i}
              tabIndex={Math.floor(i / gallery.length) === 1 ? 0 : -1}
              aria-hidden={
                Math.floor(i / gallery.length) !== 1 ? true : undefined
              }
              onClick={() => show(i % gallery.length)}
            >
              <Photo id={id} alt={entries[i % entries.length].alt} preview />
            </button>
          ))}
        </div>
      )}
      {!all && (
        <LoopControls
          name="Happy tails"
          count={gallery.length}
          {...{ active, paused, pause, jump }}
        />
      )}
      {!all && (
        <a className="under timelineLink" href="#happy">
          See the adoption timeline
        </a>
      )}
      <dialog
        ref={dialog}
        onClose={() => open(false)}
        aria-label="Adopted cat photos"
        onClick={(e) => {
          if (e.target === dialog.current) dialog.current.close();
        }}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") cycle(1);
          if (e.key === "ArrowLeft") cycle(-1);
        }}
      >
        <div className="viewer">
          <button
            className="close"
            aria-label="Close"
            onClick={() => dialog.current?.close()}
          >
            <X />
          </button>
          {opened && (
            <Photo id={gallery[n]} key={gallery[n]} alt={entries[n]?.alt} />
          )}
          {entries[n]?.happyStory && (
            <p className="sharedPhoto">{entries[n].happyStory}</p>
          )}
          {entries[n] && <Source entry={entries[n]} />}
          {[10, 11, 12, 13].includes(Number(gallery[n])) && (
            <p className="sharedPhoto">
              Shared with Shivam online. We don’t have more details about this
              cat.
            </p>
          )}
          <div className="between">
            <strong>
              Happily adopted · {n + 1} / {gallery.length}
            </strong>
            <Arrows move={cycle} />
          </div>
        </div>
      </dialog>
    </section>
  );
}
function Title({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="title">
      <h1>{title}</h1>
      <p>{children}</p>
    </div>
  );
}
function Apply({ foster = false, name = "" }) {
  return (
    <a
      className="btn orange"
      target="_blank"
      rel="noreferrer"
      href={form(foster, name)}
    >
      {foster ? <House /> : <PawPrint />}
      {foster ? "Apply to foster" : "Apply to adopt"}
    </a>
  );
}
function Steps() {
  return (
    <div className="steps">
      <h2>How adoption works</h2>
      <p>Adoption is completely free. No fee or donation is required.</p>
      <h3>Meet the cats</h3>
      <p>
        Check each profile for location, age and care needs. You can apply even
        if you haven’t picked a cat yet.
      </p>
      <h3>Tell Shivam about your home</h3>
      <p>
        The Cat Adopt Delhi form asks for contact details, who you live with,
        your experience with animals, plans for vet visits and what you’ll do
        when you travel or move.
      </p>
      <h3>Prepare for a match</h3>
      <p>
        Discuss a potential match with Shivam before arranging a handover.
        Confirm landlord permission, secure balconies and windows, and have a
        carrier, litter tray and food ready.
      </p>
      <div className="actions">
        <Apply />
        <Apply foster />
      </div>
    </div>
  );
}
function distance(a: number[], b: number[]) {
  const rad = Math.PI / 180;
  return (
    12742 *
    Math.asin(
      Math.sqrt(
        Math.sin(((a[0] - b[0]) * rad) / 2) ** 2 +
          Math.cos(a[0] * rad) *
            Math.cos(b[0] * rad) *
            Math.sin(((a[1] - b[1]) * rad) / 2) ** 2,
      ),
    )
  );
}
function VirtualLink() {
  return (
    <p className="virtualLink">
      Can’t bring a cat home?{" "}
      <a className="under" href="#virtual">
        Adopt one virtually
      </a>{" "}
      for ₹3,000 a month.
    </p>
  );
}
function Listing({ kind }: { kind: string }) {
  const [place, set] = useState(""),
    [coords, loc] = useState<number[]>(),
    [msg, tell] = useState("");
  const attempt = useRef(0);
  const regular = kind === "adopt",
    virtual = kind === "virtual";
  const { profiles } = React.useContext(Catalog);
  const group = virtual ? profiles.filter(sponsored) : adoptable(profiles);
  const away = (c: Cat) => {
    const centre = c.coords ?? coordsFor(c.location);
    return coords && centre ? distance(coords, centre) : Infinity;
  };
  const { cats: shown, close } = coords
    ? nearest(group, away)
    : { cats: group, close: true };
  const from = place || "you";
  const found = !coords
    ? ""
    : close
      ? shown.length +
        (shown.length === 1 ? " cat" : " cats") +
        " within " +
        nearbyKm +
        " km of " +
        from +
        "."
      : "No cats within " +
        nearbyKm +
        " km of " +
        from +
        (shown.length > 1
          ? " right now. These are the closest."
          : " right now. This is the closest.");
  const distanceText = (c: Cat) => {
    const km = away(c);
    if (km === Infinity) return "";
    return km < 2 ? "Nearby" : "About " + Math.round(km) + " km away";
  };
  if (group.length === 1)
    return (
      <>
        {regular && (
          <div className="wrap">
            <VirtualLink />
          </div>
        )}
        <Portrait key={group[0].id} cat={group[0]} virtual={virtual} solo />
      </>
    );
  if (!group.length)
    return (
      <div className="wrap block split empty">
        <div>
          <h1>
            {regular ? "Welcome a cat" : "Virtual adoption"}
          </h1>
          <p>
            {regular
              ? "Adoption is completely free. No fee or donation is required. Tell us about your home and we’ll help you find a match in Delhi."
              : "Virtual adoption is a sponsorship of ₹3,000 a month for meals, litter and daily care. Bringing a cat home is free. Email Shivam to find a match and arrange support."}
          </p>
          {regular ? (
            <>
              <div className="actions">
                <Apply />
                <Apply foster />
              </div>
              <a className="under more" href="#process">
                How adoption works
              </a>
            </>
          ) : (
            <a
              className="btn orange"
              href="mailto:catadoptdelhi@gmail.com?subject=Virtual%20adoption"
            >
              Ask about sponsorship
            </a>
          )}
        </div>
        <Photo id={regular ? 8 : 2} />
      </div>
    );
  function near() {
    const fail = (code: number) => tell(locationHelp(code, navigator.userAgent));
    if (!navigator.geolocation) return fail(2);
    set("");
    tell("Checking your location…");
    const mine = ++attempt.current;
    // Ignores a late answer once there is a result or an area has been chosen.
    const finish = (then: () => void) => {
      if (mine !== attempt.current) return;
      attempt.current++;
      clearTimeout(timer);
      then();
    };
    // Some in-app browsers never answer, so don't wait for them forever.
    const timer = setTimeout(() => finish(() => fail(3)), 30000);
    const ask = (precise: boolean) =>
      navigator.geolocation.getCurrentPosition(
        (p) =>
          finish(() => {
            loc([p.coords.latitude, p.coords.longitude]);
            tell("");
          }),
        (e) =>
          e.code === 1 || precise ? finish(() => fail(e.code)) : ask(true),
        { enableHighAccuracy: precise, timeout: 12000, maximumAge: 600000 },
      );
    ask(false);
  }
  return (
    <div className="wrap block">
      <Title title={regular ? "Adopt a cat" : "Virtual adoption"}>
        {regular
          ? "Adoption is completely free. Pick a cat to see their photos, care details and who to contact."
          : "Sponsor one cat for ₹3,000 a month. A foster family provides the home. You help with meals, litter and everyday care."}
      </Title>
      {regular && <VirtualLink />}
      {virtual && <Instagram />}
      {regular && (
        <div className="filters">
          {group.some((c) => c.coords ?? coordsFor(c.location)) && (
            <>
              <button
                disabled={msg.startsWith("Checking")}
                className={
                  "btn small " + (coords && !place ? "dark" : "outline")
                }
                aria-pressed={!!coords && !place}
                onClick={near}
              >
                <LocateFixed size={18} />
                Near me
              </button>
              <select
                aria-label="Your area"
                value={place}
                onChange={(e) => {
                  const area = e.target.value;
                  attempt.current++;
                  set(area);
                  loc(areas[area]);
                  tell("");
                }}
              >
                <option value="">
                  {place ? "All areas" : "Or choose your area"}
                </option>
                {areaNames.map((v) => (
                  <option key={v}>{v}</option>
                ))}
              </select>
            </>
          )}
          <a href="#process" className="under">
            How adoption works
          </a>
          <Instagram />
        </div>
      )}
      {(msg || found) && (
        <p role="status">
          {msg || found}{" "}
          {!msg && shown.length < group.length && (
            <button
              className="under"
              onClick={() => {
                set("");
                loc(undefined);
              }}
            >
              Show all {group.length} cats
            </button>
          )}
        </p>
      )}
      <div
        className={
          "grid routes roster" + (group.length === 2 ? " pair" : "")
        }
      >
        {shown.map((c) => (
          <a href={(virtual ? "#sponsor/" : "#cat/") + linkOf(c)} key={c.id}>
            <div className={"cardImage " + c.id}>
              <Photo id={c.image} preview />
              {c.images && c.images.length > 1 && (
                <span>
                  <Camera size={16} />
                  {c.images.length}
                  {c.video ? " + video" : ""}
                </span>
              )}
            </div>
            <h3>{c.name}</h3>
            <p>
              {[
                c.age,
                c.bondedPair
                  ? "Bonded pair"
                  : c.kittenCount
                    ? c.kittenCount + " kittens"
                    : c.sex,
              ]
                .filter(Boolean)
                .join(" · ")}
              {c.location && <span className="cardLocation">{c.location}</span>}
              {coords && distanceText(c)}
            </p>
            <span className="meetLink">
              {c.bondedPair
                ? virtual
                  ? "Sponsor both kittens"
                  : "Meet both kittens"
                : (virtual ? "Sponsor " : "Meet ") +
                  (c.kittenCount ? "the kittens" : c.name)}
            </span>
          </a>
        ))}
      </div>
      {regular && <Steps />}
    </div>
  );
}
function Info({ route }: { route: string }) {
  const data: Record<string, [string, number, string, React.ReactNode]> = {
    about: [
      "About Cat Adopt Delhi",
      1,
      "I’m Shivam, an independent cat rescuer in Delhi. I’ve helped more than 500 cats through rescue, adoption and vaccination.",
      <>
        <p>
          I started Cat Adopt Delhi to help rescued cats find safe homes. If you
          can’t take a cat home, you can send food, sponsor a surgery or help
          with a vet bill.
        </p>
        <p>
          Cat Adopt Delhi is an individual rescue initiative. We don’t issue tax
          exemption certificates.
        </p>
        <a href="#happy" className="btn dark">
          <Camera />
          Happy tails
        </a>
        <Instagram label="Follow " />
      </>,
    ],
    foster: [
      "Foster a cat",
      4,
      "A spare room can give a rescue a quiet place to recover while we look for a lasting home.",
      <>
        <p>
          Tell us how long you can foster, who shares your home and whether you
          have other pets. Before bringing a cat home, agree on food, medical
          costs and a plan for emergencies with Shivam.
        </p>
        <Apply foster />
      </>,
    ],
    supplies: [
      "Send supplies",
      6,
      "Send wet or dry cat food directly through Shivam’s Amazon India wishlist.",
      <>
        <p>
          Choose an item from the current list. At checkout, select the wishlist
          delivery address and check the recipient before paying.
        </p>
        <a className="btn orange" href={wish} target="_blank" rel="noreferrer">
          <ShoppingBag />
          Open Amazon wishlist
        </a>
      </>,
    ],
  };
  const [title, id, lead, rest] = data[route] || data.about;
  return (
    <div className="wrap block split">
      {route === "about" ? (
        <img
          src="/shivam.jpg"
          className="cat founder"
          alt="Shivam, who runs Cat Adopt Delhi"
        />
      ) : (
        <Photo id={id} />
      )}
      <div>
        <h1>{title}</h1>
        <p>{lead}</p>
        {rest}
      </div>
    </div>
  );
}
function Care() {
  return (
    <div className="wrap block narrow">
      <Title title="Cat care guides">
        Practical first steps for new carers. These guides can’t diagnose your
        cat. For urgent symptoms, contact a veterinarian immediately.
      </Title>
      {guides.map(([q, a, source, url]) => (
        <details key={q}>
          <summary>
            {q}
            <Plus />
          </summary>
          <p>{a}</p>
          <a className="under" target="_blank" rel="noreferrer" href={url}>
            {source}
          </a>
        </details>
      ))}
      <div className="actions">
        <a href="#surgery" className="btn dark">
          Sponsor a surgery
        </a>
      </div>
    </div>
  );
}
function Page({ route, id }: { route: string; id: string }) {
  const { profiles, cases, editor, signedIn, cloudflare } =
    React.useContext(Catalog);
  const item = byLink(cases ?? [], id);
  const cat = byLink(
    profiles.filter((c) => c.status !== "adopted" && c.status !== "hidden"),
    id,
  );
  switch (route) {
    case "contact":
      return (
        <div className="wrap block split empty">
          <div>
            <h1>Contact us</h1>
            <p>
              Get in touch with Shivam about adoption, fostering or supporting a
              cat.
            </p>
            <div className="mail">
              <a href="tel:+918448281925">
                <Phone />
                +91 84482 81925
              </a>
              <WhatsApp />
              <Instagram />
              <a href="mailto:catadoptdelhi@gmail.com">
                <Mail />
                catadoptdelhi@gmail.com
              </a>
            </div>
            <a href="#adopt" className="under">
              Adoption and foster applications
            </a>
          </div>
          <img
            src="/sofa-cat.jpg"
            className="cat"
            alt="A calico cat resting on a brown sofa"
          />
        </div>
      );
    case "options":
      return <Options />;
    case "treatment":
    case "surgery":
      return <CaseList section={route} cases={cases} />;
    case "case":
      return item ? (
        <CaseProfile item={item} />
      ) : (
        <CaseList section="treatment" cases={cases} />
      );
    case "manage":
      return editor && cases ? (
        <Manage tab={id} cats={profiles} cases={cases} />
      ) : (
        <div className="wrap block">
          <h1>Manage listings</h1>
          <p>
            {signedIn
              ? "This account can’t manage listings. Switch to an authorised account."
              : "Sign in with your authorised account to manage adoption, treatment and surgery listings."}
          </p>
          <div className="actions">
            <a
              target="_top"
              href={
                cloudflare
                  ? signedIn
                    ? "/cdn-cgi/access/logout"
                    : "/admin"
                  : signedIn
                    ? "/signout-with-chatgpt?return_to=%2F%3Fadmin%3D1"
                    : "/signin-with-chatgpt?return_to=%2F%3Fadmin%3D1"
              }
              className="btn orange"
            >
              {signedIn
                ? "Sign out"
                : cloudflare
                  ? "Sign in with Cloudflare Access"
                  : "Sign in with ChatGPT"}
            </a>
          </div>
        </div>
      );
    case "adopt":
    case "virtual":
      return <Listing kind={route} />;
    case "sponsor":
      return cat && sponsored(cat) ? (
        <Portrait cat={cat} virtual />
      ) : (
        <Listing kind="virtual" />
      );
    case "cat":
      return cat ? (
        <Portrait cat={cat} virtual={cat.status === "virtual"} />
      ) : (
        <Listing kind="adopt" />
      );
    case "process":
      return (
        <div className="wrap narrow block">
          <Steps />
        </div>
      );
    case "donate":
      if (!id || id === "surgery") return <Donate surgery={!!id} />;
      if (cat && sponsored(cat)) return <Donate cat={cat} surgery={false} />;
      if (item?.published && item.covered < item.total)
        return <Donate bill={item} surgery={false} />;
      return (
        <div className="wrap block narrow">
          <h1>This one is taken care of</h1>
          <p>This listing doesn’t need donations right now.</p>
          <div className="actions">
            <a className="btn orange" href="#donate">
              Help another animal
            </a>
          </div>
        </div>
      );
    case "happy":
      return <Gallery all />;
    case "care":
      return <Care />;
    case "supplies":
    case "about":
    case "foster":
      return <Info route={route} />;
    default:
      return (
        <>
          <Hero />
          <HomeStory />
          <AdoptStrip />
          <Gallery />
        </>
      );
  }
}
export default function App() {
  const [catalog, update] = useState<Listings | null>(null);
  useEffect(() => {
    const load = (url: string) =>
      fetch(url)
        .then((r) => (r.ok ? r.json() : null))
        .catch(() => null);
    Promise.all([load("/api/cats"), load("/api/cases")]).then(
      ([cats, cases]: any[]) =>
        update({
          ...nothing,
          ...(Array.isArray(cats?.profiles) ? cats : {}),
          cases: Array.isArray(cases) ? cases : null,
        }),
    );
  }, []);
  const [hash, set] = useState("");
  useEffect(() => {
    function change() {
      if (location.search === "?admin=1")
        history.replaceState(null, "", "/#manage");
      set(location.hash.slice(1) || "home");
      window.scrollTo(0, 0);
    }
    change();
    window.addEventListener("hashchange", change);
    return () => window.removeEventListener("hashchange", change);
  }, []);
  const [route, id] = hash.split("/");
  return (
    <>
      <Header route={route} />
      <main key={hash}>
        <Catalog.Provider value={catalog || nothing}>
          {!hash ||
          (!catalog &&
            (id ||
              ["manage", "adopt", "virtual", "treatment", "surgery"].includes(
                route,
              ))) ? (
            <div className="wrap block">Loading…</div>
          ) : (
            <Page route={route} id={id} />
          )}
        </Catalog.Provider>
      </main>
      <footer>
        <div className="wrap">
          <div>
            <Logo />
            <p>Independent cat rescue in Delhi</p>
            <Instagram />
            <WhatsApp className="igProfile" />
            <a href="#manage">
              {catalog?.editor ? "Manage listings" : "Admin sign in"}
            </a>
          </div>
          <div>
            <a href="#adopt">Adopt & foster</a>
            <a href="#virtual">Virtual adoption</a>
            <a href="#happy">Happy tails</a>
          </div>
          <div>
            <a href="#options">Ways to help</a>
            <a href="#treatment">Treatment</a>
            <a href="#surgery">Surgeries</a>
            <a href="#supplies">Wishlist</a>
            <a href="#donate">Donate</a>
          </div>
          <div>
            <a href="#about">Our story</a>
            <a href="#care">Cat care</a>
            <a href="#contact">Contact us</a>
          </div>
          <p className="credit">
            Made with{" "}
            <span role="img" aria-label="love">
              ❤️
            </span>{" "}
            by Adarsh
          </p>
        </div>
      </footer>
    </>
  );
}
