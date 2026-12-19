import { useId } from 'react';
import type { Palette, ToppingKind } from '../../types';

type Spot = [dx: number, dy: number, kind?: ToppingKind];

const OPTION_ART: Record<string, { topping: ToppingKind; accent: string }> = {
  cherry: { topping: 'cherry', accent: '#7C1F2C' },
  strawberry: { topping: 'strawberry', accent: '#C0394A' },
  'mango-passion': { topping: 'mango', accent: '#DE8A2C' },
  raspberry: { topping: 'raspberry', accent: '#A8304F' },
  'roll-cherry': { topping: 'cherry', accent: '#7C1F2C' },
  'roll-strawberry': { topping: 'strawberry', accent: '#C0394A' },
  'roll-raspberry': { topping: 'raspberry', accent: '#A8304F' },
  'lemon-curd': { topping: 'lemon', accent: '#D9A62E' },
  berry: { topping: 'raspberry', accent: '#8E3B4E' },
  blueberry: { topping: 'blueberry', accent: '#4C5670' },
};

const CARD_SPOTS: Spot[] = [
  [-0.34, -0.04],
  [-0.02, -0.26],
  [0.32, -0.02],
  [-0.2, 0.26],
  [0.22, 0.28],
  [0.46, 0.14],
  [-0.46, 0.16],
];

const HERO_TOP: Spot[] = [
  [-0.3, 0.02],
  [0.02, -0.22],
  [0.34, 0.04],
  [-0.1, 0.3],
];

const HERO_GARNISH: Spot[] = [
  [-0.86, 0.4, 'strawberry'],
  [-0.44, 0.6, 'dollop'],
  [0, 0.66, 'strawberry'],
  [0.44, 0.6, 'dollop'],
  [0.86, 0.4, 'strawberry'],
];

const HERO_PALETTE: Palette = {
  bg: '#F6E8D7',
  bg2: '#EEDCC6',
  sponge: '#EBC896',
  sponge2: '#DDB37B',
  frosting: '#FFF9F0',
  accent: '#B33A38',
  leaf: '#7C8F5A',
};

function round(value: number): number {
  return Math.round(value * 10) / 10;
}

interface ToppingProps {
  kind: ToppingKind;
  x: number;
  y: number;
  palette: Palette;
  index: number;
}

function Topping({ kind, x, y, palette, index }: ToppingProps) {
  switch (kind) {
    case 'strawberry':
      return (
        <g>
          <circle cx={x} cy={y} r={8} fill={palette.accent} />
          <path d={`M${x - 6},${y - 5} l6,-5 l6,5 z`} fill={palette.leaf} />
          <circle cx={x - 2.5} cy={y - 1} r={1.6} fill="#fff" opacity={0.35} />
        </g>
      );

    case 'blueberry':
      return (
        <g fill={palette.accent}>
          <circle cx={x - 5} cy={y + 2} r={5.2} />
          <circle cx={x + 5} cy={y + 2} r={5.2} />
          <circle cx={x} cy={y - 4} r={5.4} />
          <circle cx={x - 6.4} cy={y} r={1.3} fill="#fff" opacity={0.3} />
          <circle cx={x + 3.6} cy={y - 6} r={1.3} fill="#fff" opacity={0.3} />
        </g>
      );

    case 'raspberry':
      return (
        <g fill={palette.accent}>
          <circle cx={x} cy={y} r={5} />
          <circle cx={x - 5} cy={y + 3} r={4} />
          <circle cx={x + 5} cy={y + 3} r={4} />
          <circle cx={x} cy={y + 5} r={3.6} />
        </g>
      );

    case 'cherry':
      return (
        <g>
          <circle cx={x} cy={y} r={7.5} fill={palette.accent} />
          <circle cx={x - 2.4} cy={y - 2} r={1.8} fill="#fff" opacity={0.35} />
          <path
            d={`M${x},${y - 7} q2,-8 8,-10`}
            fill="none"
            stroke={palette.leaf}
            strokeWidth={2}
            strokeLinecap="round"
          />
        </g>
      );

    case 'mango':
      return (
        <g transform={`rotate(${index % 2 ? 20 : -20} ${x} ${y})`}>
          <ellipse cx={x} cy={y} rx={9} ry={6} fill={palette.accent} />
          <ellipse cx={x - 1} cy={y - 1} rx={5.4} ry={3.1} fill="#FBD9A0" opacity={0.75} />
        </g>
      );

    case 'lemon':
      return (
        <g>
          <circle cx={x} cy={y} r={11} fill={palette.accent} />
          <circle cx={x} cy={y} r={8.6} fill="#FBF0C4" />
          <path
            d={`M${x},${y - 8.6} L${x},${y + 8.6} M${x - 8.6},${y} L${x + 8.6},${y} M${x - 6},${y - 6} L${x + 6},${y + 6} M${x + 6},${y - 6} L${x - 6},${y + 6}`}
            stroke={palette.accent}
            strokeWidth={1.2}
            opacity={0.55}
          />
        </g>
      );

    case 'chocolate':
      return (
        <g fill="none" stroke={palette.accent} strokeWidth={5} strokeLinecap="round">
          <path d={`M${x - 9},${y} q9,-13 18,0`} />
          <path d={`M${x - 5},${y + 7} q7,-10 14,0`} />
        </g>
      );

    case 'pecan':
      return (
        <g>
          <ellipse
            cx={x}
            cy={y}
            rx={9}
            ry={5.6}
            fill={palette.accent}
            transform={`rotate(${index % 2 ? 18 : -18} ${x} ${y})`}
          />
          <ellipse
            cx={x}
            cy={y}
            rx={5.6}
            ry={3}
            fill="#E7C79C"
            opacity={0.6}
            transform={`rotate(${index % 2 ? 18 : -18} ${x} ${y})`}
          />
        </g>
      );

    case 'pistachio':
      return (
        <g>
          <ellipse
            cx={x}
            cy={y}
            rx={5}
            ry={3.6}
            fill={palette.leaf}
            transform={`rotate(${index % 2 ? 25 : -25} ${x} ${y})`}
          />
          <ellipse
            cx={x}
            cy={y}
            rx={2.6}
            ry={1.6}
            fill="#DDE6B8"
            opacity={0.8}
            transform={`rotate(${index % 2 ? 25 : -25} ${x} ${y})`}
          />
        </g>
      );

    case 'crumb':
      return (
        <g fill={palette.accent} opacity={0.85}>
          <circle cx={x} cy={y} r={3.4} />
          <circle cx={x + 7} cy={y + 4} r={2.2} />
          <circle cx={x - 6} cy={y + 5} r={1.8} />
        </g>
      );

    case 'dollop': {
      const dollop = (
        <>
          <circle cx={x} cy={y} r={9} />
          <circle cx={x - 5.5} cy={y - 5.5} r={6} />
          <circle cx={x + 5.5} cy={y - 5.5} r={5.5} />
          <circle cx={x} cy={y - 9} r={4} />
        </>
      );

      return (
        <>
          <g transform="translate(1,3)" fill="#2B1D16" opacity={0.07}>
            {dollop}
          </g>
          <g fill={palette.frosting}>{dollop}</g>
        </>
      );
    }

    case 'sprig':
      return (
        <g fill="none" stroke={palette.leaf} strokeWidth={2.4} strokeLinecap="round">
          <path d={`M${x},${y} q2,-14 8,-22`} />
          <path d={`M${x + 3},${y - 9} q-7,-2 -10,-7`} />
          <path d={`M${x + 5},${y - 14} q7,-1 9,-6`} />
          <path d={`M${x + 7},${y - 19} q-5,-3 -6,-8`} />
        </g>
      );

    case 'mixed':
      return null;
  }
}

interface TierProps {
  cx: number;
  topY: number;
  width: number;
  height: number;
  palette: Palette;
  topping: ToppingKind;
  spots: Spot[];
}

function Tier({ cx, topY, width, height, palette, topping, spots }: TierProps) {
  const x = cx - width / 2;
  const bottom = topY + height;
  const rx = width / 2;
  const ry = Math.max(14, width * 0.105);

  const body = `M${x},${topY} L${x},${bottom - 14} Q${x},${bottom} ${x + 14},${bottom} L${x + width - 14},${bottom} Q${x + width},${bottom} ${x + width},${bottom - 14} L${x + width},${topY} Z`;

  const step = width / 6;
  let drip = `M${x},${topY} L${x + width},${topY} L${x + width},${topY + height * 0.15}`;

  for (let index = 0; index < 6; index += 1) {
    drip += ` q-${step / 2},${height * 0.085} -${step},0`;
  }

  drip += ' Z';

  return (
    <g>
      <path d={body} fill={palette.sponge} />

      {[0.38, 0.66].map((fraction) => {
        const stripeY = topY + height * fraction;

        return (
          <g key={fraction}>
            <rect
              x={x}
              y={stripeY}
              width={width}
              height={height * 0.05}
              fill={palette.frosting}
              opacity={0.9}
            />
            <rect
              x={x}
              y={stripeY + height * 0.05}
              width={width}
              height={1.5}
              fill={palette.sponge2}
              opacity={0.5}
            />
          </g>
        );
      })}

      <path d={drip} fill={palette.frosting} />
      <ellipse cx={cx} cy={topY} rx={rx} ry={ry} fill={palette.frosting} />

      {spots.map(([dx, dy, spotKind], index) => {
        const kind = spotKind ?? topping;
        const resolvedKind = kind === 'mixed' ? (index % 2 ? 'pistachio' : 'raspberry') : kind;

        return (
          <Topping
            key={`${dx}-${dy}`}
            kind={resolvedKind}
            x={round(cx + rx * dx)}
            y={round(topY + ry * dy)}
            palette={palette}
            index={index}
          />
        );
      })}

      {topping === 'crumb' && (
        <Topping kind="dollop" x={cx} y={topY - 3} palette={palette} index={0} />
      )}
    </g>
  );
}

export function CakeCardArt({
  palette,
  topping,
  selectedOptionIds = [],
}: {
  palette: Palette;
  topping: ToppingKind;
  selectedOptionIds?: string[];
}) {
  const gradientId = `cake-${useId().replace(/:/g, '')}`;
  const art =
    selectedOptionIds.map((optionId) => OPTION_ART[optionId]).find(Boolean) ?? null;
  const effectivePalette = art ? { ...palette, accent: art.accent } : palette;
  const effectiveTopping = art?.topping ?? topping;

  return (
    <svg
      viewBox="0 0 600 600"
      aria-hidden="true"
      focusable="false"
      preserveAspectRatio="xMidYMid slice"
    >
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={palette.bg} />
          <stop offset="1" stopColor={palette.bg2} />
        </linearGradient>
      </defs>

      <rect width="600" height="600" fill={`url(#${gradientId})`} />
      <circle cx="300" cy="268" r="212" fill="#FFFFFF" opacity="0.34" />
      <circle cx="300" cy="268" r="150" fill="#FFFFFF" opacity="0.2" />
      <ellipse cx="300" cy="505" rx="208" ry="30" fill="#2B1D16" opacity="0.1" />
      <ellipse cx="300" cy="478" rx="206" ry="38" fill="#FFFDFA" />
      <ellipse cx="300" cy="482" rx="176" ry="26" fill="none" stroke="#2B1D16" strokeOpacity="0.07" />

      <Tier
        cx={300}
        topY={250}
        width={246}
        height={196}
        palette={effectivePalette}
        topping={effectiveTopping}
        spots={CARD_SPOTS}
      />

      <g opacity="0.5" fill={effectivePalette.accent}>
        <circle cx="150" cy="497" r="2.5" />
        <circle cx="452" cy="503" r="2" />
        <circle cx="430" cy="492" r="1.6" />
      </g>
    </svg>
  );
}

export function HeroCakeArt() {
  return (
    <svg
      viewBox="0 0 900 760"
      role="img"
      aria-label="Двухъярусный праздничный торт на керамической подставке"
      focusable="false"
      preserveAspectRatio="xMidYMid slice"
    >
      <defs>
        <linearGradient id="hero-cake-bg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#F8EDDF" />
          <stop offset="1" stopColor="#EAD4BD" />
        </linearGradient>
      </defs>

      <rect width="900" height="760" fill="url(#hero-cake-bg)" />
      <path d="M170,730 L170,345 A280,280 0 0 1 730,345 L730,730 Z" fill="#FCF6ED" opacity="0.85" />
      <circle cx="450" cy="330" r="268" fill="#FFFFFF" opacity="0.28" />
      <rect x="0" y="712" width="900" height="48" fill="#E5CEB6" />
      <ellipse cx="450" cy="712" rx="240" ry="22" fill="#2B1D16" opacity="0.1" />
      <ellipse cx="450" cy="694" rx="152" ry="24" fill="#FFFDFA" />
      <path d="M430,580 h40 v114 h-40 Z" fill="#F6EDE1" />
      <path d="M462,580 h8 v114 h-8 Z" fill="#2B1D16" opacity="0.05" />
      <ellipse cx="450" cy="575" rx="250" ry="44" fill="#FFFDFA" />
      <ellipse
        cx="450"
        cy="580"
        rx="220"
        ry="34"
        fill="none"
        stroke="#2B1D16"
        strokeOpacity="0.07"
      />

      <Tier
        cx={450}
        topY={350}
        width={440}
        height={190}
        palette={HERO_PALETTE}
        topping="dollop"
        spots={HERO_GARNISH}
      />
      <Tier
        cx={450}
        topY={185}
        width={270}
        height={165}
        palette={HERO_PALETTE}
        topping="strawberry"
        spots={HERO_TOP}
      />

      <Topping kind="strawberry" x={330} y={598} palette={HERO_PALETTE} index={3} />
      <Topping kind="strawberry" x={604} y={594} palette={HERO_PALETTE} index={4} />

      <g fill="#2B1D16" opacity="0.16">
        <circle cx="205" cy="250" r="3" />
        <circle cx="700" cy="300" r="2.4" />
        <circle cx="180" cy="520" r="2.2" />
      </g>
    </svg>
  );
}
