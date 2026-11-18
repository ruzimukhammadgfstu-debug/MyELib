import { useId } from 'react'
import type { ShelfOrnamentKind } from './shelf-design'

interface ShelfOrnamentIllustrationProps {
  kind: ShelfOrnamentKind
}

export function ShelfOrnamentIllustration({ kind }: ShelfOrnamentIllustrationProps) {
  const prefix = useId().replace(/[^a-zA-Z0-9_-]/g, '')

  if (kind === 'plant') {
    return (
      <svg aria-hidden="true" className="shelf-ornament-svg" focusable="false" shapeRendering="geometricPrecision" viewBox="0 0 80 88">
        <defs>
          <linearGradient id={`${prefix}-pot`} x1="0" x2="1" y1="0" y2="1">
            <stop stopColor="#c9764d" />
            <stop offset=".55" stopColor="#a84f32" />
            <stop offset="1" stopColor="#6d3428" />
          </linearGradient>
          <linearGradient id={`${prefix}-leaf`} x1="0" x2="1" y1="0" y2="1">
            <stop stopColor="#789454" />
            <stop offset="1" stopColor="#284a36" />
          </linearGradient>
        </defs>
        <ellipse cx="40" cy="79" fill="#171c15" opacity=".22" rx="27" ry="5" />
        <path d="M40 56V21M40 47 25 32M40 42l14-17M39 52 57 39M40 37 31 22M40 48l-8-5" fill="none" stroke="#60784a" strokeLinecap="round" strokeWidth="2" />
        <path d="M39 39C26 42 21 33 23 25c9-1 16 3 16 14ZM42 33c-2-11 5-17 15-17 1 9-4 16-15 17ZM43 50c2-10 10-13 18-10-2 9-9 13-18 10ZM39 47c-9 2-15-3-15-11 8-1 13 3 15 11ZM40 29c-7-2-9-8-6-14 7 2 10 7 6 14Z" fill={`url(#${prefix}-leaf)`} stroke="#b3bb77" strokeOpacity=".72" strokeWidth=".9" />
        <path d="M25 29c4 2 7 5 10 9M49 29l5-8M48 47l8-5M28 38l9 7M36 19l3 7" fill="none" stroke="#d4d69a" strokeLinecap="round" strokeOpacity=".68" strokeWidth=".75" />
        <path d="M24 55h32l-4 22H28l-4-22Z" fill={`url(#${prefix}-pot)`} stroke="#e0a071" strokeWidth="1.2" />
        <path d="M22 52h36v7H22z" fill="#d78a5a" stroke="#edb483" strokeWidth="1.1" />
        <path d="M27 61h26M29 73h22" stroke="#713b2b" strokeOpacity=".38" strokeWidth=".7" />
        <path d="M30 64h18M32 70h15" stroke="#f0b78c" strokeLinecap="round" strokeOpacity=".7" strokeWidth=".8" />
        <path d="m40 62 3 3-3 3-3-3 3-3ZM24 54h32" fill="none" stroke="#f1c397" strokeOpacity=".78" strokeWidth=".8" />
        <path d="M34 52c1-3 3-4 6-4s5 1 6 4" fill="none" stroke="#473a24" strokeLinecap="round" strokeWidth="1.2" />
      </svg>
    )
  }

  if (kind === 'hourglass') {
    return (
      <svg aria-hidden="true" className="shelf-ornament-svg" focusable="false" shapeRendering="geometricPrecision" viewBox="0 0 80 96">
        <defs>
          <linearGradient id={`${prefix}-brass`} x1="0" x2="1" y1="0" y2="1">
            <stop stopColor="#f4dc8c" />
            <stop offset=".42" stopColor="#bb8a35" />
            <stop offset="1" stopColor="#72501c" />
          </linearGradient>
          <linearGradient id={`${prefix}-glass`} x1="0" x2="1">
            <stop stopColor="#d8eee0" stopOpacity=".72" />
            <stop offset=".5" stopColor="#f8efcf" stopOpacity=".26" />
            <stop offset="1" stopColor="#7b987b" stopOpacity=".6" />
          </linearGradient>
        </defs>
        <ellipse cx="40" cy="87" fill="#171c15" opacity=".22" rx="23" ry="4" />
        <path d="M24 10h32v6H24zM27 80h26v6H27z" fill={`url(#${prefix}-brass)`} stroke="#f1d98c" strokeWidth="1" />
        <path d="M27 16c0 12 11 15 13 27 2-12 13-15 13-27H27ZM27 80c0-12 11-15 13-27 2 12 13 15 13 27H27Z" fill={`url(#${prefix}-glass)`} stroke="#cfb35f" strokeWidth="1.3" />
        <path d="M29 17c0 9 8 13 11 22 3-9 11-13 11-22M29 79c0-9 8-13 11-22 3 9 11 13 11 22" fill="none" stroke="#fff4cc" strokeOpacity=".55" strokeWidth=".7" />
        <path d="M32 34c2 2 5 4 8 7 3-3 6-5 8-7M33 73c2-2 5-5 7-9 2 4 5 7 7 9Z" fill="#d6ad4f" opacity=".93" />
        <path d="M40 42v14" stroke="#f5dd91" strokeLinecap="round" strokeWidth="1.1" />
        <path d="M31 19c1 8 8 12 9 19M49 19c-1 7-5 10-7 14" fill="none" stroke="#fffdf0" strokeLinecap="round" strokeOpacity=".76" strokeWidth="1.2" />
        <path d="M21 13v70M59 13v70" stroke={`url(#${prefix}-brass)`} strokeWidth="2.2" />
        <path d="M19 11h42M23 84h34M24 8h32M27 88h26" stroke="#5d411b" strokeLinecap="round" strokeWidth="1.6" />
        <path d="M23 14h34M25 82h30" stroke="#fff0b0" strokeOpacity=".7" strokeWidth=".8" />
        <circle cx="21" cy="13" r="2" fill="#f4dc8c" />
        <circle cx="59" cy="13" r="2" fill="#f4dc8c" />
        <circle cx="21" cy="83" r="2" fill="#bb8a35" />
        <circle cx="59" cy="83" r="2" fill="#bb8a35" />
      </svg>
    )
  }

  if (kind === 'globe') {
    return (
      <svg aria-hidden="true" className="shelf-ornament-svg" focusable="false" shapeRendering="geometricPrecision" viewBox="0 0 96 88">
        <defs>
          <radialGradient id={`${prefix}-earth`} cx=".34" cy=".28" r=".72">
            <stop stopColor="#82a286" />
            <stop offset=".68" stopColor="#355b4a" />
            <stop offset="1" stopColor="#1c392f" />
          </radialGradient>
          <linearGradient id={`${prefix}-stand`} x1="0" x2="1">
            <stop stopColor="#7b4d2a" />
            <stop offset=".5" stopColor="#bd8a4c" />
            <stop offset="1" stopColor="#59351f" />
          </linearGradient>
          <clipPath id={`${prefix}-globe-clip`}>
            <circle cx="48" cy="34" r="25" />
          </clipPath>
        </defs>
        <ellipse cx="48" cy="78" fill="#171c15" opacity=".23" rx="31" ry="5" />
        <path d="M46 51h4v20h-4zM36 69c5 2 19 2 24 0l6 8H30l6-8Z" fill={`url(#${prefix}-stand)`} stroke="#d6ac68" strokeWidth="1.2" />
        <path d="M35 74h26M39 71h18" stroke="#f0d48b" strokeOpacity=".58" strokeWidth=".9" />
        <circle cx="48" cy="34" r="27" fill={`url(#${prefix}-earth)`} stroke="#d4ad61" strokeWidth="2" />
        <g clipPath={`url(#${prefix}-globe-clip)`}>
          <path d="M20 34h56M48 6c-9 8-13 17-13 28s4 19 13 27M48 6c9 8 13 17 13 28s-4 19-13 27" fill="none" stroke="#ead59c" strokeOpacity=".58" strokeWidth=".8" />
          <path d="M22 22c14 10 37 10 52 0M21 46c15-10 39-10 54 0" fill="none" stroke="#f6e2ac" strokeOpacity=".46" strokeWidth=".75" />
          <path d="M31 24c4-5 7-4 10-2l1 5-5 3-1 7-5-3-3-5 3-5ZM53 38l7-4 5 4-2 7-6 2-2 7-5-4 2-6-4-3 5-3ZM39 13l4 4-3 4-5-1-2-4 6-3Z" fill="#d4c28a" opacity=".82" />
          <path d="M30 20c-4 6-5 12-4 18M56 16c4 7 6 14 5 21M39 48l4 5 5-1" fill="none" stroke="#a9b48a" strokeLinecap="round" strokeOpacity=".62" strokeWidth=".7" />
          <path d="M48 8v4m0 43v4m-24-25h4m40 0h4" stroke="#f8e4ae" strokeLinecap="round" strokeWidth="1.3" />
        </g>
        <circle cx="48" cy="34" r="27" fill="none" stroke="#e6c878" strokeWidth="1.4" />
        <path d="M48 6v56M21 34h54" stroke="#f2d387" strokeOpacity=".34" strokeWidth=".65" />
        <path d="M44 5h8l-4-4-4 4ZM46 60h4" fill="#e1c174" />
      </svg>
    )
  }

  if (kind === 'candle') {
    return (
      <svg aria-hidden="true" className="shelf-ornament-svg" focusable="false" shapeRendering="geometricPrecision" viewBox="0 0 80 96">
        <defs>
          <radialGradient id={`${prefix}-halo`}>
            <stop stopColor="#ffd879" stopOpacity=".48" />
            <stop offset="1" stopColor="#f2aa43" stopOpacity="0" />
          </radialGradient>
          <linearGradient id={`${prefix}-wax`} x1="0" x2="1">
            <stop stopColor="#d8c49b" />
            <stop offset=".46" stopColor="#fff0c8" />
            <stop offset="1" stopColor="#bda67b" />
          </linearGradient>
          <linearGradient id={`${prefix}-holder`} x1="0" x2="1">
            <stop stopColor="#6d4a20" />
            <stop offset=".5" stopColor="#e0bb65" />
            <stop offset="1" stopColor="#795522" />
          </linearGradient>
        </defs>
        <circle cx="40" cy="34" r="37" fill={`url(#${prefix}-halo)`} />
        <ellipse cx="40" cy="87" fill="#171c15" opacity=".22" rx="25" ry="4" />
        <path d="M20 74h40l-4 8H24l-4-8ZM27 67h26l-2 7H29l-2-7Z" fill={`url(#${prefix}-holder)`} stroke="#edcf7f" strokeWidth="1" />
        <path d="M24 75h32M30 70h20M34 82v3m12-3v3" stroke="#f7df9e" strokeLinecap="round" strokeWidth=".8" />
        <path d="M28 38c0-4 4-6 4-10 0-2-1-3-1-5-3 3-5 6-5 10v31c0 3 2 5 5 5h18c3 0 5-2 5-5V38H28Z" fill={`url(#${prefix}-wax)`} stroke="#f5e4bd" strokeWidth="1" />
        <path d="M28 38c4 3 8-1 10 0 3 1 6 3 10 1 3-1 6-2 9 0" fill="none" stroke="#a79570" strokeOpacity=".62" strokeWidth=".8" />
        <path d="M32 40v3m12-4v3m8-3v4" stroke="#fff7df" strokeLinecap="round" strokeWidth="1.1" />
        <path d="M40 24c-1-4 3-6 4-11 5 5 7 9 5 14-2 5-8 5-11 2-2-2-1-5 2-9Z" fill="#e58a37" />
        <path d="M42 25c0-3 2-4 3-7 2 3 3 5 2 8-1 2-3 3-5 1-1-1-1-1 0-2Z" fill="#fff0a1" />
        <path d="M40 28v6" stroke="#60472d" strokeLinecap="round" strokeWidth="1.3" />
        <path d="M34 45v16M37 46v10" stroke="#fff8e4" strokeLinecap="round" strokeOpacity=".68" strokeWidth=".8" />
        <path d="M22 74c2-2 3-3 4-5m28 5-3-5" fill="none" stroke="#5a3b1b" strokeWidth=".8" />
      </svg>
    )
  }

  return (
    <svg aria-hidden="true" className="shelf-ornament-svg" focusable="false" shapeRendering="geometricPrecision" viewBox="0 0 104 82">
      <defs>
        <linearGradient id={`${prefix}-book-forest`} x1="0" x2="1" y1="0" y2="1">
          <stop stopColor="#557654" />
          <stop offset="1" stopColor="#183629" />
        </linearGradient>
        <linearGradient id={`${prefix}-book-walnut`} x1="0" x2="1" y1="0" y2="1">
          <stop stopColor="#c17d4b" />
          <stop offset="1" stopColor="#6d3c25" />
        </linearGradient>
        <linearGradient id={`${prefix}-pages`} x1="0" x2="0" y1="0" y2="1">
          <stop stopColor="#fff1d2" />
          <stop offset="1" stopColor="#cbbb99" />
        </linearGradient>
      </defs>
      <ellipse cx="52" cy="74" fill="#171c15" opacity=".22" rx="40" ry="5" />
      <g transform="translate(11 49)">
        <path d="M0 5h77v15H0z" fill={`url(#${prefix}-book-walnut)`} stroke="#e2bb79" />
        <path d="M8 8h61v8H8z" fill={`url(#${prefix}-pages)`} stroke="#b69b6b" strokeWidth=".45" />
        <path d="M9 5v15M68 5v15" stroke="#f0d39a" strokeWidth="2" />
        <path d="M14 4h48M14 18h48" stroke="#754624" strokeWidth="1.2" />
        <path d="M20 10h28m-28 2h22m-22 2h26" stroke="#9e8a68" strokeOpacity=".72" strokeWidth=".55" />
        <path d="m56 9 3 3-3 3-3-3 3-3Z" fill="none" stroke="#e8c97e" strokeWidth=".8" />
      </g>
      <g transform="translate(19 31) rotate(-4 36 10)">
        <path d="M0 4h69v16H0z" fill={`url(#${prefix}-book-forest)`} stroke="#d8bd79" />
        <path d="M7 7h55v9H7z" fill={`url(#${prefix}-pages)`} stroke="#a78c5c" strokeWidth=".45" />
        <path d="M9 4v16M60 4v16M14 6h43M14 18h43" fill="none" stroke="#dbbd70" strokeWidth="1.1" />
        <path d="M17 10h24m-24 2h19" stroke="#827251" strokeOpacity=".68" strokeWidth=".55" />
        <circle cx="53" cy="12" r="2.4" fill="none" stroke="#e4ca82" strokeWidth=".8" />
      </g>
      <g transform="translate(7 13) rotate(3 40 10)">
        <path d="M0 4h79v16H0z" fill="#6a3140" stroke="#e0c47e" />
        <path d="M7 7h64v9H7z" fill={`url(#${prefix}-pages)`} stroke="#9f8358" strokeWidth=".45" />
        <path d="M10 4v16M69 4v16" stroke="#dfc17a" strokeWidth="1.4" />
        <path d="M17 11h46M17 13h37" stroke="#b38b51" strokeOpacity=".68" strokeWidth=".6" />
        <path d="m14 8 2 3-2 3-2-3 2-3Z" fill="#e4c47d" />
      </g>
    </svg>
  )
}

export function ShelfSpineEmblem() {
  return (
    <svg aria-hidden="true" className="bookshelf-book__emblem" focusable="false" viewBox="0 0 24 24">
      <circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" strokeOpacity=".72" />
      <path d="M12 5.5v13M5.5 12h13M7.4 7.4l9.2 9.2m0-9.2-9.2 9.2" fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="1.2" />
      <circle cx="12" cy="12" r="2.2" fill="currentColor" />
    </svg>
  )
}
