"use client";
import { useId, useRef, useState } from "react";
import { mailtoLink, shop, whatsappLink } from "@/data/shop";
import { IconWhatsApp } from "./icons";

type Kind = "product" | "general" | "custom";

const interests = ["Gold", "Gemstone", "Diamond", "Bridal", "Baby & Kids", "Something else"];
const customTypes = ["Necklace", "Pendant", "Earrings", "Bangle / bracelet", "Ring", "Chain", "Other"];
const UNSURE = "Not sure yet";

/** How each choice reads inside the composed sentence. */
const customPhrase = (type: string) =>
  type === "Other" ? "custom piece of jewellery" : type === "Earrings" ? "custom pair of earrings" : `custom ${type.toLowerCase().replace(" / ", " or ")}`;

/**
 * Front-end-only enquiry form. Nothing is submitted to a server: the visitor's
 * message is composed into WhatsApp or their email app, addressed to the shop's
 * published WhatsApp number / email, and they press send there.
 */
export default function EnquiryForm({
  kind = "general",
  product,
  compact,
}: {
  kind?: Kind;
  product?: { title: string; sku: string };
  compact?: boolean;
}) {
  const id = useId();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [interest, setInterest] = useState(kind === "custom" ? customTypes[0] : interests[0]);
  const [metal, setMetal] = useState("22kt yellow gold");
  const [message, setMessage] = useState("");
  const [error, setError] = useState<{ field: "name" | "message"; text: string } | null>(null);
  const nameInput = useRef<HTMLInputElement>(null);
  const messageInput = useRef<HTMLTextAreaElement>(null);
  const [sentVia, setSentVia] = useState<"" | "whatsapp" | "email">("");

  const compose = () => {
    const lines = [`Hello ${shop.legalName},`, ""];
    if (kind === "product" && product) {
      lines.push(`I'd like to enquire about: ${product.title} (SKU ${product.sku})`);
      lines.push(window.location.origin + window.location.pathname);
    } else if (kind === "custom") {
      lines.push(`I'd like to discuss a ${customPhrase(interest)}${metal === UNSURE ? " (metal not decided yet)" : ` in ${metal}`}.`);
    } else if (interest === "Something else") {
      lines.push("I have an enquiry about your jewellery.");
    } else {
      lines.push(`I'm interested in your ${interest.toLowerCase()} jewellery.`);
    }
    if (message.trim()) lines.push("", message.trim());
    lines.push("", `Name: ${name.trim()}`);
    if (phone.trim()) lines.push(`Phone: ${phone.trim()}`);
    return lines.join("\n");
  };

  const subject =
    kind === "product" && product
      ? `Enquiry: ${product.title} (SKU ${product.sku})`
      : kind === "custom"
        ? `Custom jewellery enquiry — ${interest}`
        : `Jewellery enquiry — ${interest}`;

  const validate = () => {
    if (!name.trim()) {
      setError({ field: "name", text: "Please add your name so the showroom knows who to reply to." });
      nameInput.current?.focus();
      setSentVia("");
      return false;
    }
    if (kind !== "product" && !message.trim()) {
      setError({ field: "message", text: "Please tell us a little about what you’re looking for." });
      messageInput.current?.focus();
      setSentVia("");
      return false;
    }
    setError(null);
    return true;
  };

  const send = (via: "whatsapp" | "email") => {
    if (!validate()) return;
    const body = compose();
    const href = via === "whatsapp" ? whatsappLink(body) : mailtoLink(subject, body);
    if (via === "whatsapp") window.open(href, "_blank", "noopener,noreferrer");
    else window.location.href = href;
    setSentVia(via);
  };

  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        send("whatsapp");
      }}
      className="space-y-7"
    >
      <div className={`grid gap-7 ${compact ? "" : "sm:grid-cols-2"}`}>
        <label className="block" htmlFor={`${id}-name`}>
          <span className="block text-sm text-muted">Your name</span>
          <input id={`${id}-name`} className="field" ref={nameInput} value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (error?.field === "name") setError(null);
            }}
            autoComplete="name"
            required
            aria-invalid={error?.field === "name" || undefined}
            aria-describedby={error?.field === "name" ? `${id}-error` : undefined}
          />
        </label>
        <label className="block" htmlFor={`${id}-phone`}>
          <span className="block text-sm text-muted">
            Phone <span className="text-muted">(optional)</span>
          </span>
          <input id={`${id}-phone`} type="tel" className="field" value={phone} onChange={(e) => setPhone(e.target.value)} autoComplete="tel" />
        </label>
      </div>

      {kind !== "product" && (
        <div className={`grid gap-7 ${kind === "custom" && !compact ? "sm:grid-cols-2" : ""}`}>
          <label className="block" htmlFor={`${id}-interest`}>
            <span className="block text-sm text-muted">{kind === "custom" ? "What would you like made?" : "I’m interested in"}</span>
            <select id={`${id}-interest`} className="field" value={interest} onChange={(e) => setInterest(e.target.value)}>
              {(kind === "custom" ? customTypes : interests).map((o) => (
                <option key={o}>{o}</option>
              ))}
            </select>
          </label>
          {kind === "custom" && (
            <label className="block" htmlFor={`${id}-metal`}>
              <span className="block text-sm text-muted">Metal</span>
              <select id={`${id}-metal`} className="field" value={metal} onChange={(e) => setMetal(e.target.value)}>
                <option>22kt yellow gold</option>
                <option>18kt white gold</option>
                <option>{UNSURE}</option>
              </select>
            </label>
          )}
        </div>
      )}

      <label className="block" htmlFor={`${id}-msg`}>
        <span className="block text-sm text-muted">
          {kind === "custom" ? "Describe your idea" : "Message"}
          {kind === "product" && <span className="text-muted"> (optional)</span>}
        </span>
        <textarea
          id={`${id}-msg`}
          className="field min-h-[120px] resize-y"
          value={message}
          ref={messageInput}
          onChange={(e) => {
            setMessage(e.target.value);
            if (error?.field === "message") setError(null);
          }}
          required={kind !== "product"}
          aria-invalid={error?.field === "message" || undefined}
          aria-describedby={error?.field === "message" ? `${id}-error` : undefined}
          placeholder={
            kind === "custom"
              ? "Occasion, style, stones, size, any reference photos you can share on WhatsApp…"
              : kind === "product"
                ? "Size, availability, a visit time…"
                : "What are you looking for?"
          }
        />
      </label>

      {error && (
        <p id={`${id}-error`} role="alert" className="border-l-2 border-[#b3324f] bg-[#b3324f]/10 px-4 py-3 text-[15px]">
          {error.text}
        </p>
      )}

      <div className="flex flex-wrap gap-3">
        <button type="submit" className="btn-solid">
          <IconWhatsApp className="h-5 w-5" /> Send via WhatsApp
        </button>
        <button type="button" className="btn-line" onClick={() => send("email")}>
          Send via email
        </button>
      </div>

      <p className="note" aria-live="polite">
        {sentVia === "whatsapp"
          ? `WhatsApp should now be open with your message to ${shop.whatsapp.display} — press send there to reach the showroom.`
          : sentVia === "email"
            ? `Your email app should now be open with a message to ${shop.email} — press send there. If nothing opened, write to ${shop.email}.`
            : `Opens WhatsApp (${shop.whatsapp.display}) or your email app (${shop.email}) with your message ready to send. Nothing is stored on this website.`}
      </p>
    </form>
  );
}
