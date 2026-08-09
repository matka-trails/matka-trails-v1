"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronRight, MapPin, Frown, Clock, Calendar, Star } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { publicApi, PublicDestination, PublicPackage } from "@/lib/api";
import { formatPrice, getOptimizedImageUrl } from "@/lib/utils";
import PackageCard from "@/components/public/packages/PackageCard";

// ─── "New Launches" virtual id ────────────────────────────────────────────────
const NEW_LAUNCHES_ID = "__new_launches__";

interface DestinationCircle {
  id: string;
  name: string;
  slug?: string;
  coverImage?: string | null;
  isNewLaunches?: boolean;
}

// ─── Skeleton card ────────────────────────────────────────────────────────────
function SkeletonCard() {
  return (
    <div className="w-full bg-neutral-900 rounded-3xl overflow-hidden border border-white/5 flex flex-col h-[240px] sm:h-[320px] md:h-[420px] shadow-lg animate-pulse relative p-4 justify-between">
      <div className="flex justify-between items-start">
        <div className="h-5 w-12 rounded-full bg-neutral-800" />
        <div className="h-5 w-20 rounded-full bg-neutral-800" />
      </div>
      <div className="space-y-2 w-full">
        <div className="h-5 w-full rounded-lg bg-neutral-800" />
        <div className="h-6 w-5/6 rounded-md bg-neutral-800" />
        <div className="grid grid-cols-2 gap-1.5 pt-1.5 border-t border-neutral-800">
          <div className="h-3.5 w-3/4 rounded bg-neutral-800" />
          <div className="h-3.5 w-3/4 rounded bg-neutral-800" />
          <div className="h-3.5 w-full rounded bg-neutral-800 col-span-2" />
        </div>
      </div>
    </div>
  );
}

// ─── Hero skeleton (full-width, mobile only) ──────────────────────────────────
function HeroSkeletonCard() {
  return (
    <div className="w-full bg-neutral-900 rounded-3xl overflow-hidden border border-white/5 h-[300px] sm:h-[380px] animate-pulse relative p-4 flex flex-col justify-between">
      <div className="flex justify-between items-start">
        <div className="h-6 w-16 rounded-full bg-neutral-800" />
        <div className="h-6 w-24 rounded-full bg-neutral-800" />
      </div>
      <div className="space-y-2">
        <div className="h-5 w-full rounded-lg bg-neutral-800" />
        <div className="h-7 w-4/5 rounded-md bg-neutral-800" />
        <div className="flex gap-3 pt-1">
          <div className="h-4 w-20 rounded bg-neutral-800" />
          <div className="h-4 w-16 rounded bg-neutral-800" />
        </div>
      </div>
    </div>
  );
}

// ─── NEW Launches Grid ────────────────────────────────────────────────────────
// Mobile:  [full-width hero card] then [2×2 grid for packages 2-5]
// Desktop: [4 cards in one row — packages 1-4]
function NewLaunchesGrid({ packages, loading }: { packages: PublicPackage[]; loading: boolean }) {
  if (loading) {
    return (
      <>
        {/* Mobile skeleton */}
        <div className="lg:hidden flex flex-col gap-3">
          <HeroSkeletonCard />
          <div className="grid grid-cols-2 gap-3">
            {[...Array(4)].map((_, i) => <SkeletonCard key={i} />)}
          </div>
        </div>
        {/* Desktop skeleton */}
        <div className="hidden lg:grid lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => <SkeletonCard key={i} />)}
        </div>
      </>
    );
  }

  if (packages.length === 0) return null;

  const [hero, ...rest] = packages;
  const gridCards = rest.slice(0, 4);

  const departureDateStr = hero.startDate
    ? new Date(hero.startDate).toLocaleDateString("en-IN", { day: "numeric", month: "short" })
    : "Rolling Weekends";
  const displayPrice = hero.priceDiscounted || hero.priceOriginal;

  return (
    <>
      {/* ── MOBILE layout ── */}
      <div className="lg:hidden flex flex-col gap-3">
        {/* Full-width hero card */}
        <Link href={`/packages/${hero.slug}`} className="block w-full">
          <div className="group relative w-full rounded-3xl overflow-hidden border border-white/10 h-[300px] sm:h-[380px] shadow-card hover:shadow-float hover:-translate-y-1 active:scale-[0.98] transition-all duration-200 cursor-pointer select-none">
            {/* Background image */}
            <div className="absolute inset-0 bg-neutral-900">
              {hero.coverImage && (
                <Image
                  src={getOptimizedImageUrl(hero.coverImage, 900) || hero.coverImage}
                  alt={hero.title}
                  fill
                  sizes="100vw"
                  className="object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                  priority
                />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-black/10 group-hover:via-black/55 transition-colors duration-300" />
            </div>

            {/* Top badges */}
            <div className="absolute top-3 left-3 right-3 z-20 flex justify-between items-start">
              {/* Matka Featured badge */}
              <span className="flex items-center gap-1 bg-primary text-white text-[9px] font-black uppercase tracking-widest px-2.5 py-1 rounded-full shadow-orange">
                <Star className="w-3 h-3 fill-white text-white" />
                FEATURED
              </span>
              {/* Price */}
              <div className="bg-[#FFE500] text-black text-[9px] font-black uppercase tracking-wider px-2.5 py-1 rounded-full shadow-md flex items-center gap-1">
                {hero.priceOriginal && hero.priceDiscounted && (
                  <span className="line-through text-black/50 font-bold hidden sm:inline">
                    {formatPrice(hero.priceOriginal)}
                  </span>
                )}
                <span>{formatPrice(displayPrice)}/- <span className="hidden sm:inline">onwards</span></span>
              </div>
            </div>

            {/* Bottom content */}
            <div className="absolute bottom-4 left-4 right-4 z-20 flex flex-col gap-2">
              {hero.inclusions && hero.inclusions.length > 0 && (
                <div className="bg-black/60 backdrop-blur-xs border border-white/10 rounded-lg px-2.5 py-1.5 text-[9px] flex items-center justify-between text-white/90 font-bold leading-none tracking-wide">
                  <span className="truncate max-w-[70%]">{hero.inclusions.slice(0, 3).join(" • ")}</span>
                  {hero.inclusions.length > 3 && (
                    <span className="text-[#FFE500] font-extrabold shrink-0">+{hero.inclusions.length - 3} More</span>
                  )}
                </div>
              )}
              <h3 className="font-black text-white text-sm sm:text-lg leading-tight uppercase tracking-tight line-clamp-2 drop-shadow-md">
                {hero.title}
              </h3>
              <div className="grid grid-cols-2 gap-x-2 gap-y-1.5 pt-1.5 border-t border-white/10 text-[9px] sm:text-[11px] font-bold text-white/80 leading-none">
                <div className="flex items-center gap-1 truncate">
                  <Clock className="w-3 h-3 text-[#FFE500] shrink-0" />
                  <span>{hero.durationDays}D / {hero.durationNights}N</span>
                </div>
                <div className="flex items-center gap-1 truncate">
                  <MapPin className="w-3 h-3 text-[#FFE500] shrink-0" />
                  <span>{hero.destination?.name || "Territory"}</span>
                </div>
                {/* <div className="flex items-center gap-1 col-span-2 truncate text-white">
                  <Calendar className="w-3 h-3 text-[#38bdf8] shrink-0" />
                  <span className="truncate">{departureDateStr} <span className="text-[#38bdf8] ml-1 font-extrabold">+3 batches</span></span>
                </div> */}
              </div>
            </div>
          </div>
        </Link>

        {/* 2×2 grid below hero */}
        {gridCards.length > 0 && (
          <div className="grid grid-cols-2 gap-3">
            {gridCards.map((pkg) => (
              <Link key={pkg.id} href={`/packages/${pkg.slug}`} className="block">
                <PackageCard pkg={pkg} />
              </Link>
            ))}
          </div>
        )}
      </div>

      {/* ── DESKTOP layout: 4 cards max, centered dynamically if < 4 ── */}
      {(() => {
        const desktopPkgs = packages.slice(0, 4);
        const count = desktopPkgs.length;
        const desktopColClass =
          count === 1
            ? "lg:grid-cols-1 lg:max-w-xs"
            : count === 2
            ? "lg:grid-cols-2 lg:max-w-xl"
            : count === 3
            ? "lg:grid-cols-3 lg:max-w-4xl"
            : "lg:grid-cols-4";

        return (
          <div className={`hidden lg:grid ${desktopColClass} gap-4 mx-auto justify-center w-full`}>
            {desktopPkgs.map((pkg, i) => (
              <Link key={pkg.id} href={`/packages/${pkg.slug}`} className="block relative">
                {/* FEATURED badge on the first card */}
                {i === 0 && (
                  <span className="absolute top-3 left-3 z-30 flex items-center gap-1 bg-primary text-white text-[8px] font-black uppercase tracking-widest px-2 py-1 rounded-full shadow-orange pointer-events-none">
                    <Star className="w-2.5 h-2.5 fill-white text-white" />
                    FEATURED
                  </span>
                )}
                <PackageCard pkg={pkg} />
              </Link>
            ))}
          </div>
        );
      })()}
    </>
  );
}

// ─── Smart package grid for regular destinations ───────────────────────────────
function PackageGrid({ packages, loading }: { packages: PublicPackage[]; loading: boolean }) {
  if (loading) {
    return (
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 lg:gap-4 justify-center">
        {[...Array(4)].map((_, i) => (
          <SkeletonCard key={i} />
        ))}
      </div>
    );
  }

  const count = packages.length;
  const desktopColClass =
    count === 1
      ? "lg:grid-cols-1 lg:max-w-xs"
      : count === 2
      ? "lg:grid-cols-2 lg:max-w-xl"
      : count === 3
      ? "lg:grid-cols-3 lg:max-w-4xl"
      : "lg:grid-cols-4";

  return (
    <div className={`grid grid-cols-2 ${desktopColClass} gap-3 lg:gap-4 mx-auto justify-center w-full`}>
      {packages.map((pkg) => (
        <Link key={pkg.id} href={`/packages/${pkg.slug}`} className="block">
          <PackageCard pkg={pkg} />
        </Link>
      ))}
    </div>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────
export default function DestinationExplorer() {
  const [selected, setSelected] = useState<DestinationCircle | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  // ── Fetch destinations ───────────────────────────────────────────────────────
  const { data: destinations = [] } = useQuery<PublicDestination[]>({
    queryKey: ["public-destinations"],
    queryFn: () => publicApi.getDestinations(),
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
    select: (data) => data.filter((d) => (d.packageCount || 0) > 0),
  });

  // Auto-select Matka Featured circle by default (only once)
  useEffect(() => {
    if (!selected) {
      setSelected({ id: NEW_LAUNCHES_ID, name: "Matka Featured", isNewLaunches: true });
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // ── Fetch newest packages across ALL destinations (for Matka Featured tab) ──
  const { data: newPackages = [], isFetching: newPackagesLoading } = useQuery<PublicPackage[]>({
    queryKey: ["new-launches-packages"],
    queryFn: async () => {
      const res = await publicApi.getPackages({
        status: "PUBLISHED",
        sort: "latest",
        limit: 5,
      });
      return res.packages;
    },
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
  });

  // ── Fetch packages for a specific destination tab ─────────────────────────────
  const { data: destPackages = [], isFetching: destPackagesLoading } = useQuery<PublicPackage[]>({
    queryKey: ["destination-packages", selected?.slug],
    queryFn: async () => {
      if (!selected?.slug) return [];
      const res = await publicApi.getPackages({
        destination: selected.slug,
        status: "PUBLISHED",
        limit: 4,
      });
      return res.packages;
    },
    enabled: !!selected?.slug && !selected.isNewLaunches,
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
  });

  const isNewTab = selected?.isNewLaunches === true;
  const packages = isNewTab ? newPackages : destPackages;
  const packagesLoading = isNewTab ? newPackagesLoading : destPackagesLoading;

  // Use the cover image of the newest package for the "Matka Featured" circle bg!
  const featuredCoverImage = newPackages[0]?.coverImage || null;

  // Matka Featured circle always first in the circles row
  const newCircle: DestinationCircle = {
    id: NEW_LAUNCHES_ID,
    name: "Matka Featured",
    isNewLaunches: true,
    coverImage: featuredCoverImage,
  };

  const allCircles: DestinationCircle[] = [
    newCircle,
    ...destinations.map((d) => ({
      id: d.id,
      name: d.name,
      slug: d.slug,
      coverImage: d.coverImage,
    })),
  ];

  const viewAllHref = isNewTab
    ? "/packages?sort=latest"
    : selected?.slug
    ? `/packages?destination=${selected.slug}`
    : "/packages";

  return (
    <section className="w-full bg-white pb-6 lg:pb-12 pt-3 lg:pt-4 relative z-30 rounded-t-none lg:rounded-t-[40px] mt-0 lg:-mt-10 shadow-none lg:shadow-[0_-10px_40px_rgba(0,0,0,0.15)]">
      <div className="max-w-7xl mx-auto">

        {/* ── Destination Circles Navigation ── */}
        <div className="px-4 lg:px-8 max-w-5xl mx-auto mb-4">
          <div className="flex justify-center w-full">
            {/* Wrapper div applied ONLY on desktop (sm: and above), unwrapped on mobile */}
            <div className="w-full sm:w-auto sm:bg-neutral-50/90 sm:border sm:border-neutral-200/80 sm:shadow-xs sm:backdrop-blur-md sm:rounded-full sm:px-6 sm:py-2.5">
              <div
                ref={scrollRef}
                className="flex items-center justify-center gap-5 sm:gap-7 overflow-x-auto w-full py-2 px-4 scrollbar-hide"
                style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
              >
                {/* Left brand indicator tag (desktop only) */}
                <div className="hidden sm:flex items-center gap-2 pr-4 border-r border-neutral-200 shrink-0 text-gray-400 select-none">
                  <div className="w-7 h-7 rounded-full bg-primary/10 flex items-center justify-center">
                    <MapPin className="w-3.5 h-3.5 text-primary" />
                  </div>
                  <span className="text-[10px] font-black uppercase tracking-wider text-gray-500">
                    Destinations
                  </span>
                </div>

                {allCircles.map((circle) => {
                  const isActive = selected?.id === circle.id;
                  const imageSrc = circle.coverImage;

                  return (
                    <button
                      key={circle.id}
                      onClick={() => setSelected(circle)}
                      className="flex flex-col items-center gap-1.5 shrink-0 group focus:outline-hidden"
                    >
                      {/* Ring + Circle */}
                      <div
                        className="relative rounded-full p-[2.5px] transition-transform duration-250 group-hover:scale-105"
                        style={{
                          width: "60px",
                          height: "60px",
                          background: isActive
                            ? "linear-gradient(135deg, #ff6600, #ff9500)"
                            : "linear-gradient(135deg, #e5e7eb, #d1d5db)",
                        }}
                      >
                        <div className="w-full h-full rounded-full overflow-hidden bg-white relative">
                          {imageSrc ? (
                            <Image
                              src={getOptimizedImageUrl(imageSrc, 150) || imageSrc}
                              alt={circle.name}
                              width={60}
                              height={60}
                              className="object-cover w-full h-full"
                            />
                          ) : (
                            <div className="w-full h-full bg-gradient-to-br from-primary to-orange-600 flex items-center justify-center">
                              <MapPin className="w-4 h-4 text-white/90" />
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Name + Active Underline (No cropping/truncating) */}
                      <div className="flex flex-col items-center">
                        <span
                          className={`text-[11px] sm:text-xs font-bold text-center leading-tight whitespace-nowrap transition-colors ${
                            isActive
                              ? "text-primary font-black"
                              : "text-gray-600 group-hover:text-gray-900"
                          }`}
                        >
                          {circle.name}
                        </span>
                        {isActive && (
                          <div className="w-5 h-[2.5px] bg-primary rounded-full mt-0.5 shadow-xs" />
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* ── Packages section ── */}
        <AnimatePresence mode="wait">
          {selected && (
            <motion.div
              key={selected.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.22 }}
              className="mt-2 px-4 lg:px-8"
            >
              {/* Empty state */}
              {!packagesLoading && packages.length === 0 && (
                <div className="py-10 flex flex-col items-center text-center gap-3">
                  <div className="w-14 h-14 rounded-full bg-primary-light flex items-center justify-center">
                    <Frown className="w-7 h-7 text-primary/60" />
                  </div>
                  <p className="text-gray-500 text-sm font-semibold max-w-xs">
                    {isNewTab
                      ? "No featured packages yet — launching soon! 🚀"
                      : `No trips available for ${selected.name} yet — launching soon! 🚀`}
                  </p>
                  <Link
                    href="/destinations"
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-primary hover:text-primary-dark transition-colors mt-1"
                  >
                    Explore More Destinations
                    <ChevronRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              )}

              {/* Package grid */}
              {(packagesLoading || packages.length > 0) && (
                <>
                  {isNewTab ? (
                    <NewLaunchesGrid packages={packages} loading={packagesLoading} />
                  ) : (
                    <PackageGrid packages={packages} loading={packagesLoading} />
                  )}

                  {/* View All button */}
                  {!packagesLoading && packages.length > 0 && (
                    <div className="flex justify-center mt-6">
                      <Link
                        href={viewAllHref}
                        className="inline-flex items-center gap-2 bg-primary hover:bg-primary-dark text-white font-bold text-sm uppercase tracking-wider px-8 py-3 rounded-full shadow-orange transition-all duration-200 hover:-translate-y-0.5"
                      >
                        View All →
                      </Link>
                    </div>
                  )}
                </>
              )}
            </motion.div>
          )}
        </AnimatePresence>

      </div>
    </section>
  );
}


