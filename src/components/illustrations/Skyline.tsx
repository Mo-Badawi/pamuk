"use client";

import clsx from "clsx";

/**
 * Istanbul from the water: mosque domes and minarets, Galata Tower, the
 * Bosphorus Bridge, a ferry (vapur), seagulls and tulips. Sunset in light
 * mode, a moonlit night in dark mode (colours come from .skyline in globals.css).
 */
export function Skyline({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 600 360" className={clsx("skyline block h-auto w-full", className)} aria-hidden>
      <defs>
        <linearGradient id="sky-g" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="var(--sky-top)" />
          <stop offset="1" stopColor="var(--sky-bottom)" />
        </linearGradient>
        <linearGradient id="sea-g" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="var(--sea-top)" />
          <stop offset="1" stopColor="var(--sea-bottom)" />
        </linearGradient>
      </defs>
      <rect width="600" height="360" rx="28" fill="url(#sky-g)" />

      {/* sun / moon */}
      <circle cx="470" cy="86" r="40" fill="var(--sun)" />
      <circle cx="486" cy="76" r="34" fill="var(--sun-cut)" />
      {/* stars (visible at night) */}
      <g fill="var(--star)">
        <circle cx="80" cy="50" r="2" />
        <circle cx="150" cy="90" r="1.6" />
        <circle cx="260" cy="40" r="2.2" />
        <circle cx="360" cy="70" r="1.5" />
        <circle cx="560" cy="150" r="1.8" />
        <circle cx="40" cy="130" r="1.4" />
      </g>

      {/* the bridge far away */}
      <g stroke="var(--far)" strokeWidth="3" fill="none" opacity="0.9">
        <path d="M330 214 H600" />
        <path d="M380 214 V150 M540 214 V150" strokeWidth="5" />
        <path d="M330 200 Q380 150 380 150 Q460 214 540 150 Q560 170 600 190" strokeWidth="2.2" />
        <path d="M400 214 V170 M420 214 V182 M440 214 V192 M460 214 V196 M480 214 V192 M500 214 V182 M520 214 V170" strokeWidth="1.2" />
      </g>

      {/* old city silhouette: mosque with domes and minarets */}
      <g fill="var(--city)">
        <path d="M40 230 V196 H70 V180 Q70 160 96 150 Q122 160 122 180 V196 H150 V230 Z" />
        <path d="M86 150 Q96 128 106 150 Z" />
        <rect x="95" y="118" width="2" height="12" />
        <path d="M110 196 Q150 150 190 196 Z" />
        <path d="M150 196 Q200 120 250 196 Z" />
        <rect x="140" y="196" width="130" height="34" />
        <path d="M196 132 Q200 120 204 132 Z" />
        {/* minarets */}
        <rect x="128" y="120" width="7" height="110" />
        <path d="M127 120 L131.5 92 L136 120 Z" />
        <rect x="126" y="150" width="11" height="4" />
        <rect x="262" y="112" width="7" height="118" />
        <path d="M261 112 L265.5 84 L270 112 Z" />
        <rect x="260" y="146" width="11" height="4" />
        <rect x="50" y="140" width="6" height="90" />
        <path d="M49 140 L53 116 L57 140 Z" />
      </g>

      {/* Galata Tower */}
      <g>
        <rect x="300" y="128" width="34" height="102" fill="var(--tower)" />
        <rect x="296" y="160" width="42" height="6" fill="var(--tower-dark)" />
        <rect x="306" y="140" width="6" height="12" rx="3" fill="var(--window)" />
        <rect x="322" y="140" width="6" height="12" rx="3" fill="var(--window)" />
        <rect x="312" y="180" width="10" height="16" rx="5" fill="var(--window)" />
        <path d="M294 130 L317 74 L340 130 Z" fill="var(--roof)" />
        <rect x="316" y="62" width="2" height="14" fill="var(--roof)" />
      </g>

      {/* houses */}
      <g>
        <rect x="270" y="196" width="28" height="34" fill="#e88c5a" />
        <rect x="336" y="190" width="30" height="40" fill="#f2c063" />
        <rect x="366" y="202" width="24" height="28" fill="#6fb7b4" />
        <path d="M268 196 L284 184 L300 196 Z" fill="#b34a3a" />
        <path d="M334 190 L351 176 L368 190 Z" fill="#b34a3a" />
        <g fill="var(--window)">
          <rect x="278" y="204" width="5" height="7" />
          <rect x="344" y="198" width="5" height="7" />
          <rect x="354" y="198" width="5" height="7" />
          <rect x="373" y="210" width="5" height="7" />
        </g>
      </g>

      {/* the Bosphorus */}
      <rect x="0" y="228" width="600" height="132" fill="url(#sea-g)" />
      <g stroke="var(--wave)" strokeWidth="3" strokeLinecap="round" fill="none" opacity="0.7">
        <path d="M40 262 q12 -6 24 0 t24 0" />
        <path d="M200 290 q12 -6 24 0 t24 0" />
        <path d="M430 270 q12 -6 24 0 t24 0" />
        <path d="M520 312 q12 -6 24 0 t24 0" />
      </g>

      {/* ferry */}
      <g>
        <path d="M380 262 H500 L488 284 H394 Z" fill="#fffdf8" stroke="#2a3150" strokeWidth="2.5" strokeLinejoin="round" />
        <rect x="402" y="246" width="78" height="16" rx="3" fill="#fffdf8" stroke="#2a3150" strokeWidth="2.5" />
        <rect x="436" y="230" width="12" height="16" fill="#d6323e" stroke="#2a3150" strokeWidth="2.5" />
        <g fill="#3a7fc1">
          <rect x="410" y="250" width="9" height="7" rx="2" />
          <rect x="425" y="250" width="9" height="7" rx="2" />
          <rect x="452" y="250" width="9" height="7" rx="2" />
          <rect x="467" y="250" width="9" height="7" rx="2" />
        </g>
        <path d="M384 276 H496" stroke="#d6323e" strokeWidth="3" />
      </g>

      {/* seagulls */}
      <g stroke="var(--gull)" strokeWidth="3" strokeLinecap="round" fill="none">
        <path d="M200 70 q8 -8 16 0 q8 -8 16 0" />
        <path d="M250 104 q6 -6 12 0 q6 -6 12 0" />
        <path d="M410 140 q6 -6 12 0 q6 -6 12 0" />
      </g>

      {/* quay wall + tulips in front */}
      <path d="M0 318 H600 V360 H0 Z" fill="var(--quay)" />
      <path d="M0 318 H600" stroke="var(--quay-edge)" strokeWidth="5" />
      <g>
        {[
          [30, "#d6323e"],
          [62, "#f0a818"],
          [520, "#d64882"],
          [552, "#d6323e"],
          [584, "#f0a818"],
        ].map(([x, c]) => (
          <g key={x as number} transform={`translate(${x} 318)`}>
            <path d="M0 0 V-26" stroke="#2f8a4e" strokeWidth="3" />
            <path d="M0 -12 q-10 -6 -12 -16 q8 4 12 12 z" fill="#2f8a4e" />
            <path d="M-8 -26 q0 -14 8 -16 q8 2 8 16 q-4 4 -8 4 q-4 0 -8 -4 z" fill={c as string} />
            <path d="M0 -42 v16" stroke="rgb(0 0 0 / 0.15)" strokeWidth="2" />
          </g>
        ))}
      </g>
    </svg>
  );
}
