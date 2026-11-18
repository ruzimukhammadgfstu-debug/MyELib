import React, { useState, useMemo } from 'react';
import { SOUVENIR_COLLECTION, SOUVENIR_MAP } from './souvenirData';
import type { SouvenirCategory, SouvenirId, SouvenirMetadata } from './souvenirData';
import './souvenirStyles.css';

/* ============================================================================
   SHARED MULTI-MATERIAL SVG DEFINITIONS (METALLICS, GLASS, CERAMIC, WOOD)
   ============================================================================ */

const SharedMaterialDefs: React.FC = () => (
  <defs>
    {/* 1. Antique Gold Cylindrical & Specular Gradients */}
    <linearGradient id="elib-gold-cylinder" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stopColor="#5C4010" />
      <stop offset="18%" stopColor="#B88B28" />
      <stop offset="38%" stopColor="#F7E7A9" />
      <stop offset="52%" stopColor="#D4AF37" />
      <stop offset="76%" stopColor="#8A6418" />
      <stop offset="92%" stopColor="#B88B28" />
      <stop offset="100%" stopColor="#3F2B08" />
    </linearGradient>

    <linearGradient id="elib-gold-vertical" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stopColor="#F7E7A9" />
      <stop offset="35%" stopColor="#D4AF37" />
      <stop offset="75%" stopColor="#9A721C" />
      <stop offset="100%" stopColor="#4A340A" />
    </linearGradient>

    <radialGradient id="elib-gold-dome" cx="38%" cy="32%" r="65%">
      <stop offset="0%" stopColor="#FFF5CC" />
      <stop offset="30%" stopColor="#E6C35C" />
      <stop offset="68%" stopColor="#B58922" />
      <stop offset="100%" stopColor="#4D3608" />
    </radialGradient>

    {/* 2. Dark Aged Bronze Gradients */}
    <linearGradient id="elib-bronze-cylinder" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stopColor="#1E140B" />
      <stop offset="25%" stopColor="#5A4027" />
      <stop offset="48%" stopColor="#8C6944" />
      <stop offset="72%" stopColor="#4A3520" />
      <stop offset="100%" stopColor="#1A1109" />
    </linearGradient>

    <linearGradient id="elib-bronze-vertical" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stopColor="#7C5B38" />
      <stop offset="50%" stopColor="#4A3520" />
      <stop offset="100%" stopColor="#1E130A" />
    </linearGradient>

    {/* 3. Hand-Hammered Bukhara Copper Gradients */}
    <linearGradient id="elib-copper-cylinder" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stopColor="#3D1E10" />
      <stop offset="20%" stopColor="#9C522B" />
      <stop offset="42%" stopColor="#F2B28D" />
      <stop offset="58%" stopColor="#C87543" />
      <stop offset="82%" stopColor="#7A3B1E" />
      <stop offset="100%" stopColor="#2E150A" />
    </linearGradient>

    <radialGradient id="elib-copper-bowl" cx="35%" cy="35%" r="68%">
      <stop offset="0%" stopColor="#FAD0B4" />
      <stop offset="28%" stopColor="#D98250" />
      <stop offset="65%" stopColor="#9E4F24" />
      <stop offset="90%" stopColor="#52250E" />
      <stop offset="100%" stopColor="#2B1206" />
    </radialGradient>

    {/* 4. Warm Walnut & Polished Mahogany Wood Gradients */}
    <linearGradient id="elib-walnut-plinth" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stopColor="#1D0E05" />
      <stop offset="20%" stopColor="#4B2812" />
      <stop offset="45%" stopColor="#754322" />
      <stop offset="65%" stopColor="#522D15" />
      <stop offset="90%" stopColor="#361B0B" />
      <stop offset="100%" stopColor="#1A0C04" />
    </linearGradient>

    <linearGradient id="elib-walnut-step" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stopColor="#85512D" />
      <stop offset="35%" stopColor="#573116" />
      <stop offset="100%" stopColor="#241106" />
    </linearGradient>

    {/* 5. Rishtan & Samarkand Turquoise Ceramic Glazes */}
    <radialGradient id="elib-turquoise-ceramic" cx="36%" cy="30%" r="70%">
      <stop offset="0%" stopColor="#9BF0FF" />
      <stop offset="22%" stopColor="#30C5E6" />
      <stop offset="55%" stopColor="#1589A8" />
      <stop offset="82%" stopColor="#0B526B" />
      <stop offset="100%" stopColor="#052C3B" />
    </radialGradient>

    <linearGradient id="elib-turquoise-fluted" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stopColor="#083D4F" />
      <stop offset="28%" stopColor="#1CA9C9" />
      <stop offset="48%" stopColor="#7CE8FF" />
      <stop offset="70%" stopColor="#1585A1" />
      <stop offset="100%" stopColor="#062B38" />
    </linearGradient>

    <linearGradient id="elib-cobalt-glaze" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stopColor="#266BB5" />
      <stop offset="50%" stopColor="#0F4C81" />
      <stop offset="100%" stopColor="#072240" />
    </linearGradient>

    {/* 6. Deep Emerald & Crystal Glass Gradients */}
    <linearGradient id="elib-glass-shell" x1="0%" y1="0%" x2="100%" y2="15%">
      <stop offset="0%" stopColor="rgba(255, 255, 255, 0.52)" />
      <stop offset="22%" stopColor="rgba(215, 244, 252, 0.18)" />
      <stop offset="55%" stopColor="rgba(180, 228, 240, 0.06)" />
      <stop offset="82%" stopColor="rgba(212, 175, 55, 0.16)" />
      <stop offset="100%" stopColor="rgba(255, 255, 255, 0.45)" />
    </linearGradient>

    <radialGradient id="elib-emerald-lens" cx="35%" cy="32%" r="68%">
      <stop offset="0%" stopColor="#72F2EB" />
      <stop offset="25%" stopColor="#188C7A" />
      <stop offset="58%" stopColor="#0C473C" />
      <stop offset="85%" stopColor="#06211B" />
      <stop offset="100%" stopColor="#020F0C" />
    </radialGradient>

    <linearGradient id="elib-emerald-ink" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stopColor="#245C49" />
      <stop offset="45%" stopColor="#112E24" />
      <stop offset="85%" stopColor="#071712" />
      <stop offset="100%" stopColor="#030B08" />
    </linearGradient>

    {/* 7. Aged Ivory & Parchment Gradients */}
    <radialGradient id="elib-ivory-sphere" cx="35%" cy="30%" r="68%">
      <stop offset="0%" stopColor="#FFFDF7" />
      <stop offset="35%" stopColor="#F4ECD8" />
      <stop offset="70%" stopColor="#D6C39E" />
      <stop offset="92%" stopColor="#9E845A" />
      <stop offset="100%" stopColor="#634E2E" />
    </radialGradient>

    <linearGradient id="elib-ivory-feather" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stopColor="#FFFDF9" />
      <stop offset="45%" stopColor="#F4ECD8" />
      <stop offset="82%" stopColor="#DFCFAF" />
      <stop offset="100%" stopColor="#B89F72" />
    </linearGradient>

    {/* 8. Golden Quartz Sand Gradient */}
    <linearGradient id="elib-auric-sand" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stopColor="#FCE89C" />
      <stop offset="45%" stopColor="#DFAD3A" />
      <stop offset="85%" stopColor="#9E6E14" />
      <stop offset="100%" stopColor="#614006" />
    </linearGradient>

    {/* 9. Morocco Charcoal-Emerald Leather Pattern */}
    <pattern id="elib-leather-grain" width="6" height="6" patternUnits="userSpaceOnUse">
      <rect width="6" height="6" fill="#18221E" />
      <path d="M0 3 L3 0 L6 3 L3 6 Z" fill="#22302A" opacity="0.65" />
      <circle cx="3" cy="3" r="0.8" fill="#0E1512" />
    </pattern>

    {/* 10. Timurid Mosaic Tile Pattern */}
    <pattern id="elib-mosaic-grid" width="8" height="8" patternUnits="userSpaceOnUse">
      <rect width="8" height="8" fill="#0F4C81" />
      <path d="M4 0 L8 4 L4 8 L0 4 Z" fill="#1CA9C9" opacity="0.7" />
      <circle cx="4" cy="4" r="1.3" fill="#D4AF37" />
    </pattern>
  </defs>
);

/* ============================================================================
   SOUVENIR 1: ANTIQUE BRASS HOURGLASS WITH TRANSPARENT GLASS & GOLDEN SAND
   ============================================================================ */

export const BrassHourglassSVG: React.FC<{ flipped?: boolean }> = ({ flipped = false }) => (
  <svg
    viewBox="0 0 160 220"
    className="elib-souvenir-svg"
    role="img"
    aria-label="Antique brass hourglass with transparent glass and golden sand"
  >
    <SharedMaterialDefs />

    {/* Base Walnut & Brass Pedestal */}
    <g id="hourglass-base">
      <ellipse cx="80" cy="204" rx="52" ry="7" fill="rgba(10, 5, 2, 0.65)" />
      {/* Bottom Walnut Ring */}
      <path
        d="M32 195 C32 191, 128 191, 128 195 L132 202 C132 206, 28 206, 28 202 Z"
        fill="url(#elib-walnut-plinth)"
        stroke="#8A6418"
        strokeWidth="0.8"
      />
      {/* Stepped Brass Plinth */}
      <path
        d="M35 186 L125 186 L129 195 L31 195 Z"
        fill="url(#elib-gold-cylinder)"
        stroke="#4A3520"
        strokeWidth="0.9"
      />
      {/* Guilloche Engraved Base Band */}
      <rect
        x="38"
        y="188.5"
        width="84"
        height="4"
        rx="1.5"
        fill="url(#elib-bronze-cylinder)"
        opacity="0.75"
      />
      <path
        d="M42 190.5 L118 190.5"
        stroke="#F7E7A9"
        strokeWidth="1"
        strokeDasharray="3 2.5"
      />
      {/* Upper Base Moulding */}
      <path
        d="M40 180 L120 180 L124 186 L36 186 Z"
        fill="url(#elib-gold-cylinder)"
        stroke="#3F2B08"
        strokeWidth="0.7"
      />
    </g>

    {/* Top Brass Cap & Finial */}
    <g id="hourglass-crown">
      <path
        d="M32 30 L128 30 L124 36 L36 36 Z"
        fill="url(#elib-gold-cylinder)"
        stroke="#3F2B08"
        strokeWidth="0.8"
      />
      <path
        d="M36 36 L124 36 L120 42 L40 42 Z"
        fill="url(#elib-bronze-cylinder)"
        stroke="#2B1C08"
        strokeWidth="0.7"
      />
      <path
        d="M29 24 C29 21, 131 21, 131 24 L128 30 L32 30 Z"
        fill="url(#elib-gold-cylinder)"
        stroke="#5C4010"
        strokeWidth="0.8"
      />
      <path
        d="M40 26.5 L120 26.5"
        stroke="#FFF5CC"
        strokeWidth="0.9"
        strokeDasharray="4 2"
      />
      {/* Top Compass-Rose Finial */}
      <path
        d="M72 23 C72 17, 88 17, 88 23 Z"
        fill="url(#elib-gold-dome)"
        stroke="#4A3520"
        strokeWidth="0.8"
      />
      <circle cx="80" cy="14" r="4.5" fill="url(#elib-gold-dome)" stroke="#4A3520" strokeWidth="0.7" />
      <path d="M80 7 L82 12 L78 12 Z" fill="#F7E7A9" />
    </g>

    {/* Back Two Turned Brass Columns (Depth Layer) */}
    <g id="hourglass-rear-pillars" opacity="0.78">
      {[50, 110].map((xPos) => (
        <g key={`rear-col-${xPos}`}>
          <rect
            x={xPos - 2.5}
            y="42"
            width="5"
            height="138"
            fill="url(#elib-bronze-cylinder)"
          />
          <ellipse cx={xPos} cy="75" rx="4.2" ry="2.5" fill="url(#elib-gold-cylinder)" />
          <ellipse cx={xPos} cy="111" rx="5" ry="3" fill="url(#elib-gold-cylinder)" />
          <ellipse cx={xPos} cy="147" rx="4.2" ry="2.5" fill="url(#elib-gold-cylinder)" />
        </g>
      ))}
    </g>

    {/* Hand-Blown Double Crystal Ampoule & Golden Sand */}
    <g
      id="hourglass-ampoule"
      style={{
        transform: flipped ? 'rotate(180deg)' : 'rotate(0deg)',
        transformOrigin: '80px 111px',
        transition: 'transform 0.85s cubic-bezier(0.34, 1.56, 0.64, 1)',
      }}
    >
      {/* Outer Glass Wall Shadow/Glow */}
      <path
        d="M48 42 C48 76, 73 98, 76.5 111 C73 124, 48 146, 48 180 L112 180 C112 146, 87 124, 83.5 111 C87 98, 112 76, 112 42 Z"
        fill="url(#elib-glass-shell)"
        stroke="rgba(247, 231, 169, 0.65)"
        strokeWidth="1.3"
      />

      {/* Upper Bulb Golden Sand (Draining) with Conical Crater */}
      <path
        d="M55 72 Q68 79 80 80 Q92 79 105 72 C100 88, 85 101, 82 109 L78 109 C75 101, 60 88, 55 72 Z"
        fill="url(#elib-auric-sand)"
      />
      {/* Upper Sand Surface Ellipse */}
      <ellipse
        cx="80"
        cy="72"
        rx="25"
        ry="4.8"
        fill="#FCE89C"
        stroke="#C99626"
        strokeWidth="0.6"
      />
      <ellipse cx="80" cy="73.2" rx="14" ry="2.2" fill="#B58318" opacity="0.65" />

      {/* Cascading Sand Stream in Lower Chamber */}
      <line
        x1="80"
        y1="110"
        x2="80"
        y2="156"
        stroke="#FCE89C"
        strokeWidth="2.1"
        strokeDasharray="3 2"
        className="svg-anim-sand-stream"
      />
      <line
        x1="80"
        y1="110"
        x2="80"
        y2="156"
        stroke="#D4AF37"
        strokeWidth="1"
         opacity="0.85"
      />

      {/* Lower Bulb Accumulated Sand Mound */}
      <path
        d="M50 178 C53 164, 69 149, 80 147 C91 149, 107 164, 110 178 Z"
        fill="url(#elib-auric-sand)"
      />
      {/* Shimmering Sand Grains & Specular Highlights */}
      <path
        d="M80 147 C74 156, 62 169, 54 178 L80 178 Z"
        fill="rgba(255, 248, 204, 0.38)"
      />
      <circle cx="75" cy="166" r="1" fill="#FFFDF0" />
      <circle cx="84" cy="162" r="1.2" fill="#FFFDF0" />
      <circle cx="71" cy="172" r="0.9" fill="#FFFDF0" />
      <circle cx="88" cy="171" r="1.1" fill="#FFFDF0" />
      <circle cx="78" cy="154" r="0.8" fill="#FFFDF0" />
      <circle cx="79" cy="132" r="0.9" fill="#FCE89C" />
      <circle cx="81.2" cy="141" r="0.8" fill="#FCE89C" />

      {/* High-Refraction Curved Glass Specular Highlights */}
      <path
        d="M53 48 C53 72, 70 92, 75 106"
        fill="none"
        stroke="rgba(255, 255, 255, 0.78)"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      <path
        d="M57 52 C57 70, 71 88, 76 101"
        fill="none"
        stroke="rgba(255, 255, 255, 0.35)"
        strokeWidth="1.1"
        strokeLinecap="round"
      />
      <path
        d="M53 173 C53 151, 70 131, 75 116"
        fill="none"
        stroke="rgba(255, 255, 255, 0.72)"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <path
        d="M106 49 C106 72, 91 92, 86 105"
        fill="none"
        stroke="rgba(247, 231, 169, 0.45)"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path
        d="M106 172 C106 151, 91 131, 86 117"
        fill="none"
        stroke="rgba(247, 231, 169, 0.45)"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </g>

    {/* Center Waisted Brass Collar Ring (Filigree Mount) */}
    <g id="hourglass-waist-collar">
      <ellipse
        cx="80"
        cy="111"
        rx="10.5"
        ry="4.2"
        fill="url(#elib-gold-cylinder)"
        stroke="#3F2B08"
        strokeWidth="0.9"
      />
      <ellipse cx="80" cy="111" rx="7.5" ry="2" fill="url(#elib-bronze-cylinder)" />
      <circle cx="74" cy="111" r="1.1" fill="#FFF5CC" />
      <circle cx="80" cy="111.5" r="1.3" fill="#1CA9C9" />
      <circle cx="86" cy="111" r="1.1" fill="#FFF5CC" />
    </g>

    {/* Front Two Fluted Brass Baluster Pillars */}
    <g id="hourglass-front-pillars">
      {[39, 121].map((xPos) => (
        <g key={`front-col-${xPos}`}>
          {/* Pillar Shaft */}
          <rect
            x={xPos - 3.8}
            y="42"
            width="7.6"
            height="138"
            fill="url(#elib-gold-cylinder)"
            stroke="#4A3520"
            strokeWidth="0.6"
          />
          {/* Vertical Fluting Highlight */}
          <line
            x1={xPos - 1}
            y1="44"
            x2={xPos - 1}
            y2="178"
            stroke="#FFF5CC"
            strokeWidth="1.1"
            opacity="0.7"
          />
          {/* Capital & Base Knobs */}
          <rect
            x={xPos - 5.5}
            y="42"
            width="11"
            height="5"
            rx="1.5"
            fill="url(#elib-gold-cylinder)"
            stroke="#3F2B08"
            strokeWidth="0.6"
          />
          <rect
            x={xPos - 5.5}
            y="175"
            width="11"
            height="5"
            rx="1.5"
            fill="url(#elib-gold-cylinder)"
            stroke="#3F2B08"
            strokeWidth="0.6"
          />
          {/* Turned Baluster Rings */}
          <ellipse
            cx={xPos}
            cy="68"
            rx="5.6"
            ry="3"
            fill="url(#elib-gold-cylinder)"
            stroke="#3F2B08"
            strokeWidth="0.6"
          />
          <ellipse
            cx={xPos}
            cy="111"
            rx="6.8"
            ry="4.2"
            fill="url(#elib-gold-dome)"
            stroke="#3F2B08"
            strokeWidth="0.7"
          />
          <ellipse
            cx={xPos}
            cy="154"
            rx="5.6"
            ry="3"
            fill="url(#elib-gold-cylinder)"
            stroke="#3F2B08"
            strokeWidth="0.6"
          />
        </g>
      ))}
      {/* Horizontal Tension Tie-Bar Joining Center Knobs */}
      <path
        d="M45 111 L70 111 M90 111 L115 111"
        stroke="url(#elib-gold-cylinder)"
        strokeWidth="2.2"
      />
    </g>
  </svg>
);

/* ============================================================================
   SOUVENIR 2: TRADITIONAL UZBEK CERAMIC VASE (RISHTAN & SAMARKAND MAJOLICA)
   ============================================================================ */

export const UzbekCeramicVaseSVG: React.FC = () => (
  <svg
    viewBox="0 0 160 220"
    className="elib-souvenir-svg"
    role="img"
    aria-label="Traditional Uzbek ceramic vase with intricate blue and turquoise ornaments"
  >
    <SharedMaterialDefs />

    <clipPath id="vase-body-clip">
      <path d="M62 28 C66 28, 94 28, 98 28 C93 40, 91 56, 95 68 C108 86, 128 106, 126 138 C124 166, 104 185, 96 193 L64 193 C56 185, 36 166, 34 138 C32 106, 52 86, 65 68 C69 56, 67 40, 62 28 Z" />
    </clipPath>

    {/* Base Shadow & Walnut Foot Pad */}
    <ellipse cx="80" cy="204" rx="44" ry="6.5" fill="rgba(10, 5, 2, 0.65)" />
    <path
      d="M54 197 L106 197 L110 203 L50 203 Z"
      fill="url(#elib-walnut-plinth)"
      stroke="#8A6418"
      strokeWidth="0.7"
    />
    {/* Gilded Ceramic Foot Ring */}
    <path
      d="M60 191 L100 191 L104 197 L56 197 Z"
      fill="url(#elib-gold-cylinder)"
      stroke="#4A3520"
      strokeWidth="0.8"
    />

    {/* Twin Ornate Scrolled Amphora Handles */}
    <g id="uzbek-vase-handles">
      {/* Left Handle */}
      <path
        d="M65 52 C42 46, 26 68, 34 92 C38 103, 46 108, 44 116"
        fill="none"
        stroke="url(#elib-gold-cylinder)"
        strokeWidth="6.5"
        strokeLinecap="round"
      />
      <path
        d="M65 52 C42 46, 26 68, 34 92 C38 103, 46 108, 44 116"
        fill="none"
        stroke="#0F4C81"
        strokeWidth="2.4"
        strokeDasharray="4 3"
        strokeLinecap="round"
      />
      <circle cx="33" cy="72" r="4" fill="url(#elib-turquoise-ceramic)" stroke="#D4AF37" strokeWidth="1" />

      {/* Right Handle */}
      <path
        d="M95 52 C118 46, 134 68, 126 92 C122 103, 114 108, 116 116"
        fill="none"
        stroke="url(#elib-gold-cylinder)"
        strokeWidth="6.5"
        strokeLinecap="round"
      />
      <path
        d="M95 52 C118 46, 134 68, 126 92 C122 103, 114 108, 116 116"
        fill="none"
        stroke="#0F4C81"
        strokeWidth="2.4"
        strokeDasharray="4 3"
        strokeLinecap="round"
      />
      <circle cx="127" cy="72" r="4" fill="url(#elib-turquoise-ceramic)" stroke="#D4AF37" strokeWidth="1" />
    </g>

    {/* Main Vase Vessel Body & Clipped Uzbek Ornamental Bands */}
    <g clipPath="url(#vase-body-clip)">
      {/* Base Vitrified Turquoise Ishkor Glaze */}
      <rect x="25" y="24" width="110" height="175" fill="url(#elib-turquoise-ceramic)" />

      {/* Neck Cobalt & Gold Collar Band */}
      <rect x="52" y="28" width="56" height="22" fill="url(#elib-cobalt-glaze)" />
      <path
        d="M55 42 L61 34 L67 42 L73 34 L79 42 L85 34 L91 42 L97 34 L103 42"
        fill="none"
        stroke="#D4AF37"
        strokeWidth="1.6"
      />

      {/* Shoulder Aged Ivory Arabesque Band */}
      <path
        d="M35 72 Q80 84 125 72 L125 94 Q80 106 35 94 Z"
        fill="#F4ECD8"
        stroke="#D4AF37"
        strokeWidth="1.5"
      />
      {/* Scalloped Islimi Petals along Shoulder */}
      {[44, 58, 72, 86, 100, 114].map((x) => (
        <g key={`petal-${x}`} transform={`translate(${x}, 85)`}>
          <path
            d="M0 -8 C4 -4, 4 4, 0 8 C-4 4, -4 -4, 0 -8 Z"
            fill="#0F4C81"
            stroke="#D4AF37"
            strokeWidth="0.8"
          />
          <circle cx="0" cy="0" r="1.8" fill="#1CA9C9" />
        </g>
      ))}

      {/* Grand Central Cobalt Majolica Belly Band */}
      <path
        d="M28 108 Q80 122 132 108 L132 162 Q80 176 28 162 Z"
        fill="url(#elib-cobalt-glaze)"
        stroke="#D4AF37"
        strokeWidth="2"
      />
      {/* Upper & Lower Gold Fretwork Borders */}
      <path
        d="M30 113 Q80 127 130 113"
        fill="none"
        stroke="#F7E7A9"
        strokeWidth="1.4"
        strokeDasharray="3 2.5"
      />
      <path
        d="M30 157 Q80 171 130 157"
        fill="none"
        stroke="#F7E7A9"
        strokeWidth="1.4"
        strokeDasharray="3 2.5"
      />

      {/* Central Rishtan Chor-Barg (Eight-Pointed Star & Almond Mandala) */}
      <g transform="translate(80, 138)">
        {/* Outer Gold Starburst */}
        <polygon
          points="0,-24 6,-9 22,-15 11,-2 24,6 9,9 14,23 0,13 -14,23 -9,9 -24,6 -11,-2 -22,-15 -6,-9"
          fill="#D4AF37"
          stroke="#F4ECD8"
          strokeWidth="0.8"
        />
        {/* Inner Turquoise Medallion */}
        <circle r="15" fill="url(#elib-turquoise-ceramic)" stroke="#F4ECD8" strokeWidth="1.2" />
        {/* 8 Delicate Ivory Petals */}
        {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
          <path
            key={`rosette-${deg}`}
            d="M0 -2 C2.5 -7, 2.5 -12, 0 -14 C-2.5 -12, -2.5 -7, 0 -2 Z"
            fill="#F4ECD8"
            transform={`rotate(${deg})`}
          />
        ))}
        <circle r="5" fill="#0F4C81" stroke="#D4AF37" strokeWidth="1.2" />
        <circle r="2" fill="#F7E7A9" />
      </g>

      {/* Flanking Uzbek Badam (Paisley/Almond) Motifs */}
      {[-34, 34].map((offset) => (
        <g key={`badam-${offset}`} transform={`translate(${80 + offset}, 136)`}>
          <path
            d="M0 -13 C8 -8, 10 5, 0 13 C-10 5, -8 -8, 0 -13 Z"
            fill="#1CA9C9"
            stroke="#F4ECD8"
            strokeWidth="1.1"
          />
          <path
            d="M0 -7 C4 -4, 5 3, 0 7 C-5 3, -4 -4, 0 -7 Z"
            fill="#D4AF37"
          />
          <circle cx="0" cy="0" r="1.8" fill="#0F4C81" />
        </g>
      ))}

      {/* Lower Lotus & Arch Base Band */}
      <path
        d="M36 174 L48 164 L60 174 L72 164 L84 174 L96 164 L108 174 L120 164"
        fill="none"
        stroke="#D4AF37"
        strokeWidth="1.8"
      />
      <path
        d="M36 180 L124 180"
        stroke="#F4ECD8"
        strokeWidth="1.5"
        strokeDasharray="5 3"
      />

      {/* 3D Cylindrical Shading & High-Gloss Ceramic Specular Reflection */}
      <path
        d="M30 25 L62 25 L62 195 L30 195 Z"
        fill="url(#elib-glass-shell)"
        opacity="0.45"
      />
      <path
        d="M98 25 L132 25 L132 195 L98 195 Z"
        fill="rgba(4, 18, 26, 0.36)"
      />
    </g>

    {/* Vase Contour Outline & Flared Gold Lip */}
    <path
      d="M62 28 C66 28, 94 28, 98 28 C93 40, 91 56, 95 68 C108 86, 128 106, 126 138 C124 166, 104 185, 96 193 L64 193 C56 185, 36 166, 34 138 C32 106, 52 86, 65 68 C69 56, 67 40, 62 28 Z"
      fill="none"
      stroke="#D4AF37"
      strokeWidth="1.2"
    />

    {/* Specular Glaze Highlight Curve on Left Shoulder & Belly */}
    <path
      d="M68 36 C66 50, 64 62, 54 80 C44 98, 41 118, 44 144"
      fill="none"
      stroke="rgba(255, 255, 255, 0.68)"
      strokeWidth="3.2"
      strokeLinecap="round"
    />
    <path
      d="M52 154 C54 164, 60 174, 66 182"
      fill="none"
      stroke="rgba(255, 255, 255, 0.45)"
      strokeWidth="2"
      strokeLinecap="round"
    />

    {/* Top Flared Rim with Interior Mouth Depth */}
    <ellipse
      cx="80"
      cy="28"
      rx="20"
      ry="4.8"
      fill="url(#elib-gold-cylinder)"
      stroke="#4A3520"
      strokeWidth="0.9"
    />
    <ellipse cx="80" cy="28" rx="14.5" ry="2.8" fill="#062330" />
  </svg>
);

/* ============================================================================
   SOUVENIR 3: MINIATURE SAMARKAND REGISTAN ARCHITECTURAL MODEL
   ============================================================================ */

export const SamarkandRegistanSVG: React.FC = () => (
  <svg
    viewBox="0 0 180 220"
    className="elib-souvenir-svg"
    role="img"
    aria-label="Miniature Samarkand Registan architectural model with detailed mosaics and turquoise domes"
  >
    <SharedMaterialDefs />

    {/* Ground Shadow & Two-Tiered Walnut Plinth */}
    <ellipse cx="90" cy="206" rx="76" ry="7" fill="rgba(10, 5, 2, 0.7)" />
    <path
      d="M16 194 L164 194 L170 204 L10 204 Z"
      fill="url(#elib-walnut-plinth)"
      stroke="#8A6418"
      strokeWidth="0.9"
    />
    <path
      d="M22 186 L158 186 L163 194 L17 194 Z"
      fill="url(#elib-walnut-step)"
      stroke="#D4AF37"
      strokeWidth="0.7"
    />
    {/* Brass Engraved Plaque on Plinth */}
    <rect
      x="62"
      y="196"
      width="56"
      height="5.5"
      rx="1.5"
      fill="url(#elib-gold-cylinder)"
      stroke="#3F2B08"
      strokeWidth="0.6"
    />
    <line x1="68" y1="198.8" x2="112" y2="198.8" stroke="#3F2B08" strokeWidth="1" strokeDasharray="2 1.5" />

    {/* Flanking Ribbed Turquoise Domes (Behind Side Wings) */}
    {[48, 132].map((cx) => (
      <g key={`side-dome-${cx}`}>
        {/* Cylindrical Drum (Gardish) */}
        <rect
          x={cx - 12}
          y="92"
          width="24"
          height="14"
          fill="#0F4C81"
          stroke="#D4AF37"
          strokeWidth="0.8"
        />
        <line
          x1={cx - 11}
          y1="96"
          x2={cx + 11}
          y2="96"
          stroke="#F4ECD8"
          strokeWidth="1.4"
          strokeDasharray="2 1.5"
        />
        {/* Melon-Fluted Turquoise Dome */}
        <path
          d={`M${cx - 14} 93 C${cx - 17} 74, ${cx - 7} 61, ${cx} 56 C${cx + 7} 61, ${cx + 17} 74, ${cx + 14} 93 Z`}
          fill="url(#elib-turquoise-fluted)"
          stroke="#D4AF37"
          strokeWidth="0.9"
        />
        {/* Dome Ribbing Lines */}
        <path
          d={`M${cx - 6} 93 C${cx - 8} 76, ${cx - 3} 64, ${cx} 56`}
          fill="none"
          stroke="rgba(255, 255, 255, 0.45)"
          strokeWidth="1"
        />
        <path
          d={`M${cx + 6} 93 C${cx + 8} 76, ${cx + 3} 64, ${cx} 56`}
          fill="none"
          stroke="rgba(5, 35, 48, 0.55)"
          strokeWidth="1"
        />
        {/* Gold Finial Spire (Alem) */}
        <line x1={cx} y1="56" x2={cx} y2="46" stroke="#D4AF37" strokeWidth="1.5" />
        <circle cx={cx} cy="52" r="2" fill="#F7E7A9" />
        <circle cx={cx} cy="45" r="1.4" fill="#D4AF37" />
      </g>
    ))}

    {/* Central Grand Fluted Turquoise Dome (Behind Main Pishtaq) */}
    <g id="registan-central-dome">
      <rect
        x="68"
        y="58"
        width="44"
        height="18"
        fill="#0F4C81"
        stroke="#D4AF37"
        strokeWidth="1"
      />
      {/* Epigraphic Kufic Band on Drum */}
      <line
        x1="70"
        y1="63"
        x2="110"
        y2="63"
        stroke="#F7E7A9"
        strokeWidth="2"
        strokeDasharray="3 2"
      />
      {/* Main Bulbous Timurid Dome */}
      <path
        d="M64 60 C58 34, 76 18, 90 11 C104 18, 122 34, 116 60 Z"
        fill="url(#elib-turquoise-fluted)"
        stroke="#D4AF37"
        strokeWidth="1.1"
      />
      {/* Fluted Ribs on Main Dome */}
      {[-16, -8, 0, 8, 16].map((dx) => (
        <path
          key={`rib-${dx}`}
          d={`M${90 + dx} 60 C${90 + dx * 1.15} 38, ${90 + dx * 0.45} 21, 90 11`}
          fill="none"
          stroke={dx <= 0 ? 'rgba(255, 255, 255, 0.38)' : 'rgba(6, 38, 52, 0.48)'}
          strokeWidth="1.1"
        />
      ))}
      {/* Golden Alem Crescent Finial */}
      <line x1="90" y1="11" x2="90" y2="1" stroke="#F7E7A9" strokeWidth="1.8" />
      <circle cx="90" cy="8" r="2.5" fill="url(#elib-gold-dome)" />
      <circle cx="90" cy="3.5" r="1.6" fill="url(#elib-gold-dome)" />
    </g>

    {/* Twin Flanking Minarets (Left & Right) */}
    {[26, 154].map((mx) => (
      <g key={`minaret-${mx}`}>
        {/* Tapered Brick & Mosaic Minaret Shaft */}
        <path
          d={`M${mx - 6.5} 186 L${mx - 4.8} 54 L${mx + 4.8} 54 L${mx + 6.5} 186 Z`}
          fill="url(#elib-ivory-sphere)"
          stroke="#6E5233"
          strokeWidth="0.9"
        />
        {/* Ornamental Blue & Gold Kashi Tile Bands along Shaft */}
        {[72, 96, 122, 148, 170].map((by) => (
          <g key={`band-${mx}-${by}`}>
            <rect
              x={mx - 5.6}
              y={by}
              width="11.2"
              height="7"
              fill="url(#elib-cobalt-glaze)"
              stroke="#D4AF37"
              strokeWidth="0.6"
            />
            <line
              x1={mx - 4.5}
              y1={by + 3.5}
              x2={mx + 4.5}
              y2={by + 3.5}
              stroke="#1CA9C9"
              strokeWidth="1.5"
              strokeDasharray="2 1.5"
            />
          </g>
        ))}
        {/* Muqarnas Corbelled Balcony Crown */}
        <path
          d={`M${mx - 8} 48 L${mx + 8} 48 L${mx + 5.5} 54 L${mx - 5.5} 54 Z`}
          fill="url(#elib-gold-cylinder)"
          stroke="#4A3520"
          strokeWidth="0.7"
        />
        {/* Minaret Lantern Cupola */}
        <path
          d={`M${mx - 5} 48 C${mx - 5} 37, ${mx + 5} 37, ${mx + 5} 48 Z`}
          fill="url(#elib-turquoise-ceramic)"
          stroke="#D4AF37"
          strokeWidth="0.8"
        />
        <line x1={mx} y1="39" x2={mx} y2="32" stroke="#D4AF37" strokeWidth="1.3" />
        <circle cx={mx} cy="32" r="1.4" fill="#F7E7A9" />
      </g>
    ))}

    {/* Side Madrasah Wings with Two-Story Pointed Hujra Arches */}
    {[
      { x: 33, w: 26 },
      { x: 121, w: 26 },
    ].map((wing, idx) => (
      <g key={`wing-${idx}`}>
        <rect
          x={wing.x}
          y="104"
          width={wing.w}
          height="82"
          fill="#E5D3B3"
          stroke="#8A6418"
          strokeWidth="0.9"
        />
        <rect
          x={wing.x + 2}
          y="107"
          width={wing.w - 4}
          height="6"
          fill="url(#elib-cobalt-glaze)"
        />
        {/* Upper & Lower Tier Pointed Niche Arches */}
        {[120, 152].map((ay) => (
          <g key={`niche-${idx}-${ay}`}>
            <path
              d={`M${wing.x + 5} ${ay + 24} L${wing.x + 5} ${ay + 9} Q${wing.x + wing.w / 2} ${ay} ${wing.x + wing.w - 5} ${ay + 9} L${wing.x + wing.w - 5} ${ay + 24} Z`}
              fill="#1E2B38"
              stroke="#D4AF37"
              strokeWidth="0.9"
            />
            <path
              d={`M${wing.x + 7} ${ay + 24} L${wing.x + 7} ${ay + 11} Q${wing.x + wing.w / 2} ${ay + 4} ${wing.x + wing.w - 7} ${ay + 11} L${wing.x + wing.w - 7} ${ay + 24} Z`}
              fill="#0B2239"
            />
          </g>
        ))}
      </g>
    ))}

    {/* Grand Central Pishtaq Portal (Front Monumental Facade) */}
    <g id="registan-central-pishtaq">
      {/* Main Pishtaq Frame */}
      <rect
        x="56"
        y="62"
        width="68"
        height="124"
        fill="#EFE2C8"
        stroke="#B58922"
        strokeWidth="1.2"
      />
      {/* Outer Mosaic Border Frame */}
      <rect
        x="59"
        y="65"
        width="62"
        height="121"
        fill="url(#elib-mosaic-grid)"
        stroke="#D4AF37"
        strokeWidth="1"
      />
      {/* Inner Spandrel Frame */}
      <rect
        x="65"
        y="73"
        width="50"
        height="113"
        fill="#0F4C81"
        stroke="#F7E7A9"
        strokeWidth="1"
      />

      {/* Tympanum / Spandrel Islimi Gold & Turquoise Medallions */}
      <circle cx="74" cy="84" r="5" fill="#1CA9C9" stroke="#D4AF37" strokeWidth="1" />
      <circle cx="74" cy="84" r="2" fill="#F7E7A9" />
      <circle cx="106" cy="84" r="5" fill="#1CA9C9" stroke="#D4AF37" strokeWidth="1" />
      <circle cx="106" cy="84" r="2" fill="#F7E7A9" />
      <path
        d="M68 77 Q78 75 86 84 M112 77 Q102 75 94 84"
        fill="none"
        stroke="#D4AF37"
        strokeWidth="1.2"
      />

      {/* Deep Recessed Pointed Iwan Archway */}
      <path
        d="M69 186 L69 114 Q90 84 111 114 L111 186 Z"
        fill="#091D2C"
        stroke="#D4AF37"
        strokeWidth="1.4"
      />
      {/* Inner Muqarnas Vault Shadow & Perspective Lines */}
      <path
        d="M74 186 L74 122 Q90 96 106 122 L106 186 Z"
        fill="#13344C"
        stroke="#1CA9C9"
        strokeWidth="0.9"
      />
      {/* Gold Ribbed Vaulting Star Lines Inside Iwan */}
      <path
        d="M90 97 L90 132 M74 122 L90 112 L106 122 M76 112 L90 124 L104 112"
        fill="none"
        stroke="#D4AF37"
        strokeWidth="0.8"
        opacity="0.85"
      />

      {/* Inner Sanctuary Golden Sanctuary Doorway */}
      <path
        d="M81 186 L81 148 Q90 135 99 148 L99 186 Z"
        fill="url(#elib-gold-vertical)"
        stroke="#3F2B08"
        strokeWidth="1"
      />
      <path
        d="M84 186 L84 152 Q90 142 96 152 L96 186 Z"
        fill="#2B190B"
      />
      <line x1="90" y1="145" x2="90" y2="186" stroke="#D4AF37" strokeWidth="1" />
      <circle cx="88" cy="168" r="1.2" fill="#F7E7A9" />
      <circle cx="92" cy="168" r="1.2" fill="#F7E7A9" />
    </g>
  </svg>
);

/* ============================================================================
   SOUVENIR 4: ANTIQUE ASTRONOMICAL ASTROLABE WITH ENGRAVED BRASS RINGS
   ============================================================================ */

export const AstronomicalAstrolabeSVG: React.FC = () => (
  <svg
    viewBox="0 0 160 220"
    className="elib-souvenir-svg"
    role="img"
    aria-label="Antique astronomical astrolabe with engraved brass rings"
  >
    <SharedMaterialDefs />

    {/* Base Shadow & Turned Walnut-and-Brass Pedestal */}
    <ellipse cx="80" cy="205" rx="48" ry="6.5" fill="rgba(10, 5, 2, 0.68)" />
    <path
      d="M36 196 L124 196 L128 203 L32 203 Z"
      fill="url(#elib-walnut-plinth)"
      stroke="#8A6418"
      strokeWidth="0.8"
    />
    <path
      d="M46 189 L114 189 L118 196 L42 196 Z"
      fill="url(#elib-gold-cylinder)"
      stroke="#3F2B08"
      strokeWidth="0.8"
    />
    {/* Pedestal Cradle Stem */}
    <path
      d="M72 167 L88 167 L94 189 L66 189 Z"
      fill="url(#elib-bronze-cylinder)"
      stroke="#D4AF37"
      strokeWidth="0.8"
    />
    <ellipse cx="80" cy="178" rx="11" ry="3" fill="url(#elib-gold-cylinder)" />

    {/* Top Suspension Ring (Halka) & Ornate Throne (Kursi) */}
    <circle
      cx="80"
      cy="21"
      r="11"
      fill="none"
      stroke="url(#elib-gold-cylinder)"
      strokeWidth="3.5"
    />
    <circle cx="80" cy="21" r="11" fill="none" stroke="#FFF5CC" strokeWidth="0.7" />
    {/* Ornate Lobed Throne (Kursi) */}
    <path
      d="M56 50 C62 42, 70 38, 75 30 L85 30 C90 38, 98 42, 104 50 Z"
      fill="url(#elib-gold-cylinder)"
      stroke="#3F2B08"
      strokeWidth="1"
    />
    <circle cx="80" cy="42" r="3.2" fill="#1CA9C9" stroke="#3F2B08" strokeWidth="0.7" />

    {/* Main Astrolabe Mater (Outer Graduated Rim & Deep Recessed Tympan) */}
    <g id="astrolabe-mater">
      {/* Outer Brass Limb */}
      <circle
        cx="80"
        cy="108"
        r="60"
        fill="url(#elib-gold-dome)"
        stroke="#3F2B08"
        strokeWidth="1.4"
      />
      {/* Degree Tick Marks around 360° Limb */}
      <circle
        cx="80"
        cy="108"
        r="55.5"
        fill="none"
        stroke="#3F2B08"
        strokeWidth="3.5"
        strokeDasharray="1.5 3.03"
      />
      <circle
        cx="80"
        cy="108"
        r="52"
        fill="none"
        stroke="#4A3520"
        strokeWidth="1"
      />

      {/* Recessed Dark Bronze & Emerald Tympan Plate */}
      <circle
        cx="80"
        cy="108"
        r="50"
        fill="#152822"
        stroke="#D4AF37"
        strokeWidth="1.2"
      />

      {/* Engraved Altitude Almucantar Circles & Azimuth Arcs */}
      <g stroke="rgba(212, 175, 55, 0.42)" strokeWidth="0.75" fill="none">
        <circle cx="80" cy="96" r="42" />
        <circle cx="80" cy="91" r="33" />
        <circle cx="80" cy="86" r="24" />
        <circle cx="80" cy="82" r="15" />
        <circle cx="80" cy="79" r="7" />
        {/* Horizon & Meridian Crosshairs */}
        <line x1="30" y1="108" x2="130" y2="108" stroke="rgba(247, 231, 169, 0.6)" strokeWidth="1" />
        <line x1="80" y1="58" x2="80" y2="158" stroke="rgba(247, 231, 169, 0.6)" strokeWidth="1" />
        <path d="M36 128 Q80 96 124 128" />
        <path d="M44 142 Q80 112 116 142" />
      </g>
    </g>

    {/* Pierced Openwork Celestial Rete (Ankabut) & Ecliptic Zodiac Ring */}
    <g id="astrolabe-rete" className="svg-anim-pendulum" style={{ transformOrigin: '80px 108px' }}>
      {/* Off-Center Copper-Gold Zodiac Ecliptic Ring */}
      <circle
        cx="80"
        cy="95"
        r="34"
        fill="none"
        stroke="url(#elib-copper-cylinder)"
        strokeWidth="6.5"
      />
      <circle
        cx="80"
        cy="95"
        r="34"
        fill="none"
        stroke="#F7E7A9"
        strokeWidth="0.9"
        strokeDasharray="6 4"
      />
      <circle
        cx="80"
        cy="95"
        r="37.2"
        fill="none"
        stroke="#D4AF37"
        strokeWidth="0.8"
      />
      <circle
        cx="80"
        cy="95"
        r="30.8"
        fill="none"
        stroke="#D4AF37"
        strokeWidth="0.8"
      />

      {/* Openwork Quatrefoil & Equatorial Strapwork */}
      <path
        d="M42 108 C54 134, 106 134, 118 108"
        fill="none"
        stroke="url(#elib-gold-cylinder)"
        strokeWidth="3.2"
      />
      {/* Flame-Shaped Dagger Star Pointers (Aldebaran, Vega, Sirius, Regulus) */}
      <path d="M52 84 Q62 82 65 73 Q58 78 52 84 Z" fill="#F7E7A9" stroke="#4A3520" strokeWidth="0.5" />
      <path d="M108 84 Q98 82 95 73 Q102 78 108 84 Z" fill="#F7E7A9" stroke="#4A3520" strokeWidth="0.5" />
      <path d="M60 128 Q68 118 74 122 Q66 130 60 128 Z" fill="#F7E7A9" stroke="#4A3520" strokeWidth="0.5" />
      <path d="M100 128 Q92 118 86 122 Q94 130 100 128 Z" fill="#F7E7A9" stroke="#4A3520" strokeWidth="0.5" />
      <path d="M80 61 L83 71 L77 71 Z" fill="#F7E7A9" />

      {/* Rotating Alidade Sight Rule */}
      <g transform="rotate(-32 80 108)">
        <path
          d="M26 105 L134 105 L130 111 L22 111 Z"
          fill="url(#elib-gold-cylinder)"
          stroke="#3F2B08"
          strokeWidth="0.8"
        />
        <circle cx="38" cy="108" r="2.2" fill="#18392B" stroke="#FFF5CC" strokeWidth="0.7" />
        <circle cx="122" cy="108" r="2.2" fill="#18392B" stroke="#FFF5CC" strokeWidth="0.7" />
      </g>

      {/* Central Axis Pin (Qutb) with Emerald Cabochon */}
      <circle
        cx="80"
        cy="108"
        r="7.5"
        fill="url(#elib-gold-dome)"
        stroke="#3F2B08"
        strokeWidth="1"
      />
      <circle
        cx="80"
        cy="108"
        r="3.8"
        fill="#1CA9C9"
        stroke="#FFF5CC"
        strokeWidth="0.8"
      />
      <circle cx="78.8" cy="106.8" r="1.2" fill="#FFFFFF" />
    </g>
  </svg>
);

/* ============================================================================
   SOUVENIR 5: VINTAGE TERRESTRIAL GLOBE WITH ANTIQUE WOODEN STAND
   ============================================================================ */

export const TerrestrialGlobeSVG: React.FC = () => (
  <svg
    viewBox="0 0 160 220"
    className="elib-souvenir-svg"
    role="img"
    aria-label="Vintage terrestrial globe with an antique wooden stand"
  >
    <SharedMaterialDefs />

    <clipPath id="globe-sphere-clip">
      <circle cx="80" cy="96" r="46" />
    </clipPath>

    {/* Base Shadow & Turned Walnut Pedestal Stand */}
    <ellipse cx="80" cy="205" rx="48" ry="6.5" fill="rgba(10, 5, 2, 0.68)" />
    {/* Stepped Circular Walnut Base */}
    <path
      d="M36 196 C36 192, 124 192, 124 196 L128 203 C128 206, 32 206, 32 203 Z"
      fill="url(#elib-walnut-plinth)"
      stroke="#8A6418"
      strokeWidth="0.8"
    />
    <path
      d="M46 189 L114 189 L118 196 L42 196 Z"
      fill="url(#elib-walnut-step)"
      stroke="#D4AF37"
      strokeWidth="0.8"
    />
    {/* Brass Collar at Pedestal Foot */}
    <ellipse cx="80" cy="189" rx="18" ry="3.5" fill="url(#elib-gold-cylinder)" />

    {/* Turned Baluster Walnut Central Post */}
    <path
      d="M73 152 L87 152 L91 188 L69 188 Z"
      fill="url(#elib-walnut-plinth)"
      stroke="#241106"
      strokeWidth="0.8"
    />
    <ellipse cx="80" cy="168" rx="11" ry="4" fill="url(#elib-walnut-step)" stroke="#D4AF37" strokeWidth="0.7" />
    <ellipse cx="80" cy="153" rx="9" ry="3" fill="url(#elib-gold-cylinder)" />

    {/* Curved Walnut & Brass Horizon Ring Support Arms */}
    <path
      d="M24 98 C24 134, 52 152, 80 152 C108 152, 136 134, 136 98"
      fill="none"
      stroke="url(#elib-walnut-plinth)"
      strokeWidth="5.5"
    />
    <path
      d="M24 98 C24 134, 52 152, 80 152 C108 152, 136 134, 136 98"
      fill="none"
      stroke="#D4AF37"
      strokeWidth="1"
      opacity="0.75"
    />

    {/* Tilted Terrestrial Sphere (23.5° Axial Tilt) */}
    <g clipPath="url(#globe-sphere-clip)">
      <g transform="rotate(-22 80 96)">
        {/* Aged Ivory Parchment Ocean Sphere */}
        <circle cx="80" cy="96" r="46" fill="url(#elib-ivory-sphere)" />

        {/* Cartographic Latitude & Longitude Graticule Lines */}
        <g stroke="rgba(105, 78, 42, 0.35)" strokeWidth="0.7" fill="none">
          <ellipse cx="80" cy="96" rx="46" ry="16" />
          <ellipse cx="80" cy="96" rx="46" ry="32" />
          <ellipse cx="80" cy="96" rx="16" ry="46" />
          <ellipse cx="80" cy="96" rx="32" ry="46" />
          <line x1="34" y1="96" x2="126" y2="96" stroke="rgba(184, 115, 51, 0.65)" strokeWidth="1.1" />
          <line x1="80" y1="50" x2="80" y2="142" />
        </g>

        {/* Old-World Continents (Eurasia, Africa, Indian Ocean, Silk Road Heartlands) */}
        {/* Eurasia Mass */}
        <path
          d="M52 72 C58 64, 72 60, 88 63 C102 65, 114 73, 116 84 C112 91, 102 92, 95 96 C88 100, 84 94, 76 92 C68 90, 58 84, 52 72 Z"
          fill="#C89D66"
          stroke="#7A5328"
          strokeWidth="0.9"
        />
        {/* Central Asia / Samarkand Golden Star Marker */}
        <circle cx="86" cy="78" r="2.3" fill="#1CA9C9" stroke="#3F2B08" strokeWidth="0.6" />
        {/* Africa Mass */}
        <path
          d="M54 92 C62 90, 72 94, 75 103 C78 112, 72 125, 64 128 C57 124, 54 112, 50 102 Z"
          fill="#D1A975"
          stroke="#7A5328"
          strokeWidth="0.9"
        />
        {/* Silk Road Trade Route Dotted Line */}
        <path
          d="M62 78 Q75 74 86 78 T108 82"
          fill="none"
          stroke="#9E2A2B"
          strokeWidth="1.2"
          strokeDasharray="2 2"
        />

        {/* Ecliptic Band Across Sphere */}
        <path
          d="M35 108 Q80 84 125 84"
          fill="none"
          stroke="#D4AF37"
          strokeWidth="1.6"
          strokeDasharray="3 2"
        />
      </g>

      {/* Spherical 3D Specular Highlight & Rim Shadow */}
      <circle
        cx="66"
        cy="78"
        r="34"
        fill="url(#elib-glass-shell)"
        opacity="0.45"
      />
      <path
        d="M34 96 A46 46 0 1 0 126 96 A44 46 0 1 1 34 96 Z"
        fill="rgba(28, 15, 5, 0.35)"
      />
    </g>

    {/* Sphere Outer Contour */}
    <circle
      cx="80"
      cy="96"
      r="46"
      fill="none"
      stroke="#8A6418"
      strokeWidth="1.1"
    />

    {/* Horizontal Walnut & Brass Equator Horizon Ring */}
    <path
      d="M20 98 C20 105, 140 105, 140 98 C140 94, 132 92, 126 92 L126 95 C130 96, 134 97, 134 98 C134 102, 26 102, 26 98 C26 97, 30 96, 34 95 L34 92 C28 92, 20 94, 20 98 Z"
      fill="url(#elib-walnut-step)"
      stroke="#D4AF37"
      strokeWidth="0.9"
    />

    {/* Graduated Brass Meridian Arc & Axis Pivot Finials */}
    <g transform="rotate(-22 80 96)">
      <path
        d="M80 42 A54 54 0 0 1 80 150"
        fill="none"
        stroke="url(#elib-gold-cylinder)"
        strokeWidth="6"
      />
      <path
        d="M80 42 A54 54 0 0 1 80 150"
        fill="none"
        stroke="#3F2B08"
        strokeWidth="2.2"
        strokeDasharray="1.5 3"
      />
      {/* North & South Pole Brass Finials */}
      <line x1="80" y1="35" x2="80" y2="50" stroke="url(#elib-gold-cylinder)" strokeWidth="3.5" />
      <circle cx="80" cy="34" r="3.5" fill="url(#elib-gold-dome)" stroke="#3F2B08" strokeWidth="0.7" />
      <line x1="80" y1="142" x2="80" y2="156" stroke="url(#elib-gold-cylinder)" strokeWidth="3.5" />
    </g>
  </svg>
);

/* ============================================================================
   SOUVENIR 6: TRADITIONAL UZBEK COPPER TEAPOT (BUKHARA CHOYDISH / AFTOBA)
   ============================================================================ */

export const UzbekCopperTeapotSVG: React.FC = () => (
  <svg
    viewBox="0 0 160 220"
    className="elib-souvenir-svg"
    role="img"
    aria-label="Traditional Uzbek copper teapot with handcrafted ornaments"
  >
    <SharedMaterialDefs />

    {/* Base Shadow & Scalloped Foot Pedestal */}
    <ellipse cx="82" cy="205" rx="46" ry="6.5" fill="rgba(10, 5, 2, 0.68)" />
    <path
      d="M52 196 L112 196 L117 203 L47 203 Z"
      fill="url(#elib-walnut-plinth)"
      stroke="#8A6418"
      strokeWidth="0.8"
    />
    {/* Flared Hammered Copper Foot */}
    <path
      d="M62 182 L102 182 L110 196 L54 196 Z"
      fill="url(#elib-copper-cylinder)"
      stroke="#3D1E10"
      strokeWidth="0.9"
    />
    <path
      d="M57 193 L107 193"
      stroke="#F7E7A9"
      strokeWidth="1.2"
      strokeDasharray="3 2"
    />

    {/* S-Curved Dragon-Neck Spout (Left Side) */}
    <g id="teapot-spout">
      <path
        d="M52 142 C28 136, 22 104, 28 78 C31 66, 22 58, 16 58 L20 52 C30 50, 39 60, 37 76 C33 98, 39 120, 58 126 Z"
        fill="url(#elib-copper-cylinder)"
        stroke="#3D1E10"
        strokeWidth="1"
      />
      {/* Brass Reinforcing Collar Rings on Spout */}
      <ellipse
        cx="33"
        cy="86"
        rx="5.5"
        ry="2.5"
        transform="rotate(-15 33 86)"
        fill="url(#elib-gold-cylinder)"
        stroke="#3F2B08"
        strokeWidth="0.7"
      />
      <ellipse
        cx="46"
        cy="132"
        rx="7.5"
        ry="3.5"
        transform="rotate(-35 46 132)"
        fill="url(#elib-gold-cylinder)"
        stroke="#3F2B08"
        strokeWidth="0.7"
      />
    </g>

    {/* Articulated S-Scroll Handle (Right Side) */}
    <g id="teapot-handle">
      <path
        d="M96 62 C126 52, 144 82, 134 116 C126 140, 112 152, 104 156"
        fill="none"
        stroke="url(#elib-copper-cylinder)"
        strokeWidth="7"
        strokeLinecap="round"
      />
      <path
        d="M96 62 C126 52, 144 82, 134 116 C126 140, 112 152, 104 156"
        fill="none"
        stroke="#F7E7A9"
        strokeWidth="1.3"
        strokeDasharray="4 3"
        strokeLinecap="round"
      />
      {/* Handle Knuckle Finial */}
      <circle cx="128" cy="68" r="4.5" fill="url(#elib-gold-dome)" stroke="#3F2B08" strokeWidth="0.8" />
      <circle cx="136" cy="96" r="3.5" fill="#1CA9C9" stroke="#D4AF37" strokeWidth="0.9" />
    </g>

    {/* Pear-Shaped Chased Copper Body (Bukhara Kandakori) */}
    <g id="teapot-body">
      <path
        d="M68 78 L96 78 C112 96, 124 120, 120 148 C117 168, 104 180, 98 183 L66 183 C60 180, 47 168, 44 148 C40 120, 52 96, 68 78 Z"
        fill="url(#elib-copper-bowl)"
        stroke="#3D1E10"
        strokeWidth="1.1"
      />

      {/* Chased Scalloped Shoulder Collar */}
      <path
        d="M65 84 Q82 91 99 84"
        fill="none"
        stroke="#F7E7A9"
        strokeWidth="1.6"
      />
      <path
        d="M62 89 L68 95 L74 89 L80 95 L86 89 L92 95 L98 89 L102 94"
        fill="none"
        stroke="#D4AF37"
        strokeWidth="1.2"
      />

      {/* Embossed Teardrop Kandakori Medallion on Belly */}
      <path
        d="M82 98 C98 112, 105 134, 98 154 C93 166, 71 166, 66 154 C59 134, 66 112, 82 98 Z"
        fill="url(#elib-bronze-vertical)"
        stroke="url(#elib-gold-cylinder)"
        strokeWidth="2"
      />
      {/* Inner Engraved Islimi Arabesque & Sunburst inside Medallion */}
      <path
        d="M82 105 C93 116, 98 134, 93 149 C89 158, 75 158, 71 149 C66 134, 71 116, 82 105 Z"
        fill="none"
        stroke="#F2B28D"
        strokeWidth="1"
        strokeDasharray="3 2"
      />
      {/* Central Turquoise Cabochon Jewel & Floral Tendrils */}
      <g transform="translate(82, 134)">
        {[0, 60, 120, 180, 240, 300].map((deg) => (
          <path
            key={`kandakori-leaf-${deg}`}
            d="M0 -4 C3 -10, 3 -15, 0 -18 C-3 -15, -3 -10, 0 -4 Z"
            fill="#D4AF37"
             opacity="0.85"
            transform={`rotate(${deg})`}
          />
        ))}
        <circle r="7" fill="url(#elib-gold-dome)" stroke="#3F2B08" strokeWidth="0.9" />
        <circle r="4.2" fill="url(#elib-turquoise-ceramic)" />
        <circle cx="-1.2" cy="-1.2" r="1.2" fill="#FFFFFF" />
      </g>

      {/* Flanking Turquoise Bezel Studs on Copper Belly */}
      <circle cx="54" cy="136" r="3.5" fill="#1CA9C9" stroke="#D4AF37" strokeWidth="1.1" />
      <circle cx="110" cy="136" r="3.5" fill="#1CA9C9" stroke="#D4AF37" strokeWidth="1.1" />

      {/* Specular Rose-Copper Highlight Along Left Contour */}
      <path
        d="M66 88 C55 104, 49 124, 51 148 C52 160, 58 170, 64 176"
        fill="none"
        stroke="rgba(255, 230, 210, 0.55)"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </g>

    {/* Waisted Neck & Hinged Dome Lid with Tall Finial */}
    <g id="teapot-neck-and-lid">
      {/* Flared Neck */}
      <path
        d="M68 54 L96 54 L93 78 L71 78 Z"
        fill="url(#elib-copper-cylinder)"
        stroke="#3D1E10"
        strokeWidth="0.9"
      />
      {/* Molded Brass Neck Ring with Turquoise Inlay */}
      <rect
        x="67"
        y="63"
        width="30"
        height="6"
        rx="2"
        fill="url(#elib-gold-cylinder)"
        stroke="#3F2B08"
        strokeWidth="0.7"
      />
      <circle cx="75" cy="66" r="1.5" fill="#1CA9C9" />
      <circle cx="82" cy="66" r="1.5" fill="#1CA9C9" />
      <circle cx="89" cy="66" r="1.5" fill="#1CA9C9" />

      {/* Tiered Bukhara Dome Lid */}
      <path
        d="M64 54 C64 36, 100 36, 100 54 Z"
        fill="url(#elib-copper-cylinder)"
        stroke="#D4AF37"
        strokeWidth="1"
      />
      <path
        d="M72 41 C72 31, 92 31, 92 41 Z"
        fill="url(#elib-gold-dome)"
        stroke="#3F2B08"
        strokeWidth="0.8"
      />
      {/* Tall Spire Finial */}
      <line x1="82" y1="33" x2="82" y2="16" stroke="url(#elib-gold-cylinder)" strokeWidth="3" />
      <circle cx="82" cy="24" r="3.5" fill="url(#elib-gold-dome)" stroke="#3F2B08" strokeWidth="0.7" />
      <circle cx="82" cy="15" r="2.2" fill="#F7E7A9" />
    </g>
  </svg>
);

/* ============================================================================
   SOUVENIR 7: VINTAGE MECHANICAL CAMERA WITH REALISTIC LENS & LEATHER DETAILS
   ============================================================================ */

export const VintageCameraSVG: React.FC = () => (
  <svg
    viewBox="0 0 160 220"
    className="elib-souvenir-svg"
    role="img"
    aria-label="Vintage mechanical camera with realistic lens and leather details"
  >
    <SharedMaterialDefs />

    {/* Base Contact Shadow & Walnut Trim Baseplate */}
    <ellipse cx="80" cy="198" rx="62" ry="7.5" fill="rgba(10, 5, 2, 0.7)" />
    <rect
      x="20"
      y="182"
      width="120"
      height="11"
      rx="3"
      fill="url(#elib-walnut-plinth)"
      stroke="#D4AF37"
      strokeWidth="0.9"
    />

    {/* Main Camera Chassis Wrapped in Morocco Pebbled Leather */}
    <g id="camera-chassis">
      <rect
        x="18"
        y="86"
        width="124"
        height="97"
        rx="8"
        fill="url(#elib-leather-grain)"
        stroke="#4A3520"
        strokeWidth="1.4"
      />
      {/* Left & Right Grip Contour Shading */}
      <rect
        x="18"
        y="86"
        width="16"
        height="97"
        rx="6"
        fill="rgba(255, 255, 255, 0.06)"
      />
      <rect
        x="126"
        y="86"
        width="16"
        height="97"
        rx="6"
        fill="rgba(0, 0, 0, 0.42)"
      />
      {/* Gold Trim Piping & Corner Rivets */}
      <line x1="19" y1="96" x2="141" y2="96" stroke="#D4AF37" strokeWidth="1.2" />
      <line x1="19" y1="176" x2="141" y2="176" stroke="#D4AF37" strokeWidth="1.2" />

      {/* Leather Strap Lugs (Left & Right) */}
      <rect x="13" y="112" width="5" height="12" rx="2" fill="url(#elib-gold-cylinder)" stroke="#3F2B08" strokeWidth="0.7" />
      <circle cx="15" cy="118" r="2.5" fill="none" stroke="#F7E7A9" strokeWidth="1.2" />
      <rect x="142" y="112" width="5" height="12" rx="2" fill="url(#elib-gold-cylinder)" stroke="#3F2B08" strokeWidth="0.7" />
      <circle cx="145" cy="118" r="2.5" fill="none" stroke="#F7E7A9" strokeWidth="1.2" />
    </g>

    {/* Stepped Champagne-Brass Rangefinder Top Plate */}
    <g id="camera-top-housing">
      <path
        d="M18 88 L22 64 L66 64 L74 70 L138 70 L142 88 Z"
        fill="url(#elib-gold-cylinder)"
        stroke="#3F2B08"
        strokeWidth="1.1"
      />
      {/* Top Specular Edge */}
      <path
        d="M23 66 L65 66 L73 72 L137 72"
        fill="none"
        stroke="#FFF5CC"
        strokeWidth="1.2"
      />

      {/* Rangefinder & Viewfinder Glass Windows */}
      <rect
        x="30"
        y="71"
        width="18"
        height="11"
        rx="2"
        fill="url(#elib-emerald-lens)"
        stroke="#3F2B08"
        strokeWidth="1"
      />
      <line x1="33" y1="73" x2="42" y2="80" stroke="rgba(255,255,255,0.65)" strokeWidth="1.5" />

      <circle
        cx="58"
        cy="76.5"
        r="5"
        fill="url(#elib-emerald-lens)"
        stroke="#3F2B08"
        strokeWidth="1"
      />
      <circle cx="56.5" cy="75" r="1.5" fill="rgba(255,255,255,0.7)" />

      {/* Engraved Vintage Script Plate on Top Housing */}
      <rect
        x="82"
        y="74"
        width="44"
        height="9"
        rx="1.5"
        fill="rgba(58, 38, 12, 0.25)"
        stroke="#6E5233"
        strokeWidth="0.6"
      />
      <path
        d="M88 79 Q95 75 102 79 T118 78"
        fill="none"
        stroke="#3F2B08"
        strokeWidth="1.1"
      />

      {/* Mechanical Knurled Brass Controls & Dials */}
      {/* Left Film Rewind Knob */}
      <rect x="26" y="54" width="18" height="10" rx="1.5" fill="url(#elib-gold-cylinder)" stroke="#3F2B08" strokeWidth="0.8" />
      <line x1="28" y1="57" x2="42" y2="57" stroke="#3F2B08" strokeWidth="1.5" strokeDasharray="1.5 1.5" />
      <rect x="31" y="49" width="8" height="5" rx="1" fill="url(#elib-bronze-cylinder)" />

      {/* Center Cold-Shoe Accessory Mount */}
      <path d="M68 60 L92 60 L92 66 L68 66 Z" fill="url(#elib-bronze-cylinder)" stroke="#3F2B08" strokeWidth="0.7" />
      <rect x="72" y="61.5" width="16" height="3" fill="#D4AF37" />

      {/* Shutter Speed Dial & Release Plunger */}
      <rect x="100" y="59" width="16" height="11" rx="1.5" fill="url(#elib-gold-cylinder)" stroke="#3F2B08" strokeWidth="0.8" />
      <line x1="102" y1="63" x2="114" y2="63" stroke="#3F2B08" strokeWidth="1.5" strokeDasharray="1.5 1.5" />
      {/* Threaded Cable-Release Plunger */}
      <rect x="105" y="52" width="6" height="7" rx="1" fill="url(#elib-copper-cylinder)" stroke="#3F2B08" strokeWidth="0.7" />
      <ellipse cx="108" cy="51.5" rx="4.5" ry="1.8" fill="#F7E7A9" stroke="#3F2B08" strokeWidth="0.6" />

      {/* Right Film Advance Knurled Wheel & Lever */}
      <rect x="120" y="56" width="18" height="14" rx="2" fill="url(#elib-gold-cylinder)" stroke="#3F2B08" strokeWidth="0.8" />
      <line x1="122" y1="61" x2="136" y2="61" stroke="#3F2B08" strokeWidth="2" strokeDasharray="1.5 1.5" />
    </g>

    {/* Self-Timer Mechanical Lever on Front Left */}
    <g id="camera-self-timer">
      <circle cx="34" cy="122" r="5" fill="url(#elib-gold-dome)" stroke="#3F2B08" strokeWidth="0.8" />
      <path
        d="M34 122 L30 144"
        stroke="url(#elib-gold-cylinder)"
        strokeWidth="3.5"
        strokeLinecap="round"
      />
      <circle cx="30" cy="144" r="3.5" fill="#F7E7A9" stroke="#3F2B08" strokeWidth="0.8" />
    </g>

    {/* Red & Gold Vintage Collector Emblem Badge */}
    <circle cx="126" cy="112" r="5.5" fill="#8C1D18" stroke="#D4AF37" strokeWidth="1.2" />
    <path d="M123.5 112.5 L126 110 L128.5 112.5" fill="none" stroke="#F7E7A9" strokeWidth="1" />

    {/* 7-Layer Precision Optical Lens Assembly */}
    <g id="camera-optical-lens" transform="translate(80, 136)">
      {/* Outer Drop Shadow on Leather Body */}
      <circle cx="2" cy="5" r="41" fill="rgba(0, 0, 0, 0.55)" />

      {/* Layer 1: Base Brass Helical Mount Ring */}
      <circle r="40" fill="url(#elib-gold-dome)" stroke="#3F2B08" strokeWidth="1.2" />
      {/* Knurled Focusing Grip Ticks */}
      <circle
        r="37"
        fill="none"
        stroke="#3F2B08"
        strokeWidth="3"
        strokeDasharray="2 2.2"
      />

      {/* Layer 2: Brushed Dark Bronze Barrel */}
      <circle r="33.5" fill="url(#elib-bronze-cylinder)" stroke="#D4AF37" strokeWidth="1" />

      {/* Layer 3: Engraved Aperture f-Stop Scale Ring */}
      <circle r="29" fill="url(#elib-gold-cylinder)" stroke="#3F2B08" strokeWidth="0.9" />
      <circle
        r="27"
        fill="none"
        stroke="#3F2B08"
        strokeWidth="1.5"
        strokeDasharray="1 3.5"
      />

      {/* Layer 4: Recessed Matte Black Baffle Ring */}
      <circle r="24.5" fill="#101614" stroke="#B87333" strokeWidth="1" />
      <circle
        r="22"
        fill="none"
        stroke="rgba(212, 175, 55, 0.45)"
        strokeWidth="0.7"
        strokeDasharray="3 2"
      />

      {/* Layer 5: Multi-Coated Emerald & Turquoise Optical Glass Element */}
      <circle r="19.5" fill="url(#elib-emerald-lens)" stroke="#D4AF37" strokeWidth="0.8" />

      {/* Layer 6: Internal Iris Aperture Blades (Octagonal Geometry) */}
      <polygon
        points="0,-12 8.5,-8.5 12,0 8.5,8.5 0,12 -8.5,8.5 -12,0 -8.5,-8.5"
        fill="rgba(4, 15, 12, 0.72)"
        stroke="rgba(212, 175, 55, 0.35)"
        strokeWidth="0.7"
      />
      <circle r="7.5" fill="#030D0A" />

      {/* Layer 7: Realistic Optical Coating Reflections & Specular Flares */}
      <path
        d="M-13 -6 A15 15 0 0 1 6 -13"
        fill="none"
        stroke="rgba(255, 255, 255, 0.78)"
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      <ellipse
        cx="-6"
        cy="-6"
        rx="4.2"
        ry="2.2"
        transform="rotate(-35 -6 -6)"
        fill="rgba(255, 255, 255, 0.85)"
      />
      <circle cx="7" cy="7" r="3.5" fill="rgba(28, 169, 201, 0.45)" />
      <circle cx="9.5" cy="4.5" r="1.6" fill="rgba(247, 231, 169, 0.72)" />
    </g>
  </svg>
);

/* ============================================================================
   SOUVENIR 8: ANTIQUE INK BOTTLE WITH DECORATIVE FEATHER QUILL
   ============================================================================ */

export const InkBottleQuillSVG: React.FC = () => (
  <svg
    viewBox="0 0 160 220"
    className="elib-souvenir-svg"
    role="img"
    aria-label="Antique ink bottle with a decorative feather quill"
  >
    <SharedMaterialDefs />

    {/* Base Shadow & Beveled Walnut Scriptorium Desk Stand */}
    <ellipse cx="78" cy="205" rx="56" ry="7" fill="rgba(10, 5, 2, 0.7)" />
    <path
      d="M24 194 L132 194 L138 203 L18 203 Z"
      fill="url(#elib-walnut-plinth)"
      stroke="#8A6418"
      strokeWidth="0.9"
    />
    <path
      d="M30 188 L126 188 L131 194 L25 194 Z"
      fill="url(#elib-walnut-step)"
      stroke="#D4AF37"
      strokeWidth="0.7"
    />

    {/* Rolled Aged-Ivory Parchment Scroll & Wax Seal on Stand Corner */}
    <g id="parchment-scroll-accent">
      <path
        d="M94 184 L124 180 C127 180, 128 186, 125 187 L95 191 Z"
        fill="url(#elib-ivory-feather)"
        stroke="#8A6418"
        strokeWidth="0.7"
      />
      <ellipse cx="125" cy="183.5" rx="2" ry="3.5" fill="#5C4010" />
      {/* Gold-Stamped Crimson Wax Seal */}
      <circle cx="107" cy="188" r="5" fill="#8C1D18" stroke="#D4AF37" strokeWidth="0.9" />
      <circle cx="107" cy="188" r="2.8" fill="none" stroke="#F7E7A9" strokeWidth="0.6" strokeDasharray="1.5 1" />
    </g>

    {/* Octagonal Cut-Crystal Inkwell Reservoir */}
    <g id="cut-crystal-inkwell">
      {/* Ornate Repoussé Brass Base Tray */}
      <path
        d="M34 182 L106 182 L110 189 L30 189 Z"
        fill="url(#elib-gold-cylinder)"
        stroke="#3F2B08"
        strokeWidth="0.9"
      />

      {/* Outer Octagonal Cut-Glass Body */}
      <polygon
        points="48,118 92,118 106,136 104,182 36,182 34,136"
        fill="url(#elib-glass-shell)"
        stroke="rgba(247, 231, 169, 0.75)"
        strokeWidth="1.3"
      />

      {/* Internal Deep Emerald-Midnight Ink Reservoir & Meniscus */}
      <polygon
        points="40,144 100,144 101,179 39,179"
        fill="url(#elib-emerald-ink)"
      />
      <ellipse
        cx="70"
        cy="144"
        rx="30"
        ry="4.5"
        fill="#1E5240"
        stroke="rgba(124, 232, 255, 0.45)"
        strokeWidth="0.8"
      />

      {/* Cut-Glass Vertical Prism Facet Ridges & Specular Reflections */}
      <polygon
        points="48,118 57,118 53,182 36,182 34,136"
        fill="rgba(255, 255, 255, 0.22)"
      />
      <polygon
        points="83,118 92,118 106,136 104,182 87,182"
        fill="rgba(10, 25, 20, 0.32)"
      />
      <line x1="57" y1="118" x2="53" y2="182" stroke="rgba(255, 255, 255, 0.65)" strokeWidth="1.4" />
      <line x1="83" y1="118" x2="87" y2="182" stroke="rgba(247, 231, 169, 0.48)" strokeWidth="1.2" />
      <line x1="34" y1="136" x2="106" y2="136" stroke="rgba(255, 255, 255, 0.45)" strokeWidth="1" />

      {/* Gilded Filigree Band Around Inkwell Waist */}
      <rect
        x="35"
        y="156"
        width="70"
        height="7"
        fill="url(#elib-gold-cylinder)"
        stroke="#3F2B08"
        strokeWidth="0.8"
        opacity="0.92"
      />
      <line x1="38" y1="159.5" x2="102" y2="159.5" stroke="#3F2B08" strokeWidth="1.2" strokeDasharray="3 2" />
      <circle cx="53" cy="159.5" r="1.8" fill="#1CA9C9" />
      <circle cx="70" cy="159.5" r="2.1" fill="#1CA9C9" />
      <circle cx="87" cy="159.5" r="1.8" fill="#1CA9C9" />

      {/* Chased Antique Brass Neck Collar */}
      <path
        d="M52 102 L88 102 L92 118 L48 118 Z"
        fill="url(#elib-gold-cylinder)"
        stroke="#3F2B08"
        strokeWidth="1"
      />
      <ellipse
        cx="70"
        cy="102"
        rx="19"
        ry="4.2"
        fill="url(#elib-gold-cylinder)"
        stroke="#3F2B08"
        strokeWidth="0.9"
      />
      {/* Dark Inkwell Mouth Opening */}
      <ellipse cx="70" cy="102" rx="13" ry="2.6" fill="#061410" />

      {/* Hinged Open Brass Cap Resting at Left of Collar */}
      <g transform="rotate(-52 51 101)">
        <path
          d="M36 96 C36 86, 54 86, 54 96 Z"
          fill="url(#elib-gold-dome)"
          stroke="#3F2B08"
          strokeWidth="0.8"
        />
        <circle cx="45" cy="86" r="2.2" fill="#F7E7A9" />
      </g>
    </g>

    {/* Sweeping Decorative Feather Quill with Engraved Gold Calligraphy Nib */}
    <g id="decorative-feather-quill" className="svg-anim-quill-float">
      {/* Engraved Split Gold Nib & Ferrule Entering Inkwell */}
      <path
        d="M68 112 L72 95 L77 97 L70 113 Z"
        fill="url(#elib-gold-cylinder)"
        stroke="#3F2B08"
        strokeWidth="0.7"
      />
      {/* Nib Holder Ferrule */}
      <path
        d="M72 95 L79 79 L84 81 L77 97 Z"
        fill="url(#elib-bronze-cylinder)"
        stroke="#D4AF37"
        strokeWidth="0.8"
      />
      <circle cx="78" cy="88" r="1.3" fill="#1CA9C9" />

      {/* Left Side Silky Feather Vane (Upper/Outer Plume with Individual Barbs) */}
      <path
        d="M79 80 C74 62, 82 42, 95 28 L102 31 L93 34 C99 24, 112 14, 129 10 C123 18, 117 24, 113 30 L122 27 C115 38, 108 48, 101 56 L108 55 C99 67, 90 76, 82 82 Z"
        fill="url(#elib-ivory-feather)"
        stroke="#C9B38C"
        strokeWidth="0.8"
      />

      {/* Right Side Silky Feather Vane (Lower/Under Plume with Gold Dusting) */}
      <path
        d="M82 82 C96 78, 112 68, 122 56 L114 57 C124 46, 132 34, 136 22 L128 25 C132 18, 133 12, 129 10 C116 26, 100 52, 82 82 Z"
        fill="url(#elib-auric-sand)"
        opacity="0.85"
        stroke="#B58922"
        strokeWidth="0.7"
      />

      {/* Fine Feather Barb Lines Along Both Vanes */}
      <g stroke="rgba(138, 100, 24, 0.42)" strokeWidth="0.65" fill="none">
        <path d="M88 68 Q82 56 86 46" />
        <path d="M94 58 Q88 45 94 34" />
        <path d="M101 47 Q96 34 104 24" />
        <path d="M109 36 Q106 24 115 16" />
        <path d="M90 70 Q104 68 114 60" />
        <path d="M97 58 Q112 55 122 46" />
        <path d="M106 44 Q120 40 129 31" />
      </g>

      {/* Central Curved Rachis (Quill Shaft Spine) */}
      <path
        d="M74 96 C88 66, 106 34, 129 10"
        fill="none"
        stroke="#FFFDF9"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <path
        d="M74 96 C88 66, 106 34, 129 10"
        fill="none"
        stroke="#D4AF37"
        strokeWidth="0.9"
        strokeLinecap="round"
      />
    </g>
  </svg>
);

/* ============================================================================
   REUSABLE COMPONENT 1: <SouvenirArtwork /> (PURE INLINE SVG RENDERER)
   ============================================================================ */

export interface SouvenirArtworkProps {
  id: SouvenirId;
  flipped?: boolean;
}

export const SouvenirArtwork: React.FC<SouvenirArtworkProps> = ({ id, flipped = false }) => {
  switch (id) {
    case 'brass-hourglass':
      return <BrassHourglassSVG flipped={flipped} />;
    case 'uzbek-ceramic-vase':
      return <UzbekCeramicVaseSVG />;
    case 'samarkand-registan':
      return <SamarkandRegistanSVG />;
    case 'astronomical-astrolabe':
      return <AstronomicalAstrolabeSVG />;
    case 'terrestrial-globe':
      return <TerrestrialGlobeSVG />;
    case 'uzbek-copper-teapot':
      return <UzbekCopperTeapotSVG />;
    case 'vintage-camera':
      return <VintageCameraSVG />;
    case 'ink-bottle-quill':
      return <InkBottleQuillSVG />;
    default:
      return null;
  }
};

/* ============================================================================
   REUSABLE COMPONENT 2: <BookshelfSouvenirItem />
   Drop-in component to place any individual souvenir directly onto an existing
   eLIB wooden bookshelf row next to books.
   ============================================================================ */

export interface BookshelfSouvenirItemProps {
  id: SouvenirId;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  language?: 'uz' | 'en';
  showCaption?: boolean;
  selected?: boolean;
  onSelect?: (souvenir: SouvenirMetadata) => void;
  className?: string;
}

export const BookshelfSouvenirItem: React.FC<BookshelfSouvenirItemProps> = ({
  id,
  size = 'md',
  language = 'uz',
  showCaption = true,
  selected = false,
  onSelect,
  className = '',
}) => {
  const [hourglassFlipped, setHourglassFlipped] = useState(false);
  const metadata = SOUVENIR_MAP[id];

  if (!metadata) return null;

  const handleClick = () => {
    if (id === 'brass-hourglass') {
      setHourglassFlipped((prev) => !prev);
    }
    if (onSelect) {
      onSelect(metadata);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      handleClick();
    }
  };

  return (
    <div
      role="button"
      tabIndex={0}
      aria-label={language === 'uz' ? metadata.nameUz : metadata.name}
      title={language === 'uz' ? metadata.interactiveHintUz : metadata.interactiveHint}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      className={`elib-souvenir-slot elib-souvenir-slot--${size} ${
        selected ? 'elib-souvenir-slot--selected' : ''
      } ${className}`}
      style={
        {
          '--souvenir-glow': metadata.glowColor,
        } as React.CSSProperties
      }
    >
      {/* Warm Ambient Museum Glow */}
      <div className="elib-souvenir-halo" />

      {/* Realistic Walnut Shelf Contact Shadow */}
      <div className="elib-souvenir-contact-shadow" />

      {/* Transparent SVG Artwork Stage */}
      <div className="elib-souvenir-svg-stage">
        <SouvenirArtwork id={id} flipped={hourglassFlipped} />
      </div>

      {/* Subtle Shelf Label matching eLIB "Jez qumsoat" aesthetic */}
      {showCaption && (
        <span className="elib-souvenir-caption">
          {language === 'uz' ? metadata.shortLabelUz : metadata.name.split(' ').slice(-2).join(' ')}
        </span>
      )}
    </div>
  );
};

/* ============================================================================
   REUSABLE COMPONENT 3: <SouvenirDetailPanel />
   Interactive Curatorial Inspector with Material Swatches & Historical Notes
   ============================================================================ */

export interface SouvenirDetailPanelProps {
  souvenir: SouvenirMetadata;
  language?: 'uz' | 'en';
  onClose?: () => void;
}

export const SouvenirDetailPanel: React.FC<SouvenirDetailPanelProps> = ({
  souvenir,
  language = 'uz',
  onClose,
}) => {
  const [flipped, setFlipped] = useState(false);

  return (
    <section
      className="elib-detail-drawer"
      aria-label={language === 'uz' ? souvenir.nameUz : souvenir.name}
    >
      {/* Left: Illuminated Museum Pedestal Preview */}
      <div
        className="elib-detail-pedestal"
        onClick={() => souvenir.id === 'brass-hourglass' && setFlipped((f) => !f)}
        style={{ cursor: souvenir.id === 'brass-hourglass' ? 'pointer' : 'default' }}
      >
        <div style={{ width: '175px', height: '225px', position: 'relative' }}>
          <SouvenirArtwork id={souvenir.id} flipped={flipped} />
        </div>
        <span
          style={{
            marginTop: '8px',
            fontSize: '0.72rem',
            color: 'rgba(247, 231, 169, 0.8)',
            letterSpacing: '0.06em',
          }}
        >
          {souvenir.catalogNumber} • {souvenir.rarity}
        </span>
      </div>

      {/* Right: Curatorial Description, Historical Provenance & Specs */}
      <div>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            gap: '12px',
          }}
        >
          <div className="elib-detail-meta-header">
            <span className="elib-detail-tag">{souvenir.category}</span>
            <span className="elib-detail-tag">{souvenir.era}</span>
            <span className="elib-detail-tag">
              {language === 'uz' ? souvenir.originUz : souvenir.origin}
            </span>
          </div>
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className="elib-btn-pill"
              aria-label="Close detail panel"
            >
              ✕
            </button>
          )}
        </div>

        <h3 className="elib-detail-title">
          {language === 'uz' ? souvenir.nameUz : souvenir.name}
        </h3>
        <p className="elib-detail-subtitle">
          {language === 'uz' ? souvenir.subtitleUz : souvenir.subtitle}
        </p>

        <p className="elib-detail-description">
          {language === 'uz' ? souvenir.descriptionUz : souvenir.description}
        </p>

        <div className="elib-detail-history-box">
          <strong style={{ color: '#F7E7A9', display: 'block', marginBottom: '3px' }}>
            {language === 'uz' ? 'Tarixiy ma’lumot:' : 'Curatorial Provenance:'}
          </strong>
          {language === 'uz' ? souvenir.historicalNoteUz : souvenir.historicalNote}
        </div>

        {/* Dimensions & Craftsmanship Grid */}
        <div className="elib-detail-specs-grid">
          <div className="elib-spec-box">
            <div className="elib-spec-label">
              {language === 'uz' ? 'O‘lchamlari (B × K × Ch)' : 'Dimensions (H × W × D)'}
            </div>
            <div className="elib-spec-value">
              {souvenir.dimensions.heightCm} × {souvenir.dimensions.widthCm} ×{' '}
              {souvenir.dimensions.depthCm} cm
            </div>
          </div>
          <div className="elib-spec-box">
            <div className="elib-spec-label">
              {language === 'uz' ? 'Og‘irligi va Masshtab' : 'Weight & Shelf Scale'}
            </div>
            <div className="elib-spec-value">
              {souvenir.dimensions.weightGrams} g ({Math.round(souvenir.shelfScale * 100)}% javon)
            </div>
          </div>
          <div className="elib-spec-box">
            <div className="elib-spec-label">
              {language === 'uz' ? 'Kolleksiya Darajasi' : 'Collection Tier'}
            </div>
            <div className="elib-spec-value">{souvenir.rarity}</div>
          </div>
        </div>

        {/* Authentic Material Palette Swatches */}
        <div className="elib-swatch-list">
          {souvenir.materials.map((mat) => (
            <span key={mat.name} className="elib-swatch-chip" title={mat.finish}>
              <span className="elib-swatch-dot" style={{ backgroundColor: mat.hex }} />
              {mat.name}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
};

/* ============================================================================
   MAIN EXPORT COMPONENT: <SouvenirCollection />
   Complete Interactive Bookshelf & Museum Showcase Ready for eLIB Integration
   ============================================================================ */

export interface SouvenirCollectionProps {
  initialLanguage?: 'uz' | 'en';
  initialViewMode?: 'shelf' | 'catalog';
  defaultSelectedId?: SouvenirId;
  onSelectSouvenir?: (souvenir: SouvenirMetadata) => void;
}

export const SouvenirCollection: React.FC<SouvenirCollectionProps> = ({
  initialLanguage = 'uz',
  initialViewMode = 'shelf',
  defaultSelectedId = 'brass-hourglass',
  onSelectSouvenir,
}) => {
  const [language, setLanguage] = useState<'uz' | 'en'>(initialLanguage);
  const [viewMode, setViewMode] = useState<'shelf' | 'catalog'>(initialViewMode);
  const [activeCategory, setActiveCategory] = useState<SouvenirCategory | 'ALL'>('ALL');
  const [selectedId, setSelectedId] = useState<SouvenirId>(defaultSelectedId);

  const categories: Array<{ value: SouvenirCategory | 'ALL'; labelUz: string; labelEn: string }> = [
    { value: 'ALL', labelUz: 'Barchasi (8)', labelEn: 'All Collectibles (8)' },
    { value: 'Uzbek Craftsmanship', labelUz: 'O‘zbek hunarmandchiligi', labelEn: 'Uzbek Craftsmanship' },
    { value: 'Architectural Monument', labelUz: 'Me’moriy obidalar', labelEn: 'Architectural' },
    { value: 'Cartography & Astronomy', labelUz: 'Falakiyot va Xarita', labelEn: 'Astronomy & Maps' },
    { value: 'Horology & Instruments', labelUz: 'Mexanika va Vaqt', labelEn: 'Horology & Optics' },
    { value: 'Literary & Archival', labelUz: 'Xattotlik', labelEn: 'Calligraphy' },
  ];

  const filteredSouvenirs = useMemo(() => {
    if (activeCategory === 'ALL') return SOUVENIR_COLLECTION;
    return SOUVENIR_COLLECTION.filter((item) => item.category === activeCategory);
  }, [activeCategory]);

  const selectedSouvenir = useMemo(
    () => SOUVENIR_MAP[selectedId] || SOUVENIR_COLLECTION[0],
    [selectedId]
  );

  const handleSelect = (item: SouvenirMetadata) => {
    setSelectedId(item.id);
    if (onSelectSouvenir) {
      onSelectSouvenir(item);
    }
  };

  // Split into Upper & Lower Walnut Shelf Tiers when viewing full collection on shelves
  const upperShelfItems = filteredSouvenirs.slice(0, 4);
  const lowerShelfItems = filteredSouvenirs.slice(4, 8);

  return (
    <div className="elib-collection-wrapper">
      <div className="elib-cabinet-frame">
        {/* Top Motto Header matching eLIB screenshot */}
        <header className="elib-cabinet-header">
          <div className="elib-cabinet-motto">
            <span>✦</span>
            <span>
              {language === 'uz'
                ? 'HAR BIR KITOB — YANGI OLAM • NOYOB YODGORLIKLAR'
                : 'EVERY BOOK IS A NEW WORLD • LUXURY MINIATURE ARCHIVE'}
            </span>
            <span>✦</span>
          </div>

          <div className="elib-cabinet-title-row">
            <div>
              <h2 className="elib-cabinet-title">
                {language === 'uz'
                  ? 'eLIB — Kitob Javoni Kolleksion Suvenirlari'
                  : 'eLIB — Luxury Miniature Souvenir Collection'}
              </h2>
              <p className="elib-cabinet-subtitle">
                {language === 'uz'
                  ? 'Shaxsiy kutubxonangiz javonlarini bezatish uchun qo‘lda chizilgan 8 ta muzey darajasidagi eksponat'
                  : '8 museum-grade vector artifacts handcrafted for your dark walnut bookshelf'}
              </p>
            </div>

            {/* View Mode & Language Switcher */}
            <div className="elib-toolbar">
              <button
                type="button"
                className={`elib-btn-pill ${viewMode === 'shelf' ? 'elib-btn-pill--active' : ''}`}
                onClick={() => setViewMode('shelf')}
              >
                {language === 'uz' ? 'Javon ko‘rinishi' : 'Bookshelf View'}
              </button>
              <button
                type="button"
                className={`elib-btn-pill ${viewMode === 'catalog' ? 'elib-btn-pill--active' : ''}`}
                onClick={() => setViewMode('catalog')}
              >
                {language === 'uz' ? 'Katalog' : 'Museum Grid'}
              </button>
              <button
                type="button"
                className="elib-btn-pill"
                onClick={() => setLanguage((l) => (l === 'uz' ? 'en' : 'uz'))}
              >
                {language === 'uz' ? 'EN' : 'O‘Z'}
              </button>
            </div>
          </div>

          {/* Category Filter Pills */}
          <div className="elib-toolbar" style={{ marginTop: '14px', justifyContent: 'center' }}>
            {categories.map((cat) => (
              <button
                key={cat.value}
                type="button"
                className={`elib-btn-pill ${
                  activeCategory === cat.value ? 'elib-btn-pill--active' : ''
                }`}
                onClick={() => setActiveCategory(cat.value)}
              >
                {language === 'uz' ? cat.labelUz : cat.labelEn}
              </button>
            ))}
          </div>
        </header>

        {/* MODE A: AUTHENTIC WALNUT WOODEN BOOKSHELF DISPLAY */}
        {viewMode === 'shelf' ? (
          <div>
            {/* Upper Walnut Shelf Tier */}
            <div className="elib-wooden-alcove">
              <div className="elib-shelf-row">
                {upperShelfItems.map((item) => (
                  <BookshelfSouvenirItem
                    key={item.id}
                    id={item.id}
                    size="lg"
                    language={language}
                    selected={selectedId === item.id}
                    onSelect={handleSelect}
                  />
                ))}
              </div>
              <div className="elib-shelf-ledge">
                <div className="elib-shelf-plaque">ELIB • SHAXSIY KUTUBXONA • I</div>
              </div>
            </div>

            {/* Lower Walnut Shelf Tier (Rendered if > 4 items match filter) */}
            {lowerShelfItems.length > 0 && (
              <div className="elib-wooden-alcove">
                <div className="elib-shelf-row">
                  {lowerShelfItems.map((item) => (
                    <BookshelfSouvenirItem
                      key={item.id}
                      id={item.id}
                      size="lg"
                      language={language}
                      selected={selectedId === item.id}
                      onSelect={handleSelect}
                    />
                  ))}
                </div>
                <div className="elib-shelf-ledge">
                  <div className="elib-shelf-plaque">ELIB • MEROS KOLLEKSIYASI • II</div>
                </div>
              </div>
            )}
          </div>
        ) : (
          /* MODE B: MUSEUM CATALOG CARDS */
          <div className="elib-catalog-grid">
            {filteredSouvenirs.map((item) => (
              <div
                key={item.id}
                role="button"
                tabIndex={0}
                onClick={() => handleSelect(item)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleSelect(item);
                  }
                }}
                className={`elib-catalog-card ${
                  selectedId === item.id ? 'elib-catalog-card--selected' : ''
                }`}
              >
                <div className="elib-catalog-card-stage">
                  <span className="elib-catalog-badge">{item.rarity}</span>
                  <div style={{ width: '125px', height: '158px' }}>
                    <SouvenirArtwork id={item.id} />
                  </div>
                </div>
                <div
                  style={{
                    fontSize: '0.7rem',
                    color: '#D4AF37',
                    letterSpacing: '0.08em',
                    textTransform: 'uppercase',
                    marginBottom: '4px',
                  }}
                >
                  {item.catalogNumber}
                </div>
                <div
                  style={{
                    fontSize: '0.96rem',
                    fontWeight: 600,
                    color: '#F4ECD8',
                    textAlign: 'center',
                    marginBottom: '4px',
                  }}
                >
                  {language === 'uz' ? item.nameUz : item.name}
                </div>
                <div
                  style={{
                    fontSize: '0.78rem',
                    color: 'rgba(244, 236, 216, 0.68)',
                    textAlign: 'center',
                  }}
                >
                  {language === 'uz' ? item.originUz : item.origin}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* INTERACTIVE CURATORIAL DETAIL PANEL */}
        <SouvenirDetailPanel souvenir={selectedSouvenir} language={language} />
      </div>
    </div>
  );
};
export default SouvenirCollection;