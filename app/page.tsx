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
  Cat,
  guides,
  wish,
} from "./content";
import { memories, Timeline, Source } from "./timeline";
import { Portrait } from "./portrait";
import { Surgeries } from "./surgeries";
import { Editor } from "./editor";
import { Donate, Progress } from "./support";
const Catalog = React.createContext<{
  profiles: Cat[];
  editor: boolean;
  signedIn?: boolean;
  cloudflare?: boolean;
}>({
  profiles: [],
  editor: false,
});
function Logo() {
  return (
    <a className="logo" href="#home">
      <img alt="" src="/favicon.svg" />
      Billi Club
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
            ["happy", "Happy tails"],
            ["surgery", "Surgeries"],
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
            "View spay and neuter bills or help cover a surgery.",
          ],
          [
            "treatment",
            "Treatment funds",
            "See open appeals for veterinary care.",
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
  const arrows = (fn: (d: number) => void) => (
    <div className="arrows">
      {[-1, 1].map((d) => (
        <button
          key={d}
          aria-label={d === 1 ? "Next photo" : "Previous photo"}
          onClick={() => fn(d)}
        >
          {d === 1 ? <ChevronRight /> : <ChevronLeft />}
        </button>
      ))}
    </div>
  );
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
        {!all && arrows((d) => jump.current(active + d))}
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
        <div
          className="tailDots"
          role="group"
          aria-label="Happy tails slideshow"
        >
          <button
            aria-label={paused ? "Play Happy tails" : "Pause Happy tails"}
            onClick={() => pause(!paused)}
          >
            {paused ? (
              <Play size={14} fill="currentColor" />
            ) : (
              <Pause size={14} fill="currentColor" />
            )}
          </button>
          {gallery.map((id, i) => (
            <button
              key={id}
              className="tailDot"
              aria-label={"Show adopted cat " + (i + 1)}
              aria-pressed={active === i}
              onClick={() => jump.current(i)}
            />
          ))}
        </div>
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
            {arrows(cycle)}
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
function Listing({ kind }: { kind: string }) {
  const [place, set] = useState(""),
    [coords, loc] = useState<number[]>(),
    [msg, tell] = useState("");
  const regular = kind === "adopt",
    virtual = kind === "virtual";
  const group = React.useContext(Catalog).profiles.filter(
    (c) => c.status === kind || (virtual && c.status === "adopt"),
  );
  const shown = group.filter((c) =>
    coords
      ? c.coords && distance(coords, c.coords) <= 10
      : !place || place === c.location,
  );
  if (group.length === 1 && (regular || virtual))
    return <Portrait key={group[0].id} cat={group[0]} virtual={virtual} solo />;
  if (!group.length)
    return (
      <div className="wrap block split empty">
        <div>
          <h1>
            {regular
              ? "Welcome a cat"
              : virtual
                ? "Virtual adoption"
                : "Treatment funds"}
          </h1>
          <p>
            {regular
              ? "Adoption is completely free. No fee or donation is required. Tell us about your home and we’ll help you find a match in Delhi."
              : virtual
                ? "Virtual adoption is a sponsorship of ₹3,000 a month for meals, litter and daily care. Bringing a cat home is free. Email Shivam to find a match and arrange support."
                : "There are no open appeals right now. You can still help cover routine vet visits with a gift to the rescue."}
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
          ) : virtual ? (
            <a
              className="btn orange"
              href="mailto:catadoptdelhi@gmail.com?subject=Virtual%20adoption"
            >
              Ask about sponsorship
            </a>
          ) : (
            <a href="#donate" className="btn orange">
              Support the rescue
            </a>
          )}
        </div>
        <Photo id={regular ? 8 : virtual ? 2 : 5} />
      </div>
    );
  function near() {
    if (coords) {
      loc(undefined);
      return;
    }
    if (!navigator.geolocation) {
      tell("Select a neighbourhood instead. Location is unavailable.");
      return;
    }
    tell("Checking your location…");
    navigator.geolocation.getCurrentPosition(
      (p) => {
        loc([p.coords.latitude, p.coords.longitude]);
        set("");
        tell("");
      },
      () =>
        tell("We couldn’t get your location. Choose a neighbourhood instead."),
      { timeout: 9000 },
    );
  }
  return (
    <div className="wrap block">
      <Title
        title={
          regular
            ? "Adopt a cat"
            : virtual
              ? "Virtual adoption"
              : "Treatment fundraisers"
        }
      >
        {regular
          ? "Adoption is completely free. Pick a cat to see their photos, care details and who to contact."
          : virtual
            ? "Sponsor one cat for ₹3,000 a month. A foster family provides the home. You help with meals, litter and everyday care."
            : "Follow a rescue’s veterinary care and help cover the bill."}
      </Title>
      {virtual && <Instagram />}
      {regular && (
        <div className="filters">
          <select
            aria-label="Neighbourhood"
            value={place}
            onChange={(e) => {
              set(e.target.value);
              loc(undefined);
              tell("");
            }}
          >
            <option value="">All locations</option>
            {[...new Set(group.map((c) => c.location).filter(Boolean))].map(
              (v) => (
                <option key={v}>{v}</option>
              ),
            )}
          </select>
          {group.every((c) => c.coords) && (
            <button
              disabled={msg.startsWith("Checking")}
              className={"btn small " + (coords ? "dark" : "outline")}
              aria-pressed={!!coords}
              onClick={near}
            >
              <LocateFixed size={18} />
              Within 10 km
            </button>
          )}
          <a href="#process" className="under">
            How adoption works
          </a>
          <Instagram />
        </div>
      )}
      {msg && <p role="status">{msg}</p>}
      <div
        className={
          "grid routes " +
          (regular || virtual ? "roster " : "") +
          (group.length === 2 ? "pair" : "")
        }
      >
        {shown.map((c) => (
          <a href={(virtual ? "#sponsor/" : "#cat/") + c.id} key={c.id}>
            <div className={"cardImage " + c.id}>
              <Photo id={c.image} preview />
              {(regular || virtual) && c.images && c.images.length > 1 && (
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
              {coords && c.coords
                ? " · " + distance(coords, c.coords).toFixed(1) + " km"
                : ""}
            </p>
            {(regular || virtual) && (
              <span className="meetLink">
                {c.bondedPair
                  ? virtual
                    ? "Sponsor both kittens"
                    : "Meet both kittens"
                  : (virtual ? "Sponsor " : "Meet ") +
                    (c.kittenCount ? "the kittens" : c.name)}
              </span>
            )}
            {c.goal && <Progress cat={c} />}
          </a>
        ))}
      </div>
      {!shown.length && (
        <p>
          No matches right now.{" "}
          {regular && (
            <button
              className="under"
              onClick={() => {
                set("");
                loc(undefined);
              }}
            >
              Show all neighbourhoods
            </button>
          )}
        </p>
      )}
      {regular && <Steps />}
    </div>
  );
}
function Profile({ c }: { c: Cat }) {
  return (
    <div className="wrap block">
      <a className="back" href={"#" + c.status}>
        <ChevronLeft size={17} /> All fundraisers
      </a>
      <div className="split">
        <Photo id={c.image} />
        <div>
          <h1>{c.name}</h1>
          <p>{c.bio}</p>
          <dl>
            {Object.entries({
              Age: c.age,
              Sex: c.sex,
              Location: c.location,
              Vaccination: c.vaccinated,
              "Spay / neuter": c.surgery,
              Contact: c.contact,
            }).map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
          <Progress cat={c} />
          <a className="btn orange" href={"#donate/" + c.id}>
            Support treatment
          </a>
        </div>
      </div>
    </div>
  );
}
function Info({ route }: { route: string }) {
  const data: Record<string, [string, number, string, React.ReactNode]> = {
    about: [
      "About Billi Club",
      1,
      "I’m Shivam, an independent cat rescuer in Delhi. I’ve helped more than 500 cats through rescue, adoption and vaccination.",
      <>
        <p>
          I started Billi Club to help rescued cats find safe homes. If you
          can’t take a cat home, you can send food, sponsor a surgery or help
          with a vet bill.
        </p>
        <p>
          Billi Club is an individual rescue initiative. We don’t issue tax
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
          src="/sofa-cat.jpg"
          className="cat"
          alt="A calico cat resting on a brown sofa"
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
  const { profiles, editor, signedIn, cloudflare } = React.useContext(Catalog);
  const cat = profiles.find(
    (c) => c.id === id && c.status !== "adopted" && c.status !== "hidden",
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
    case "surgery":
      return <Surgeries />;
    case "records":
    case "manage":
      return editor ? (
        route === "records" ? (
          <Surgeries manage />
        ) : (
          <Editor profiles={profiles} />
        )
      ) : (
        <div className="wrap block">
          <h1>Manage cats</h1>
          <p>
            {signedIn
              ? "This account can’t manage listings. Switch to an authorised account."
              : "Sign in with your authorised account to manage cats and fundraisers."}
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
    case "treatment":
      return <Listing kind={route} />;
    case "sponsor":
      return cat && (cat.status === "adopt" || cat.status === "virtual") ? (
        <Portrait cat={cat} virtual />
      ) : (
        <Listing kind="virtual" />
      );
    case "cat":
      if (cat && (cat.status === "adopt" || cat.status === "virtual"))
        return <Portrait cat={cat} virtual={cat.status === "virtual"} />;
      return cat ? <Profile c={cat} /> : <Listing kind="adopt" />;
    case "process":
      return (
        <div className="wrap narrow block">
          <Steps />
        </div>
      );
    case "donate":
      return id && id !== "surgery" && !cat ? (
        <div className="wrap block">This appeal is unavailable.</div>
      ) : (
        <Donate cat={cat} surgery={id === "surgery"} />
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
          <Gallery />
        </>
      );
  }
}
export default function App() {
  const [catalog, update] = useState<{
    profiles: Cat[];
    editor: boolean;
    signedIn?: boolean;
    cloudflare?: boolean;
  } | null>(null);
  useEffect(() => {
    fetch("/api/cats")
      .then((r) => r.json())
      .then((data: any) => {
        if (Array.isArray(data.profiles)) update(data);
        else throw Error();
      })
      .catch(() => update({ profiles: [], editor: false }));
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
        <Catalog.Provider value={catalog || { profiles: [], editor: false }}>
          {!hash ||
          (!catalog &&
            (id ||
              ["manage", "records", "adopt", "virtual", "treatment"].includes(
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
            <a href="#manage">
              {catalog?.editor ? "Manage cats" : "Admin sign in"}
            </a>
          </div>
          <div>
            <a href="#adopt">Adopt & foster</a>
            <a href="#virtual">Virtual adoption</a>
            <a href="#happy">Happy tails</a>
          </div>
          <div>
            <a href="#options">Ways to help</a>
            <a href="#surgery">Surgery records</a>
            <a href="#supplies">Wishlist</a>
            <a href="#donate">Donate</a>
          </div>
          <div>
            <a href="#about">Our story</a>
            <a href="#care">Cat care</a>
            <a href="#contact">Contact us</a>
          </div>
        </div>
      </footer>
    </>
  );
}
