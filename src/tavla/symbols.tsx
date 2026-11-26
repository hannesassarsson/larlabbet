import type { ReactNode } from 'react';

/**
 * Bilder och symboler till tavelläget. Egna ritningar i samma stil som
 * figurerna i components/pictures.tsx: 100×100, platta färger, tydlig kontur,
 * så att de syns från längst bak i klassrummet.
 */
const INK = '#1D2433';
const SKIN = '#F6CBA4';
const HAIR = '#5B3A29';
const RED = '#E5484D';
const YELLOW = '#F3C54B';
const GREEN = '#2E9E5B';
const BLUE = '#3B82C4';
const TEAL = '#0F7C80';
const PURPLE = '#7C5CC4';
const ORANGE = '#F08A3C';
const PINK = '#F25F8C';
const GREY = '#C9CED6';
const WOOD = '#C98B55';
const W = '#FFFFFF';

const s = { stroke: INK, strokeWidth: 3, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
const line = { ...s, fill: 'none' };

/** Ögon som två prickar. */
const Eyes = ({ x, y, d = 9, r = 3 }: { x: number; y: number; d?: number; r?: number }) => (
  <>
    <circle cx={x - d} cy={y} r={r} fill={INK} />
    <circle cx={x + d} cy={y} r={r} fill={INK} />
  </>
);

/** Ett barnhuvud med hår. */
const Head = ({ x, y, r, hair = HAIR }: { x: number; y: number; r: number; hair?: string }) => (
  <>
    <circle cx={x} cy={y} r={r} fill={SKIN} {...s} />
    <path d={`M${x - r} ${y - 1}a${r} ${r} 0 0 1 ${2 * r} 0c-${r * 0.5} -${r * 0.45} -${r * 1.3} -${r * 0.55} -${2 * r} 0z`} fill={hair} {...s} />
  </>
);

/** En liten person: huvud och kropp. */
const Kid = ({ x, y, sc = 1, shirt = BLUE, hair = HAIR }: { x: number; y: number; sc?: number; shirt?: string; hair?: string }) => (
  <g transform={`translate(${x} ${y}) scale(${sc})`}>
    <path d="M-15 40v-14a15 15 0 0 1 30 0v14z" fill={shirt} {...s} />
    <Head x={0} y={0} r={11} hair={hair} />
    <Eyes x={0} y={2} d={4} r={1.8} />
    <path d="M-3.5 7q3.5 3 7 0" {...line} strokeWidth={2.2} />
  </g>
);

/** 'verktyg' är ikonerna i tavlans meny. De visas inte bland bilderna. */
export type SymbolCategory = 'lage' | 'skola' | 'amne' | 'dag' | 'kansla' | 'verktyg';

export const CATEGORIES: { id: SymbolCategory; label: string }[] = [
  { id: 'lage', label: 'Arbetsro och regler' },
  { id: 'skola', label: 'Skolsaker' },
  { id: 'amne', label: 'Ämnen' },
  { id: 'dag', label: 'Dagen' },
  { id: 'kansla', label: 'Känslor och beröm' },
];

export interface SymbolDef {
  label: string;
  cat: SymbolCategory;
  bg: string;
  art: ReactNode;
}

export const SYMBOLS = {
  /* ================= Arbetsro och regler ================= */
  tyst: {
    label: 'Tyst arbete',
    cat: 'lage',
    bg: '#FBE3E1',
    art: (
      <g>
        <circle cx="50" cy="50" r="32" fill={SKIN} {...s} />
        <path d="M18 47a32 32 0 0 1 64 0c-12-9-38-13-64 0z" fill={HAIR} {...s} />
        <Eyes x={50} y={50} d={11} r={3.4} />
        <path d="M40 67h20" {...line} />
        <rect x="45" y="54" width="10" height="30" rx="5" fill={SKIN} {...s} />
        <path d="M45 62h10" {...line} strokeWidth={2} />
      </g>
    ),
  },
  viska: {
    label: 'Viska',
    cat: 'lage',
    bg: '#FCF0CF',
    art: (
      <g>
        <circle cx="42" cy="52" r="28" fill={SKIN} {...s} />
        <path d="M14 49a28 28 0 0 1 56 0c-10-8-34-11-56 0z" fill={HAIR} {...s} />
        <Eyes x={40} y={52} d={9} r={3} />
        <ellipse cx="48" cy="66" rx="3.5" ry="3" fill={INK} />
        <path d="M58 72c6-2 8-10 6-16l-4-1c0 5-3 10-6 12" fill={SKIN} {...s} />
        <path d="M74 52q4 4 0 8M80 47q8 9 0 18" {...line} stroke={ORANGE} strokeWidth={3.5} />
      </g>
    ),
  },
  samarbeta: {
    label: 'Samarbeta',
    cat: 'lage',
    bg: '#DDF2E5',
    art: (
      <g>
        <Kid x={30} y={46} shirt={GREEN} />
        <Kid x={70} y={46} shirt={TEAL} hair="#C9873F" />
        <path d="M38 22h24a6 6 0 0 1 6 6v6a6 6 0 0 1-6 6h-8l-4 5-4-5h-8a6 6 0 0 1-6-6v-6a6 6 0 0 1 6-6z" fill={W} {...s} transform="translate(0 -14)" />
        <circle cx="43" cy="17" r="2.2" fill={INK} />
        <circle cx="50" cy="17" r="2.2" fill={INK} />
        <circle cx="57" cy="17" r="2.2" fill={INK} />
        <path d="M44 74l6 6 6-6" {...line} />
      </g>
    ),
  },
  fraga: {
    label: 'Fråga läraren',
    cat: 'lage',
    bg: '#DFEBF8',
    art: (
      <g>
        <path d="M24 92V78a18 18 0 0 1 36 0v14z" fill={BLUE} {...s} />
        <path d="M54 70 64 38" {...line} strokeWidth={9} stroke={INK} />
        <path d="M54 70 64 38" {...line} strokeWidth={4} stroke={BLUE} />
        <rect x="58" y="22" width="12" height="18" rx="6" fill={SKIN} {...s} />
        <Head x={42} y={56} r={14} />
        <Eyes x={42} y={58} d={5} r={2} />
        <path d="M38 64q4 3 8 0" {...line} strokeWidth={2.2} />
        <circle cx="26" cy="22" r="14" fill={W} {...s} />
        <text x="26" y="29" textAnchor="middle" fontSize="20" fontWeight="900" fill={BLUE} fontFamily="system-ui, sans-serif">?</text>
      </g>
    ),
  },
  'racka-upp': {
    label: 'Räck upp handen',
    cat: 'lage',
    bg: '#FCF0CF',
    art: (
      <g>
        <path d="M34 88V48a6 6 0 0 1 12 0V30a6 6 0 0 1 12 0v4a6 6 0 0 1 12 0v6a6 6 0 0 1 12 0v26c0 14-10 22-24 22z" fill={SKIN} {...s} />
        <path d="M46 48v14M58 34v28M70 40v22" {...line} strokeWidth={2.4} />
        <path d="M34 62c-6-6-14-4-12 3l10 13" fill={SKIN} {...s} />
        <path d="M14 22l6 6M86 22l-6 6M50 10v8" {...line} stroke={ORANGE} strokeWidth={4} />
      </g>
    ),
  },
  lyssna: {
    label: 'Lyssna',
    cat: 'lage',
    bg: '#EAE3F8',
    art: (
      <g>
        <path d="M34 38a20 20 0 0 1 40 0c0 12-8 15-10 22-2 8-4 18-14 18-6 0-10-4-10-8" fill={SKIN} {...s} />
        <path d="M46 40a8 8 0 0 1 16 0c0 6-6 7-6 13" {...line} />
        <path d="M22 30q-6 10 0 20M14 24q-10 16 0 32" {...line} stroke={PURPLE} strokeWidth={3.5} />
      </g>
    ),
  },
  titta: {
    label: 'Titta hit',
    cat: 'lage',
    bg: '#DFEBF8',
    art: (
      <g>
        <path d="M10 50q40-42 80 0q-40 42-80 0z" fill={W} {...s} />
        <circle cx="50" cy="50" r="16" fill={BLUE} {...s} />
        <circle cx="50" cy="50" r="7" fill={INK} />
        <circle cx="55" cy="45" r="3" fill={W} />
      </g>
    ),
  },
  stopp: {
    label: 'Stopp',
    cat: 'lage',
    bg: '#FBE3E1',
    art: (
      <g>
        <path d="M36 12h28l24 24v28L64 88H36L12 64V36z" fill={RED} {...s} />
        <path d="M38 19h24l19 19v24L62 81H38L19 62V38z" fill="none" stroke={W} strokeWidth="2.5" />
        <text x="50" y="56" textAnchor="middle" fontSize="15" fontWeight="900" fill={W} fontFamily="system-ui, sans-serif">STOPP</text>
      </g>
    ),
  },
  paus: {
    label: 'Paus',
    cat: 'lage',
    bg: '#E2F1F1',
    art: (
      <g>
        <circle cx="50" cy="50" r="36" fill={TEAL} {...s} />
        <rect x="36" y="32" width="10" height="36" rx="3" fill={W} />
        <rect x="54" y="32" width="10" height="36" rx="3" fill={W} />
      </g>
    ),
  },
  klart: {
    label: 'Klart!',
    cat: 'lage',
    bg: '#DDF2E5',
    art: (
      <g>
        <circle cx="50" cy="50" r="36" fill={GREEN} {...s} />
        <path d="M32 51l12 12 24-26" fill="none" stroke={W} strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
      </g>
    ),
  },
  tanka: {
    label: 'Tänk efter',
    cat: 'lage',
    bg: '#EAE3F8',
    art: (
      <g>
        <path d="M40 16c6-6 18-6 22 2 8-4 20 2 18 12 8 4 6 18-4 18-2 8-14 10-20 4-6 6-18 4-20-4-10 0-14-14-4-18-2-8 2-14 8-14z" fill={W} {...s} />
        <circle cx="30" cy="62" r="5" fill={W} {...s} />
        <circle cx="22" cy="74" r="3.5" fill={W} {...s} />
        <path d="M46 34a6 6 0 1 1 8 6c-2 1-3 2-3 5" {...line} stroke={PURPLE} strokeWidth={4} />
        <circle cx="51" cy="52" r="2.4" fill={PURPLE} />
        <Head x={40} y={84} r={10} />
      </g>
    ),
  },
  ko: {
    label: 'Ställ er i kö',
    cat: 'lage',
    bg: '#FCE7DA',
    art: (
      <g>
        <Kid x={22} y={40} sc={0.85} shirt={RED} />
        <Kid x={50} y={40} sc={0.85} shirt={YELLOW} hair="#C9873F" />
        <Kid x={78} y={40} sc={0.85} shirt={BLUE} />
        <path d="M14 86h72" {...line} />
        <path d="M78 86l-6-5M78 86l-6 5" {...line} />
      </g>
    ),
  },
  sitta: {
    label: 'Sitt på din plats',
    cat: 'lage',
    bg: '#F5E8DA',
    art: (
      <g>
        <path d="M30 20h40v34H30z" fill={WOOD} {...s} />
        <path d="M26 54h48v10H26z" fill={WOOD} {...s} />
        <path d="M30 64v22M70 64v22M34 54v-34" {...line} strokeWidth={4} />
        <path d="M36 30h28M36 40h28" {...line} stroke="#A8693A" strokeWidth={2.5} />
      </g>
    ),
  },

  /* ================= Skolsaker ================= */
  bok: {
    label: 'Bok',
    cat: 'skola',
    bg: '#DFEBF8',
    art: (
      <g>
        <path d="M50 28C40 20 24 20 12 24v50c12-4 28-4 38 4z" fill={W} {...s} />
        <path d="M50 28c10-8 26-8 38-4v50c-12-4-28-4-38 4z" fill={W} {...s} />
        <path d="M50 28v50" {...line} />
        <path d="M20 36q10-3 22 0M20 46q10-3 22 0M20 56q10-3 22 0M58 36q10-3 22 0M58 46q10-3 22 0M58 56q10-3 22 0" {...line} stroke={BLUE} strokeWidth={2.5} />
      </g>
    ),
  },
  bocker: {
    label: 'Böcker',
    cat: 'skola',
    bg: '#FCE7DA',
    art: (
      <g>
        <rect x="18" y="66" width="64" height="16" rx="3" fill={BLUE} {...s} />
        <rect x="24" y="50" width="56" height="16" rx="3" fill={RED} {...s} />
        <rect x="14" y="34" width="60" height="16" rx="3" fill={GREEN} {...s} />
        <rect x="26" y="18" width="50" height="16" rx="3" fill={YELLOW} {...s} />
        <path d="M24 74h50M30 58h44M20 42h48M32 26h38" stroke={W} strokeWidth="2.5" strokeLinecap="round" />
      </g>
    ),
  },
  penna: {
    label: 'Penna',
    cat: 'skola',
    bg: '#FCF0CF',
    art: (
      <g transform="rotate(-40 50 50)">
        <rect x="16" y="40" width="54" height="20" fill={YELLOW} {...s} />
        <path d="M70 40l18 10-18 10z" fill="#F3D9B5" {...s} />
        <path d="M82 46.7l6 3.3-6 3.3z" fill={INK} />
        <rect x="6" y="40" width="12" height="20" rx="3" fill={PINK} {...s} />
        <path d="M16 40v20" {...line} />
        <path d="M20 50h48" {...line} stroke="#D9A83A" strokeWidth={2.5} />
      </g>
    ),
  },
  sudd: {
    label: 'Sudd',
    cat: 'skola',
    bg: '#FDE3EB',
    art: (
      <g transform="rotate(-20 50 50)">
        <rect x="18" y="34" width="64" height="32" rx="6" fill={PINK} {...s} />
        <path d="M46 34v32" {...line} />
        <rect x="46" y="34" width="36" height="32" rx="0" fill={BLUE} opacity="0.9" />
        <rect x="18" y="34" width="64" height="32" rx="6" fill="none" {...s} />
        <path d="M46 34v32" {...line} />
      </g>
    ),
  },
  sax: {
    label: 'Sax',
    cat: 'skola',
    bg: '#E2F1F1',
    art: (
      <g>
        <path d="M44 56 84 16M56 56 16 16" {...line} strokeWidth={6} stroke={INK} />
        <path d="M44 56 84 16M56 56 16 16" {...line} strokeWidth={2.5} stroke={GREY} />
        <circle cx="36" cy="72" r="12" fill="none" stroke={RED} strokeWidth="7" />
        <circle cx="64" cy="72" r="12" fill="none" stroke={RED} strokeWidth="7" />
        <circle cx="50" cy="50" r="3" fill={INK} />
      </g>
    ),
  },
  lim: {
    label: 'Lim',
    cat: 'skola',
    bg: '#EAE3F8',
    art: (
      <g>
        <rect x="34" y="34" width="32" height="52" rx="6" fill={PURPLE} {...s} />
        <rect x="38" y="20" width="24" height="16" rx="3" fill={W} {...s} />
        <rect x="31" y="36" width="38" height="10" rx="3" fill={W} {...s} />
        <rect x="40" y="56" width="20" height="16" rx="2" fill={W} />
        <text x="50" y="68" textAnchor="middle" fontSize="11" fontWeight="900" fill={PURPLE} fontFamily="system-ui, sans-serif">LIM</text>
      </g>
    ),
  },
  linjal: {
    label: 'Linjal',
    cat: 'skola',
    bg: '#FCF0CF',
    art: (
      <g transform="rotate(-30 50 50)">
        <rect x="8" y="38" width="84" height="24" rx="3" fill={YELLOW} {...s} />
        <path d="M18 38v10M28 38v6M38 38v10M48 38v6M58 38v10M68 38v6M78 38v10" {...line} strokeWidth={2.5} />
      </g>
    ),
  },
  fargpennor: {
    label: 'Färgpennor',
    cat: 'skola',
    bg: '#FDE3EB',
    art: (
      <g>
        {[RED, YELLOW, GREEN, BLUE].map((c, i) => (
          <g key={c} transform={`translate(${20 + i * 18} 0)`}>
            <rect x="0" y="34" width="12" height="50" rx="2" fill={c} {...s} />
            <path d="M0 34l6-16 6 16z" fill="#F3D9B5" {...s} />
            <path d="M3.8 24l2.2-6 2.2 6z" fill={c} />
          </g>
        ))}
      </g>
    ),
  },
  skrivbok: {
    label: 'Skrivbok',
    cat: 'skola',
    bg: '#E2F1F1',
    art: (
      <g>
        <rect x="24" y="14" width="56" height="74" rx="4" fill={TEAL} {...s} />
        <rect x="36" y="28" width="34" height="14" rx="2" fill={W} {...s} />
        {[22, 34, 46, 58, 70, 82].map((y) => (
          <path key={y} d={`M18 ${y}h12`} {...line} strokeWidth={3.5} />
        ))}
      </g>
    ),
  },
  dator: {
    label: 'Dator',
    cat: 'skola',
    bg: '#DFEBF8',
    art: (
      <g>
        <rect x="18" y="22" width="64" height="42" rx="4" fill={INK} {...s} />
        <rect x="23" y="27" width="54" height="32" rx="2" fill="#9CCBF0" />
        <path d="M10 68h80l-6 12H16z" fill={GREY} {...s} />
        <path d="M42 74h16" {...line} />
      </g>
    ),
  },
  surfplatta: {
    label: 'Surfplatta',
    cat: 'skola',
    bg: '#EAE3F8',
    art: (
      <g>
        <rect x="22" y="12" width="56" height="76" rx="8" fill={INK} {...s} />
        <rect x="27" y="18" width="46" height="62" rx="3" fill="#BBD9F2" />
        <circle cx="50" cy="84" r="2" fill={GREY} />
        <rect x="32" y="24" width="14" height="14" rx="3" fill={RED} />
        <rect x="54" y="24" width="14" height="14" rx="3" fill={GREEN} />
        <rect x="32" y="44" width="14" height="14" rx="3" fill={YELLOW} />
        <rect x="54" y="44" width="14" height="14" rx="3" fill={PURPLE} />
      </g>
    ),
  },
  horlurar: {
    label: 'Hörlurar',
    cat: 'skola',
    bg: '#E2F1F1',
    art: (
      <g>
        <path d="M18 62V50a32 32 0 0 1 64 0v12" {...line} strokeWidth={7} />
        <rect x="12" y="54" width="18" height="30" rx="7" fill={TEAL} {...s} />
        <rect x="70" y="54" width="18" height="30" rx="7" fill={TEAL} {...s} />
      </g>
    ),
  },
  ryggsack: {
    label: 'Ryggsäck',
    cat: 'skola',
    bg: '#FCE7DA',
    art: (
      <g>
        <path d="M38 22a12 12 0 0 1 24 0" {...line} strokeWidth={5} />
        <path d="M24 40a16 16 0 0 1 16-16h20a16 16 0 0 1 16 16v42a6 6 0 0 1-6 6H30a6 6 0 0 1-6-6z" fill={ORANGE} {...s} />
        <rect x="32" y="56" width="36" height="22" rx="5" fill="#F7B27A" {...s} />
        <path d="M32 64h36" {...line} strokeWidth={2.5} />
      </g>
    ),
  },

  /* ================= Ämnen ================= */
  lasa: {
    label: 'Läsa',
    cat: 'amne',
    bg: '#DFEBF8',
    art: (
      <g>
        <Head x={50} y={40} r={22} />
        <Eyes x={50} y={42} d={8} r={2.8} />
        <path d="M50 66C42 58 28 58 16 62v26c12-4 26-4 34 4z" fill={RED} {...s} />
        <path d="M50 66c8-8 22-8 34-4v26c-12-4-26-4-34 4z" fill={RED} {...s} />
        <path d="M50 66v26" {...line} />
      </g>
    ),
  },
  skriva: {
    label: 'Skriva',
    cat: 'amne',
    bg: '#FCF0CF',
    art: (
      <g>
        <rect x="16" y="14" width="52" height="70" rx="4" fill={W} {...s} />
        <path d="M24 30h34M24 42h34M24 54h20" {...line} stroke={BLUE} strokeWidth={2.5} />
        <g transform="rotate(35 70 60)">
          <rect x="64" y="30" width="12" height="42" fill={YELLOW} {...s} />
          <path d="M64 72l6 12 6-12z" fill="#F3D9B5" {...s} />
          <rect x="64" y="24" width="12" height="8" rx="2" fill={PINK} {...s} />
        </g>
      </g>
    ),
  },
  rakna: {
    label: 'Räkna',
    cat: 'amne',
    bg: '#DDF2E5',
    art: (
      <g>
        <rect x="10" y="20" width="80" height="56" rx="5" fill="#2F5D4A" {...s} />
        <path d="M30 76v12M70 76v12" {...line} strokeWidth={4} />
        <text x="50" y="58" textAnchor="middle" fontSize="19" fontWeight="800" fill={W} fontFamily="system-ui, sans-serif">2+3=5</text>
      </g>
    ),
  },
  former: {
    label: 'Matte: former',
    cat: 'amne',
    bg: '#EAE3F8',
    art: (
      <g>
        <path d="M30 14l20 32H10z" fill={YELLOW} {...s} />
        <circle cx="70" cy="30" r="16" fill={BLUE} {...s} />
        <rect x="14" y="56" width="30" height="30" rx="3" fill={RED} {...s} />
        <path d="M70 54l18 16-18 16-18-16z" fill={GREEN} {...s} />
      </g>
    ),
  },
  rita: {
    label: 'Rita och måla',
    cat: 'amne',
    bg: '#FCE7DA',
    art: (
      <g>
        <path d="M50 14c22 0 38 14 38 32 0 10-8 12-16 12-6 0-8 6-4 10 4 6 0 16-18 16-20 0-38-16-38-36S28 14 50 14z" fill="#F5DDBA" {...s} />
        <circle cx="32" cy="38" r="7" fill={RED} />
        <circle cx="50" cy="28" r="7" fill={YELLOW} />
        <circle cx="68" cy="36" r="7" fill={BLUE} />
        <circle cx="30" cy="58" r="7" fill={GREEN} />
        <circle cx="48" cy="70" r="6" fill={W} {...s} strokeWidth={2} />
      </g>
    ),
  },
  musik: {
    label: 'Musik',
    cat: 'amne',
    bg: '#EAE3F8',
    art: (
      <g>
        <path d="M36 70V24l40-10v46" {...line} strokeWidth={5} />
        <path d="M36 32l40-10" {...line} strokeWidth={8} />
        <ellipse cx="28" cy="72" rx="11" ry="8" fill={PURPLE} {...s} />
        <ellipse cx="68" cy="62" rx="11" ry="8" fill={PURPLE} {...s} />
      </g>
    ),
  },
  idrott: {
    label: 'Idrott',
    cat: 'amne',
    bg: '#DDF2E5',
    art: (
      <g>
        <path d="M12 70c0-12 6-26 10-32l14 4c4 8 14 10 22 10 14 0 30 6 30 18v8H12z" fill={BLUE} {...s} />
        <path d="M12 72h76v8H12z" fill={W} {...s} />
        <path d="M34 50l6-4M40 56l6-4M46 60l6-4" {...line} stroke={W} strokeWidth={3} />
        <circle cx="74" cy="26" r="13" fill={ORANGE} {...s} />
        <path d="M61 26h26M74 13v26" {...line} strokeWidth={2} />
      </g>
    ),
  },
  ute: {
    label: 'Utomhus',
    cat: 'amne',
    bg: '#DFEBF8',
    art: (
      <g>
        <circle cx="74" cy="24" r="11" fill={YELLOW} {...s} />
        <path d="M8 84q42-14 84 0v6a6 6 0 0 1-6 6H14a6 6 0 0 1-6-6z" fill="#8FCB86" />
        <rect x="31" y="56" width="10" height="26" fill={WOOD} {...s} />
        <circle cx="36" cy="42" r="20" fill={GREEN} {...s} />
        <circle cx="28" cy="38" r="3" fill="#7BCB78" />
        <circle cx="42" cy="48" r="3" fill="#7BCB78" />
      </g>
    ),
  },
  no: {
    label: 'NO: experiment',
    cat: 'amne',
    bg: '#E2F1F1',
    art: (
      <g>
        <path d="M40 14h20M44 14v24L22 78a6 6 0 0 0 5 9h46a6 6 0 0 0 5-9L56 38V14" fill={W} {...s} />
        <path d="M30 64h40l8 14a6 6 0 0 1-5 9H27a6 6 0 0 1-5-9z" fill={TEAL} />
        <path d="M44 14v24L22 78a6 6 0 0 0 5 9h46a6 6 0 0 0 5-9L56 38V14" fill="none" {...s} />
        <circle cx="44" cy="74" r="4" fill={W} />
        <circle cx="56" cy="70" r="3" fill={W} />
        <circle cx="62" cy="50" r="3" fill="none" stroke={TEAL} strokeWidth="2.5" />
        <circle cx="54" cy="30" r="2.5" fill="none" stroke={TEAL} strokeWidth="2.5" />
      </g>
    ),
  },
  so: {
    label: 'SO: jorden',
    cat: 'amne',
    bg: '#DFEBF8',
    art: (
      <g>
        <circle cx="50" cy="50" r="36" fill="#7FB8E6" {...s} />
        <path d="M30 26c8 0 12 6 10 12s6 8 4 14-10 4-14 10-10-2-12-10c-2-10 2-26 12-26zM60 44c6-4 16-2 20 4 4 8-2 20-10 22-6 2-8-6-6-12s-10-8-4-14zM56 18c6 0 10 2 12 6-6 2-12 0-12-6z" fill={GREEN} />
        <circle cx="50" cy="50" r="36" fill="none" {...s} />
      </g>
    ),
  },
  engelska: {
    label: 'Engelska',
    cat: 'amne',
    bg: '#FBE3E1',
    art: (
      <g>
        <path d="M14 20h72a6 6 0 0 1 6 6v36a6 6 0 0 1-6 6H44l-14 14v-14H14a6 6 0 0 1-6-6V26a6 6 0 0 1 6-6z" fill={W} {...s} />
        <text x="50" y="53" textAnchor="middle" fontSize="23" fontWeight="900" fill={RED} fontFamily="system-ui, sans-serif">Hello!</text>
      </g>
    ),
  },
  slojd: {
    label: 'Slöjd',
    cat: 'amne',
    bg: '#F5E8DA',
    art: (
      <g>
        <path d="M30 84 62 40" {...line} strokeWidth={10} stroke={INK} />
        <path d="M30 84 62 40" {...line} strokeWidth={5} stroke={WOOD} />
        <path d="M46 30l20-14 14 20-20 14z" fill={GREY} {...s} />
        <path d="M80 36l8 6" {...line} strokeWidth={5} />
      </g>
    ),
  },

  /* ================= Dagen ================= */
  samling: {
    label: 'Samling',
    cat: 'dag',
    bg: '#FCE7DA',
    art: (
      <g>
        <ellipse cx="50" cy="62" rx="40" ry="22" fill="#F7B27A" {...s} />
        <ellipse cx="50" cy="62" rx="24" ry="12" fill="#F9C99B" />
        {[
          [50, 30, RED],
          [20, 46, BLUE],
          [80, 46, GREEN],
          [28, 76, YELLOW],
          [72, 76, PURPLE],
        ].map(([x, y, c]) => (
          <g key={`${x}-${y}`}>
            <circle cx={x as number} cy={y as number} r="9" fill={SKIN} {...s} />
            <path d={`M${(x as number) - 9} ${(y as number) - 1}a9 9 0 0 1 18 0z`} fill={c as string} {...s} />
          </g>
        ))}
      </g>
    ),
  },
  rast: {
    label: 'Rast',
    cat: 'dag',
    bg: '#DDF2E5',
    art: (
      <g>
        <path d="M16 88 26 14M84 88 74 14M20 16h60" {...line} strokeWidth={5} />
        <path d="M38 16v46M62 16v46" {...line} strokeWidth={2.5} />
        <rect x="32" y="60" width="36" height="8" rx="3" fill={RED} {...s} />
        <path d="M8 90h84" {...line} />
      </g>
    ),
  },
  lunch: {
    label: 'Lunch',
    cat: 'dag',
    bg: '#FCF0CF',
    art: (
      <g>
        <circle cx="50" cy="52" r="30" fill={W} {...s} />
        <circle cx="50" cy="52" r="20" fill="none" stroke={GREY} strokeWidth="3" />
        <path d="M12 22v18a5 5 0 0 0 10 0V22M17 22v62" {...line} />
        <path d="M84 84V22c-6 4-8 16-8 26h8" fill={GREY} {...s} />
        <circle cx="44" cy="48" r="6" fill={GREEN} />
        <circle cx="56" cy="56" r="6" fill={ORANGE} />
      </g>
    ),
  },
  frukt: {
    label: 'Fruktstund',
    cat: 'dag',
    bg: '#DDF2E5',
    art: (
      <g>
        <path d="M50 30c-8-6-30-6-32 18-2 22 14 40 24 38 4 0 6-2 8-2s4 2 8 2c10 2 26-16 24-38-2-24-24-24-32-18z" fill={RED} {...s} />
        <path d="M50 30c0-8 2-14 6-18" {...line} />
        <path d="M54 22c6-8 16-8 20-4-6 6-14 8-20 4z" fill={GREEN} {...s} />
        <path d="M30 44q2-6 8-8" {...line} stroke={W} strokeWidth={4} />
      </g>
    ),
  },
  vatten: {
    label: 'Drick vatten',
    cat: 'dag',
    bg: '#DFEBF8',
    art: (
      <g>
        <path d="M26 16h48l-6 70H32z" fill={W} {...s} />
        <path d="M28.5 40h43l-4.2 46H32.7z" fill="#7FB8E6" />
        <path d="M26 16h48l-6 70H32z" fill="none" {...s} />
        <path d="M36 50q4-3 8 0" {...line} stroke={W} strokeWidth={3} />
      </g>
    ),
  },
  handtvatt: {
    label: 'Tvätta händerna',
    cat: 'dag',
    bg: '#E2F1F1',
    art: (
      <g>
        <path d="M20 24h36a10 10 0 0 1 10 10v6H56v-4H20z" fill={GREY} {...s} />
        <rect x="30" y="14" width="12" height="10" rx="2" fill={GREY} {...s} />
        <path d="M62 50q-4 6 0 8q4-2 0-8zM60 64q-4 6 0 8q4-2 0-8z" fill="#7FB8E6" stroke="#3B82C4" strokeWidth="1.5" />
        <path d="M30 92V76c0-6 4-10 10-10h30c4 0 6 4 2 6H54c8 0 18 2 18 8s-8 6-14 6h-6" fill={SKIN} {...s} />
        <circle cx="40" cy="62" r="3" fill="none" stroke={TEAL} strokeWidth="2" />
        <circle cx="80" cy="70" r="4" fill="none" stroke={TEAL} strokeWidth="2" />
      </g>
    ),
  },
  stada: {
    label: 'Städa',
    cat: 'dag',
    bg: '#FCF0CF',
    art: (
      <g>
        <path d="M66 10 46 60" {...line} strokeWidth={8} stroke={INK} />
        <path d="M66 10 46 60" {...line} strokeWidth={4} stroke={WOOD} />
        <path d="M36 56l22 8-6 24-30-10z" fill={YELLOW} {...s} />
        <path d="M30 76l-4 10M38 79l-3 10M46 82l-2 8" {...line} strokeWidth={2.5} />
        <path d="M38 58l20 7" {...line} stroke={RED} strokeWidth={5} />
      </g>
    ),
  },
  klocka: {
    label: 'Klockan',
    cat: 'dag',
    bg: '#EAE3F8',
    art: (
      <g>
        <circle cx="50" cy="52" r="36" fill={W} {...s} strokeWidth={4} />
        {Array.from({ length: 12 }, (_, i) => {
          const a = (i * Math.PI) / 6;
          return <path key={i} d={`M${50 + Math.sin(a) * 29} ${52 - Math.cos(a) * 29}L${50 + Math.sin(a) * 33} ${52 - Math.cos(a) * 33}`} {...line} strokeWidth={i % 3 ? 2 : 3.5} />;
        })}
        <path d="M50 52V30M50 52l14 8" {...line} strokeWidth={4} />
        <circle cx="50" cy="52" r="3.5" fill={RED} />
      </g>
    ),
  },
  ytterklader: {
    label: 'Ta på ytterkläder',
    cat: 'dag',
    bg: '#FBE3E1',
    art: (
      <g>
        <path d="M38 14h24l22 14-8 18-8-4v44H32V42l-8 4-8-18z" fill={RED} {...s} />
        <path d="M50 22v64" {...line} />
        <path d="M38 14q12 12 24 0" fill={W} {...s} />
        <rect x="36" y="56" width="10" height="8" rx="2" fill="#B8323A" />
        <rect x="54" y="56" width="10" height="8" rx="2" fill="#B8323A" />
      </g>
    ),
  },
  laxa: {
    label: 'Läxa',
    cat: 'dag',
    bg: '#E2F1F1',
    art: (
      <g>
        <path d="M14 50 50 18l36 32" fill="none" {...s} strokeWidth={4} />
        <path d="M22 44v42h56V44" fill={W} {...s} />
        <path d="M50 58c-5-4-13-4-18-2v20c5-2 13-2 18 2z" fill={TEAL} {...s} />
        <path d="M50 58c5-4 13-4 18-2v20c-5-2-13-2-18 2z" fill={TEAL} {...s} />
      </g>
    ),
  },
  toalett: {
    label: 'Toalett',
    cat: 'dag',
    bg: '#DFEBF8',
    art: (
      <g>
        <rect x="14" y="20" width="72" height="60" rx="10" fill={BLUE} {...s} />
        <text x="50" y="64" textAnchor="middle" fontSize="36" fontWeight="900" fill={W} fontFamily="system-ui, sans-serif">WC</text>
      </g>
    ),
  },
  vila: {
    label: 'Vila',
    cat: 'dag',
    bg: '#EAE3F8',
    art: (
      <g>
        <path d="M58 16a30 30 0 1 0 26 44A26 26 0 0 1 58 16z" fill={YELLOW} {...s} />
        <text x="64" y="42" fontSize="16" fontWeight="900" fill={PURPLE} fontFamily="system-ui, sans-serif">z</text>
        <text x="74" y="30" fontSize="20" fontWeight="900" fill={PURPLE} fontFamily="system-ui, sans-serif">Z</text>
      </g>
    ),
  },

  /* ================= Känslor och beröm ================= */
  glad: {
    label: 'Glad',
    cat: 'kansla',
    bg: '#FCF0CF',
    art: (
      <g>
        <circle cx="50" cy="50" r="36" fill={YELLOW} {...s} />
        <Eyes x={50} y={42} d={12} r={4} />
        <path d="M32 58q18 18 36 0" {...line} strokeWidth={4} />
      </g>
    ),
  },
  ledsen: {
    label: 'Ledsen',
    cat: 'kansla',
    bg: '#DFEBF8',
    art: (
      <g>
        <circle cx="50" cy="50" r="36" fill="#9CCBF0" {...s} />
        <Eyes x={50} y={42} d={12} r={4} />
        <path d="M34 68q16-14 32 0" {...line} strokeWidth={4} />
        <path d="M62 48q-3 6 0 8q3-2 0-8z" fill={BLUE} />
      </g>
    ),
  },
  arg: {
    label: 'Arg',
    cat: 'kansla',
    bg: '#FBE3E1',
    art: (
      <g>
        <circle cx="50" cy="50" r="36" fill="#F08E86" {...s} />
        <path d="M30 34l14 6M70 34l-14 6" {...line} strokeWidth={4} />
        <Eyes x={50} y={46} d={12} r={4} />
        <path d="M36 68q14-8 28 0" {...line} strokeWidth={4} />
      </g>
    ),
  },
  trott: {
    label: 'Trött',
    cat: 'kansla',
    bg: '#EAE3F8',
    art: (
      <g>
        <circle cx="50" cy="50" r="36" fill="#C9B8EE" {...s} />
        <path d="M32 44q6 4 12 0M56 44q6 4 12 0" {...line} strokeWidth={3.5} />
        <ellipse cx="50" cy="64" rx="7" ry="9" fill={INK} />
        <text x="72" y="28" fontSize="16" fontWeight="900" fill={PURPLE} fontFamily="system-ui, sans-serif">z</text>
      </g>
    ),
  },
  tumme: {
    label: 'Bra jobbat',
    cat: 'kansla',
    bg: '#DDF2E5',
    art: (
      <g>
        <rect x="14" y="46" width="16" height="38" rx="3" fill={GREEN} {...s} />
        <path d="M30 50l14-20c2-4 4-10 4-14 0-6 10-6 12 2 2 8-2 16-4 20h22c6 0 8 6 6 10 4 2 4 8 0 10 4 2 2 8-2 10 2 4-2 8-6 8H30z" fill={SKIN} {...s} />
      </g>
    ),
  },
  stjarna: {
    label: 'Stjärna',
    cat: 'kansla',
    bg: '#FCF0CF',
    art: (
      <g>
        <path d="M50 10l11 24 26 3-19 18 5 26-23-13-23 13 5-26-19-18 26-3z" fill={YELLOW} {...s} />
        <path d="M44 34l-4 8" {...line} stroke={W} strokeWidth={4} />
      </g>
    ),
  },
  hjarta: {
    label: 'Snällhet',
    cat: 'kansla',
    bg: '#FDE3EB',
    art: (
      <g>
        <path d="M50 84C26 66 12 52 12 36a18 18 0 0 1 38-6 18 18 0 0 1 38 6c0 16-14 30-38 48z" fill={PINK} {...s} />
        <path d="M26 34q2-8 10-8" {...line} stroke={W} strokeWidth={4} />
      </g>
    ),
  },
  pokal: {
    label: 'Vi klarade det!',
    cat: 'kansla',
    bg: '#FCF0CF',
    art: (
      <g>
        <path d="M30 14h40v20a20 20 0 0 1-40 0z" fill={YELLOW} {...s} />
        <path d="M30 22H18c0 12 6 18 14 18M70 22h12c0 12-6 18-14 18" {...line} />
        <path d="M44 54h12v14H44z" fill={YELLOW} {...s} />
        <rect x="30" y="68" width="40" height="14" rx="3" fill={WOOD} {...s} />
        <path d="M50 22l3 6 6 1-4 4 1 6-6-3-6 3 1-6-4-4 6-1z" fill={W} />
      </g>
    ),
  },

  /* ================= Verktyg (ikoner i menyn) ================= */
  timglas: {
    label: 'Timer',
    cat: 'verktyg',
    bg: '#E2F1F1',
    art: (
      <g>
        <path d="M24 12h52M24 88h52" {...line} strokeWidth={6} />
        <path d="M30 14c0 22 18 26 18 36S30 64 30 86h40c0-22-18-26-18-36s18-14 18-36z" fill={W} {...s} />
        <path d="M37 30h26c-2 8-10 12-13 16-3-4-11-8-13-16zM34 84c2-12 12-16 16-20 4 4 14 8 16 20z" fill={YELLOW} />
        <path d="M30 14c0 22 18 26 18 36S30 64 30 86h40c0-22-18-26-18-36s18-14 18-36z" fill="none" {...s} />
      </g>
    ),
  },
  tarning: {
    label: 'Namnslumpare',
    cat: 'verktyg',
    bg: '#EAE3F8',
    art: (
      <g>
        <rect x="18" y="18" width="64" height="64" rx="14" fill={W} {...s} strokeWidth={4} />
        {[
          [34, 34],
          [66, 34],
          [50, 50],
          [34, 66],
          [66, 66],
        ].map(([x, y]) => (
          <circle key={`${x}${y}`} cx={x} cy={y} r="6" fill={PURPLE} />
        ))}
      </g>
    ),
  },
  grupper: {
    label: 'Gruppskapare',
    cat: 'verktyg',
    bg: '#DDF2E5',
    art: (
      <g>
        <rect x="8" y="16" width="38" height="68" rx="8" fill={W} {...s} />
        <rect x="54" y="16" width="38" height="68" rx="8" fill={W} {...s} />
        {[30, 50, 70].map((y) => (
          <g key={y}>
            <circle cx="27" cy={y} r="7" fill={GREEN} {...s} strokeWidth={2.5} />
            <circle cx="73" cy={y} r="7" fill={TEAL} {...s} strokeWidth={2.5} />
          </g>
        ))}
      </g>
    ),
  },
  ljudmatare: {
    label: 'Ljudmätare',
    cat: 'verktyg',
    bg: '#FCE7DA',
    art: (
      <g>
        <path d="M14 68a36 36 0 0 1 72 0" fill="none" stroke={GREY} strokeWidth="12" />
        <path d="M14 68a36 36 0 0 1 22-33" fill="none" stroke={GREEN} strokeWidth="12" />
        <path d="M36 35a36 36 0 0 1 30-2" fill="none" stroke={YELLOW} strokeWidth="12" />
        <path d="M66 33a36 36 0 0 1 20 35" fill="none" stroke={RED} strokeWidth="12" />
        <path d="M50 68 68 42" {...line} strokeWidth={5} />
        <circle cx="50" cy="68" r="6" fill={INK} />
        <path d="M30 84h40" {...line} />
      </g>
    ),
  },
  textruta: {
    label: 'Text',
    cat: 'verktyg',
    bg: '#FCF0CF',
    art: (
      <g>
        <rect x="10" y="20" width="80" height="60" rx="8" fill={W} {...s} />
        <text x="50" y="62" textAnchor="middle" fontSize="36" fontWeight="900" fill={INK} fontFamily="system-ui, sans-serif">Aa</text>
      </g>
    ),
  },
  schema: {
    label: 'Dagens schema',
    cat: 'verktyg',
    bg: '#DFEBF8',
    art: (
      <g>
        <rect x="18" y="12" width="64" height="78" rx="6" fill={W} {...s} />
        <rect x="36" y="6" width="28" height="12" rx="4" fill={BLUE} {...s} />
        {[34, 50, 66].map((y, i) => (
          <g key={y}>
            <circle cx="32" cy={y} r="5" fill={[RED, YELLOW, GREEN][i]} />
            <path d={`M42 ${y}h30`} {...line} strokeWidth={4} />
          </g>
        ))}
      </g>
    ),
  },
  quizkod: {
    label: 'Klassquiz',
    cat: 'verktyg',
    bg: '#EAE3F8',
    art: (
      <g>
        <rect x="14" y="14" width="72" height="72" rx="8" fill={W} {...s} />
        <rect x="22" y="22" width="20" height="20" fill={INK} />
        <rect x="58" y="22" width="20" height="20" fill={INK} />
        <rect x="22" y="58" width="20" height="20" fill={INK} />
        <rect x="27" y="27" width="10" height="10" fill={W} />
        <rect x="63" y="27" width="10" height="10" fill={W} />
        <rect x="27" y="63" width="10" height="10" fill={W} />
        <path d="M58 58h8v8h-8zM70 66h8v12h-8zM58 72h8v6h-8zM48 22h4v14h-4zM48 48h30v4H48zM22 48h20v4H22z" fill={PURPLE} />
      </g>
    ),
  },
  arbetslage: {
    label: 'Arbetsläge',
    cat: 'verktyg',
    bg: '#E9EBE4',
    art: (
      <g>
        <rect x="30" y="6" width="40" height="88" rx="14" fill={INK} {...s} />
        <circle cx="50" cy="24" r="10" fill={RED} />
        <circle cx="50" cy="50" r="10" fill={YELLOW} />
        <circle cx="50" cy="76" r="10" fill={GREEN} />
      </g>
    ),
  },
} satisfies Record<string, SymbolDef>;

export type SymbolId = keyof typeof SYMBOLS;
export const SYMBOL_IDS = Object.keys(SYMBOLS) as SymbolId[];
/** Bilderna läraren kan välja bland (utan menyikonerna). */
export const PICKABLE = SYMBOL_IDS.filter((id) => SYMBOLS[id].cat !== 'verktyg');
export const isSymbolId = (v: unknown): v is SymbolId => typeof v === 'string' && v in SYMBOLS;

export function Symbol({ id, withBg = true, title, className }: { id: SymbolId; withBg?: boolean; title?: string; className?: string }) {
  const d: SymbolDef = SYMBOLS[id];
  return (
    <svg viewBox="0 0 100 100" className={className} role={title ? 'img' : undefined} aria-label={title} aria-hidden={title ? undefined : true}>
      {withBg && <rect width="100" height="100" rx="20" fill={d.bg} />}
      {d.art}
    </svg>
  );
}
