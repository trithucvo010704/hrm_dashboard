"use client";

import React from "react";

type Tone = "orange" | "green" | "blue" | "slate" | "rose";

const toneClass: Record<Tone, string> = {
  orange: "bg-orange-50 text-[#f97316]",
  green: "bg-emerald-50 text-emerald-600",
  blue: "bg-sky-50 text-sky-600",
  slate: "bg-slate-100 text-slate-600",
  rose: "bg-rose-50 text-rose-600",
};

export default function SocialRpaStatCard({
  icon: Icon,
  label,
  value,
  hint,
  tone = "slate",
}: {
  icon: React.ElementType;
  label: string;
  value: string;
  hint: string;
  tone?: Tone;
}) {
  return (
    <div className="relative overflow-hidden rounded-xl border border-slate-200 bg-white/85 p-5 shadow-sm">
      <div className={`mb-4 grid h-10 w-10 place-items-center rounded-lg ${toneClass[tone]}`}>
        <Icon className="h-5 w-5" />
      </div>
      <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">{label}</p>
      <h3 className="mt-2 truncate text-3xl font-black text-slate-800">{value}</h3>
      <p className="mt-2 line-clamp-2 text-xs font-medium text-slate-500">{hint}</p>
    </div>
  );
}
