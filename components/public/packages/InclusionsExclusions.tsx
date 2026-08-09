"use client";

import { Check, X } from "lucide-react";

interface InclusionsExclusionsProps {
  inclusions: string[];
  exclusions: string[];
}

export default function InclusionsExclusions({ inclusions, exclusions }: InclusionsExclusionsProps) {
  const hasInclusions = inclusions.length > 0;
  const hasExclusions = exclusions.length > 0;

  // If both empty, render nothing
  if (!hasInclusions && !hasExclusions) return null;

  return (
    <div className={`grid grid-cols-1 ${hasInclusions && hasExclusions ? "md:grid-cols-2" : ""} gap-8`}>
      {/* Inclusions Panel — only shown when inclusions exist */}
      {hasInclusions && (
        <div className="bg-white border border-gray-border rounded-2xl p-6 space-y-4">
          <h4 className="font-sans font-bold text-sm text-black flex items-center gap-2">
            <span className="w-6 h-6 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center border border-emerald-200">
              <Check className="w-4 h-4" />
            </span>
            <span>What's Included</span>
          </h4>
          <ul className="space-y-3">
            {inclusions.map((item, idx) => (
              <li key={idx} className="flex items-start gap-2.5 text-xs md:text-sm font-semibold text-gray-dark">
                <span className="text-emerald-500 font-extrabold shrink-0 mt-0.5">✓</span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Exclusions Panel — only shown when exclusions exist */}
      {hasExclusions && (
        <div className="bg-white border border-gray-border rounded-2xl p-6 space-y-4">
          <h4 className="font-sans font-bold text-sm text-black flex items-center gap-2">
            <span className="w-6 h-6 rounded-lg bg-rose-50 text-rose-600 flex items-center justify-center border border-rose-200">
              <X className="w-3.5 h-3.5" />
            </span>
            <span>What's Excluded</span>
          </h4>
          <ul className="space-y-3">
            {exclusions.map((item, idx) => (
              <li key={idx} className="flex items-start gap-2.5 text-xs md:text-sm font-semibold text-gray-dark">
                <span className="text-rose-500 font-extrabold shrink-0 mt-0.5">✗</span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
