"use client";
import { useEffect, useState } from "react";
import { Check, Heart, ReceiptText, PawPrint } from "lucide-react";
import { UPI, money } from "./support";
import { surgerySponsorship } from "./content";
import { compress } from "./editor";

type Entry = {
  id: string;
  cat: string;
  performed: string;
  procedure_type: string;
  total: number;
  covered: number;
  photo: string | null;
  preview: string | null;
  bill: string | null;
  share_bill: number;
  published: number;
  edited: number;
};
function dateOf(value: string) {
  const full = value.length === 10;
  return new Date(
    (full ? value : value + "-01") + "T12:00:00Z",
  ).toLocaleDateString("en-IN", {
    day: full ? "numeric" : undefined,
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}
function title(row: Entry) {
  return row.cat + (row.id.length < 10 ? " · Bill " + row.id : "");
}
function RecordCard({ row }: { row: Entry }) {
  const due = row.total - row.covered;
  const [giving, give] = useState(false);
  const [amount, set] = useState(String(due));
  return (
    <article className="billRow">
      {row.photo && row.preview ? (
        <a href={row.photo} target="_blank" rel="noreferrer">
          <img
            className="patient"
            loading="lazy"
            decoding="async"
            src={row.preview}
            alt={row.cat}
          />
        </a>
      ) : (
        <div className="patient">
          <PawPrint size={34} />
        </div>
      )}
      <div className="billBody">
        <div className="billTop">
          <div>
            <time dateTime={row.performed}>{dateOf(row.performed)}</time>
            <h3>{title(row)}</h3>
          </div>
          <span className={due ? "openBill" : "paidBill"}>
            {due ? (
              money(due) + " needed"
            ) : (
              <>
                <Check size={17} /> Fully covered
              </>
            )}
          </span>
        </div>
        <p>
          {row.procedure_type} · {money(row.total)} total
          {due > 0 && row.covered > 0
            ? " · " + money(row.covered) + " covered"
            : ""}
        </p>
        <div className="billActions">
          {!!due && (
            <button
              className="btn orange small"
              onClick={() => give(!giving)}
              aria-expanded={giving}
            >
              <Heart size={17} /> Help with this bill
            </button>
          )}
          {row.bill && (
            <a
              className="under"
              href={row.bill}
              target="_blank"
              rel="noreferrer"
            >
              <ReceiptText size={17} /> View bill
            </a>
          )}
        </div>
        {giving && (
          <div className="checkout">
            <label>
              Amount in rupees
              <input
                type="text"
                inputMode="numeric"
                value={amount}
                onChange={(e) => {
                  if (/^\d{0,7}$/.test(e.target.value)) set(e.target.value);
                }}
              />
            </label>
            {Number(amount) > 0 && Number(amount) <= due ? (
              <UPI
                key={amount}
                total={Number(amount)}
                purpose={"Surgery " + row.id.slice(0, 8)}
              />
            ) : (
              <p>Choose an amount between ₹1 and {money(due)}.</p>
            )}
            <p>Shivam updates the balance after checking each payment.</p>
          </div>
        )}
      </div>
    </article>
  );
}
export function Surgeries({ manage = false }: { manage?: boolean }) {
  const [rows, set] = useState<Entry[]>();
  const [failed, fail] = useState(false);
  const [id, pick] = useState("");
  const [busy, wait] = useState(false);
  const [msg, say] = useState("");
  const selected = rows?.find((r) => r.id === id);
  const endpoint = "/api/surgeries" + (manage ? "?manage=1" : "");
  useEffect(() => {
    let live = true;
    async function load() {
      try {
        const res = await fetch(endpoint);
        if (!res.ok) throw Error();
        const data = (await res.json()) as Entry[];
        if (live) {
          set(data);
          fail(false);
        }
      } catch {
        if (live) fail(true);
      }
    }
    load();
    if (!manage) window.addEventListener("focus", load);
    return () => {
      live = false;
      window.removeEventListener("focus", load);
    };
  }, [endpoint, manage]);
  async function save(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    wait(true);
    say("");
    try {
      const data = new FormData(e.currentTarget);
      data.set("id", id);
      data.set("edited", String(selected?.edited || 0));
      if (Number(data.get("covered")) > Number(data.get("total")))
        return say("The amount covered can’t exceed the bill.");
      for (const field of ["photo", "bill"]) {
        const file = data.get(field);
        if (file instanceof File && file.size) {
          data.set(field, await compress(file), field + ".jpg");
          if (field === "photo") {
            data.set("preview", await compress(file, "square"), "preview.jpg");
          }
        }
      }
      const res = await fetch(endpoint, { method: "POST", body: data });
      if (res.status === 409)
        return say("This record has changed. Reload before editing it again.");
      if (!res.ok) throw Error();
      location.reload();
    } catch {
      say(
        "Couldn’t save this record. Check the date, amounts and photos and try again.",
      );
    } finally {
      wait(false);
    }
  }
  const body = failed ? (
    <p role="alert">Couldn’t load surgery records. Please reload the page.</p>
  ) : !rows ? (
    <p>Loading records…</p>
  ) : null;
  if (manage)
    return (
      <div className="wrap narrow block manage ledger">
        <a className="back" href="#manage">
          Manage cats
        </a>
        <h1>Surgery records</h1>
        <a href="#surgery" className="under">
          View public records
        </a>
        {body || (
          <>
            <label>
              Record
              <select
                value={id}
                disabled={busy}
                onChange={(e) => {
                  pick(e.target.value);
                  say("");
                }}
              >
                <option value="">Add a surgery</option>
                {rows!.map((r) => (
                  <option key={r.id} value={r.id}>
                    {title(r)} · {dateOf(r.performed)} ·{" "}
                    {!r.published
                      ? "Draft"
                      : r.covered === r.total
                        ? "Covered"
                        : "Open"}
                  </option>
                ))}
              </select>
            </label>
            <form key={id} onSubmit={save}>
              <label>
                Cat’s name or description
                <input
                  required
                  maxLength={80}
                  name="cat"
                  defaultValue={selected?.cat}
                />
              </label>
              <label>
                Surgery or bill date
                <input
                  required
                  type={selected?.performed.length === 7 ? "text" : "date"}
                  name="performed"
                  defaultValue={selected?.performed}
                />
              </label>
              <label>
                Procedure
                <select
                  name="procedure_type"
                  defaultValue={selected?.procedure_type}
                >
                  <option>Sterilization</option>
                  <option>Spay</option>
                  <option>Neuter</option>
                </select>
              </label>
              <label>
                Bill total (₹)
                <input
                  required
                  type="number"
                  min="1"
                  max="1000000"
                  name="total"
                  defaultValue={selected?.total}
                />
              </label>
              <label>
                Amount covered (₹)
                <input
                  required
                  type="number"
                  min="0"
                  max="1000000"
                  name="covered"
                  defaultValue={selected?.covered ?? 0}
                />
              </label>
              <p>
                Enter confirmed gifts only. When the full amount is covered the
                donation button disappears.
              </p>
              {(["photo", "bill"] as const).map((field) => (
                <div key={field}>
                  <label>
                    {field === "photo" ? "Cat photo" : "Bill image"}
                    <input type="file" name={field} accept="image/*" />
                  </label>
                  {selected?.[field] && (
                    <>
                      <a
                        className="under"
                        target="_blank"
                        rel="noreferrer"
                        href={selected[field]}
                      >
                        View current {field}
                      </a>
                      <label className="check">
                        <input type="checkbox" name={"remove_" + field} />{" "}
                        Remove {field}
                      </label>
                    </>
                  )}
                </div>
              ))}
              <label className="check">
                <input
                  name="share_bill"
                  type="checkbox"
                  defaultChecked={!!selected?.share_bill}
                />{" "}
                Share bill publicly. Remove private details, signatures and
                payment codes first.
              </label>
              <label className="check">
                <input
                  name="published"
                  type="checkbox"
                  defaultChecked={!!selected?.published}
                />{" "}
                Publish this record and cat photo
              </label>
              <button className="btn dark" disabled={busy}>
                {busy ? "Saving…" : "Save record"}
              </button>
              {msg && <p role="alert">{msg}</p>}
            </form>
          </>
        )}
      </div>
    );
  const remaining = rows?.reduce((n, r) => n + r.total - r.covered, 0);
  return (
    <div className="wrap narrow block ledger">
      <a className="back" href="#options">
        Ways to help
      </a>
      <h1>Spay &amp; neuter</h1>
      <p className="intro">
        See which cats have had surgery, what the vet charged and which bills
        still need help.
      </p>
      {body || (
        <>
          <div className="ledgerStats">
            <div>
              <strong>{rows!.length}</strong>Surgeries recorded
            </div>
            <div>
              <strong>{money(rows!.reduce((n, r) => n + r.covered, 0))}</strong>
              Covered
            </div>
            <div>
              <strong>{money(remaining!)}</strong>
              {remaining === 0 ? "Outstanding" : "Still needed"}
              {remaining === 0 && (
                <a className="nextSurgeryLink" href="#donate/surgery">
                  Sponsor the next surgery
                </a>
              )}
            </div>
          </div>
          {rows!.map((row) => (
            <RecordCard key={row.id + "-" + row.edited} row={row} />
          ))}
        </>
      )}
      <div className="futureFund">
        <h3>Sponsor the next surgery</h3>
        <p>
          {money(surgerySponsorship)} helps cover a future spay or neuter. The
          final bill can vary.
        </p>
        <a className="btn dark small" href="#donate/surgery">
          Sponsor for {money(surgerySponsorship)}
        </a>
      </div>
    </div>
  );
}
