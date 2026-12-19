"use client";
import { useState, useEffect } from "react";
import { Check, Copy, Heart, QrCode, ShoppingBag } from "lucide-react";
import { Cat, surgerySponsorship, wish } from "./content";
const upi = "catadoptdelhi@ptaxis";
export const money = (n: number) =>
  "₹" + n.toLocaleString("en-IN", { maximumFractionDigits: 2 });
export function Progress({ cat }: { cat: Cat }) {
  const [fund, set] = useState<{
    total: number;
    donors: { name: string; amount: number }[];
  }>({ total: 0, donors: [] });
  const [failed, error] = useState(false);
  const [tracking, track] = useState(false);
  useEffect(() => {
    async function load() {
      try {
        let r = await fetch("/api/payments?case=" + encodeURIComponent(cat.id));
        if (!r.ok) throw Error();
        set(await r.json());
        error(false);
      } catch {
        error(true);
      }
    }
    let active = true;
    const check = () => {
      fetch("/api/payments")
        .then((r) => r.json())
        .then((r: any) => {
          if (active && r.enabled) {
            track(true);
            load();
          }
        })
        .catch(() => {});
    };
    check();
    const t = setInterval(check, 30000);
    return () => {
      active = false;
      clearInterval(t);
    };
  }, [cat]);
  if (!tracking) return <p>Fundraising goal · {money(cat.goal || 0)}</p>;
  if (failed) return <p>Totals temporarily unavailable.</p>;
  return (
    <div className="progress">
      <progress max={cat.goal} value={fund.total} />
      <b>
        {money(fund.total)} of {money(cat.goal || 0)} via Razorpay
      </b>
      {fund.donors.map((d, i) => (
        <div className="between" key={i}>
          {d.name}
          <span>{money(d.amount)}</span>
        </div>
      ))}
    </div>
  );
}
export function UPI({ total, purpose }: { total: number; purpose: string }) {
  const link =
    "upi://pay?pa=" +
    encodeURIComponent(upi) +
    "&pn=Cat%20Adopt%20Delhi&am=" +
    total.toFixed(2) +
    "&cu=INR&tn=" +
    encodeURIComponent("Billi Club " + purpose);
  const [code, render] = useState(""),
    [copied, copy] = useState("");
  useEffect(() => {
    let live = true;
    import("qrcode")
      .then((q) => q.toDataURL(link, { width: 440, margin: 3 }))
      .then((img) => {
        if (live) render(img);
      })
      .catch(() => {});
    return () => {
      live = false;
    };
  }, [link]);
  return (
    <div className="upi">
      {code && <img src={code} alt={"UPI QR for " + money(total)} />}
      <b>{upi}</b>{" "}
      <button
        aria-label="Copy UPI ID"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(upi);
            copy("Copied");
          } catch {
            copy("Select the UPI ID to copy it");
          }
        }}
      >
        {copied || <Copy size={16} />}
      </button>
      <p>
        Scan to give or open your UPI app. Check the recipient and amount before
        paying.
      </p>
      <a className="btn dark" href={link}>
        Pay {money(total)} via UPI
      </a>
      <small>Direct UPI gifts are confirmed in your payment app.</small>
    </div>
  );
}
export function Donate({ cat, surgery }: { cat?: Cat; surgery: boolean }) {
  const virtual = cat?.status === "virtual" || cat?.status === "adopt",
    fixed = surgery || virtual;
  const [monthly, month] = useState(false),
    [amount, change] = useState(
      surgery ? String(surgerySponsorship) : virtual ? "3000" : "250",
    ),
    [cover, tick] = useState(false),
    [gateway, method] = useState(false),
    [name, setName] = useState(""),
    [ready, enable] = useState(false),
    [msg, say] = useState(""),
    [busy, wait] = useState(false);
  const base = Number(amount),
    fee = cover && gateway ? Math.round(base * 3) / 100 : 0,
    total = base + fee,
    valid = Number.isInteger(base) && base >= 1 && base <= 100000;
  const purpose = surgery
    ? "Spay or neuter"
    : cat
      ? cat.name
      : "General rescue";
  useEffect(() => {
    fetch("/api/payments")
      .then((r) => r.json())
      .then((r: any) => enable(!!r.enabled))
      .catch(() => {});
  }, []);
  async function checkout() {
    wait(true);
    say("");
    try {
      const w = window as any;
      if (!w.Razorpay)
        await new Promise((ok, no) => {
          const s = document.createElement("script");
          s.src = "https://checkout.razorpay.com/v1/checkout.js";
          s.onload = ok;
          s.onerror = no;
          document.head.appendChild(s);
        });
      const r = await fetch("/api/payments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          base,
          cover,
          monthly,
          id: cat?.id || (surgery ? "surgery" : "general"),
          name,
        }),
      });
      if (!r.ok) throw Error();
      const options = (await r.json()) as Record<string, string>;
      new w.Razorpay({
        ...options,
        name: "Billi Club",
        description: purpose,
        theme: { color: "#e94e24" },
        handler: () => {
          say("Payment submitted. Please check your Razorpay confirmation.");
          wait(false);
        },
        modal: { ondismiss: () => wait(false) },
      }).open();
    } catch {
      say("Checkout could not open. Please try again later.");
      wait(false);
    }
  }
  return (
    <div className="wrap block giving">
      <div>
        <h1>
          {surgery
            ? "Sponsor a surgery"
            : virtual
              ? cat?.bondedPair
                ? "Sponsor the pair"
                : cat?.kittenCount
                  ? "Sponsor the kittens"
                  : "Sponsor " + purpose
              : cat
                ? "Help " + purpose
                : "Help a cat today."}
        </h1>
        <p>
          {surgery
            ? `Your ${money(surgerySponsorship)} gift goes towards the next spay or neuter.`
            : virtual
              ? cat?.bondedPair
                ? "One monthly gift helps care for both kittens together."
                : cat?.kittenCount
                  ? "Your gift helps with food, litter and care for all " +
                    cat.kittenCount +
                    " kittens."
                  : "One month of sponsorship covers food, litter and everyday care."
              : cat
                ? cat.bio
                : "Your gift helps Shivam pay for food, litter and vet visits for rescued cats in Delhi."}
        </p>
        {cat?.goal && <Progress cat={cat} />}
        <img
          className="giftPhoto"
          alt={cat ? cat.name : "An adopted kitten tucked into a blanket"}
          src={cat ? String(cat.image) : "/8.jpg"}
        />
        <div className="links">
          <a href="#options">Other ways to help</a>
        </div>
      </div>
      <div className="checkout">
        <h3>{fixed ? purpose : "Choose your gift"}</h3>
        {ready && !surgery && (!cat || virtual) && (
          <div className="switch">
            {["One-time", "Monthly"].map((v, i) => (
              <button
                key={v}
                aria-pressed={monthly === !!i}
                onClick={() => {
                  month(!!i);
                  method(!!i);
                  say("");
                }}
              >
                {v}
              </button>
            ))}
          </div>
        )}
        {!fixed && (
          <>
            <div className="switch amounts">
              {[250, 500, 1000, 5000].map((n) => (
                <button
                  key={n}
                  aria-pressed={base === n}
                  onClick={() => change(String(n))}
                >
                  {money(n)}
                </button>
              ))}
            </div>
            <label>
              Amount in rupees
              <input
                value={amount}
                inputMode="numeric"
                onChange={(e) => {
                  if (/^\d{0,6}$/.test(e.target.value)) change(e.target.value);
                }}
              />
            </label>
            {!valid && <p>Enter a whole amount from ₹1 to ₹1,00,000.</p>}
          </>
        )}
        {ready && !monthly && (
          <div className="switch">
            {["UPI QR", "Razorpay"].map((v, i) => (
              <button
                key={v}
                aria-pressed={gateway === !!i}
                onClick={() => {
                  method(!!i);
                  say("");
                }}
              >
                {!i && <QrCode size={18} />}
                {v}
              </button>
            ))}
          </div>
        )}
        {gateway && (
          <>
            <label className="check">
              <input
                type="checkbox"
                checked={cover}
                onChange={(e) => tick(e.target.checked)}
              />
              I’ll cover the 3% processing fee
              {valid ? " (" + money(base * 0.03) + ")" : ""}
            </label>
            {cat?.goal && (
              <label>
                Public donor name (optional)
                <input
                  maxLength={50}
                  placeholder="Anonymous"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
                <small>Your gift amount will appear with this name.</small>
              </label>
            )}
          </>
        )}
        <div className="between total">
          {monthly ? "Monthly donation" : "One-time donation"}{" "}
          <b>{valid ? money(total) + (monthly ? " / month" : "") : "—"}</b>
        </div>
        {gateway ? (
          <>
            {monthly && (
              <p>
                Automatic monthly payments for up to 12 months. Review and
                authorise the mandate in Razorpay.
              </p>
            )}
            {!ready ? (
              <p className="notice">
                Razorpay preview only.{" "}
                {monthly
                  ? "No automatic debit will be set up."
                  : "No payment will be taken."}
              </p>
            ) : (
              <button
                className="btn orange"
                disabled={!valid || busy}
                onClick={checkout}
              >
                {busy ? "Opening checkout…" : "Continue to Razorpay"}
              </button>
            )}
            {msg && <p role="status">{msg}</p>}
          </>
        ) : (
          valid && <UPI key={total} total={total} purpose={purpose} />
        )}
      </div>
    </div>
  );
}
