import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { publicApi } from "@/lib/api";
import {
  Compass,
  MapPin,
  Shield,
  AlertTriangle,
  ArrowLeft,
} from "lucide-react";
import PackageCard from "@/components/public/packages/PackageCard";
import QuickCallForm from "@/components/public/destinations/QuickCallForm";
import MobileQuickQuote from "@/components/public/destinations/MobileQuickQuote";
import DestinationFaqAccordion from "@/components/public/destinations/DestinationFaqAccordion";
import DestinationVideoGrid from "@/components/public/destinations/DestinationVideoGrid";
import DestinationReviews from "@/components/public/destinations/DestinationReviews";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  try {
    const destination = await publicApi.getDestinationBySlug(slug);
    return {
      title:
        destination.metaTitle ||
        `${destination.name} Trips & Weekend Treks — Matka Trails`,
      description:
        destination.metaDescription ||
        destination.description ||
        `Browse group trekking packages for ${destination.name}.`,
    };
  } catch {
    return { title: "Destination Not Found" };
  }
}

export default async function DestinationDetailPage({ params }: PageProps) {
  const { slug } = await params;

  let destination: any;
  try {
    destination = await publicApi.getDestinationBySlug(slug);
  } catch {
    notFound();
  }

  // Pure backend data without fallbacks
  const gallery = destination.gallery || [];
  const packages = destination.packages || [];
  const faqs = destination.faqs || [];
  const testimonials = destination.testimonials || [];
  const guidelines = destination.guidelines || [];
  const notes = destination.notes || null;
  const reviews = destination.reviews || [];

  return (
    <div className="min-h-screen bg-white">

      {/* ════════════════════════ HERO BANNER ════════════════════════ */}
      <section className="relative w-full h-[320px] md:h-[420px] overflow-hidden flex items-end">
        {destination.coverImage ? (
          <Image
            src={destination.coverImage}
            alt={destination.name}
            fill
            priority
            className="object-contain"
          />
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-neutral-900 via-neutral-800 to-neutral-950" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/60 to-black/10" />

        <div className="relative z-10 w-full max-w-7xl mx-auto px-6 lg:px-12 pb-10">
          <Link
            href="/destinations"
            className="inline-flex items-center gap-1.5 text-[10px] font-bold text-white/60 hover:text-white uppercase tracking-widest mb-4 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>All Territories</span>
          </Link>

          <span className="text-[10px] font-bold text-primary uppercase tracking-widest flex items-center gap-1.5 mb-3">
            <Compass className="w-3.5 h-3.5" />
            <span>TERRITORY VIEW</span>
          </span>

          <h1 className="font-sans font-black italic text-5xl md:text-7xl text-white uppercase leading-none tracking-tight drop-shadow-xl">
            {destination.name}
          </h1>

          <div className="flex items-center gap-5 mt-4 flex-wrap">
            <span className="flex items-center gap-1.5 text-white/70 text-xs font-bold">
              <MapPin className="w-3.5 h-3.5 text-primary" />
              {packages.length} Published Trail{packages.length !== 1 ? "s" : ""}
            </span>
            {gallery.length > 0 && (
              <span className="text-white/50 text-xs font-bold">
                · {gallery.length} Gallery Photo{gallery.length !== 1 ? "s" : ""}
              </span>
            )}
            {faqs.length > 0 && (
              <span className="text-white/50 text-xs font-bold">
                · {faqs.length} FAQ{faqs.length !== 1 ? "s" : ""}
              </span>
            )}
          </div>
        </div>
      </section>

      {/* ════════════════════════ MAIN GRID ════════════════════════ */}
      <div className="max-w-7xl mx-auto px-6 lg:px-12 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">

          {/* ━━━━━━━━━━━━━━━━━━━ LEFT COLUMN (8/12) ━━━━━━━━━━━━━━━━━━━ */}
          <div className="lg:col-span-8 space-y-12">

            {/* About the Region */}
            {destination.description && (
              <section>
                <SectionHeading title="About the Region" />
                <p className="text-sm text-gray-mid leading-relaxed font-medium">
                  {destination.description}
                </p>
              </section>
            )}

            {/* ── GALLERY ── */}
            {gallery.length > 0 && (
              <section>
                <SectionHeading title="Territory Gallery" />
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3 auto-rows-[140px]">
                  {gallery.slice(0, 6).map((img: any, i: number) => (
                    <div
                      key={i}
                      className={`relative overflow-hidden rounded-2xl border border-gray-border bg-gray-bg group cursor-pointer ${
                        i === 0 ? "col-span-2 row-span-2" : ""
                      }`}
                    >
                      <Image
                        src={img.imageUrl}
                        alt={img.caption || `${destination.name} ${i + 1}`}
                        fill
                        sizes="(max-width:640px) 50vw, 33vw"
                        className="object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      {img.caption && (
                        <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/70 to-transparent px-3 py-2 translate-y-full group-hover:translate-y-0 transition-transform duration-300">
                          <p className="text-white text-[10px] font-semibold">
                            {img.caption}
                          </p>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* ── TRAIL GUIDELINES ── */}
            {guidelines.length > 0 && (
              <section>
                <SectionHeading title="Trail Guidelines" />
                <div className="bg-gradient-to-br from-orange-50 to-amber-50 border border-primary/20 rounded-2xl p-6">
                  <div className="flex items-center gap-2 mb-5">
                    <Shield className="w-4 h-4 text-primary shrink-0" />
                    <span className="text-[10px] font-black text-primary uppercase tracking-widest">
                      Safety &amp; Instructions
                    </span>
                  </div>
                  <ul className="space-y-3">
                    {guidelines.map((line: string, i: number) => (
                      <li key={i} className="flex items-start gap-3 text-sm font-semibold text-gray-dark">
                        <span className="w-5 h-5 rounded-full bg-primary/15 text-primary text-[10px] font-black flex items-center justify-center shrink-0 mt-0.5">
                          {i + 1}
                        </span>
                        <span className="leading-relaxed">{line}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </section>
            )}

            {/* ── IMPORTANT NOTES ── */}
            {notes && (
              <section>
                <div className="bg-amber-50 border border-amber-300 rounded-2xl p-5 flex gap-4">
                  <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs font-black text-amber-700 uppercase tracking-wider mb-1.5">
                      Important Note
                    </p>
                    <p className="text-sm text-amber-800 font-medium leading-relaxed whitespace-pre-line">
                      {notes}
                    </p>
                  </div>
                </div>
              </section>
            )}

            {/* ── AVAILABLE TRAILS ── */}
            {packages.length > 0 && (
              <section>
                <SectionHeading title="Available Trails in this Region" />
                <div className="grid grid-cols-2 gap-4 md:gap-5">
                  {packages.map((pkg: any) => (
                    <Link key={pkg.id || pkg._id} href={`/packages/${pkg.slug}`}>
                      <PackageCard pkg={pkg} />
                    </Link>
                  ))}
                </div>
              </section>
            )}

            {/* ── TRAVELLER REVIEWS (Text) ── */}
            {reviews.length > 0 && (
              <section>
                <SectionHeading title="Traveller Reviews" />
                <DestinationReviews reviews={reviews} />
              </section>
            )}

          </div>

          {/* ━━━━━━━━━━━━━━━━━━━ RIGHT SIDEBAR (4/12) ━━━━━━━━━━━━━━━━━━━ */}
          <div className="lg:col-span-4 space-y-6 lg:sticky lg:top-24">

            {/* ── BOOKING FORM ── */}
            <QuickCallForm defaultDestination={destination.name} />

            {/* ── VIDEO TESTIMONIALS (sidebar) ── */}
            {testimonials.length > 0 && (
              <DestinationVideoGrid testimonials={testimonials} />
            )}

          </div>
        </div>
      </div>

      {/* ════════════════════════ FAQs FULL-WIDTH ════════════════════════ */}
      {faqs.length > 0 && (
        <DestinationFaqAccordion faqs={faqs} destinationName={destination.name} />
      )}

      {/* ── Mobile Sticky Quote ── */}
      <MobileQuickQuote defaultDestination={destination.name} />
    </div>
  );
}

// ─── Heading helper ────────────────────────────────────────────────────────
function SectionHeading({ title }: { title: string }) {
  return (
    <div className="flex items-center gap-2 mb-5">
      <div className="w-1 h-6 bg-primary rounded-full" />
      <h2 className="font-sans font-black text-xl text-black uppercase tracking-tight">
        {title}
      </h2>
    </div>
  );
}

