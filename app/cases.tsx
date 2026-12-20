"use client";
import { linkOf } from "./slug";
import { Camera, Check, Heart, PawPrint, Phone, ReceiptText } from "lucide-react";
import {
  type Case,
  type Section,
  surgerySponsorship,
  thumbnail,
} from "./content";
import { ProfileView, Story } from "./portrait";
import { Funding, money } from "./support";
import { WhatsApp } from "./whatsapp";
import { caseIntro, caseNote, caseStory, dateOf, shivam } from "./words";

const copy = {
  treatment: {
    title: "Treatment",
    back: "All treatments",
    kicker: "Vet treatment",
    stat: "Animals treated",
    lead: "Shivam helps cats, dogs and any other animal that needs a vet. See who is being treated, what the clinic charged and what’s still needed.",
  },
  surgery: {
    title: "Surgeries",
    back: "All surgeries",
    kicker: "Surgery",
    stat: "Surgeries recorded",
    lead: "See which animals have had surgery, what the vet charged and which bills still need help.",
  },
};
const animals = { cat: "Cat", dog: "Dog", other: "" };
const due = (c: Case) => c.total - c.covered;

function Balance({ item }: { item: Case }) {
  if (!item.total) return null;
  return due(item) ? (
    <span className="openBill">{money(due(item))} needed</span>
  ) : (
    <span className="paidBill">
      <Check size={17} /> Fully covered
    </span>
  );
}
/** Bills are only ever a link. They never appear among the photos. */
function BillLink({ item: { bills } }: { item: Case }) {
  if (!bills.length) return null;
  if (bills.length === 1)
    return (
      <a className="billLink" href={bills[0]} target="_blank" rel="noreferrer">
        <ReceiptText size={17} /> View bill
      </a>
    );
  return (
    <details className="billList">
      <summary className="billLink">
        <ReceiptText size={17} /> View {bills.length} bills
      </summary>
      <div>
        {bills.map((url, i) => (
          <a key={url} href={url} target="_blank" rel="noreferrer">
            Bill {i + 1}
          </a>
        ))}
      </div>
    </details>
  );
}
export function CaseList({
  section,
  cases,
}: {
  section: Section;
  cases: Case[] | null;
}) {
  const text = copy[section];
  const rows = cases?.filter((c) => c.section === section && c.published);
  const sum = (pick: (c: Case) => number) =>
    (rows ?? []).reduce((n, c) => n + pick(c), 0);
  const needed = sum(due);
  return (
    <div className="wrap block">
      <div className="title">
        <h1>{text.title}</h1>
        <p>{text.lead}</p>
      </div>
      {!rows ? (
        <p role="alert">Couldn’t load these records. Please reload the page.</p>
      ) : (
        <>
          <div className="ledgerStats">
            <div>
              <strong>{rows.length}</strong>
              {text.stat}
            </div>
            <div>
              <strong>{money(sum((c) => c.covered))}</strong>Covered
            </div>
            <div>
              <strong>{money(needed)}</strong>
              {needed ? "Still needed" : "Outstanding"}
              {section === "surgery" && !needed && (
                <a className="nextSurgeryLink" href="#donate/surgery">
                  Sponsor the next surgery
                </a>
              )}
            </div>
          </div>
          <div className="grid routes roster">
            {rows.map((c) => (
              <article key={c.id}>
                <a href={"#case/" + linkOf(c)}>
                  <div className="cardImage">
                    {c.images[0] ? (
                      <img
                        className="cat"
                        src={thumbnail(c.images[0])}
                        alt={c.name}
                        loading="lazy"
                        decoding="async"
                      />
                    ) : (
                      <div className="noPhoto">
                        <PawPrint size={54} />
                      </div>
                    )}
                    {c.images.length > 1 && (
                      <span>
                        <Camera size={16} />
                        {c.images.length}
                      </span>
                    )}
                  </div>
                  <h3>{c.name}</h3>
                  <p>
                    {[animals[c.animal], c.condition, c.progress]
                      .filter(Boolean)
                      .join(" · ")}
                    {(c.area || c.date) && (
                      <span className="cardLocation">
                        {[c.area, dateOf(c.date)].filter(Boolean).join(" · ")}
                      </span>
                    )}
                  </p>
                  <Balance item={c} />
                  <span className="meetLink">See full details</span>
                </a>
                <BillLink item={c} />
              </article>
            ))}
          </div>
          {!rows.length && <p>No records yet.</p>}
        </>
      )}
      <div className="futureFund">
        {section === "surgery" ? (
          <>
            <h3>Sponsor the next surgery</h3>
            <p>
              {money(surgerySponsorship)} helps cover a future spay or neuter.
              The final bill can vary.
            </p>
            <a className="btn dark small" href="#donate/surgery">
              Sponsor for {money(surgerySponsorship)}
            </a>
          </>
        ) : (
          <>
            <h3>Help the next animal</h3>
            <p>A gift of any size goes towards medicine and vet visits.</p>
            <a className="btn dark small" href="#donate">
              Give any amount
            </a>
          </>
        )}
      </div>
    </div>
  );
}
export function CaseProfile({ item }: { item: Case }) {
  const text = copy[item.section];
  const left = due(item);
  return (
    <ProfileView
      id={item.id}
      name={item.name}
      subject={item.name}
      images={item.images}
      sensitive={item.sensitive}
      back={{ href: "#" + item.section, label: text.back }}
      kicker={[text.kicker, item.progress].filter(Boolean).join(" · ")}
      heading={
        <>
          {left ? "Help" : "Meet"} <em>{item.name}</em>
        </>
      }
      identity={[animals[item.animal], item.sex, item.age]}
      location={item.area}
      intro={
        <>
          <p>{item.bio || caseIntro(item)}</p>
          <Funding item={item} />
          <div className="actions">
            {left > 0 && (
              <a className="btn orange" href={"#donate/" + linkOf(item)}>
                <Heart />
                Help with {money(left)}
              </a>
            )}
            {!left && <Balance item={item} />}
            <BillLink item={item} />
          </div>
        </>
      }
      stories={
        <Story
          title={item.story ? item.name + "’s story" : "About " + item.name}
          text={item.story || caseStory(item)}
        />
      }
      facts={{
        [item.section === "surgery" ? "Surgery" : "Condition"]: item.condition,
        Progress: item.progress,
        Clinic: item.clinic,
        [item.section === "surgery" ? "Surgery or bill date" : "Bill date"]:
          dateOf(item.date),
        "Area found": item.area,
        Age: item.age,
        Sex: item.sex,
        "Total bill": item.total ? money(item.total) : "",
        "Still needed": left ? money(left) : "",
      }}
      contacts={
        <>
          <p className="contactNote">{caseNote(item)}</p>
          <a
            className="contactLine"
            href={"tel:" + shivam.phone.replace(/ /g, "")}
          >
            <Phone size={17} /> {shivam.name} · {shivam.phone}
          </a>
          <WhatsApp className="contactLine" about={item.name} />
        </>
      }
    />
  );
}
