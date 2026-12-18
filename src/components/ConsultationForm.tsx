"use client";

import { useEffect, useState } from "react";
import { AlertCircle, CheckCircle2, Info, Mail, Send } from "lucide-react";
import { SITE_INFO } from "@/data/site";

interface FormState {
  name: string;
  email: string;
  phone: string;
  projectType: string;
  location: string;
  approximateScope: string;
  message: string;
}

const PROJECT_TYPES = [
  "Residential House / Villa",
  "Apartment Building",
  "Township / Masterplan",
  "Resort / Hospitality",
  "Interior Design (Home / Corporate)",
  "360° VR Architectural Tour / Animation",
  "Construction Management & Supervision",
];

const INITIAL_FORM: FormState = {
  name: "",
  email: "",
  phone: "",
  projectType: PROJECT_TYPES[0],
  location: "",
  approximateScope: "",
  message: "",
};

export function ConsultationForm() {
  const [form, setForm] = useState<FormState>(INITIAL_FORM);
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>({});
  const [submittedPreview, setSubmittedPreview] = useState<FormState | null>(null);

  useEffect(() => {
    const id = window.requestAnimationFrame(() => {
      const params = new URLSearchParams(window.location.search);
      const serviceParam = params.get("service");
      const projectParam = params.get("project");
      if (serviceParam === "interior-design-services") {
        setForm((prev) => ({ ...prev, projectType: "Interior Design (Home / Corporate)" }));
      } else if (serviceParam === "360-vr-architectural-tours") {
        setForm((prev) => ({
          ...prev,
          projectType: "360° VR Architectural Tour / Animation",
        }));
      } else if (serviceParam === "construction-management-supervision") {
        setForm((prev) => ({
          ...prev,
          projectType: "Construction Management & Supervision",
        }));
      } else if (projectParam) {
        setForm((prev) => ({
          ...prev,
          message: `Inquiry inspired by ${projectParam}.`,
        }));
      }
    });
    return () => window.cancelAnimationFrame(id);
  }, []);

  const validate = (): boolean => {
    const next: Partial<Record<keyof FormState, string>> = {};
    if (!form.name.trim() || form.name.trim().length < 2) {
      next.name = "Please enter your full name.";
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      next.email = "Please enter a valid email address.";
    }
    if (!/^[+\d\s()-]{8,}$/.test(form.phone.trim())) {
      next.phone = "Please enter a valid contact phone number.";
    }
    if (!form.location.trim()) {
      next.location = "Please share your project city or state.";
    }
    if (!form.message.trim() || form.message.trim().length < 12) {
      next.message = "Please describe your site, timeline, or design goals (at least 12 characters).";
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setSubmittedPreview(form);
  };

  const buildMailtoHref = (data: FormState) => {
    const subject = encodeURIComponent(`Consultation Enquiry — ${data.projectType} (${data.location})`);
    const body = encodeURIComponent(
      `Name: ${data.name}\nEmail: ${data.email}\nPhone: ${data.phone}\nProject Type: ${data.projectType}\nLocation: ${data.location}\nApproximate Scope: ${data.approximateScope || "Not specified"}\n\nMessage:\n${data.message}`,
    );
    return `mailto:${SITE_INFO.contact.email}?subject=${subject}&body=${body}`;
  };

  return (
    <div className="border border-charcoal-900/15 bg-stone-50 p-7 md:p-10">
      {/* Explicit Demo Notice */}
      <div className="mb-8 flex items-start gap-3 border border-bronze-500/50 bg-stone-100 p-4 text-sm text-charcoal-900">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-bronze-500" />
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-bronze-500">
            Demo-Only Submission Mode
          </p>
          <p className="mt-1 text-xs leading-relaxed text-stone-600">
            This interactive demo validates and previews your enquiry locally in the browser. It
            does <strong>not</strong> transmit a live message to Incredoo Architects’ CRM or email
            server. To contact the studio directly, use{" "}
            <a href={`mailto:${SITE_INFO.contact.email}`} className="underline">
              {SITE_INFO.contact.email}
            </a>{" "}
            or the studio phone numbers listed alongside.
          </p>
        </div>
      </div>

      {submittedPreview ? (
        <div
          role="status"
          aria-live="polite"
          className="space-y-6 border border-sage-600/35 bg-stone-100 p-6"
        >
          <div className="flex items-start gap-3">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-sage-600" />
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-sage-600">
                Demo Validation Complete · Not Sent to Live Server
              </p>
              <h3 className="mt-1 font-display text-3xl text-charcoal-900">
                Consultation Brief Preview Ready
              </h3>
              <p className="mt-2 text-sm text-stone-600">
                Your enquiry passed client-side validation in demo mode. No message has been
                dispatched externally. You may open your email client below to send this exact brief
                to {SITE_INFO.contact.email}.
              </p>
            </div>
          </div>

          <dl className="grid grid-cols-1 gap-3 border-y border-charcoal-900/12 py-4 text-xs sm:grid-cols-2">
            <div>
              <dt className="font-mono uppercase text-stone-500">Client Name</dt>
              <dd className="mt-0.5 font-medium text-charcoal-900">{submittedPreview.name}</dd>
            </div>
            <div>
              <dt className="font-mono uppercase text-stone-500">Project Type</dt>
              <dd className="mt-0.5 font-medium text-charcoal-900">
                {submittedPreview.projectType}
              </dd>
            </div>
            <div>
              <dt className="font-mono uppercase text-stone-500">Location</dt>
              <dd className="mt-0.5 font-medium text-charcoal-900">{submittedPreview.location}</dd>
            </div>
            <div>
              <dt className="font-mono uppercase text-stone-500">Email / Phone</dt>
              <dd className="mt-0.5 font-medium text-charcoal-900">
                {submittedPreview.email} · {submittedPreview.phone}
              </dd>
            </div>
          </dl>

          <div className="flex flex-wrap gap-3">
            <a
              href={buildMailtoHref(submittedPreview)}
              className="inline-flex items-center gap-2 bg-bronze-500 px-5 py-3 font-mono text-xs uppercase tracking-[0.16em] text-stone-50 transition hover:bg-bronze-400"
            >
              <Mail className="h-4 w-4" />
              <span>Compose Real Email via Mail App</span>
            </a>
            <button
              type="button"
              onClick={() => {
                setSubmittedPreview(null);
                setForm(INITIAL_FORM);
              }}
              className="border border-charcoal-900/20 px-5 py-3 font-mono text-xs uppercase tracking-[0.16em] text-charcoal-900 hover:border-charcoal-900"
            >
              Edit / Reset Brief
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="space-y-6">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <div>
              <label
                htmlFor="contact-name"
                className="block font-mono text-[10px] uppercase tracking-[0.16em] text-charcoal-900"
              >
                Full Name *
              </label>
              <input
                id="contact-name"
                type="text"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g. Aarav Sharma"
                aria-invalid={Boolean(errors.name)}
                className="mt-2 w-full border border-charcoal-900/20 bg-stone-100/60 px-4 py-3 text-sm text-charcoal-900 placeholder:text-stone-400 focus:border-bronze-500 focus:bg-stone-50 focus:outline-none"
              />
              {errors.name && (
                <p className="mt-1.5 flex items-center gap-1.5 text-xs text-red-700">
                  <AlertCircle className="h-3.5 w-3.5" />
                  <span>{errors.name}</span>
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="contact-email"
                className="block font-mono text-[10px] uppercase tracking-[0.16em] text-charcoal-900"
              >
                Email Address *
              </label>
              <input
                id="contact-email"
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="name@example.com"
                aria-invalid={Boolean(errors.email)}
                className="mt-2 w-full border border-charcoal-900/20 bg-stone-100/60 px-4 py-3 text-sm text-charcoal-900 placeholder:text-stone-400 focus:border-bronze-500 focus:bg-stone-50 focus:outline-none"
              />
              {errors.email && (
                <p className="mt-1.5 flex items-center gap-1.5 text-xs text-red-700">
                  <AlertCircle className="h-3.5 w-3.5" />
                  <span>{errors.email}</span>
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="contact-phone"
                className="block font-mono text-[10px] uppercase tracking-[0.16em] text-charcoal-900"
              >
                Phone Number *
              </label>
              <input
                id="contact-phone"
                type="tel"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="+91 98XXXXXXXX"
                aria-invalid={Boolean(errors.phone)}
                className="mt-2 w-full border border-charcoal-900/20 bg-stone-100/60 px-4 py-3 text-sm text-charcoal-900 placeholder:text-stone-400 focus:border-bronze-500 focus:bg-stone-50 focus:outline-none"
              />
              {errors.phone && (
                <p className="mt-1.5 flex items-center gap-1.5 text-xs text-red-700">
                  <AlertCircle className="h-3.5 w-3.5" />
                  <span>{errors.phone}</span>
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="contact-type"
                className="block font-mono text-[10px] uppercase tracking-[0.16em] text-charcoal-900"
              >
                Project / Service Type
              </label>
              <select
                id="contact-type"
                value={form.projectType}
                onChange={(e) => setForm({ ...form, projectType: e.target.value })}
                className="mt-2 w-full border border-charcoal-900/20 bg-stone-100/60 px-4 py-3 text-sm text-charcoal-900 focus:border-bronze-500 focus:bg-stone-50 focus:outline-none"
              >
                {PROJECT_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="contact-location"
                className="block font-mono text-[10px] uppercase tracking-[0.16em] text-charcoal-900"
              >
                Project Location (City / State) *
              </label>
              <input
                id="contact-location"
                type="text"
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                placeholder="e.g. Jabalpur, Madhya Pradesh"
                aria-invalid={Boolean(errors.location)}
                className="mt-2 w-full border border-charcoal-900/20 bg-stone-100/60 px-4 py-3 text-sm text-charcoal-900 placeholder:text-stone-400 focus:border-bronze-500 focus:bg-stone-50 focus:outline-none"
              />
              {errors.location && (
                <p className="mt-1.5 flex items-center gap-1.5 text-xs text-red-700">
                  <AlertCircle className="h-3.5 w-3.5" />
                  <span>{errors.location}</span>
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="contact-scope"
                className="block font-mono text-[10px] uppercase tracking-[0.16em] text-charcoal-900"
              >
                Approximate Scope (Optional)
              </label>
              <input
                id="contact-scope"
                type="text"
                value={form.approximateScope}
                onChange={(e) => setForm({ ...form, approximateScope: e.target.value })}
                placeholder="e.g. Concept + 2D/3D Drawings + VR Tour"
                className="mt-2 w-full border border-charcoal-900/20 bg-stone-100/60 px-4 py-3 text-sm text-charcoal-900 placeholder:text-stone-400 focus:border-bronze-500 focus:bg-stone-50 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="contact-message"
              className="block font-mono text-[10px] uppercase tracking-[0.16em] text-charcoal-900"
            >
              Project Brief &amp; Site Requirements *
            </label>
            <textarea
              id="contact-message"
              rows={5}
              value={form.message}
              onChange={(e) => setForm({ ...form, message: e.target.value })}
              placeholder="Share site context, desired building typology, or whether you are seeking architectural planning, interiors, supervision, or 360° VR visualization."
              aria-invalid={Boolean(errors.message)}
              className="mt-2 w-full border border-charcoal-900/20 bg-stone-100/60 px-4 py-3 text-sm text-charcoal-900 placeholder:text-stone-400 focus:border-bronze-500 focus:bg-stone-50 focus:outline-none"
            />
            {errors.message && (
              <p className="mt-1.5 flex items-center gap-1.5 text-xs text-red-700">
                <AlertCircle className="h-3.5 w-3.5" />
                <span>{errors.message}</span>
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-charcoal-900/12 pt-5">
            <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-stone-600">
              Pricing Model: As Per Discussion
            </span>
            <button
              type="submit"
              className="inline-flex items-center gap-3 bg-charcoal-900 px-6 py-4 font-mono text-xs uppercase tracking-[0.18em] text-stone-50 transition hover:bg-bronze-500"
            >
              <span>Preview Consultation Brief (Demo)</span>
              <Send className="h-4 w-4" />
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
