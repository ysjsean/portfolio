import Link from "@/components/SiteLink";

export function AboutIllustration() {
  return (
    <div className="aboutArt">
      <svg
        viewBox="0 0 460 330"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
        strokeLinecap="round"
        role="group"
        aria-label="Explore my work and workshops"
      >
        <g opacity=".45" strokeDasharray="4 8">
          <ellipse
            cx="232"
            cy="190"
            rx="213"
            ry="97"
            transform="rotate(-20 232 190)"
          />
          <path d="M82 53v215M367 28v234M30 241h390" />
        </g>
        <path d="M58 82h20m-10-10v20m321 129h18m-9-9v18M174 29h14m-7-7v14" />
        <g transform="translate(0 9)">
          <path
            d="M67 242l144-68 187 65-147 79Z"
            fill="currentColor"
            opacity=".12"
            stroke="none"
          />
          <path
            d="M92 208l15-135q1-13 16-8l179 55q11 4 10 16l-16 136Z"
            fill="var(--p)"
          />
          <path d="M101 207l15-130 185 56-15 132Z" fill="var(--bg)" />
          <path d="M115 99l183 55" opacity=".6" />
          <path d="M127 92l1 .3m9 2.7 1 .3m9 2.7 1 .3" strokeWidth="4" />
          <g transform="matrix(1 .3 -.115 1 130 123)" strokeWidth="5">
            <path
              d="M0 0h24m11 0h44M12 16h28m12 0h49M12 32h55M0 48h16"
              opacity=".7"
            />
            <path d="M25 48h18m-44 16h76m10 0h22M0 80h30" opacity=".36" />
          </g>
          <path d="M92 208l204 64-69 35-204-68Z" fill="var(--p)" />
          <path d="M23 239v8l204 69 69-36v-8l-69 35Z" fill="var(--bg)" />
          <path
            d="M227 307v9M93 217l172 55m-188-48 172 55M62 231l171 55"
            strokeDasharray="10 5"
            strokeWidth="4"
            opacity=".65"
          />
          <path d="M120 258l44 14-14 7-44-15Z" />
        </g>
        <a href="/volunteering" aria-label="Explore my teaching">
          <g className="lesson">
            <path
              d="M261 34h123q18 0 18 18v78q0 18-18 18h-52l-35 28 5-28h-41q-18 0-18-18V52q0-18 18-18Z"
              fill="var(--bg)"
            />
            <path
              d="M317 108c0-12-18-17-18-35a25 25 0 0 1 50 0c0 18-18 23-18 35Z"
              fill="var(--p)"
              strokeWidth="3"
            />
            <path
              d="M317 115h14m-11 7h8m-4-15V88l-8-8m8 8 8-8m-48-7h-9m15-22-7-6m74 6 7-6m-1 28h10m-10 19 8 5m-84-5-8 5"
              strokeWidth="3"
            />
          </g>
        </a>
        <a href="/projects" aria-label="Explore software projects">
          <g className="codeNote" transform="rotate(-9 92 165)">
            <rect
              x="39"
              y="131"
              width="106"
              height="68"
              rx="12"
              fill="var(--a)"
            />
            <path
              d="M73 152l-14 13 14 13m38-26 14 13-14 13m-12-33-14 40"
              stroke="var(--bg)"
              strokeWidth="4"
            />
          </g>
        </a>
      </svg>
    </div>
  );
}
export function AboutPaths() {
  return (
    <div className="aboutPaths">
      <Link href="/projects">What I build ↗</Link>
      <Link href="/volunteering">How I teach ↗</Link>
    </div>
  );
}
