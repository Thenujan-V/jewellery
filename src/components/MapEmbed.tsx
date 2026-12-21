"use client";
import { useState } from "react";
import { shop } from "@/data/shop";

/** Google Map loads only when asked for, so there is no third-party cost on page load. */
export default function MapEmbed() {
  const [on, setOn] = useState(false);
  return (
    <div className="relative min-h-[380px] overflow-hidden bg-raise lg:min-h-[520px]">
      {on ? (
        <iframe
          title={`Map: ${shop.address.full}`}
          src={shop.address.mapsEmbed}
          className="absolute inset-0 h-full w-full border-0"
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
        />
      ) : (
        <>
          <svg aria-hidden viewBox="0 0 400 520" className="absolute inset-0 h-full w-full text-fg" preserveAspectRatio="xMidYMid slice" fill="none" stroke="currentColor">
            <g strokeOpacity=".12" strokeWidth="1">
              {[40, 96, 150, 214, 270, 330, 396, 450].map((y, i) => <path key={y} d={`M-10 ${y + 26} L 420 ${y - 20 + (i % 3) * 12}`} />)}
              {[70, 292, 352].map((x) => <path key={x} d={`M${x} -10 L ${x + 46} 530`} />)}
            </g>
            <path d="M150 -10 C 172 120 176 210 190 290 S 226 440 236 530" strokeOpacity=".5" strokeWidth="5" />
          </svg>
          <span aria-hidden className="absolute left-[46.5%] top-[50%] h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent ring-8 ring-accent/20" />
          <div className="absolute inset-x-0 bottom-0 flex flex-wrap items-center gap-x-7 gap-y-3 p-6 sm:p-8">
            <button type="button" className="btn-solid" onClick={() => setOn(true)}>Show map</button>
            <a href={shop.address.mapsUrl} target="_blank" rel="noopener noreferrer" className="link-u text-[15px]">Open Google Maps</a>
          </div>
        </>
      )}
    </div>
  );
}
