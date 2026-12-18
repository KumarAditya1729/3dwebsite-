import type { Metadata } from "next";
import { ArrowUpRight, Mail, MapPin, Phone } from "lucide-react";
import { SITE_INFO } from "@/data/site";
import { LazyPageSpatialBackdrop } from "@/components/three/LazyScenes";
import { ConsultationForm } from "@/components/ConsultationForm";

export const metadata: Metadata = {
  title: "Contact & Consultation",
  description:
    "Schedule an architectural, interior, or 360° VR consultation with Incredoo Architects Private Limited in Jabalpur or online across India.",
};

export default function ContactPage() {
  return (
    <div className="pt-24">
      <section className="relative overflow-hidden border-b border-charcoal-900/12 bg-stone-50 py-16 md:py-20">
        <LazyPageSpatialBackdrop motif="datum" theme="ivory" />
        <div className="relative z-10 mx-auto max-w-[1440px] px-6 md:px-10" data-reveal="fade-up">
          <p className="font-mono-label text-bronze-500">Contact &amp; Consultation</p>
          <h1 className="mt-4 max-w-4xl font-display text-5xl font-light leading-[1.02] tracking-tight text-charcoal-900 md:text-6xl lg:text-7xl">
            Schedule an Architectural Consultation
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-stone-600">
            Connect with {SITE_INFO.companyName} in {SITE_INFO.location.city},{" "}
            {SITE_INFO.location.state}, or coordinate online from anywhere across India.
          </p>
        </div>
      </section>

      <section className="bg-stone-100 py-16 md:py-24">
        <div className="mx-auto grid max-w-[1440px] grid-cols-1 gap-12 px-6 md:px-10 lg:grid-cols-12">
          {/* Verified Studio Contact Details */}
          <aside className="space-y-8 lg:col-span-4" data-reveal="fade-up">
            <div className="border border-charcoal-900/15 bg-stone-50 p-7">
              <p className="font-mono-label text-bronze-500">Direct Studio Channels</p>
              <h2 className="mt-3 font-display text-3xl text-charcoal-900">
                {SITE_INFO.shortName}
              </h2>

              <div className="mt-6 space-y-6 text-sm text-charcoal-900">
                <div className="flex items-start gap-3">
                  <MapPin className="mt-1 h-4 w-4 shrink-0 text-bronze-500" />
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-stone-600">
                      Registered Street Address
                    </p>
                    <p className="mt-1 leading-relaxed">{SITE_INFO.location.address}</p>
                    <p className="mt-1 text-xs text-stone-600">
                      Service pages also reference {SITE_INFO.location.studioOfficeLabel}.
                    </p>
                    <a
                      href={SITE_INFO.location.mapsUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-2 inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-bronze-500 hover:underline"
                    >
                      <span>Open in Google Maps</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3 border-t border-charcoal-900/10 pt-5">
                  <Mail className="mt-1 h-4 w-4 shrink-0 text-bronze-500" />
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-stone-600">
                      Email
                    </p>
                    <a
                      href={`mailto:${SITE_INFO.contact.email}`}
                      className="mt-1 block font-medium hover:text-bronze-500"
                    >
                      {SITE_INFO.contact.email}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3 border-t border-charcoal-900/10 pt-5">
                  <Phone className="mt-1 h-4 w-4 shrink-0 text-bronze-500" />
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-stone-600">
                      Telephone
                    </p>
                    <div className="mt-1 space-y-1">
                      {SITE_INFO.contact.phones.map((phone) => (
                        <a
                          key={phone.label}
                          href={phone.href}
                          className="block font-medium hover:text-bronze-500"
                        >
                          {phone.label}
                        </a>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="border border-charcoal-900/15 bg-charcoal-900 p-7 text-stone-100">
              <p className="font-mono-label text-bronze-400">Online &amp; Pan-India Consultations</p>
              <p className="mt-3 text-sm leading-relaxed text-stone-300">
                Clients outside Jabalpur can schedule remote architectural consultations combining
                2D layout reviews, 3D elevation modeling, and 360° VR walkthrough presentations.
              </p>
            </div>
          </aside>

          {/* Interactive Consultation Form */}
          <div className="lg:col-span-8" data-reveal="fade-up" data-reveal-delay="0.1">
            <ConsultationForm />
          </div>
        </div>
      </section>
    </div>
  );
}
