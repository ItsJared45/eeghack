import { useState } from "react";

// [background, shape, text]
const palettes = [
  ["#5D3A70", "#D9FF73", "#ffffff"],
  ["#EF6A4C", "#F1EFE8", "#211C1B"],
  ["#211C1B", "#EF6A4C", "#ffffff"],
  ["#D9FF73", "#5D3A70", "#211C1B"],
  ["#DED9CF", "#EF6A4C", "#211C1B"],
];
const shapes = [
  "-right-10 -top-10 h-40 w-40 rounded-full",
  "-right-12 -top-12 h-44 w-44 rounded-full border-[28px]",
  "right-6 top-0 h-32 w-16 rounded-b-full",
];

// Draws a cover from the title, so no pictures are needed. Same title = same design.
export default function Cover({ title, rating, image }: { title: string; rating: number | null; image?: string | null }) {
  const [broken, setBroken] = useState(false);
  const n = [...title].reduce((sum, ch) => sum + ch.charCodeAt(0), 0);
  const [bg, accent, text] = palettes[n % palettes.length];
  const shape = shapes[n % shapes.length];

  // A picture was uploaded: show it. If it fails to load, fall back to the drawn cover.
  if (image && !broken) {
    return (
      <div className="relative aspect-[4/5] overflow-hidden rounded bg-[#DED9CF]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={image} alt={title} onError={() => setBroken(true)}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-4 pt-12 text-white">
          <h3 className="font-display break-words text-2xl leading-tight">{title}</h3>
          {rating != null && <p className="mt-1 text-sm font-semibold">★ {rating}.0</p>}
        </div>
      </div>
    );
  }

  return (
    <div className="relative flex aspect-[4/5] flex-col justify-end overflow-hidden rounded p-4" style={{ background: bg, color: text }}>
      <div className={`absolute transition-transform duration-500 group-hover:scale-110 ${shape}`}
        style={shape.includes("border") ? { borderColor: accent } : { background: accent }} />
      <h3 className="font-display relative break-words text-3xl leading-tight">{title}</h3>
      {rating != null && <p className="relative mt-2 text-sm font-semibold">★ {rating}.0</p>}
    </div>
  );
}