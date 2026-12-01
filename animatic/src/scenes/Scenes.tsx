import React from "react";
import { AbsoluteFill, Img, Sequence, staticFile, useCurrentFrame } from "remotion";
import { C, F, H, W } from "../lib/brand";
import { ease, inOut, lin } from "../lib/anim";
import { copy } from "../lib/copy";
import { FlyThroughWord, Words } from "../components/Kinetic";
import { Fade, Flash, LowerThird, ParallaxStill, Photo, PortraitPlate, RedLine, Slate, Tag } from "../components/Pieces";
import { Skyline } from "../graphics/Skyline";
import { Globe } from "../graphics/Globe";
import { MapPlate, RouteMap } from "../graphics/MapPlate";
import { ISO, PLACES } from "../graphics/geo";
import { Network, Orbit } from "../graphics/Space";

const P = copy.people;
const still = (s: number, x = 0, y = 0) => ({ s, x, y });

/* ================= 1. THE OPENING ================= */

const TitleCard: React.FC = () => {
  const f = useCurrentFrame();
  const l1 = ease(f, 0, 12);
  const bar = ease(f, 6, 16);
  const l2 = ease(f, 10, 20);
  const date = lin(f, 18, 28, 0, 1);
  const drift = 1 + f * 0.0012;
  const sweep = lin(f, 0, 30, -0.4, 1.4);
  return (
    <AbsoluteFill style={{ background: C.void, justifyContent: "center", alignItems: "center" }}>
      <AbsoluteFill
        style={{
          background: `linear-gradient(100deg, transparent ${sweep * 100 - 12}%, rgba(237,28,36,0.35) ${sweep * 100}%, transparent ${sweep * 100 + 12}%)`,
          mixBlendMode: "screen",
        }}
      />
      <div style={{ transform: `scale(${drift})`, display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
        <div style={{ overflow: "hidden" }}>
          <div
            style={{
              fontFamily: F.display,
              fontWeight: 900,
              fontStretch: "66%",
              fontSize: 250,
              lineHeight: 0.9,
              color: C.white,
              transform: `translateY(${(1 - l1) * 105}%)`,
              letterSpacing: "0.01em",
            }}
          >
            {copy.title.line1}
          </div>
        </div>
        <div style={{ position: "relative", padding: "6px 34px" }}>
          <div style={{ position: "absolute", inset: 0, background: C.red, transform: `scaleX(${bar})`, transformOrigin: "left" }} />
          <div
            style={{
              position: "relative",
              fontFamily: F.display,
              fontWeight: 900,
              fontStretch: "66%",
              fontSize: 150,
              lineHeight: 1,
              color: C.white,
              clipPath: `inset(0 ${100 - l2 * 100}% 0 0)`,
              letterSpacing: "0.04em",
            }}
          >
            {copy.title.line2}
          </div>
        </div>
        <div style={{ fontFamily: F.mono, fontSize: 24, letterSpacing: "0.3em", color: C.paper, opacity: date, marginTop: 18 }}>
          {copy.title.dateline}
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const S1: React.FC = () => (
  <AbsoluteFill style={{ background: C.void }}>
    <Sequence durationInFrames={150} name="Skyline rises">
      <Skyline horizon={700} riseStart={30} />
      <RedLine y={700} from={8} to={40} />
    </Sequence>
    <Sequence from={150} durationInFrames={72} name="A1 Times Square mic">
      <PortraitPlate src="a1_times_square_mic.jpg" push={0.12} />
    </Sequence>
    <Sequence from={222} durationInFrames={6} name="Flash A4">
      <Photo src="a4_table_flags.jpg" from={still(1.25)} to={still(1.4)} />
    </Sequence>
    <Sequence from={228} durationInFrames={6} name="Flash venue (pending)">
      <Slate name="InterContinental Times Square" need="Hotel exterior" scene="SC1 · VENUE" />
    </Sequence>
    <Sequence from={234} durationInFrames={6} name="Flash A3 podium">
      <Photo src="a3_podium_speaker.jpg" from={still(1.7, 0, -260)} to={still(1.8, 0, -270)} />
    </Sequence>
    <Sequence from={240} durationInFrames={6} name="Flash empty stage (pending)">
      <Slate name="Empty stage · lights up" need="Pre-event stage" scene="SC1 · STAGE" />
    </Sequence>
    <Flash at={222} len={4} color={C.red} />
    <Words list={copy.words.s1} />
    <Sequence from={252} durationInFrames={48} name="Title">
      <TitleCard />
      <Flash at={0} len={8} />
    </Sequence>
  </AbsoluteFill>
);

/* ================= 2. GLOBAL STAGE ================= */

const GalleryCard: React.FC<{ src?: string; label?: string; x: number; y: number; z: number; w?: number; crop?: string }> = ({
  src,
  label,
  x,
  y,
  z,
  w = 760,
  crop,
}) => (
  <div
    style={{
      position: "absolute",
      left: x,
      top: y,
      width: w,
      height: w * 0.63,
      transform: `translateZ(${z}px)`,
      background: src ? undefined : `repeating-linear-gradient(135deg, ${C.g1} 0 18px, #141417 18px 36px)`,
      border: `1px solid ${C.g2}`,
      overflow: "hidden",
      boxShadow: "0 30px 80px rgba(0,0,0,0.6)",
    }}
  >
    {src ? (
      <Img src={staticFile(src)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: crop, filter: "contrast(1.08) saturate(0.9)" }} />
    ) : (
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", gap: 10 }}>
        <div style={{ fontFamily: F.mono, fontSize: 16, color: C.red, letterSpacing: "0.3em" }}>FOOTAGE PENDING</div>
        <div style={{ fontFamily: F.display, fontWeight: 900, fontStretch: "70%", fontSize: 54, color: C.paper, textTransform: "uppercase" }}>{label}</div>
      </AbsoluteFill>
    )}
  </div>
);

const DepthGallery: React.FC = () => {
  const f = useCurrentFrame();
  const cam = ease(f, 0, 180, 0, 2300, inOut);
  const line = ease(f, 4, 120);
  return (
    <AbsoluteFill style={{ background: C.void, perspective: 1300, overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: 0, transformStyle: "preserve-3d", transform: `translateX(${-cam}px) rotateY(-14deg)` }}>
        <div style={{ position: "absolute", left: 0, top: 560, width: 4200 * line, height: 3, background: C.red, boxShadow: `0 0 24px ${C.red}`, transform: "translateZ(-150px)" }} />
        <GalleryCard src="a2_next_gen_panel.jpg" x={700} y={180} z={-300} w={900} />
        <GalleryCard label="Audience · applause" x={1500} y={480} z={-700} />
        <GalleryCard src="a4_table_flags.jpg" x={2050} y={120} z={-100} w={700} />
        <GalleryCard label="Arrivals · networking" x={2700} y={430} z={-500} />
        <GalleryCard src="a3_podium_speaker.jpg" x={3350} y={160} z={-250} w={780} crop="50% 85%" />
        <GalleryCard label="Press · cameras" x={4000} y={460} z={-650} />
      </div>
      <AbsoluteFill style={{ background: "linear-gradient(90deg, rgba(6,6,7,0.85) 0%, rgba(6,6,7,0.2) 55%, rgba(6,6,7,0) 100%)" }} />
    </AbsoluteFill>
  );
};

export const S2: React.FC = () => (
  <AbsoluteFill style={{ background: C.void }}>
    <Sequence durationInFrames={200} name="Globe: Israel → New York">
      <Globe arcStart={20} arcEnd={140} diveStart={150} diveEnd={198} />
    </Sequence>
    <Sequence from={196} durationInFrames={179} name="Depth gallery">
      <Fade inLen={10}>
        <DepthGallery />
      </Fade>
    </Sequence>
    <Words list={copy.words.s2} />
  </AbsoluteFill>
);

/* ================= 3. THE BIG QUESTIONS ================= */

const HalfMap: React.FC<{ side: "l" | "r"; centre: [number, number]; label: string; ll: [number, number]; red?: boolean }> = ({
  side,
  centre,
  label,
  ll,
  red,
}) => {
  const f = useCurrentFrame();
  const slide = ease(f, 0, 22, side === "l" ? -500 : 500, 0);
  return (
    <div style={{ position: "absolute", top: 0, [side === "l" ? "left" : "right"]: 0, width: W / 2, height: H, overflow: "hidden", transform: `translateX(${slide}px)` }}>
      <div style={{ position: "absolute", left: -W / 4, top: 0, width: W, height: H }}>
        <MapPlate centre={centre} scaleFrom={5200} scaleTo={6400} dur={90} labels={[{ ll, text: label, at: 14, red }]} drawOn={[0, 20]} />
      </div>
    </div>
  );
};

export const S3: React.FC = () => (
  <AbsoluteFill style={{ background: C.void }}>
    <Sequence durationInFrames={90} name="Jerusalem | New York">
      <HalfMap side="l" centre={[35.0, 31.6]} label="JERUSALEM" ll={PLACES.jerusalem} red />
      <HalfMap side="r" centre={[-74.2, 40.7]} label="NEW YORK" ll={PLACES.newYork} />
      <div style={{ position: "absolute", left: W / 2 - 2, top: 0, width: 4, height: H, background: C.red, transform: `scaleY(1)` }} />
    </Sequence>
    <Sequence from={90} durationInFrames={60} name="Adelson (pending)">
      <Slate name={P.adelson.name} need="Stage footage · Israel–US alliance" scene="SC3 · 0:31" />
      <Sequence from={6} durationInFrames={54} layout="none">
        <LowerThird name={P.adelson.name} role={P.adelson.role} verify={P.adelson.verify} />
      </Sequence>
    </Sequence>
    <Sequence from={150} durationInFrames={110} name="Middle East map">
      <MapPlate
        centre={[43, 31.5]}
        scaleFrom={1500}
        scaleTo={1950}
        dur={110}
        dim
        tilt={[0, 26]}
        highlights={[
          { id: ISO.israel, at: 18 },
          { id: ISO.iran, at: 46 },
        ]}
        labels={[
          { ll: PLACES.jerusalem, text: "JERUSALEM", at: 18 },
          { ll: PLACES.tehran, text: "TEHRAN", at: 46, red: true },
        ]}
      />
    </Sequence>
    <Sequence from={260} durationInFrames={65} name="Barnea (pending)">
      <Slate name={P.barnea.name} need="Stage footage · Iran, regional security" scene="SC3 · 0:37" />
      <Sequence from={6} durationInFrames={59} layout="none">
        <LowerThird name={P.barnea.name} role={P.barnea.role} verify={P.barnea.verify} />
      </Sequence>
    </Sequence>
    <Sequence from={325} durationInFrames={175} name="Northern border map + Greenblatt / Ortagus">
      <MapPlate
        centre={[35.6, 33.2]}
        scaleFrom={9000}
        scaleTo={12500}
        dur={175}
        dim
        tilt={[18, 30]}
        drawOn={[0, 16]}
        highlights={[
          { id: ISO.israel, at: 0 },
          { id: ISO.lebanon, at: 14 },
        ]}
        labels={[{ ll: PLACES.beirut, text: "BEIRUT", at: 18, red: true }]}
      />
      {[0, 1, 2, 3].map((i) => {
        const who = i % 2 === 0 ? P.greenblatt : P.ortagus;
        return (
          <Sequence key={i} from={40 + i * 30} durationInFrames={30} layout="none" name={`Inset: ${who.name}`}>
            <Slate inset name={who.name} need="Stage footage" scene="SC3" />
            <LowerThird name={who.name} role={who.role} verify={who.verify} />
          </Sequence>
        );
      })}
    </Sequence>
    <Words list={copy.words.s3} />
  </AbsoluteFill>
);

/* ================= 4. THE NEXT FRONTIER ================= */

const TopicTicker: React.FC<{ topics: string[]; start: number; step: number }> = ({ topics, start, step }) => {
  const f = useCurrentFrame();
  const active = Math.floor((f - start) / step);
  const o = lin(f, start - 6, start, 0, 1);
  return (
    <div style={{ position: "absolute", left: 120, top: 120, display: "flex", gap: 34, opacity: o }}>
      {topics.map((t, i) => (
        <div
          key={t}
          style={{
            fontFamily: F.mono,
            fontSize: 24,
            letterSpacing: "0.22em",
            color: i <= active ? (i === active ? C.red : C.paper) : "rgba(255,255,255,0.25)",
            borderTop: `2px solid ${i === active ? C.red : "transparent"}`,
            paddingTop: 10,
          }}
        >
          {t}
        </div>
      ))}
    </div>
  );
};

export const S4: React.FC = () => (
  <AbsoluteFill style={{ background: C.void }}>
    <Sequence durationInFrames={200} name="Orbit (illustration)">
      <Orbit meetAt={150} />
      <Tag text="ILLUSTRATION" />
      <TopicTicker topics={copy.levyTopics} start={60} step={24} />
      <Sequence from={96} durationInFrames={52} layout="none" name="Levy (pending)">
        <Slate inset name={P.levy.name} need="Stage footage" scene="SC4 · 0:51" />
        <LowerThird name={P.levy.name} role={P.levy.role} verify={P.levy.verify} />
      </Sequence>
    </Sequence>
    <Sequence from={200} durationInFrames={162} name="Network (illustration)">
      <Fade inLen={8}>
        <Network morphAt={70} collapseAt={140} />
      </Fade>
      <Tag text="ILLUSTRATION" />
      <Sequence from={26} durationInFrames={50} layout="none" name="Strauss (pending)">
        <Slate inset name={P.strauss.name} need="Stage footage" scene="SC4 · 0:56" />
        <LowerThird name={P.strauss.name} role={P.strauss.role} verify={P.strauss.verify} />
      </Sequence>
    </Sequence>
    <Flash at={198} len={6} />
    <Words list={copy.words.s4} />
  </AbsoluteFill>
);

/* ================= 5. THE HUMAN STORY ================= */

const HumanLine: React.FC = () => {
  const f = useCurrentFrame();
  const a = lin(f, 10, 30, 0, 1);
  const b = lin(f, 35, 55, 0, 1);
  const u = ease(f, 55, 75);
  const st: React.CSSProperties = { fontFamily: F.display, fontWeight: 800, fontStretch: "72%", fontSize: 108, lineHeight: 1.05, color: C.paper, letterSpacing: "0.01em" };
  return (
    <AbsoluteFill style={{ background: C.void, justifyContent: "center", alignItems: "center", gap: 6 }}>
      <div style={{ ...st, opacity: a, transform: `translateY(${(1 - a) * 12}px)` }}>{copy.humanStory.line1}</div>
      <div style={{ ...st, opacity: b, transform: `translateY(${(1 - b) * 12}px)` }}>
        {copy.humanStory.line2a}
        <span style={{ position: "relative", display: "inline-block" }}>
          {copy.humanStory.line2b}
          <span style={{ position: "absolute", left: 0, right: 0, bottom: -6, height: 6, background: C.red, transform: `scaleX(${u})`, transformOrigin: "left" }} />
        </span>
      </div>
    </AbsoluteFill>
  );
};

export const S5: React.FC = () => (
  <AbsoluteFill style={{ background: C.void }}>
    <Sequence from={25} durationInFrames={200} name="Omri Rosenblit (pending)">
      <Slate calm name={P.rosenblit.name} need="Stage footage · intimate close-ups · consent required" scene="SC5 · 1:03" />
      <Sequence from={16} durationInFrames={80} layout="none">
        <LowerThird calm name={P.rosenblit.name} />
      </Sequence>
    </Sequence>
    <Sequence from={225} durationInFrames={200} name="Adi Buzaglo (pending)">
      <Slate calm name={P.buzaglo.name} need="Stage footage · audience listening · family consent required" scene="SC5 · 1:11" />
      <Sequence from={16} durationInFrames={80} layout="none">
        <LowerThird calm name={P.buzaglo.name} />
      </Sequence>
    </Sequence>
    <Words list={copy.words.s5} />
    <Sequence from={425} durationInFrames={100} name="Behind every headline">
      <HumanLine />
    </Sequence>
  </AbsoluteFill>
);

/* ================= 6. IDENTITY & CONNECTION ================= */

const PanelCredit: React.FC = () => {
  const f = useCurrentFrame();
  const o = ease(f, 0, 14);
  return (
    <div style={{ position: "absolute", left: 120, bottom: 110, opacity: o, transform: `translateY(${(1 - o) * 20}px)` }}>
      <div style={{ width: 120 * o, height: 6, background: C.red, marginBottom: 16 }} />
      <div style={{ fontFamily: F.display, fontWeight: 800, fontStretch: "75%", fontSize: 54, color: C.white, textTransform: "uppercase" }}>{copy.panel.title}</div>
      <div style={{ fontFamily: F.mono, fontSize: 22, color: C.paper, opacity: 0.85, marginTop: 8 }}>{copy.panel.credits}</div>
    </div>
  );
};

export const S6: React.FC = () => (
  <AbsoluteFill style={{ background: C.void }}>
    <Sequence durationInFrames={104} name="Route New York → Jerusalem">
      <RouteMap a={PLACES.newYork} b={PLACES.jerusalem} dur={104} labels={["NEW YORK", "JERUSALEM"]} />
    </Sequence>
    <Sequence from={100} durationInFrames={155} name="A2 panel parallax">
      <Fade inLen={8}>
        <ParallaxStill src="a2_next_gen_panel.jpg" split={0.6} strength={1.2} />
        <AbsoluteFill style={{ background: "linear-gradient(90deg, rgba(6,6,7,0.65) 0%, rgba(6,6,7,0) 60%)" }} />
      </Fade>
      <Sequence from={14} durationInFrames={141} layout="none">
        <PanelCredit />
      </Sequence>
    </Sequence>
    <Sequence from={255} durationInFrames={35} name="Kaploun (pending)">
      <Slate name={P.kaploun.name} need="Stage footage · antisemitism, identity" scene="SC6 · 1:30" />
      <LowerThird name={P.kaploun.name} role={P.kaploun.role} verify={P.kaploun.verify} />
    </Sequence>
    <Sequence from={290} durationInFrames={85} name="New York street (A1)">
      <PortraitPlate src="a1_times_square_mic.jpg" push={0.06} />
      <AbsoluteFill style={{ background: "rgba(6,6,7,0.45)" }} />
    </Sequence>
    <Words list={copy.words.s6} />
  </AbsoluteFill>
);

/* ================= 7. FINAL MOMENTUM ================= */

type Clip = { el: React.ReactNode; off?: number; name: string };

const clips: Clip[] = [
  { name: "Globe", el: <Globe />, off: 110 },
  { name: "A2", el: <ParallaxStill src="a2_next_gen_panel.jpg" /> },
  { name: "Middle East", el: <MapPlate centre={[43, 31.5]} scaleFrom={1900} scaleTo={2100} dur={60} dim highlights={[{ id: ISO.israel, at: -1 }, { id: ISO.iran, at: -1 }]} /> },
  { name: "A4", el: <Photo src="a4_table_flags.jpg" from={still(1.1)} to={still(1.3)} /> },
  { name: "Orbit", el: <Orbit meetAt={-100} />, off: 120 },
  { name: "Applause (pending)", el: <Slate name="Applause" need="Audience footage" scene="SC7" /> },
  { name: "Skyline", el: <Skyline riseStart={-200} />, off: 120 },
  { name: "A3", el: <Photo src="a3_podium_speaker.jpg" from={still(1.6, 0, -240)} to={still(1.75, -40, -250)} /> },
  { name: "Network", el: <Network morphAt={999} collapseAt={999} />, off: 40 },
  { name: "Handshakes (pending)", el: <Slate name="Handshakes" need="Networking footage" scene="SC7" /> },
  { name: "A1", el: <PortraitPlate src="a1_times_square_mic.jpg" /> },
  { name: "Route", el: <RouteMap a={PLACES.newYork} b={PLACES.jerusalem} dur={100} labels={["NEW YORK", "JERUSALEM"]} />, off: 80 },
];

export const S7: React.FC = () => {
  const cuts: { from: number; len: number }[] = [];
  let t = 0;
  while (t < 300) {
    const len = t < 252 ? 12 : 6;
    cuts.push({ from: t, len });
    t += len;
  }
  return (
    <AbsoluteFill style={{ background: C.void }}>
      {cuts.map((c, i) => {
        const clip = clips[i % clips.length];
        return (
          <Sequence key={i} from={c.from} durationInFrames={c.len} name={`Cut ${i + 1}: ${clip.name}`}>
            <Sequence from={-(clip.off ?? 0) - (i >= clips.length ? 30 : 0)} layout="none">
              {clip.el}
            </Sequence>
          </Sequence>
        );
      })}
      {[0, 48, 96, 144, 192, 240].map((a) => (
        <Flash key={a} at={a} len={4} color={C.red} />
      ))}
      <Words list={copy.words.s7} />
      <Sequence from={296} durationInFrames={54} name="THE FUTURE (3D fly-through)">
        <AbsoluteFill style={{ background: C.void }} />
        <FlyThroughWord text={copy.finalFuture} dur={54} />
      </Sequence>
    </AbsoluteFill>
  );
};

/* ================= 8. FINAL STATEMENT ================= */

const EndCard: React.FC = () => {
  const f = useCurrentFrame();
  const logo = ease(f, 0, 20);
  const st = ease(f, 18, 34);
  const dl = lin(f, 40, 52, 0, 1);
  return (
    <AbsoluteFill style={{ background: C.void, justifyContent: "center", alignItems: "center", gap: 56 }}>
      <div style={{ opacity: logo, transform: `scale(${0.96 + 0.04 * logo + f * 0.0004})`, display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
        <div style={{ background: "#fff", padding: "10px 40px" }}>
          <Img src={staticFile("a5_summit_logo.png")} style={{ height: 300, display: "block" }} />
        </div>
        <div style={{ fontFamily: F.mono, fontSize: 14, color: C.g4, letterSpacing: "0.2em" }}>TEMP: SUPPLIED RASTER · VECTOR LOGO PENDING</div>
      </div>
      <div style={{ overflow: "hidden" }}>
        <div style={{ fontFamily: F.display, fontWeight: 900, fontStretch: "66%", fontSize: 120, color: C.white, transform: `translateY(${(1 - st) * 105}%)`, lineHeight: 1 }}>
          {copy.ending.statement}
        </div>
      </div>
      <div style={{ fontFamily: F.mono, fontSize: 24, letterSpacing: "0.3em", color: C.paper, opacity: dl, marginTop: -30 }}>{copy.ending.dateline}</div>
    </AbsoluteFill>
  );
};

export const S8: React.FC = () => (
  <AbsoluteFill style={{ background: C.void }}>
    <Sequence durationInFrames={100} name="Wide room (fallback A2 pull-out)">
      <Fade outLen={18}>
        <Photo src="a2_next_gen_panel.jpg" from={still(1.4, 0, 60)} to={still(1.02)} />
        <Tag text="WIDE ROOM SHOT PENDING · FALLBACK A2" corner="tl" />
      </Fade>
    </Sequence>
    <Sequence from={110} durationInFrames={90} name="End card">
      <Fade outLen={13}>
        <EndCard />
      </Fade>
    </Sequence>
  </AbsoluteFill>
);
