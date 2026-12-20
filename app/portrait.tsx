"use client";
import { linkOf } from "./slug";
import { useRef, useState, useEffect } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Heart,
  Phone,
  MessageCircle,
  MapPin,
  X,
  Expand,
  EyeOff,
  PawPrint,
} from "lucide-react";
import { Cat, form, thumbnail } from "./content";
import { WhatsApp, chatLink } from "./whatsapp";
import { catContacts, catIntro, catStory, shivam } from "./words";

/** The one profile layout behind adoption, treatment and surgery pages. */
export function ProfileView({
  id,
  name,
  subject,
  images,
  sensitive = [],
  back,
  kicker,
  heading,
  identity,
  location,
  intro,
  stories,
  facts,
  contacts,
  after,
}: {
  id: string;
  name: string;
  subject: string;
  images: string[];
  sensitive?: string[];
  back?: { href: string; label: string };
  kicker: string;
  heading: React.ReactNode;
  identity: (string | undefined)[];
  location?: string;
  intro: React.ReactNode;
  stories?: React.ReactNode;
  facts: Record<string, string | undefined>;
  contacts: React.ReactNode;
  after?: React.ReactNode;
}) {
  const [current, choose] = useState(0);
  const [expanded, expand] = useState(false);
  const viewer = useRef<HTMLDialogElement>(null),
    rail = useRef<HTMLDivElement>(null);
  const touch = useRef<number | null>(null);
  const multi = images.length > 1;

  const [shown, reveal] = useState(false);
  const covered = (photo: string) => !shown && sensitive.includes(photo);
  function cycle(step: number) {
    choose((i) => (i + step + images.length) % images.length);
  }
  function zoom(n: number) {
    choose(n);
    expand(true);
    viewer.current?.showModal();
  }
  const swipe = {
    onTouchStart: (e: React.TouchEvent) => {
      touch.current = e.touches[0].clientX;
    },
    onTouchEnd: (e: React.TouchEvent) => {
      if (touch.current === null) return;
      const dx = e.changedTouches[0].clientX - touch.current;
      if (Math.abs(dx) > 48) cycle(dx > 0 ? -1 : 1);
      touch.current = null;
    },
    onKeyDown: (e: React.KeyboardEvent) => {
      if (e.key === "ArrowRight") cycle(1);
      if (e.key === "ArrowLeft") cycle(-1);
    },
  };
  useEffect(() => {
    const r = rail.current,
      el = r?.children[current] as HTMLElement | undefined;
    if (el && r)
      r.scrollTo({
        left: el.offsetLeft - (r.clientWidth - el.offsetWidth) / 2,
        behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "auto"
          : "smooth",
      });
  }, [current]);
  const controls = multi && (
    <div className="pictureNav">
      <button aria-label="Previous photo" onClick={() => cycle(-1)}>
        <ChevronLeft />
      </button>
      <button aria-label="Next photo" onClick={() => cycle(1)}>
        <ChevronRight />
      </button>
    </div>
  );
  return (
    <div className="wrap portrait">
      {back && (
        <a className="back" href={back.href}>
          <ChevronLeft />
          {back.label}
        </a>
      )}
      <div className="meet">
        <div className="album">
          <div className={"stage " + id} {...swipe}>
            {!images.length ? (
              <div className="openImage noPhoto">
                <PawPrint size={64} aria-hidden />
                <p>No photo yet</p>
              </div>
            ) : covered(images[current]) ? (
              <button
                className="openImage veiled"
                onClick={() => reveal(true)}
              >
                <img key={images[current]} src={images[current]} alt="" />
                <span>
                  <EyeOff size={26} />
                  <b>Medical photo</b>
                  Shows a wound. Tap to view.
                </span>
              </button>
            ) : (
              <button
                className="openImage"
                aria-label={"Enlarge photo " + (current + 1)}
                onClick={() => zoom(current)}
              >
                <img
                  key={images[current]}
                  src={images[current]}
                  alt={name + " · photo " + (current + 1)}
                />
                <Expand size={19} />
              </button>
            )}
            {controls}
          </div>
          {multi && (
            <div className="thumbs" ref={rail}>
              {images.map((photo, i) => (
                <button
                  key={photo}
                  className={covered(photo) ? "veiled" : undefined}
                  aria-pressed={i === current}
                  aria-label={"Show photo " + (i + 1)}
                  onClick={() => choose(i)}
                >
                  <img src={thumbnail(photo)} alt="" />
                </button>
              ))}
            </div>
          )}
        </div>
        <div className="introduction">
          <div className="kicker">
            <PawPrint size={17} fill="currentColor" />
            {kicker}
          </div>
          <h1>{heading}</h1>
          <div className="identity">
            {identity.filter(Boolean).join(" · ")}
            {location && (
              <span>
                <MapPin size={17} />
                {location}
              </span>
            )}
          </div>
          {intro}
        </div>
      </div>
      <div className="storyGrid">
        {stories}
        <section className="facts">
          <h2>What we know</h2>
          <dl>
            {Object.entries(facts)
              .filter(([, v]) => v)
              .map(([label, value]) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
          </dl>
          {contacts}
        </section>
      </div>
      {multi && (
        <section className="allPhotos">
          <h2>More of {subject}</h2>
          <div>
            {images.map((photo, i) => (
              <button
                key={photo}
                className={covered(photo) ? "veiled" : undefined}
                aria-label={
                  covered(photo)
                    ? "Show medical photo"
                    : "Enlarge gallery photo " + (i + 1)
                }
                onClick={() => (covered(photo) ? reveal(true) : zoom(i))}
              >
                <img loading="lazy" src={thumbnail(photo)} alt={name} />
              </button>
            ))}
          </div>
        </section>
      )}
      {after}
      <dialog
        ref={viewer}
        onClose={() => expand(false)}
        aria-label={name + " photos"}
        onClick={(e) => {
          if (e.target === viewer.current) viewer.current.close();
        }}
        {...swipe}
      >
        <div className="viewer">
          <button
            className="close"
            aria-label="Close photos"
            onClick={() => viewer.current?.close()}
          >
            <X />
          </button>
          {expanded &&
            (covered(images[current]) ? (
              <button className="btn dark" onClick={() => reveal(true)}>
                <EyeOff size={18} /> Show medical photo
              </button>
            ) : (
              <img src={images[current]} alt={name} className="cat" />
            ))}
          <div className="between">
            <strong>
              {name} · {current + 1} / {images.length}
            </strong>
            <div className="arrows">{controls}</div>
          </div>
        </div>
      </dialog>
    </div>
  );
}

export function Story({ title, text }: { title: string; text: string }) {
  return (
    <article>
      <h2>{title}</h2>
      {text
        .split(/\n+/)
        .filter(Boolean)
        .map((p, i) => (
          <p key={i}>{p}</p>
        ))}
    </article>
  );
}

export function Portrait({
  cat,
  virtual = false,
  solo = false,
}: {
  cat: Cat;
  virtual?: boolean;
  solo?: boolean;
}) {
  const images = (
    cat.images?.length ? cat.images : [String(cat.image || "")]
  ).filter(Boolean);
  const group = cat.bondedPair || !!cat.kittenCount;
  const subject = cat.bondedPair
    ? "both kittens"
    : cat.kittenCount
      ? "the kittens"
      : cat.name;
  const ig = cat.instagram?.replace(/^@/, "");
  const contact = catContacts(cat);
  return (
    <ProfileView
      id={cat.id}
      name={cat.name}
      subject={subject}
      images={images}
      back={
        solo
          ? undefined
          : { href: virtual ? "#virtual" : "#adopt", label: "All cats" }
      }
      kicker={
        cat.bondedPair
          ? virtual
            ? "Virtual adoption · Bonded pair"
            : "Bonded pair · Adopt together"
          : virtual
            ? "Virtual adoption"
            : "Available for adoption"
      }
      heading={
        <>
          {virtual ? "Sponsor" : "Meet"}{" "}
          <em>
            {cat.bondedPair && cat.name === "Ginger kittens"
              ? "the ginger kittens"
              : /\bkittens$/i.test(cat.name)
                ? "the " + cat.name
                : cat.name}
          </em>
        </>
      }
      identity={[
        cat.age,
        cat.bondedPair
          ? "2 kittens"
          : cat.kittenCount
            ? cat.kittenCount + " kittens"
            : cat.sex,
      ]}
      location={cat.location}
      intro={
        <>
          <p>{cat.bio || catIntro(cat)}</p>
          {virtual && group ? (
            <p>
              <strong>₹3,000 for one month</strong> helps with food, litter and
              care for {subject} while they wait for a home.
            </p>
          ) : virtual ? (
            <p>
              <strong>₹3,000 covers one month</strong> of food, litter and daily
              care while {cat.name} waits for a home. You can renew each month.
            </p>
          ) : (
            <p>
              <strong>Adoption is free.</strong> No fee or donation is required.
            </p>
          )}
          <div className="actions">
            {virtual ? (
              <a className="btn orange" href={"#donate/" + linkOf(cat)}>
                <Heart />
                Give ₹3,000 for one month
              </a>
            ) : (
              <a
                className="btn orange"
                href={form(false, cat.name)}
                target="_blank"
                rel="noreferrer"
              >
                <Heart />
                {cat.bondedPair
                  ? "Apply to adopt both"
                  : cat.kittenCount
                    ? "Apply to adopt"
                    : "Apply to adopt " + cat.name}
              </a>
            )}
            {!virtual && (
              <a
                href={form(true, cat.name)}
                target="_blank"
                rel="noreferrer"
                className="under"
              >
                Apply to foster
              </a>
            )}
          </div>
          {virtual && cat.status === "adopt" ? (
            <a href={"#cat/" + linkOf(cat)} className="other">
              Interested in bringing {subject} home?
            </a>
          ) : null}
        </>
      }
      stories={
        <>
        {cat.video && (
          <article className="clip">
            <h2>Meet {cat.name} on video</h2>
            <video
              src={cat.video}
              autoPlay
              loop
              controls
              playsInline
              muted
              preload="auto"
              aria-label={cat.name + " being groomed by another cat"}
            />
          </article>
        )}
          <Story
            title={cat.story ? cat.name + "’s story" : "About " + cat.name}
            text={cat.story || catStory(cat)}
          />
        </>
      }
      facts={{
        Location: cat.location,
        Age: cat.age,
        Sex: cat.sex,
        Vaccinated: cat.vaccinated,
        Dewormed: cat.dewormed,
        "Spay / neuter": cat.surgery,
        "Litter trained": cat.litter,
      }}
      contacts={
        <>
          <p className="contactNote">{contact.note}</p>
          {contact.lines.map(({ name, phone, whatsapp }) => (
            <a
              key={phone}
              className="contactLine"
              href={
                whatsapp
                  ? chatLink(
                      phone,
                      "Hi, I’d like to ask about adopting " + cat.name + ".",
                    )
                  : "tel:" + phone.replace(/[^+0-9]/g, "")
              }
            >
              {whatsapp ? (
                <>
                  <MessageCircle size={17} /> WhatsApp only ·{" "}
                </>
              ) : (
                <Phone size={17} />
              )}
              {name && name + " · "}
              {phone}
            </a>
          ))}
          {contact.lines.some((l) => l.phone === shivam.phone && !l.whatsapp) && (
            <WhatsApp className="contactLine" about={cat.name} />
          )}
          {ig && (
            <a
              className="contactLine"
              target="_blank"
              rel="noreferrer"
              href={"https://www.instagram.com/" + ig + "/"}
            >
              Instagram · @{ig}
            </a>
          )}
        </>
      }
      after={
        !virtual && (
          <a href="#process" className="under">
            How adoption works
          </a>
        )
      }
    />
  );
}
