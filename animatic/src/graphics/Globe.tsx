import React, { useMemo } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { geoDistance, geoGraticule10, geoInterpolate, geoOrthographic, geoPath } from "d3-geo";
import { C, F, H, W } from "../lib/brand";
import { ease, inExpo, inOut, lin, rng } from "../lib/anim";
import { borders, countries, ISO, PLACES } from "./geo";

/**
 * Dark orthographic globe. Israel glows red; a lifted light arc travels to New York,
 * the camera follows it and dives into the city.
 */
export const Globe: React.FC<{ arcStart?: number; arcEnd?: number; diveStart?: number; diveEnd?: number }> = ({
  arcStart = 20,
  arcEnd = 140,
  diveStart = 150,
  diveEnd = 198,
}) => {
  const f = useCurrentFrame();
  const interp = useMemo(() => geoInterpolate(PLACES.jerusalem, PLACES.newYork), []);
  const stars = useMemo(() => {
    const r = rng(7);
    return Array.from({ length: 220 }, () => ({ x: r() * W, y: r() * H, s: r() * 1.6 + 0.3, a: r() * 0.6 + 0.1 }));
  }, []);

  const tCam = ease(f, 10, diveStart + 10, 0, 1, inOut);
  const centre = interp(tCam * 0.98);
  const R = ease(f, 0, diveStart, 360, 430, inOut) * ease(f, diveStart, diveEnd, 1, 26, inExpo);
  const tilt = ease(f, 0, diveStart, 8, 0);
  const proj = geoOrthographic()
    .scale(R)
    .translate([W / 2, H / 2 + 20])
    .rotate([-centre[0], -centre[1] + tilt])
    .clipAngle(90)
    .precision(0.4);
  const path = geoPath(proj);

  const tArc = ease(f, arcStart, arcEnd, 0, 1, inOut);
  const arcPts: [number, number][] = [];
  const N = 120;
  for (let i = 0; i <= N * tArc; i++) {
    const t = i / N;
    const p = interp(t);
    if (geoDistance(p, centre) > Math.PI / 2) continue;
    const xy = proj(p)!;
    const lift = 1 + 0.22 * Math.sin(Math.PI * t);
    arcPts.push([W / 2 + (xy[0] - W / 2) * lift, H / 2 + 20 + (xy[1] - H / 2 - 20) * lift]);
  }
  const head = arcPts[arcPts.length - 1];
  const arcD = arcPts.map((p, i) => `${i ? "L" : "M"}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join("");

  const pin = (ll: [number, number]) => (geoDistance(ll, centre) < Math.PI / 2 - 0.05 ? proj(ll) : null);
  const jlm = pin(PLACES.jerusalem);
  const nyc = pin(PLACES.newYork);
  const pulse = (f % 24) / 24;
  const labelO = lin(f, diveStart - 10, diveStart + 5, 1, 0);
  const whiteOut = lin(f, diveEnd - 10, diveEnd, 0, 1);

  return (
    <AbsoluteFill style={{ background: C.void }}>
      <svg width={W} height={H} style={{ position: "absolute" }}>
        <defs>
          <radialGradient id="ocean" cx="40%" cy="35%" r="75%">
            <stop offset="0%" stopColor="#17171b" />
            <stop offset="100%" stopColor="#070708" />
          </radialGradient>
          <radialGradient id="atmo" cx="50%" cy="50%" r="50%">
            <stop offset="86%" stopColor="rgba(255,255,255,0)" />
            <stop offset="93%" stopColor="rgba(255,255,255,0.10)" />
            <stop offset="100%" stopColor="rgba(255,255,255,0)" />
          </radialGradient>
          <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="6" result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        {stars.map((s, i) => (
          <circle key={i} cx={(s.x - f * 0.3 * s.s + W) % W} cy={s.y} r={s.s} fill="#fff" opacity={s.a * labelO} />
        ))}
        <circle cx={W / 2} cy={H / 2 + 20} r={R * 1.16} fill="url(#atmo)" />
        <path d={path({ type: "Sphere" }) ?? ""} fill="url(#ocean)" />
        <path d={path(geoGraticule10()) ?? ""} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth={0.8} />
        {countries.features.map((c) => {
          const id = String(c.id);
          const isIL = id === ISO.israel;
          const isUS = id === ISO.usa;
          return (
            <path
              key={id + c.properties.name}
              d={path(c) ?? ""}
              fill={isIL ? C.red : isUS ? "#2c2c33" : "#1f1f24"}
              stroke={isIL ? C.red : "rgba(255,255,255,0.16)"}
              strokeWidth={isIL ? 1.5 : 0.5}
              filter={isIL ? "url(#glow)" : undefined}
            />
          );
        })}
        <path d={path(borders) ?? ""} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth={0.4} />
        {arcPts.length > 1 ? (
          <>
            <path d={arcD} fill="none" stroke={C.red} strokeWidth={10} opacity={0.25} filter="url(#glow)" />
            <path d={arcD} fill="none" stroke="#fff" strokeWidth={2.6} />
          </>
        ) : null}
        {head && tArc > 0 && tArc < 1 ? <circle cx={head[0]} cy={head[1]} r={7} fill="#fff" filter="url(#glow)" /> : null}
        {jlm ? (
          <g opacity={labelO}>
            <circle cx={jlm[0]} cy={jlm[1]} r={6 + pulse * 26} fill="none" stroke={C.red} strokeWidth={2} opacity={1 - pulse} />
            <circle cx={jlm[0]} cy={jlm[1]} r={5} fill="#fff" />
            <text x={jlm[0] + 18} y={jlm[1] - 14} fill="#fff" fontFamily={F.mono} fontSize={18} letterSpacing="0.2em">
              JERUSALEM
            </text>
          </g>
        ) : null}
        {nyc && tArc > 0.92 ? (
          <g opacity={labelO * lin(f, arcEnd - 10, arcEnd, 0, 1)}>
            <circle cx={nyc[0]} cy={nyc[1]} r={6 + pulse * 26} fill="none" stroke="#fff" strokeWidth={2} opacity={1 - pulse} />
            <circle cx={nyc[0]} cy={nyc[1]} r={5} fill={C.red} />
            <text x={nyc[0] + 18} y={nyc[1] - 14} fill="#fff" fontFamily={F.mono} fontSize={18} letterSpacing="0.2em">
              NEW YORK
            </text>
          </g>
        ) : null}
      </svg>
      <AbsoluteFill style={{ background: "#fff", opacity: whiteOut }} />
    </AbsoluteFill>
  );
};
