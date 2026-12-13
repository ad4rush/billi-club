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
  LocateFixed,
  House,
  Camera,
  Stethoscope,
  ShoppingBag,
  BookOpen,
  Plus,
} from "lucide-react";
import {
  form,
  photos,
  adoptedPhotos as archive,
  position,
  Cat,
  guides,
  wish,
} from "./content";
import { Editor } from "./editor";
import { Donate, Progress } from "./support";
const Catalog = React.createContext<{
  profiles: Cat[];
  editor: boolean;
  signedIn?: boolean;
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
            ["about", "Our story"],
            ["care", "Cat care"],
            ["contact", "Contact"],
          ].map(([id, label]) => (
            <a
              key={id}
              aria-current={route === id ? "page" : undefined}
              href={"#" + id}
            >
              {label}
            </a>
          ))}
          {open && <a href="#options">Ways to help</a>}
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
function Photo({ id }: { id: number | string }) {
  if (typeof id === "string")
    return <img className="cat" src={id} alt="Rescue cat" />;
  return (
    <img
      className="cat"
      src={"/" + id + ".jpg"}
      alt={photos[id]}
      style={{ objectPosition: position[id] }}
    />
  );
}
const slides = [6, 7, 1];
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
            src={"/" + id + ".jpg"}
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
          A quiet corner can be a temporary home. A lap on the sofa could be a
          permanent one.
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
            "Choose an amount for meals, litter and vet visits.",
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
            "Cover one spay or neuter for ₹4,500.",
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

function Gallery({ all = false }: { all?: boolean }) {
  const gallery = [
    ...React.useContext(Catalog)
      .profiles.filter((p) => p.status === "adopted")
      .map((p) => p.image),
    ...archive,
  ];
  const rail = useRef<HTMLDivElement>(null),
    dialog = useRef<HTMLDialogElement>(null);
  const [n, set] = useState(0);
  function move(dir: number) {
    const el = rail.current!;
    const step =
      (el.children[1] as HTMLElement).offsetLeft -
      (el.children[0] as HTMLElement).offsetLeft;
    el.scrollTo({
      left:
        dir === 1 && el.scrollLeft + el.clientWidth >= el.scrollWidth - 2
          ? 0
          : dir === -1 && el.scrollLeft <= 1
            ? el.scrollWidth
            : el.scrollLeft + dir * step,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "auto"
        : "smooth",
    });
  }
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
          <p>Meet some of the cats who’ve already found their people.</p>
        </div>
        {!all && arrows(move)}
      </div>
      <div ref={rail} className={all ? "grid" : "rail"}>
        {gallery.map((id, i) => (
          <button
            className="frame"
            key={id}
            onClick={() => {
              set(i);
              dialog.current?.showModal();
            }}
          >
            <Photo id={id} />
          </button>
        ))}
      </div>
      <dialog
        ref={dialog}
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
          <Photo id={gallery[n]} />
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
  const real = React.useContext(Catalog).profiles.filter(
    (c) => c.status === kind,
  );
  const group = real,
    shown = group.filter((c) =>
      coords
        ? distance(coords, c.coords) <= 10
        : !place || place === c.location,
    );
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
              ? "Tell us about your home and we’ll help you find a match in Delhi. Choose adoption for a permanent home or foster while a cat waits for one."
              : virtual
                ? "₹3,000 a month helps a foster family cover meals, litter and daily care for one cat. Email Shivam to find a match and arrange support."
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
          ? "Explore cats by neighbourhood or apply for help finding a match."
          : virtual
            ? "Sponsor one cat for ₹3,000 a month. A foster family provides the home. You help with meals, litter and everyday care."
            : "Follow a rescue’s veterinary care and help cover the bill."}
      </Title>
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
            <option value="">All of Delhi</option>
            {[...new Set(group.map((c) => c.location))].map((v) => (
              <option key={v}>{v}</option>
            ))}
          </select>
          <button
            disabled={msg.startsWith("Checking")}
            className={"btn small " + (coords ? "dark" : "outline")}
            aria-pressed={!!coords}
            onClick={near}
          >
            <LocateFixed size={18} />
            Within 10 km
          </button>
          <Apply />
        </div>
      )}
      {msg && <p role="status">{msg}</p>}
      <div className="grid routes">
        {shown.map((c) => (
          <a href={"#cat/" + c.id} key={c.id}>
            <Photo id={c.image} />
            <h3>{c.name}</h3>
            <p>
              {c.age} · {c.sex} · {c.location}
              {coords
                ? " · " + distance(coords, c.coords).toFixed(1) + " km"
                : ""}
            </p>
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
  const normal = c.status === "adopt";
  return (
    <div className="wrap block">
      <a className="back" href={"#" + c.status}>
        <ChevronLeft size={17} /> All{" "}
        {normal ? "cats" : c.goal ? "fundraisers" : "sponsorships"}
      </a>
      <div className="split">
        <Photo id={c.image} />
        <div>
          <h1>{c.name}</h1>
          <p>{c.bio}</p>
          {c.sample && (
            <p className="notice">
              Sample profile · The cat pictured has already been adopted.
            </p>
          )}
          <dl>
            {Object.entries({
              Age: c.age,
              Sex: c.sex,
              Location: c.location + ", Delhi",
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
          {normal ? (
            <div className="actions">
              <Apply name={c.sample ? "" : c.name} />
              <Apply foster name={c.sample ? "" : c.name} />
            </div>
          ) : (
            <>
              {c.goal ? <Progress cat={c} /> : <h3>₹3,000 per month</h3>}
              <a className="btn orange" href={"#donate/" + c.id}>
                {c.sample ? "Preview " : ""}
                {c.goal ? "treatment donation" : "sponsorship"}
              </a>
            </>
          )}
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
      "I’m Shivam, an independent cat rescuer in Delhi. I help cats get treatment, find temporary care and move into permanent homes.",
      <>
        <p>
          I started Billi Club to bring those pieces together. If you can’t take
          a cat home, you can send food, sponsor a surgery or help with a vet
          bill.
        </p>
        <p>
          Billi Club is an individual rescue initiative. We don’t issue tax
          exemption certificates.
        </p>
        <a href="#happy" className="btn dark">
          <Camera />
          Happy tails
        </a>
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
    surgery: [
      "Sponsor a spay or neuter",
      5,
      "₹4,500 sponsors one cat’s surgery through our animal birth control work in Delhi.",
      <>
        <p>
          Spaying and neutering help prevent unplanned litters. Shivam works
          with a veterinarian to arrange each procedure.
        </p>
        <a href="#donate/surgery" className="btn orange">
          <Heart />
          Sponsor for ₹4,500
        </a>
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
      <Photo id={id} />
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
  const { profiles, editor, signedIn } = React.useContext(Catalog);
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
              For adoptions, fostering or questions about a gift, email Shivam
              in Delhi.
            </p>
            <div className="mail">
              <a href="mailto:catadoptdelhi@gmail.com">
                <Mail />
                catadoptdelhi@gmail.com
              </a>
            </div>
            <a href="#adopt" className="under">
              Adoption and foster applications
            </a>
          </div>
          <Photo id={3} />
        </div>
      );
    case "options":
      return <Options />;
    case "manage":
      return editor ? (
        <Editor profiles={profiles} />
      ) : (
        <div className="wrap block">
          <h1>Manage cats</h1>
          <p>
            {signedIn
              ? "This account can’t manage listings. Switch to an authorised account."
              : "Sign in with your authorised ChatGPT account to manage cats and fundraisers."}
          </p>
          <div className="actions">
            <a
              target="_top"
              href={
                signedIn
                  ? "/signout-with-chatgpt?return_to=%2F%3Fadmin%3D1"
                  : "/signin-with-chatgpt?return_to=%2F%3Fadmin%3D1"
              }
              className="btn orange"
            >
              {signedIn ? "Sign out" : "Sign in with ChatGPT"}
            </a>
          </div>
        </div>
      );
    case "adopt":
    case "virtual":
    case "treatment":
      return <Listing kind={route} />;
    case "cat":
      return cat ? <Profile c={cat} /> : <Listing kind="adopt" />;
    case "process":
      return (
        <div className="wrap narrow block">
          <Steps />
        </div>
      );
    case "donate":
      return id && id !== "surgery" && (!cat || cat.status === "adopt") ? (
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
    case "surgery":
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
  const [hash, set] = useState("home");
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
          {!catalog && (id || route === "manage") ? (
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
