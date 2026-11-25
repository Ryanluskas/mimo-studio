export function Spark({ className }: { className?: string }) {
  return (
    <svg aria-hidden="true" className={className} viewBox="0 0 100 100" fill="currentColor">
      <path d="M50 0c1.85 28.1 11.7 40.6 50 50-38.3 9.4-48.15 21.9-50 50C46.1 71.9 37.1 57.7 0 50 37.1 42.3 46.1 28.1 50 0Z" />
    </svg>
  );
}

export function HeroArt() {
  return (
    <div className="hero-art" aria-hidden="true">
      <svg className="hero-orbit" viewBox="0 0 630 620" fill="none">
        <defs>
          <pattern id="hero-screen" width="8" height="8" patternUnits="userSpaceOnUse">
            <circle cx="2" cy="2" r="1.05" fill="#8c5827" />
          </pattern>
        </defs>
        <circle cx="315" cy="308" r="235" fill="var(--gold)" />
        <path d="M145 415C214 484 405 501 543 337C529 460 434 543 314 543c-75 0-135-36-169-128Z" fill="url(#hero-screen)" opacity=".46" />
        <path d="M73 396C23 350 133 243 267 190c124-49 257-60 299-9 51 62-67 169-204 225C217 466 117 436 73 396Z" stroke="#3d2b2a" strokeWidth="1.1" strokeDasharray="2.5 5" />
        <path d="M112 413c21 9 49 15 84 12M458 172c21-3 52-1 71 5" stroke="#3d2b2a" strokeWidth="1.35" />
        <path d="M535 393v24m-12-12h24M93 235v15m-7.5-7.5h15" stroke="#583227" strokeWidth="1.3" />
        <circle cx="565" cy="185" r="4.5" fill="#bc4635" />
        <circle cx="79" cy="389" r="4.5" fill="#bc4635" />
        <path d="M465 82c0 22 12 36 36 36-24 0-36 12-36 36 0-24-12-36-36-36 24 0 36-14 36-36Z" fill="#bd4535" />
        <path d="M152 450c0 14 8 22 22 22-14 0-22 8-22 22 0-14-7-22-22-22 15 0 22-8 22-22Z" fill="#c34b39" />
      </svg>
      <Spark className="hero-spark" />
    </div>
  );
}

export function FallArt() {
  return (
    <svg className="fall-art" viewBox="0 0 722 730" aria-hidden="true" fill="none">
      <path d="M25-30c99 121 367 79 481 160 104 74-45 150-152 202-226 109-244 195-41 222 147 19 287 49 330 198" />
      <path d="M112-34c112 116 347 94 432 172 94 85-56 158-153 205-193 95-203 167-42 192 142 21 275 54 322 197" opacity=".56" />
      <path d="M202-34c113 103 319 114 381 185 72 82-23 150-147 208-160 75-169 123-45 152 145 34 260 73 306 208" opacity=".29" />
      <path d="M335 526l-20 22 23 19" className="fall-arrow" />
      <circle cx="511" cy="146" r="5" className="fall-dot" />
    </svg>
  );
}

export function BurstArt() {
  return (
    <svg className="burst-art" viewBox="0 0 730 720" aria-hidden="true" fill="none">
      <defs>
        <pattern id="burst-screen" width="9" height="9" patternUnits="userSpaceOnUse">
          <circle cx="2" cy="2" r="1.35" fill="#4a2726" />
        </pattern>
      </defs>
      <path d="M204 44l103 122L427 12l22 171 204-75-96 176 166 33-170 101 105 181-190-58-23 172-120-148-158 109 23-182L3 466l150-121L17 215l174 9Z" fill="url(#burst-screen)" opacity=".25" />
      <path d="M173 162l47 36m351-119-28 72M662 235l-49 19m21 224 48 19M546 568l28 68M222 567l-58 64M105 323l-63 4" stroke="#5d2e29" strokeWidth="2.2" />
      <path d="M602 342c0 20 9 29 28 29-19 0-28 9-28 29 0-20-8-29-28-29 20 0 28-9 28-29Z" fill="#fae5a4" />
      <circle cx="192" cy="473" r="17" stroke="#612c27" strokeWidth="2" />
    </svg>
  );
}

export function RevealArt() {
  return (
    <svg className="reveal-art" viewBox="0 0 600 630" aria-hidden="true" fill="none">
      <path d="M65 511V295C65 170 166 69 291 69s226 101 226 226v216Z" fill="#d7c7f1" />
      <path d="M82 530V302C82 175 185 72 312 72s230 103 230 230v228ZM46 493V282C46 156 148 54 274 54" stroke="#5c466f" strokeWidth="1" />
      <path d="M52 533h500M82 562h460M546 214h32m-16-16v32M18 429h29m-15-15v30" stroke="#5c466f" strokeWidth="1" />
      <circle cx="542" cy="530" r="4" fill="#5c466f" />
      <circle cx="82" cy="530" r="4" fill="#5c466f" />
    </svg>
  );
}

export function ProcessArtwork() {
  return (
    <svg className="process-art" viewBox="0 0 1200 247" preserveAspectRatio="xMidYMid meet" aria-hidden="true" fill="none">
      <path className="process-thread" pathLength="1" d="M3 170C118 171 168 74 255 91c61 13 28 88-21 60-57-32 28-95 121-66 61 19 98 105 185 92 136-20 113-125 24-135-59-6-103 27-93 69 14 59 133 34 206 7C839 57 951 35 1001 77c45 38 2 91-58 113-46 17-80 2-62-27 20-32 119-44 180-13 52 26 88 33 135 24" stroke="currentColor" strokeWidth="1.45" />
      <path d="m85 106 51-43 8 10-52 43-17 4 10-14Zm45-38 8 10m40-17 9-9m3 28 12-2m-43-26v-11" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
      <path d="m560 100 80-45 42 73-81 45-41-73Zm28 8 54-30m-46 43 54-30m-46 44 32-18m-79-28-9-15 80-45 12 21" stroke="currentColor" strokeWidth="1.65" />
      <path d="m1025 41 55-22 53 24-55 24-53-26Zm0 0 1 57 51 30 56-27V43m-55 24-1 61m-21-99 51 26m-76 8-32 13m154-21h22" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
    </svg>
  );
}

export function ClosingArtwork() {
  return (
    <svg className="closing-art" viewBox="0 0 670 575" aria-hidden="true" fill="none">
      <defs>
        <pattern id="closing-screen" width="7" height="7" patternUnits="userSpaceOnUse">
          <circle cx="1.6" cy="2" r="1.15" fill="#f4d17b" />
        </pattern>
      </defs>
      <path d="M416 27c113 10 181 111 172 222-9 116-132 220-234 243-114 26-248-14-267-134-22-141 197-342 329-331Z" fill="#bb493d" />
      <path d="M573 324C552 443 420 507 335 514c-85 8-156-18-199-79 149 62 310-4 437-111Z" fill="url(#closing-screen)" opacity=".75" />
      <path d="M56 391c-38-47 66-150 226-220 162-71 300-73 326-16 30 65-92 175-248 235-154 59-271 56-304 1Z" stroke="#f4d17b" strokeWidth="1.25" strokeDasharray="3 6" />
      <path d="M584 104c1 25 12 34 37 37-25 3-36 14-37 37-3-23-12-34-37-37 25-3 34-12 37-37ZM126 412c1 18 8 25 25 26-17 3-24 10-25 26-2-16-9-23-26-26 17-1 24-8 26-26Z" fill="#f4d17b" />
      <path d="M568 393h23m-12-12v24M124 200h17m-8-8v17" stroke="#f4d17b" strokeWidth="2" />
    </svg>
  );
}
