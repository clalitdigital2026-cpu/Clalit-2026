/* Built-in illustrated character parts (temporary artwork until the real illustrations arrive).
 * All parts share the 400-wide canvas and the attachment points documented in config/types.ts. */
import type { ReactNode } from 'react';
import type { ArchitectLook } from '../config/types';
import { shade } from './color';

export type PartRender = (u: string) => ReactNode;

/* ---------- gradient helpers (3D "vinyl toy" shading) ---------- */
const rad = (id: string, base: string, hi = 0.38, lo = -0.38, cx = '38%', cy = '30%') => (
  <radialGradient id={id} cx={cx} cy={cy} r="80%">
    <stop offset="0%" stopColor={shade(base, hi)} />
    <stop offset="55%" stopColor={base} />
    <stop offset="100%" stopColor={shade(base, lo)} />
  </radialGradient>
);
const lin = (id: string, base: string, hi = 0.28, lo = -0.35, vertical = false) => (
  <linearGradient id={id} x1="0" y1="0" x2={vertical ? '0' : '1'} y2={vertical ? '1' : '0'}>
    <stop offset="0%" stopColor={shade(base, lo)} />
    <stop offset="35%" stopColor={shade(base, hi)} />
    <stop offset="70%" stopColor={base} />
    <stop offset="100%" stopColor={shade(base, lo)} />
  </linearGradient>
);
const shine = (x: number, y: number, rx: number, ry: number, o = 0.35, rot = -20) => (
  <ellipse cx={x} cy={y} rx={rx} ry={ry} fill="#fff" opacity={o} transform={`rotate(${rot} ${x} ${y})`} />
);
const OUT = '#14101E';
const SW = 3;

/* =====================================================================
 *  ARCHITECT PARTS (parameterised by look)
 * ===================================================================== */

export function architectHead(l: ArchitectLook): PartRender {
  return (u) => {
    const hair = l.hair;
    return (
      <g>
        <defs>
          {rad(`${u}s`, l.skin)}
          {rad(`${u}h`, hair, 0.3, -0.35)}
          {lin(`${u}n`, shade(l.skin, -0.12))}
          <linearGradient id={`${u}g`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#3B2414" />
            <stop offset="100%" stopColor="#0E0806" />
          </linearGradient>
        </defs>
        {/* long hair goes behind the head */}
        {l.hairStyle === 'long' && (
          <path d="M104,120 C96,40 150,20 200,20 C254,20 306,42 296,124 C306,170 300,220 286,252 L114,252 C100,216 94,170 104,120Z" fill={`url(#${u}h)`} stroke={OUT} strokeWidth={SW} />
        )}
        <rect x="177" y="196" width="46" height="70" rx="12" fill={`url(#${u}n)`} stroke={OUT} strokeWidth={SW} />
        <ellipse cx="107" cy="142" rx="17" ry="25" fill={`url(#${u}s)`} stroke={OUT} strokeWidth={SW} />
        <ellipse cx="293" cy="142" rx="17" ry="25" fill={`url(#${u}s)`} stroke={OUT} strokeWidth={SW} />
        <ellipse cx="200" cy="130" rx="92" ry="104" fill={`url(#${u}s)`} stroke={OUT} strokeWidth={SW} />
        {/* hair */}
        {l.hairStyle === 'short' && (
          <path d="M108,124 C98,52 146,22 200,22 C256,22 304,50 292,124 C284,96 268,76 236,70 C210,82 170,82 150,72 C126,82 114,100 108,124Z" fill={`url(#${u}h)`} stroke={OUT} strokeWidth={SW} />
        )}
        {l.hairStyle === 'spiky' && (
          <path d="M108,122 L104,70 L126,82 L128,34 L156,62 L170,18 L194,56 L214,14 L232,58 L256,24 L264,66 L290,46 L284,86 L298,92 L292,124 C280,96 260,82 200,80 C142,80 118,98 108,122Z" fill={`url(#${u}h)`} stroke={OUT} strokeWidth={SW} strokeLinejoin="round" />
        )}
        {l.hairStyle === 'curly' && (
          <g fill={`url(#${u}h)`} stroke={OUT} strokeWidth={SW}>
            {[[112, 108, 24], [120, 74, 26], [146, 48, 28], [180, 34, 28], [216, 32, 28], [250, 44, 28], [276, 70, 26], [288, 106, 24], [200, 58, 30], [160, 70, 22], [240, 68, 22]].map(([x, y, r], i) => (
              <circle key={i} cx={x} cy={y} r={r} />
            ))}
          </g>
        )}
        {l.hairStyle === 'long' && (
          <path d="M108,128 C100,56 150,26 200,26 C254,26 302,54 292,128 C268,92 236,70 200,78 C170,72 130,92 108,128Z" fill={`url(#${u}h)`} stroke={OUT} strokeWidth={SW} />
        )}
        {l.hairStyle === 'bald' && (
          <g fill={`url(#${u}h)`} stroke={OUT} strokeWidth={SW}>
            <path d="M110,150 C104,118 112,100 124,92 C126,112 124,132 128,150Z" />
            <path d="M290,150 C296,118 288,100 276,92 C274,112 276,132 272,150Z" />
          </g>
        )}
        {shine(160, 66, 34, 14, l.hairStyle === 'bald' ? 0.55 : 0.25)}
        {/* beard */}
        {l.beard === 'stubble' && (
          <path d="M118,160 C124,210 160,232 200,232 C240,232 276,210 282,160 C270,190 246,200 200,200 C154,200 130,190 118,160Z" fill={hair} opacity="0.45" />
        )}
        {l.beard === 'full' && (
          <path d="M112,150 C112,214 154,244 200,244 C246,244 288,214 288,150 C276,176 258,186 236,184 C222,176 178,176 164,184 C142,186 124,176 112,150Z" fill={`url(#${u}h)`} stroke={OUT} strokeWidth={SW} />
        )}
        {/* eyes */}
        {l.glasses !== 'sun' && (
          <g>
            <ellipse cx="165" cy="134" rx="15" ry="17" fill="#fff" stroke={OUT} strokeWidth="2.5" />
            <ellipse cx="235" cy="134" rx="15" ry="17" fill="#fff" stroke={OUT} strokeWidth="2.5" />
            <circle cx="168" cy="137" r="8" fill="#2A1A10" />
            <circle cx="232" cy="137" r="8" fill="#2A1A10" />
            <circle cx="171" cy="133" r="3" fill="#fff" />
            <circle cx="235" cy="133" r="3" fill="#fff" />
          </g>
        )}
        {/* brows */}
        <path d="M144,106 Q164,94 184,104" stroke={shade(hair, -0.3)} strokeWidth="7" fill="none" strokeLinecap="round" />
        <path d="M216,104 Q236,94 256,106" stroke={shade(hair, -0.3)} strokeWidth="7" fill="none" strokeLinecap="round" />
        {/* nose */}
        <path d="M200,140 C192,160 186,170 198,174 C206,176 212,172 210,168" fill={shade(l.skin, -0.12)} stroke={OUT} strokeWidth="2.5" strokeLinecap="round" />
        {/* cheeks */}
        <ellipse cx="140" cy="172" rx="16" ry="9" fill="#FF6B6B" opacity="0.28" />
        <ellipse cx="260" cy="172" rx="16" ry="9" fill="#FF6B6B" opacity="0.28" />
        {/* mouth */}
        <path d="M168,190 Q200,218 232,190 Q200,204 168,190Z" fill="#7A1E1E" stroke={OUT} strokeWidth="3" strokeLinejoin="round" />
        <path d="M178,194 Q200,202 222,194" stroke="#fff" strokeWidth="4" fill="none" strokeLinecap="round" />
        {/* glasses */}
        {l.glasses === 'sun' && (
          <g>
            <rect x="130" y="112" width="64" height="46" rx="20" fill={`url(#${u}g)`} stroke="#5A3416" strokeWidth="6" />
            <rect x="206" y="112" width="64" height="46" rx="20" fill={`url(#${u}g)`} stroke="#5A3416" strokeWidth="6" />
            <path d="M194,128 Q200,122 206,128" stroke="#5A3416" strokeWidth="6" fill="none" />
            <path d="M130,126 L110,122 M270,126 L290,122" stroke="#5A3416" strokeWidth="6" />
            <path d="M142,122 L162,122" stroke="#fff" strokeWidth="5" opacity=".5" strokeLinecap="round" />
            <path d="M218,122 L238,122" stroke="#fff" strokeWidth="5" opacity=".5" strokeLinecap="round" />
          </g>
        )}
        {l.glasses === 'round' && (
          <g fill="#BFE9FF" fillOpacity="0.18" stroke="#2B1B12" strokeWidth="6">
            <circle cx="165" cy="134" r="26" />
            <circle cx="235" cy="134" r="26" />
            <path d="M191,132 Q200,126 209,132" fill="none" />
          </g>
        )}
        {l.glasses === 'square' && (
          <g fill="#BFE9FF" fillOpacity="0.18" stroke="#101010" strokeWidth="7">
            <rect x="136" y="112" width="58" height="44" rx="6" />
            <rect x="206" y="112" width="58" height="44" rx="6" />
            <path d="M194,128 L206,128" fill="none" />
          </g>
        )}
      </g>
    );
  };
}

/** Real portrait (photo / supplied illustration) shown as a bobble-head on a fixed neck. */
export function portraitHead(href: string, skin: string): PartRender {
  return (u) => (
    <g>
      <defs>{lin(`${u}n`, shade(skin, -0.15))}</defs>
      <rect x="178" y="200" width="44" height="66" rx="12" fill={`url(#${u}n)`} stroke={OUT} strokeWidth={SW} />
      <image href={href} x="86" y="-34" width="228" height="290" preserveAspectRatio="xMidYMax meet" />
    </g>
  );
}

export function architectBody(l: ArchitectLook): PartRender {
  return (u) => {
    const isTie = l.topStyle === 'tie';
    const main = l.top;
    return (
      <g>
        <defs>
          {lin(`${u}t`, main, 0.25, -0.3)}
          {rad(`${u}s`, l.skin)}
          {lin(`${u}a`, shade(main, -0.08), 0.2, -0.35)}
        </defs>
        {l.topStyle === 'hoodie' && <ellipse cx="200" cy="10" rx="80" ry="26" fill={shade(main, -0.25)} stroke={OUT} strokeWidth={SW} />}
        {/* arms */}
        <path d="M130,22 C104,30 92,48 86,80 L70,196 L106,200 L124,96Z" fill={`url(#${u}a)`} stroke={OUT} strokeWidth={SW} strokeLinejoin="round" />
        <path d="M270,22 C296,30 308,48 314,80 L330,196 L294,200 L276,96Z" fill={`url(#${u}a)`} stroke={OUT} strokeWidth={SW} strokeLinejoin="round" />
        {l.topStyle === 'polo' && (
          <g fill={`url(#${u}s)`} stroke={OUT} strokeWidth={SW} strokeLinejoin="round">
            <path d="M85,100 L71,196 L106,200 L119,104Z" />
            <path d="M315,100 L329,196 L294,200 L281,104Z" />
          </g>
        )}
        {l.topStyle === 'sweater' && (
          <g fill={l.topAccent} stroke={OUT} strokeWidth="2">
            <rect x="68" y="182" width="40" height="16" rx="5" />
            <rect x="292" y="182" width="40" height="16" rx="5" />
          </g>
        )}
        <circle cx="88" cy="214" r="21" fill={`url(#${u}s)`} stroke={OUT} strokeWidth={SW} />
        <circle cx="312" cy="214" r="21" fill={`url(#${u}s)`} stroke={OUT} strokeWidth={SW} />
        {/* torso */}
        <path d="M128,16 Q200,2 272,16 Q292,26 290,64 L272,254 L128,254 L110,64 Q108,26 128,16Z" fill={`url(#${u}t)`} stroke={OUT} strokeWidth={SW} strokeLinejoin="round" />
        {/* neck opening */}
        <path d="M176,6 L200,44 L224,6Z" fill={shade(l.skin, -0.1)} stroke={OUT} strokeWidth="2.5" strokeLinejoin="round" />
        {(l.topStyle === 'shirt' || isTie) && (
          <g stroke={OUT} strokeWidth="2.5" strokeLinejoin="round">
            <path d="M176,4 L200,44 L164,40Z" fill={isTie ? '#E8EBF2' : shade(main, 0.15)} />
            <path d="M224,4 L200,44 L236,40Z" fill={isTie ? '#E8EBF2' : shade(main, 0.15)} />
          </g>
        )}
        {l.topStyle === 'polo' && (
          <g stroke={OUT} strokeWidth="2.5" strokeLinejoin="round">
            {/* knit collar + short placket */}
            <path d="M170,2 L200,40 L158,46 L150,16Z" fill={shade(main, 0.12)} />
            <path d="M230,2 L200,40 L242,46 L250,16Z" fill={shade(main, 0.12)} />
            <path d="M193,40 L193,96 L207,96 L207,40" fill={shade(main, -0.12)} />
            <circle cx="200" cy="62" r="3.5" fill={shade(main, 0.4)} stroke="none" />
            <circle cx="200" cy="82" r="3.5" fill={shade(main, 0.4)} stroke="none" />
            {/* reading glasses hanging on the placket */}
            <path d="M200,44 L200,58" stroke={l.topAccent} strokeWidth="4" />
            <rect x="185" y="56" width="30" height="30" rx="8" fill="#BFE9FF" fillOpacity="0.25" stroke={l.topAccent} strokeWidth="5" />
            <rect x="185" y="92" width="30" height="30" rx="8" fill="#BFE9FF" fillOpacity="0.25" stroke={l.topAccent} strokeWidth="5" />
            <path d="M200,86 L200,92" stroke={l.topAccent} strokeWidth="5" />
            {/* short sleeves */}
            <path d="M88,92 L124,100" stroke={shade(main, -0.3)} strokeWidth="4" />
            <path d="M312,92 L276,100" stroke={shade(main, -0.3)} strokeWidth="4" />
          </g>
        )}
        {l.topStyle === 'zip' && (
          <g stroke={OUT} strokeWidth="2.5" strokeLinejoin="round">
            {/* white tee in a deep zip-V, stand-up collar, metal zipper, ribbed hem */}
            <path d="M168,4 L200,96 L232,4Z" fill={l.topAccent} />
            <path d="M184,20 L200,62 L216,20" fill="none" stroke="#D8D8D8" strokeWidth="2" />
            <path d="M160,0 L200,100 L240,0 L250,10 L200,112 L150,10Z" fill={shade(main, 0.08)} />
            <path d="M163,8 L200,100 M237,8 L200,100" stroke="#6E6A66" strokeWidth="3" strokeDasharray="3 2" />
            <rect x="195" y="98" width="10" height="18" rx="3" fill="#D9DDE2" />
            <rect x="126" y="232" width="148" height="22" rx="4" fill={shade(main, -0.1)} />
            <path d="M136,236 V250 M150,236 V250 M164,236 V250 M178,236 V250 M192,236 V250 M206,236 V250 M220,236 V250 M234,236 V250 M248,236 V250 M262,236 V250" stroke={shade(main, -0.3)} strokeWidth="1.5" />
            <rect x="68" y="180" width="40" height="18" rx="5" fill={shade(main, -0.1)} />
            <rect x="292" y="180" width="40" height="18" rx="5" fill={shade(main, -0.1)} />
          </g>
        )}
        {l.topStyle === 'shirt' && (
          <g fill={shade(main, 0.45)}>
            {[70, 110, 150, 190, 230].map((y) => <circle key={y} cx="200" cy={y} r="4" />)}
            <path d="M200,44 L200,254" stroke={shade(main, -0.35)} strokeWidth="2" />
          </g>
        )}
        {isTie && (
          <g stroke={OUT} strokeWidth="2.5" strokeLinejoin="round">
            <path d="M190,36 L210,36 L206,52 L194,52Z" fill={shade(l.topAccent, -0.15)} />
            <path d="M194,52 L206,52 L218,170 L200,192 L182,170Z" fill={l.topAccent} />
            <path d="M196,80 L214,96 M190,120 L216,142" stroke={shade(l.topAccent, 0.35)} strokeWidth="5" />
            <rect x="232" y="76" width="30" height="34" rx="3" fill="none" stroke={shade(main, -0.25)} />
          </g>
        )}
        {l.topStyle === 'blazer' && (
          <g stroke={OUT} strokeWidth="2.5" strokeLinejoin="round">
            <path d="M176,6 L200,44 L200,254 L188,254 L170,40Z" fill={l.topAccent} />
            <path d="M224,6 L200,44 L200,254 L212,254 L230,40Z" fill={l.topAccent} />
            <path d="M170,8 L150,70 L178,84 L196,46Z" fill={shade(main, -0.25)} />
            <path d="M230,8 L250,70 L222,84 L204,46Z" fill={shade(main, -0.25)} />
            <circle cx="216" cy="170" r="6" fill="#D4AF37" />
            <circle cx="216" cy="210" r="6" fill="#D4AF37" />
          </g>
        )}
        {l.topStyle === 'hoodie' && (
          <g stroke={OUT} strokeWidth="2.5">
            <path d="M188,40 L184,110 M212,40 L216,110" stroke={l.topAccent} strokeWidth="5" strokeLinecap="round" />
            <path d="M148,170 L252,170 L262,234 L138,234Z" fill={shade(main, -0.12)} strokeLinejoin="round" />
            <circle cx="200" cy="128" r="22" fill={l.topAccent} />
            <path d="M188,128 L198,138 L214,118" stroke={main} strokeWidth="6" fill="none" strokeLinecap="round" />
          </g>
        )}
        {l.topStyle === 'sweater' && (
          <g>
            <rect x="114" y="96" width="172" height="26" fill={l.topAccent} opacity="0.9" />
            {[130, 160, 190, 220, 250].map((x) => <path key={x} d={`M${x},109 l10,-8 l10,8 l-10,8z`} fill={main} />)}
            <rect x="126" y="232" width="148" height="22" rx="4" fill={shade(main, -0.18)} stroke={OUT} strokeWidth="2" />
          </g>
        )}
        {/* architect badge */}
        {!isTie && l.topStyle !== 'hoodie' && l.topStyle !== 'polo' && l.topStyle !== 'zip' && (
          <g>
            <path d="M160,24 L176,110 M240,24 L226,110" stroke="#00A651" strokeWidth="4" opacity={l.topStyle === 'blazer' ? 0 : 1} />
            <rect x="228" y="100" width="40" height="50" rx="5" fill="#fff" stroke={OUT} strokeWidth="2.5" />
            <rect x="228" y="100" width="40" height="13" rx="4" fill="#00A651" />
            <rect x="236" y="122" width="24" height="4" rx="2" fill="#1BB7E6" />
            <rect x="236" y="132" width="16" height="4" rx="2" fill="#9AA" />
          </g>
        )}
        {shine(158, 60, 30, 12, 0.22)}
      </g>
    );
  };
}

export function architectLegs(l: ArchitectLook): PartRender {
  return (u) => (
    <g>
      <defs>{lin(`${u}p`, l.pants, 0.22, -0.35)}</defs>
      <path d="M134,-10 H266 L262,190 H218 L205,54 H195 L182,190 H138Z" fill={`url(#${u}p)`} stroke={OUT} strokeWidth={SW} strokeLinejoin="round" />
      <path d="M160,30 L160,180 M240,30 L240,180" stroke={shade(l.pants, -0.3)} strokeWidth="2" opacity=".6" />
      {l.denim && (
        <g>
          <ellipse cx="160" cy="70" rx="14" ry="34" fill="#fff" opacity=".22" />
          <ellipse cx="240" cy="70" rx="14" ry="34" fill="#fff" opacity=".22" />
          <ellipse cx="161" cy="150" rx="10" ry="18" fill="#fff" opacity=".16" />
          <ellipse cx="239" cy="150" rx="10" ry="18" fill="#fff" opacity=".16" />
          <path d="M140,14 Q160,34 186,16 M214,16 Q240,34 260,14" stroke="#E8B04A" strokeWidth="2" fill="none" strokeDasharray="4 3" />
        </g>
      )}
      {l.cord && (
        <g stroke={shade(l.pants, -0.28)} strokeWidth="2" opacity=".55">
          {[146, 153, 167, 174, 181, 226, 233, 247, 254].map((x) => (
            <path key={x} d={`M${x},14 L${x + (x < 200 ? 2 : -2)},186`} />
          ))}
        </g>
      )}
      <rect x="132" y="-10" width="136" height="20" rx="4" fill="#2A1E18" stroke={OUT} strokeWidth="2.5" />
      <rect x="188" y="-9" width="24" height="18" rx="3" fill="#E8C152" stroke={OUT} strokeWidth="2" />
      <path d="M138,176 H182 M218,176 H262" stroke={shade(l.pants, -0.35)} strokeWidth="4" />
    </g>
  );
}

export function architectShoes(l: ArchitectLook): PartRender {
  return (u) => {
    const foot = (c: number, d: number) => {
      const o = c + d * 10;
      switch (l.shoeStyle) {
        case 'sneaker':
          return (
            <g key={c}>
              <rect x={c - 19} y="-6" width="38" height="24" rx="6" fill="#F2F2F2" stroke={OUT} strokeWidth="2.5" />
              <path d={`M${o - 40},50 C${o - 40},22 ${o - 20},14 ${o},14 C${o + 24},14 ${o + 42},26 ${o + 44},50Z`} fill={`url(#${u}c)`} stroke={OUT} strokeWidth={SW} />
              <rect x={o - 46} y="48" width="94" height="24" rx="11" fill="#FAFAFA" stroke={OUT} strokeWidth={SW} />
              <path d={`M${o - 12},24 L${o + 12},24 M${o - 14},32 L${o + 14},32 M${o - 14},40 L${o + 14},40`} stroke="#fff" strokeWidth="4" strokeLinecap="round" />
            </g>
          );
        case 'boot':
          return (
            <g key={c}>
              <path d={`M${c - 24},-8 H${c + 24} L${c + 26},34 C${o + 40},38 ${o + 46},52 ${o + 44},64 L${o - 42},64 C${o - 44},44 ${c - 30},36 ${c - 24},30Z`} fill={`url(#${u}c)`} stroke={OUT} strokeWidth={SW} strokeLinejoin="round" />
              <rect x={o - 46} y="60" width="92" height="16" rx="6" fill="#3A2A1A" stroke={OUT} strokeWidth="2.5" />
              <path d={`M${c - 16},6 L${c + 16},14 M${c - 16},16 L${c + 16},24`} stroke="#5A3A12" strokeWidth="3" />
            </g>
          );
        case 'oxford':
          return (
            <g key={c}>
              <rect x={c - 18} y="-6" width="36" height="22" fill="#2B2B33" stroke={OUT} strokeWidth="2.5" />
              <path d={`M${o - 42},62 C${o - 44},30 ${o - 18},14 ${o + 2},14 C${o + 28},14 ${o + 46},34 ${o + 46},62Z`} fill={`url(#${u}c)`} stroke={OUT} strokeWidth={SW} />
              <rect x={o - 46} y="58" width="94" height="14" rx="5" fill="#0A0A0A" stroke={OUT} strokeWidth="2" />
              <path d={`M${o - 10},24 L${o + 10},30 M${o - 10},30 L${o + 10},24`} stroke="#777" strokeWidth="2.5" />
              {shine(o + 18, 34, 12, 6, 0.6, 20)}
            </g>
          );
        default: // loafer
          return (
            <g key={c}>
              <rect x={c - 18} y="-6" width="36" height="22" fill={shade(l.pants, -0.4)} stroke={OUT} strokeWidth="2.5" />
              <path d={`M${o - 42},62 C${o - 44},30 ${o - 18},14 ${o + 2},14 C${o + 28},14 ${o + 46},34 ${o + 46},62Z`} fill={`url(#${u}c)`} stroke={OUT} strokeWidth={SW} />
              <rect x={o - 46} y="58" width="94" height="14" rx="5" fill="#2A170B" stroke={OUT} strokeWidth="2" />
              <rect x={o - 14} y="24" width="28" height="8" rx="3" fill={shade(l.shoes, -0.35)} />
              {shine(o + 16, 32, 12, 6, 0.4, 20)}
            </g>
          );
      }
    };
    return (
      <g>
        <defs>{rad(`${u}c`, l.shoes, 0.35, -0.4, '40%', '25%')}</defs>
        {foot(160, -1)}
        {foot(240, 1)}
      </g>
    );
  };
}

/* =====================================================================
 *  COMIC PARTS
 * ===================================================================== */
const SKIN = '#E7B48B';

export const COMIC_HEADS: { id: string; label: string; render: PartRender }[] = [
  {
    id: 'witch', label: 'ראש של מכשפה',
    render: (u) => (
      <g>
        <defs>{rad(`${u}s`, '#8BC34A')}{lin(`${u}h`, '#2A1A3A', 0.25, -0.3)}</defs>
        <rect x="180" y="196" width="40" height="70" rx="10" fill="#7CB342" stroke={OUT} strokeWidth={SW} />
        <path d="M104,110 C80,170 96,230 110,250 L130,150Z M296,110 C320,170 304,230 290,250 L270,150Z" fill="#20152A" stroke={OUT} strokeWidth={SW} />
        <ellipse cx="200" cy="142" rx="86" ry="94" fill={`url(#${u}s)`} stroke={OUT} strokeWidth={SW} />
        <ellipse cx="166" cy="134" rx="14" ry="12" fill="#FFF7A0" stroke={OUT} strokeWidth="2.5" />
        <ellipse cx="234" cy="134" rx="14" ry="12" fill="#FFF7A0" stroke={OUT} strokeWidth="2.5" />
        <rect x="163" y="126" width="6" height="16" rx="3" fill="#111" />
        <rect x="231" y="126" width="6" height="16" rx="3" fill="#111" />
        <path d="M196,140 C210,170 232,186 238,196 C220,194 200,180 192,168Z" fill="#6E9E36" stroke={OUT} strokeWidth="2.5" />
        <circle cx="226" cy="180" r="6" fill="#557A2A" stroke={OUT} strokeWidth="2" />
        <path d="M156,200 Q200,226 244,198" stroke={OUT} strokeWidth="5" fill="none" strokeLinecap="round" />
        <rect x="186" y="206" width="12" height="12" fill="#FFFDE7" stroke={OUT} strokeWidth="2" />
        <path d="M60,82 Q200,40 340,82 Q200,110 60,82Z" fill={`url(#${u}h)`} stroke={OUT} strokeWidth={SW} />
        <path d="M128,74 L170,-36 Q186,-56 214,-40 L226,-22 L210,-20 L272,72Z" fill={`url(#${u}h)`} stroke={OUT} strokeWidth={SW} strokeLinejoin="round" />
        <path d="M132,62 Q200,50 268,62 L272,76 Q200,64 128,76Z" fill="#8E44AD" stroke={OUT} strokeWidth="2" />
        <rect x="188" y="54" width="22" height="20" fill="none" stroke="#F1C40F" strokeWidth="4" />
      </g>
    ),
  },
  {
    id: 'robot', label: 'ראש של רובוט',
    render: (u) => (
      <g>
        <defs>{lin(`${u}m`, '#A9B4C2', 0.35, -0.35)}{rad(`${u}e`, '#00E5FF', 0.6, -0.2)}</defs>
        <rect x="178" y="190" width="44" height="76" fill={`url(#${u}m)`} stroke={OUT} strokeWidth={SW} />
        {[206, 222, 238].map((y) => <rect key={y} x="172" y={y} width="56" height="8" rx="3" fill="#6C7A89" stroke={OUT} strokeWidth="2" />)}
        <line x1="200" y1="30" x2="200" y2="-4" stroke={OUT} strokeWidth="6" />
        <circle cx="200" cy="-10" r="13" fill="#FF3B3B" stroke={OUT} strokeWidth={SW} />
        <rect x="86" y="96" width="24" height="60" rx="6" fill="#7D8A99" stroke={OUT} strokeWidth={SW} />
        <rect x="290" y="96" width="24" height="60" rx="6" fill="#7D8A99" stroke={OUT} strokeWidth={SW} />
        <rect x="106" y="30" width="188" height="170" rx="26" fill={`url(#${u}m)`} stroke={OUT} strokeWidth={SW} />
        <rect x="128" y="92" width="144" height="52" rx="22" fill="#0B1420" stroke={OUT} strokeWidth={SW} />
        <circle cx="166" cy="118" r="15" fill={`url(#${u}e)`} />
        <circle cx="234" cy="118" r="15" fill={`url(#${u}e)`} />
        <rect x="150" y="160" width="100" height="22" rx="6" fill="#2B3440" stroke={OUT} strokeWidth="2.5" />
        {[160, 176, 192, 208, 224].map((x) => <rect key={x} x={x} y="164" width="10" height="14" rx="2" fill="#00E5FF" opacity={x % 32 === 0 ? 1 : 0.5} />)}
        {[[120, 44], [280, 44], [120, 186], [280, 186]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r="5" fill="#59636E" />)}
        {shine(160, 52, 40, 8, 0.45, 0)}
      </g>
    ),
  },
  {
    id: 'chicken', label: 'ראש של תרנגולת',
    render: (u) => (
      <g>
        <defs>{rad(`${u}w`, '#FFFFFF', 0, -0.18)}{rad(`${u}r`, '#E53935')}{rad(`${u}b`, '#FFB300')}</defs>
        <rect x="174" y="186" width="52" height="80" rx="20" fill="#F4F4F4" stroke={OUT} strokeWidth={SW} />
        <path d="M150,42 C140,10 168,0 176,26 C176,-6 210,-8 206,26 C214,-2 248,6 236,40Z" fill={`url(#${u}r)`} stroke={OUT} strokeWidth={SW} strokeLinejoin="round" />
        <ellipse cx="200" cy="124" rx="90" ry="96" fill={`url(#${u}w)`} stroke={OUT} strokeWidth={SW} />
        <circle cx="160" cy="114" r="15" fill="#fff" stroke={OUT} strokeWidth="2.5" />
        <circle cx="240" cy="114" r="15" fill="#fff" stroke={OUT} strokeWidth="2.5" />
        <circle cx="163" cy="116" r="8" fill="#111" />
        <circle cx="237" cy="116" r="8" fill="#111" />
        <path d="M168,140 L200,128 L232,140 L200,176Z" fill={`url(#${u}b)`} stroke={OUT} strokeWidth={SW} strokeLinejoin="round" />
        <path d="M170,141 L230,141" stroke={OUT} strokeWidth="2.5" />
        <path d="M188,176 C182,210 214,214 210,176Z" fill={`url(#${u}r)`} stroke={OUT} strokeWidth="2.5" />
        <path d="M112,130 C92,120 96,150 116,150" fill="#fff" stroke={OUT} strokeWidth="2.5" />
        <path d="M288,130 C308,120 304,150 284,150" fill="#fff" stroke={OUT} strokeWidth="2.5" />
      </g>
    ),
  },
  {
    id: 'alien', label: 'ראש של חייזר',
    render: (u) => (
      <g>
        <defs>{rad(`${u}s`, '#7CFF6B', 0.35, -0.45)}<radialGradient id={`${u}e`} cx="35%" cy="30%"><stop offset="0%" stopColor="#4A4A6A" /><stop offset="100%" stopColor="#05050A" /></radialGradient></defs>
        <rect x="188" y="190" width="24" height="76" rx="8" fill="#5FD34E" stroke={OUT} strokeWidth={SW} />
        <path d="M150,40 L120,-10 M250,40 L280,-10" stroke={OUT} strokeWidth="5" />
        <circle cx="118" cy="-14" r="11" fill="#FF4FD8" stroke={OUT} strokeWidth={SW} />
        <circle cx="282" cy="-14" r="11" fill="#FF4FD8" stroke={OUT} strokeWidth={SW} />
        <path d="M200,20 C290,20 316,90 300,140 C286,186 236,224 200,224 C164,224 114,186 100,140 C84,90 110,20 200,20Z" fill={`url(#${u}s)`} stroke={OUT} strokeWidth={SW} />
        <path d="M118,118 C128,92 172,98 182,132 C176,160 132,160 118,118Z" fill={`url(#${u}e)`} stroke={OUT} strokeWidth={SW} />
        <path d="M282,118 C272,92 228,98 218,132 C224,160 268,160 282,118Z" fill={`url(#${u}e)`} stroke={OUT} strokeWidth={SW} />
        <ellipse cx="146" cy="116" rx="9" ry="6" fill="#fff" opacity=".85" />
        <ellipse cx="254" cy="116" rx="9" ry="6" fill="#fff" opacity=".85" />
        <path d="M184,190 Q200,198 216,190" stroke={OUT} strokeWidth="4" fill="none" strokeLinecap="round" />
        {shine(166, 54, 32, 12, 0.35)}
      </g>
    ),
  },
  {
    id: 'skeleton', label: 'ראש של שלד',
    render: (u) => (
      <g>
        <defs>{rad(`${u}b`, '#F5F0E1', 0.4, -0.25)}</defs>
        {[200, 222, 244].map((y) => <rect key={y} x="182" y={y} width="36" height="16" rx="6" fill="#E9E2CF" stroke={OUT} strokeWidth="2.5" />)}
        <path d="M200,22 C270,22 300,72 298,124 C296,160 276,174 268,186 L262,214 L138,214 L132,186 C124,174 104,160 102,124 C100,72 130,22 200,22Z" fill={`url(#${u}b)`} stroke={OUT} strokeWidth={SW} strokeLinejoin="round" />
        <path d="M134,116 C136,92 184,92 182,124 C180,150 136,148 134,116Z" fill="#1A1420" />
        <path d="M266,116 C264,92 216,92 218,124 C220,150 264,148 266,116Z" fill="#1A1420" />
        <circle cx="160" cy="120" r="6" fill="#FF3D3D" opacity=".9" />
        <circle cx="240" cy="120" r="6" fill="#FF3D3D" opacity=".9" />
        <path d="M200,140 L188,166 L212,166Z" fill="#1A1420" />
        <rect x="146" y="180" width="108" height="34" rx="6" fill="#FFFDF3" stroke={OUT} strokeWidth="2.5" />
        {[164, 182, 200, 218, 236].map((x) => <line key={x} x1={x} y1="180" x2={x} y2="214" stroke={OUT} strokeWidth="2.5" />)}
        <line x1="146" y1="197" x2="254" y2="197" stroke={OUT} strokeWidth="2.5" />
        <path d="M240,46 L252,70 L244,84" stroke="#B8AE94" strokeWidth="3" fill="none" />
      </g>
    ),
  },
];

const handPair = (u: string, fill = `url(#${u}hand)`) => (
  <>
    <circle cx="88" cy="214" r="21" fill={fill} stroke={OUT} strokeWidth={SW} />
    <circle cx="312" cy="214" r="21" fill={fill} stroke={OUT} strokeWidth={SW} />
  </>
);

export const COMIC_BODIES: { id: string; label: string; render: PartRender }[] = [
  {
    id: 'superhero', label: 'גוף של גיבור על',
    render: (u) => (
      <g>
        <defs>{lin(`${u}t`, '#1E5BFF', 0.3, -0.35)}{lin(`${u}c`, '#D7262E', 0.2, -0.35)}{rad(`${u}hand`, '#D7262E')}</defs>
        <path d="M120,10 L40,262 L360,262 L280,10Z" fill={`url(#${u}c)`} stroke={OUT} strokeWidth={SW} strokeLinejoin="round" />
        <path d="M126,22 C90,26 70,60 70,96 L66,196 L108,200 L120,110Z" fill={`url(#${u}t)`} stroke={OUT} strokeWidth={SW} />
        <path d="M274,22 C310,26 330,60 330,96 L334,196 L292,200 L280,110Z" fill={`url(#${u}t)`} stroke={OUT} strokeWidth={SW} />
        <path d="M86,70 C96,56 110,60 112,78 M314,70 C304,56 290,60 288,78" stroke={shade('#1E5BFF', 0.35)} strokeWidth="5" fill="none" />
        {handPair(u)}
        <path d="M120,14 Q200,0 280,14 Q308,30 296,80 L266,254 L134,254 L104,80 Q92,30 120,14Z" fill={`url(#${u}t)`} stroke={OUT} strokeWidth={SW} strokeLinejoin="round" />
        <path d="M150,100 Q170,120 196,104 M204,104 Q230,120 250,100 M160,150 Q200,166 240,150" stroke={shade('#1E5BFF', -0.35)} strokeWidth="4" fill="none" />
        <path d="M200,40 L246,80 L200,128 L154,80Z" fill="#FFD43B" stroke={OUT} strokeWidth={SW} strokeLinejoin="round" />
        <text x="200" y="98" textAnchor="middle" fontFamily="Bungee, Impact" fontSize="40" fill="#D7262E">A</text>
        <rect x="132" y="214" width="136" height="24" rx="6" fill="#FFD43B" stroke={OUT} strokeWidth="2.5" />
        <path d="M176,6 L200,30 L224,6Z" fill="#D7262E" stroke={OUT} strokeWidth="2.5" />
      </g>
    ),
  },
  {
    id: 'ballerina', label: 'גוף של בלרינה',
    render: (u) => (
      <g>
        <defs>{lin(`${u}t`, '#FF8FC7', 0.3, -0.3)}{rad(`${u}hand`, SKIN)}{rad(`${u}tu`, '#FFC2E2', 0.4, -0.2)}</defs>
        <path d="M150,30 C110,40 70,60 60,20 C56,0 70,-14 82,-6" stroke={SKIN} strokeWidth="20" fill="none" strokeLinecap="round" />
        <path d="M150,30 C110,40 70,60 60,20 C56,0 70,-14 82,-6" stroke={OUT} strokeWidth="2.5" fill="none" opacity=".4" />
        <circle cx="84" cy="-8" r="15" fill={`url(#${u}hand)`} stroke={OUT} strokeWidth={SW} />
        <path d="M252,40 C290,70 320,120 318,196" stroke={SKIN} strokeWidth="20" fill="none" strokeLinecap="round" />
        <circle cx="316" cy="206" r="16" fill={`url(#${u}hand)`} stroke={OUT} strokeWidth={SW} />
        <path d="M150,14 Q200,30 250,14 L256,40 Q246,120 240,200 L160,200 Q154,120 144,40Z" fill={`url(#${u}t)`} stroke={OUT} strokeWidth={SW} strokeLinejoin="round" />
        <path d="M150,14 L144,0 M250,14 L256,0" stroke="#FF8FC7" strokeWidth="8" strokeLinecap="round" />
        <path d="M176,4 Q200,24 224,4" fill={SKIN} stroke={OUT} strokeWidth="2.5" />
        {[0, 1, 2].map((i) => (
          <path key={i} d={`M${40 + i * 6},${236 - i * 12} C80,${180 - i * 10} 320,${180 - i * 10} ${360 - i * 6},${236 - i * 12} C330,${256 - i * 10} 300,${236 - i * 10} 270,${254 - i * 10} C240,${236 - i * 10} 220,${256 - i * 10} 200,${240 - i * 10} C180,${256 - i * 10} 160,${236 - i * 10} 130,${254 - i * 10} C100,${236 - i * 10} 70,${256 - i * 10} ${40 + i * 6},${236 - i * 12}Z`} fill={`url(#${u}tu)`} stroke={OUT} strokeWidth="2.5" opacity={1 - i * 0.05} />
        ))}
        {[170, 200, 230].map((x) => <circle key={x} cx={x} cy="60" r="5" fill="#fff" opacity=".8" />)}
      </g>
    ),
  },
  {
    id: 'astronaut', label: 'חליפת אסטרונאוט',
    render: (u) => (
      <g>
        <defs>{lin(`${u}t`, '#F4F6FA', 0.1, -0.25)}{rad(`${u}hand`, '#E9ECF2', 0.2, -0.3)}</defs>
        <path d="M128,26 C86,30 66,66 64,110 L60,190 L114,196 L122,110Z" fill={`url(#${u}t)`} stroke={OUT} strokeWidth={SW} />
        <path d="M272,26 C314,30 334,66 336,110 L340,190 L286,196 L278,110Z" fill={`url(#${u}t)`} stroke={OUT} strokeWidth={SW} />
        <rect x="58" y="150" width="58" height="16" rx="6" fill="#FF7A1A" stroke={OUT} strokeWidth="2" />
        <rect x="284" y="150" width="58" height="16" rx="6" fill="#FF7A1A" stroke={OUT} strokeWidth="2" />
        <circle cx="86" cy="214" r="26" fill={`url(#${u}hand)`} stroke={OUT} strokeWidth={SW} />
        <circle cx="314" cy="214" r="26" fill={`url(#${u}hand)`} stroke={OUT} strokeWidth={SW} />
        <path d="M120,8 Q200,-6 280,8 Q312,24 304,80 L282,256 L118,256 L96,80 Q88,24 120,8Z" fill={`url(#${u}t)`} stroke={OUT} strokeWidth={SW} />
        <rect x="140" y="-6" width="120" height="26" rx="12" fill="#C9CED8" stroke={OUT} strokeWidth={SW} />
        <rect x="150" y="80" width="100" height="70" rx="10" fill="#2D3748" stroke={OUT} strokeWidth={SW} />
        {[['#FF3B3B', 170, 100], ['#33D17A', 200, 100], ['#1BB7E6', 230, 100]].map(([c, x, y]) => <circle key={String(x)} cx={Number(x)} cy={Number(y)} r="8" fill={String(c)} />)}
        <rect x="164" y="122" width="72" height="12" rx="4" fill="#FFD43B" />
        <circle cx="132" cy="62" r="18" fill="#0E2A6B" stroke={OUT} strokeWidth="2.5" />
        <path d="M120,64 Q132,52 146,62" stroke="#fff" strokeWidth="3" fill="none" />
        <rect x="246" y="48" width="38" height="24" fill="#fff" stroke={OUT} strokeWidth="2" />
        <rect x="246" y="48" width="38" height="6" fill="#1BB7E6" />
        <path d="M110,190 L290,190" stroke="#C9CED8" strokeWidth="8" />
      </g>
    ),
  },
  {
    id: 'robot-body', label: 'גוף של רובוט',
    render: (u) => (
      <g>
        <defs>{lin(`${u}m`, '#A9B4C2', 0.35, -0.35)}</defs>
        {[0, 1, 2, 3, 4].map((i) => <ellipse key={`l${i}`} cx={110 - i * 5} cy={50 + i * 30} rx="18" ry="12" fill="#7D8A99" stroke={OUT} strokeWidth="2.5" />)}
        {[0, 1, 2, 3, 4].map((i) => <ellipse key={`r${i}`} cx={290 + i * 5} cy={50 + i * 30} rx="18" ry="12" fill="#7D8A99" stroke={OUT} strokeWidth="2.5" />)}
        <path d="M70,196 L66,236 L84,222 L98,240 L106,198Z" fill="#59636E" stroke={OUT} strokeWidth="2.5" strokeLinejoin="round" />
        <path d="M330,196 L334,236 L316,222 L302,240 L294,198Z" fill="#59636E" stroke={OUT} strokeWidth="2.5" strokeLinejoin="round" />
        <rect x="112" y="6" width="176" height="244" rx="22" fill={`url(#${u}m)`} stroke={OUT} strokeWidth={SW} />
        <rect x="140" y="40" width="120" height="90" rx="10" fill="#0B1420" stroke={OUT} strokeWidth={SW} />
        <path d="M150,90 L170,90 L180,64 L194,112 L206,76 L216,90 L250,90" stroke="#33FF99" strokeWidth="4" fill="none" />
        {[['#FF3B3B', 156], ['#FFD43B', 186], ['#33D17A', 216], ['#1BB7E6', 246]].map(([c, x]) => <circle key={String(x)} cx={Number(x)} cy="162" r="10" fill={String(c)} stroke={OUT} strokeWidth="2" />)}
        {[194, 208, 222].map((y) => <rect key={y} x="150" y={y} width="100" height="6" rx="3" fill="#59636E" />)}
        {shine(160, 24, 40, 8, 0.45, 0)}
      </g>
    ),
  },
  {
    id: 'dino', label: 'גוף של דינוזאור',
    render: (u) => (
      <g>
        <defs>{rad(`${u}g`, '#43A047', 0.3, -0.4)}{lin(`${u}b`, '#F3E6A0', 0.15, -0.2, true)}</defs>
        {[[118, 20], [150, 4], [200, -4], [250, 4], [282, 20]].map(([x, y], i) => <path key={i} d={`M${x - 16},${y + 20} L${x},${y - 14} L${x + 16},${y + 20}Z`} fill="#F57C00" stroke={OUT} strokeWidth="2.5" strokeLinejoin="round" />)}
        <path d="M120,18 Q200,-2 280,18 Q320,50 310,130 L290,256 L110,256 L90,130 Q80,50 120,18Z" fill={`url(#${u}g)`} stroke={OUT} strokeWidth={SW} />
        <path d="M156,40 Q200,30 244,40 L252,256 L148,256Z" fill={`url(#${u}b)`} stroke={OUT} strokeWidth="2.5" />
        {[70, 100, 130, 160, 190, 220].map((y) => <path key={y} d={`M152,${y} Q200,${y + 8} 248,${y}`} stroke="#C9B35E" strokeWidth="3" fill="none" />)}
        {/* tiny T-rex arms */}
        <path d="M118,90 L86,104 L84,118" stroke="#388E3C" strokeWidth="16" fill="none" strokeLinecap="round" />
        <path d="M282,90 L314,104 L316,118" stroke="#388E3C" strokeWidth="16" fill="none" strokeLinecap="round" />
        <path d="M78,120 l-4,10 M86,122 l0,10 M94,120 l4,10 M322,120 l4,10 M314,122 l0,10 M306,120 l-4,10" stroke="#fff" strokeWidth="4" strokeLinecap="round" />
        {[[110, 150], [290, 170], [120, 210], [282, 70]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="8" fill="#2E7D32" />)}
      </g>
    ),
  },
];

export const COMIC_LEGS: { id: string; label: string; render: PartRender }[] = [
  {
    id: 'bird-legs', label: 'רגליים של ציפור',
    render: () => (
      <g>
        <path d="M160,40 L150,110 L168,150 L160,196 M240,40 L250,110 L232,150 L240,196" stroke={OUT} strokeWidth="16" fill="none" strokeLinejoin="round" strokeLinecap="round" />
        <path d="M160,40 L150,110 L168,150 L160,196 M240,40 L250,110 L232,150 L240,196" stroke="#FFA726" strokeWidth="10" fill="none" strokeLinejoin="round" strokeLinecap="round" />
        <circle cx="150" cy="110" r="9" fill="#FB8C00" stroke={OUT} strokeWidth="2.5" />
        <circle cx="250" cy="110" r="9" fill="#FB8C00" stroke={OUT} strokeWidth="2.5" />
        <path d="M128,-10 H272 C276,30 260,60 200,62 C140,60 124,30 128,-10Z" fill="#8D6E63" stroke={OUT} strokeWidth={SW} />
        {[140, 166, 192, 218, 244].map((x) => <path key={x} d={`M${x},30 q10,30 20,0`} fill="#A1887F" stroke={OUT} strokeWidth="2" />)}
      </g>
    ),
  },
  {
    id: 'skeleton-legs', label: 'רגליים של שלד',
    render: (u) => (
      <g>
        <defs>{lin(`${u}b`, '#F5F0E1', 0.3, -0.25)}</defs>
        <path d="M130,-10 H270 L262,30 C240,46 220,30 200,44 C180,30 160,46 138,30Z" fill={`url(#${u}b)`} stroke={OUT} strokeWidth={SW} strokeLinejoin="round" />
        <circle cx="170" cy="12" r="9" fill="#1A1420" />
        <circle cx="230" cy="12" r="9" fill="#1A1420" />
        {[160, 240].map((x) => (
          <g key={x}>
            <rect x={x - 9} y="34" width="18" height="70" rx="8" fill={`url(#${u}b)`} stroke={OUT} strokeWidth="2.5" />
            <circle cx={x - 8} cy="104" r="11" fill="#F5F0E1" stroke={OUT} strokeWidth="2.5" />
            <circle cx={x + 8} cy="104" r="11" fill="#F5F0E1" stroke={OUT} strokeWidth="2.5" />
            <rect x={x - 8} y="110" width="16" height="78" rx="7" fill={`url(#${u}b)`} stroke={OUT} strokeWidth="2.5" />
            <circle cx={x} cy="188" r="10" fill="#F5F0E1" stroke={OUT} strokeWidth="2.5" />
          </g>
        ))}
      </g>
    ),
  },
  {
    id: 'octopus', label: 'רגליים של תמנון',
    render: (u) => (
      <g>
        <defs>{rad(`${u}o`, '#AB47BC', 0.3, -0.4)}</defs>
        {[
          'M140,0 C110,60 60,90 70,150 C80,190 120,170 110,140',
          'M330,150 C340,190 300,170 290,140 C280,90 280,60 260,0',
          'M170,0 C160,80 130,140 160,196',
          'M230,0 C240,80 270,140 240,196',
          'M200,0 C190,80 210,120 196,170 C186,196 220,196 214,176',
        ].map((d, i) => (
          <g key={i}>
            <path d={d} stroke={OUT} strokeWidth="34" fill="none" strokeLinecap="round" />
            <path d={d} stroke={`url(#${u}o)`} strokeWidth="28" fill="none" strokeLinecap="round" />
          </g>
        ))}
        {[[150, 150], [250, 150], [92, 120], [302, 120], [172, 90], [228, 90]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="5" fill="#F8BBD0" stroke={OUT} strokeWidth="1.5" />)}
        <path d="M128,-12 H272 C272,20 240,34 200,34 C160,34 128,20 128,-12Z" fill={`url(#${u}o)`} stroke={OUT} strokeWidth={SW} />
      </g>
    ),
  },
  {
    id: 'robot-legs', label: 'רגליים של רובוט',
    render: (u) => (
      <g>
        <defs>{lin(`${u}m`, '#A9B4C2', 0.35, -0.35)}</defs>
        <rect x="130" y="-10" width="140" height="34" rx="8" fill="#7D8A99" stroke={OUT} strokeWidth={SW} />
        {[160, 240].map((x) => (
          <g key={x}>
            <rect x={x - 18} y="22" width="36" height="72" rx="8" fill={`url(#${u}m)`} stroke={OUT} strokeWidth="2.5" />
            <circle cx={x} cy="102" r="18" fill="#59636E" stroke={OUT} strokeWidth="2.5" />
            <circle cx={x} cy="102" r="6" fill="#FFD43B" />
            <rect x={x - 16} y="116" width="32" height="76" rx="8" fill={`url(#${u}m)`} stroke={OUT} strokeWidth="2.5" />
            <rect x={x - 16} y="140" width="32" height="6" fill="#59636E" />
          </g>
        ))}
      </g>
    ),
  },
  {
    id: 'ballet-legs', label: 'רגליים של רקדן בלט',
    render: (u) => (
      <g>
        <defs>{lin(`${u}p`, '#FFB6D9', 0.3, -0.25)}</defs>
        <path d="M134,-10 H266 L256,30 L246,110 L254,190 H226 L218,110 L204,50 H196 L182,110 L174,190 H146 L154,110 L144,30Z" fill={`url(#${u}p)`} stroke={OUT} strokeWidth={SW} strokeLinejoin="round" />
        <path d="M134,-10 H266 L262,22 C230,34 170,34 138,22Z" fill="#FF8FC7" stroke={OUT} strokeWidth="2.5" />
        <ellipse cx="168" cy="110" rx="12" ry="8" fill="#fff" opacity=".35" />
        <ellipse cx="232" cy="110" rx="12" ry="8" fill="#fff" opacity=".35" />
      </g>
    ),
  },
];

export const COMIC_SHOES: { id: string; label: string; render: PartRender }[] = [
  {
    id: 'clown', label: 'נעלי ליצן ענקיות',
    render: (u) => (
      <g>
        <defs>{rad(`${u}r`, '#E53935', 0.4, -0.4, '40%', '25%')}</defs>
        <path d="M40,74 C20,20 120,10 172,22 L172,-6 H148 L148,24Z" fill="none" />
        <rect x="146" y="-6" width="28" height="30" fill="#FFEB3B" stroke={OUT} strokeWidth="2.5" />
        <rect x="226" y="-6" width="28" height="30" fill="#FFEB3B" stroke={OUT} strokeWidth="2.5" />
        <ellipse cx="108" cy="54" rx="92" ry="34" fill={`url(#${u}r)`} stroke={OUT} strokeWidth={SW} />
        <ellipse cx="292" cy="54" rx="92" ry="34" fill={`url(#${u}r)`} stroke={OUT} strokeWidth={SW} />
        <ellipse cx="160" cy="30" rx="26" ry="12" fill="#FFEB3B" stroke={OUT} strokeWidth="2.5" />
        <ellipse cx="240" cy="30" rx="26" ry="12" fill="#FFEB3B" stroke={OUT} strokeWidth="2.5" />
        {shine(70, 42, 26, 10, 0.5)}
        {shine(326, 42, 26, 10, 0.5, 20)}
      </g>
    ),
  },
  {
    id: 'flipflops', label: 'כפכפי אצבע',
    render: (u) => (
      <g>
        <defs>{rad(`${u}s`, SKIN)}</defs>
        {[[160, -1], [240, 1]].map(([c, d]) => (
          <g key={c}>
            <ellipse cx={c + d * 6} cy="76" rx="40" ry="10" fill="#1BB7E6" stroke={OUT} strokeWidth="2.5" />
            <rect x={c - 16} y="-6" width="32" height="44" rx="10" fill={`url(#${u}s)`} stroke={OUT} strokeWidth="2.5" />
            <path d={`M${c - 30},72 C${c - 34},40 ${c + 34},40 ${c + 34},72Z`} fill={`url(#${u}s)`} stroke={OUT} strokeWidth="2.5" />
            {[-24, -12, 0, 12, 24].map((t) => <ellipse key={t} cx={c + t + d * 4} cy="70" rx="6" ry="5" fill={SKIN} stroke={OUT} strokeWidth="1.5" />)}
            <path d={`M${c - 28},58 L${c + d * 2},44 L${c + 30},58`} stroke="#FF4FD8" strokeWidth="6" fill="none" strokeLinecap="round" />
          </g>
        ))}
      </g>
    ),
  },
  {
    id: 'heels', label: 'נעלי עקב',
    render: (u) => (
      <g>
        <defs>{rad(`${u}r`, '#C2185B', 0.45, -0.35, '40%', '25%')}</defs>
        {[[160, -1], [240, 1]].map(([c, d]) => (
          <g key={c}>
            <rect x={c - 15} y="-6" width="30" height="30" rx="8" fill={SKIN} stroke={OUT} strokeWidth="2.5" />
            <path d={`M${c - d * 26},30 L${c - d * 24},78 L${c - d * 16},78 L${c - d * 14},44`} fill="#6A0F35" stroke={OUT} strokeWidth="2.5" />
            <path d={`M${c - 30},30 C${c - 30},18 ${c + 30},18 ${c + 30},30 L${c + d * 40},64 C${c + d * 30},72 ${c},60 ${c - d * 30},38Z`} fill={`url(#${u}r)`} stroke={OUT} strokeWidth={SW} strokeLinejoin="round" />
            {shine(c + d * 12, 36, 10, 5, 0.6, d * 30)}
          </g>
        ))}
      </g>
    ),
  },
  {
    id: 'fins', label: 'סנפירי צלילה',
    render: (u) => (
      <g>
        <defs>{lin(`${u}f`, '#FFD600', 0.3, -0.25)}</defs>
        <rect x="146" y="-6" width="28" height="26" fill={SKIN} stroke={OUT} strokeWidth="2.5" />
        <rect x="226" y="-6" width="28" height="26" fill={SKIN} stroke={OUT} strokeWidth="2.5" />
        <path d="M140,14 L180,14 L190,40 L120,88 L10,86 L20,64Z" fill={`url(#${u}f)`} stroke={OUT} strokeWidth={SW} strokeLinejoin="round" />
        <path d="M260,14 L220,14 L210,40 L280,88 L390,86 L380,64Z" fill={`url(#${u}f)`} stroke={OUT} strokeWidth={SW} strokeLinejoin="round" />
        <path d="M150,30 L50,76 M164,34 L90,84 M250,30 L350,76 M236,34 L310,84" stroke="#C7A500" strokeWidth="3" />
        <rect x="140" y="12" width="40" height="22" rx="8" fill="#212121" stroke={OUT} strokeWidth="2" />
        <rect x="220" y="12" width="40" height="22" rx="8" fill="#212121" stroke={OUT} strokeWidth="2" />
      </g>
    ),
  },
  {
    id: 'moon-boots', label: 'מגפי אסטרונאוט',
    render: (u) => (
      <g>
        <defs>{lin(`${u}b`, '#F4F6FA', 0.1, -0.25)}</defs>
        {[[160, -1], [240, 1]].map(([c, d]) => (
          <g key={c}>
            <path d={`M${c - 28},-8 H${c + 28} L${c + 32},40 C${c + d * 50},44 ${c + d * 56},56 ${c + d * 54},70 L${c - d * 40},70 C${c - d * 44},50 ${c - 34},44 ${c - 30},40Z`} fill={`url(#${u}b)`} stroke={OUT} strokeWidth={SW} strokeLinejoin="round" />
            <rect x={c - 34 + d * 6} y="64" width="68" height="20" rx="8" fill="#6C7A89" stroke={OUT} strokeWidth="2.5" />
            <rect x={c - 28} y="6" width="56" height="10" fill="#FF7A1A" stroke={OUT} strokeWidth="2" />
            <rect x={c - 28} y="24" width="56" height="6" fill="#C9CED8" />
          </g>
        ))}
      </g>
    ),
  },
];
