"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { SITE_INFO } from "@/data/site";

export function ConvrseContact() {
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState("");
  const [submittedName, setSubmittedName] = useState("");

  useEffect(() => {
    if (status !== "sent") return;
    const t = window.setTimeout(() => setStatus("idle"), 5000);
    return () => window.clearTimeout(t);
  }, [status]);

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form));
    const name = String(data.name ?? "").trim();
    const email = String(data.email ?? "").trim();
    const phone = String(data.phone ?? "").replace(/[\s()\-]/g, "");

    if (!name || !email || phone.length < 7) {
      setErrorMsg("Please fill in your name, email address, and a valid phone number.");
      setStatus("error");
      return;
    }

    setStatus("sending");
    setErrorMsg("");
    window.setTimeout(() => {
      setSubmittedName(name);
      form.reset();
      setStatus("sent");
    }, 450);
  }

  return (
    <section id="contact" className="contact">
      <div className="contact__card">
        <figure className="contact__media">
          <Image
            className="contact__image"
            src="/images/projects/opalz-danube-properties.jpg"
            alt="Twin residential towers designed with architectural lighting at dusk"
            fill
            sizes="(max-width: 760px) 100vw, 46vw"
          />
          <figcaption className="contact__caption">
            <p className="contact__title">
              Design your future, one blueprint at a time.
              <br />
              Join a studio of architects shaping tomorrow.
            </p>
            <p className="contact__tagline">
              {SITE_INFO.shortName} — Your 360° gateway to architectural excellence.
            </p>
          </figcaption>
        </figure>

        <div className="contact__panel">
          {status === "sent" ? (
            <div className="contact__done" role="status">
              <h2 className="contact__heading">Thank you{submittedName ? `, ${submittedName}` : ""}.</h2>
              <p className="contact__copy">
                Our team at {SITE_INFO.shortName} will reach out to you soon.
              </p>
              <a
                href={`mailto:${SITE_INFO.contact.email}?subject=${encodeURIComponent(
                  `Project Enquiry — ${submittedName || "Incredoo Spaces"}`,
                )}`}
                className="contact__submit inline-flex items-center justify-center no-underline"
              >
                Open Email Client →
              </a>
            </div>
          ) : (
            <form className="contact__form" onSubmit={handleSubmit}>
              <div className="contact__head">
                <h2 className="contact__heading">Start a conversation</h2>
                <p className="contact__copy">
                  Let&apos;s build the experience your project deserves. Leave your details and we&apos;ll
                  be in touch.
                </p>
              </div>

              <label className="contact__field">
                <span>
                  Full name <i aria-hidden="true">*</i>
                </span>
                <input
                  name="name"
                  type="text"
                  autoComplete="name"
                  required
                  maxLength={120}
                  placeholder="e.g. Andrew Thomas"
                />
              </label>

              <div className="contact__row">
                <label className="contact__field">
                  <span>
                    Email address <i aria-hidden="true">*</i>
                  </span>
                  <input
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                    maxLength={200}
                    placeholder="e.g. andrew@example.com"
                  />
                </label>

                <label className="contact__field">
                  <span>
                    Phone number <i aria-hidden="true">*</i>
                  </span>
                  <input
                    name="phone"
                    type="tel"
                    autoComplete="tel"
                    inputMode="tel"
                    required
                    pattern="[0-9+()\-\s]{7,20}"
                    title="Digits, spaces, +, - and brackets only"
                    placeholder="e.g. +91 98765 43210"
                  />
                </label>
              </div>

              {status === "error" ? (
                <p className="contact__error" role="alert">
                  {errorMsg}
                </p>
              ) : (
                <p className="contact__hint">
                  We&apos;ll only use these details to get in touch about your project.
                </p>
              )}

              <button
                type="submit"
                className="contact__submit"
                disabled={status === "sending"}
              >
                {status === "sending" ? "Sending…" : "Submit enquiry"}
              </button>

              <p className="contact__legal">
                By submitting, you agree to be contacted by the{" "}
                <strong>{SITE_INFO.shortName}</strong> team.
              </p>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
