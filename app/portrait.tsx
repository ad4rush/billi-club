"use client";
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
  PawPrint,
} from "lucide-react";
import { Cat, form, thumbnail } from "./content";

export function Portrait({
  cat,
  virtual = false,
  solo = false,
}: {
  cat: Cat;
  virtual?: boolean;
  solo?: boolean;
}) {
  const images = cat.images?.length ? cat.images : [String(cat.image)];
  const [current, choose] = useState(0);
  const [expanded, expand] = useState(false);
  const viewer = useRef<HTMLDialogElement>(null),
    rail = useRef<HTMLDivElement>(null);
  const touch = useRef<number | null>(null);
  const multi = images.length > 1;

  const group = cat.bondedPair || !!cat.kittenCount;
  const subject = cat.bondedPair
    ? "both kittens"
    : cat.kittenCount
      ? "the kittens"
      : cat.name;
  const ig = cat.instagram?.replace(/^@/, "");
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
  const facts = Object.entries({
    Vaccinated: cat.vaccinated,
    Dewormed: cat.dewormed,
    "Spay / neuter": cat.surgery,
    "Litter trained": cat.litter,
  }).filter(([, v]) => v);
  return (
    <div className="wrap portrait">
      {!solo && (
        <a className="back" href={virtual ? "#virtual" : "#adopt"}>
          <ChevronLeft />
          All cats
        </a>
      )}
      <div className="meet">
        <div className="album">
          <div className={"stage " + cat.id} {...swipe}>
            <button
              className="openImage"
              aria-label={"Enlarge photo " + (current + 1)}
              onClick={() => zoom(current)}
            >
              <img
                key={images[current]}
                src={images[current]}
                alt={cat.name + " · photo " + (current + 1)}
              />
              <Expand size={19} />
            </button>
            {controls}
          </div>
          {multi && (
            <div className="thumbs" ref={rail}>
              {images.map((photo, i) => (
                <button
                  key={photo}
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
            {cat.bondedPair
              ? virtual
                ? "Virtual adoption · Bonded pair"
                : "Bonded pair · Adopt together"
              : virtual
                ? "Virtual adoption"
                : "Available for adoption"}
          </div>
          <h1>
            {virtual ? "Sponsor" : "Meet"}{" "}
            <em>
              {cat.bondedPair && cat.name === "Ginger kittens"
                ? "the ginger kittens"
                : cat.kittenCount
                  ? "the " + cat.name
                  : cat.name}
            </em>
          </h1>
          <div className="identity">
            {[
              cat.age,
              cat.bondedPair
                ? "2 kittens"
                : cat.kittenCount
                  ? cat.kittenCount + " kittens"
                  : cat.sex,
            ]
              .filter(Boolean)
              .join(" · ")}
            {cat.location && (
              <span>
                <MapPin size={17} />
                {cat.location}
              </span>
            )}
          </div>
          {cat.bio && <p>{cat.bio}</p>}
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
              <a className="btn orange" href={"#donate/" + cat.id}>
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
            <a href={"#cat/" + cat.id} className="other">
              Interested in bringing {subject} home?
            </a>
          ) : !virtual ? (
            <a href={"#sponsor/" + cat.id} className="other">
              Support {subject} through virtual adoption
            </a>
          ) : null}
        </div>
      </div>
      <div className="storyGrid">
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
        {cat.story && (
          <article>
            <h2>{cat.name}’s story</h2>
            {cat.story
              .split(/\n+/)
              .filter(Boolean)
              .map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            {cat.id === "ivy" && (
              <p>
                <em>— Shivam, Ivy’s rescuer</em>
              </p>
            )}
          </article>
        )}
        <section className="facts">
          <h2>What we know</h2>
          <dl>
            {[
              ...Object.entries({
                Location: cat.location,
                Age: cat.age,
                Sex: cat.sex,
              }),
              ...facts,
            ]
              .filter(([, v]) => v)
              .map(([label, value]) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
          </dl>
          {[
            [cat.contactName ?? "Shivam", cat.contact],
            [cat.secondName, cat.secondPhone],
          ].map(
            ([name, phone], i) =>
              phone && (
                <a
                  key={i}
                  className="contactLine"
                  href={
                    i === 0 && cat.whatsappOnly
                      ? "https://wa.me/" +
                        phone.replace(/\D/g, "") +
                        "?text=" +
                        encodeURIComponent(
                          "Hi, I’d like to ask about adopting " +
                            cat.name +
                            ".",
                        )
                      : "tel:" + phone.replace(/[^+0-9]/g, "")
                  }
                >
                  {i === 0 && cat.whatsappOnly ? (
                    <>
                      <MessageCircle size={17} /> WhatsApp only ·{" "}
                    </>
                  ) : (
                    <Phone size={17} />
                  )}
                  {name && name + " · "}
                  {phone}
                </a>
              ),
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
        </section>
      </div>
      {multi && (
        <section className="allPhotos">
          <h2>More of {subject}</h2>
          <div>
            {images.map((photo, i) => (
              <button
                key={photo}
                aria-label={"Enlarge gallery photo " + (i + 1)}
                onClick={() => zoom(i)}
              >
                <img loading="lazy" src={thumbnail(photo)} alt={cat.name} />
              </button>
            ))}
          </div>
        </section>
      )}
      {!virtual && (
        <a href="#process" className="under">
          How adoption works
        </a>
      )}
      <dialog
        ref={viewer}
        onClose={() => expand(false)}
        aria-label={cat.name + " photos"}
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
          {expanded && (
            <img src={images[current]} alt={cat.name} className="cat" />
          )}
          <div className="between">
            <strong>
              {cat.name} · {current + 1} / {images.length}
            </strong>
            <div className="arrows">{controls}</div>
          </div>
        </div>
      </dialog>
    </div>
  );
}
