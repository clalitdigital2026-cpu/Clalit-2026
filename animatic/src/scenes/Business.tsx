import React from "react";
import { AbsoluteFill, Sequence, useCurrentFrame } from "remotion";
import { C, M, W } from "../lib/brand";
import { ease, inOut } from "../lib/anim";
import content from "../content.json";
import { ChapterHead, Page, PhotoCard, Pop, Rise, Speaker, T } from "../system/Kit";
import { CountryShape, Face, FlowArrow, Icon, Mono } from "../system/Extras";
import { ISO } from "../graphics/geo";

const B = content.business;
const ID = content.identity;
const NG = content.nextgen;
const PP = content.people as Record<string, { name: string; role: string; photo: string }>;

const Strauss: React.FC = () => {
  const P = PP.strauss;
  return (
    <AbsoluteFill>
      <ChapterHead n="05" title={content.chapters[4].title} at={2} size={70} />
      <div style={{ position: "absolute", right: M, top: 140 }}>
        <Speaker at={16} name={P.name} role={P.role} photo={P.photo} size={170} />
      </div>
      <div style={{ position: "absolute", left: M, top: 360 }}>
        <Rise at={28}>
          <div style={{ ...T.mega, fontSize: 80, color: C.ink }}>{B.headline}</div>
        </Rise>
      </div>
      <Pop at={40} style={{ position: "absolute", left: M, top: 490, width: 860 }}>
        <div style={{ background: C.ink, color: C.white, padding: "34px 40px 36px", position: "relative" }}>
          <div style={{ ...T.mega, fontSize: 150, color: C.red, position: "absolute", top: -34, left: 26, lineHeight: 1 }}>“</div>
          <div style={{ ...T.body, fontWeight: 600, fontSize: 42, lineHeight: 1.22, marginTop: 30 }}>{B.quote}</div>
          <Mono size={16} color={C.g3} style={{ marginTop: 22 }}>Ofra Strauss at the summit</Mono>
        </div>
      </Pop>
      <div style={{ position: "absolute", left: 1080, top: 500, display: "flex", flexDirection: "column", gap: 26 }}>
        {B.topics.map((t, i) => (
          <div key={t.title} style={{ display: "flex", alignItems: "center", gap: 24 }}>
            <Pop at={70 + i * 12}>
              <div style={{ width: 104, height: 104, background: C.g1, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <Icon name={t.icon} at={74 + i * 12} size={72} />
              </div>
            </Pop>
            <div>
              <Rise at={74 + i * 12}>
                <div style={{ ...T.head, fontSize: 38, textTransform: "uppercase" }}>{t.title}</div>
              </Rise>
              <Rise at={77 + i * 12}>
                <div style={{ ...T.body, fontSize: 24, color: C.g4, maxWidth: 560 }}>{t.line}</div>
              </Rise>
            </div>
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};

const Kaploun: React.FC = () => {
  const P = PP.kaploun;
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: M, top: 170 }}>
        <Rise at={4}>
          <Mono size={20} color={C.red}>05 · Identity</Mono>
        </Rise>
        <Rise at={8}>
          <div style={{ ...T.mega, fontSize: 96, color: C.ink, marginTop: 10 }}>{ID.headline}</div>
        </Rise>
      </div>
      <div style={{ position: "absolute", left: M, top: 420 }}>
        <Speaker at={16} name={P.name} role={P.role} photo={P.photo} size={300} roleWidth={900} />
      </div>
      <div style={{ position: "absolute", left: M, top: 790, display: "flex", alignItems: "flex-start", gap: 26 }}>
        <Pop at={40}>
          <Icon name="shield" at={42} size={84} />
        </Pop>
        <Rise at={44}>
          <div style={{ ...T.body, fontWeight: 600, fontSize: 38, lineHeight: 1.25, maxWidth: 1400, color: C.ink }}>{ID.line}</div>
        </Rise>
      </div>
    </AbsoluteFill>
  );
};

const NextGen: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: M, top: 150 }}>
        <Rise at={4}>
          <Mono size={20} color={C.red}>05 · The next generation</Mono>
        </Rise>
        <Rise at={8}>
          <div style={{ ...T.mega, fontSize: 84, color: C.ink, marginTop: 10 }}>{NG.headline}</div>
        </Rise>
      </div>
      {/* flow: people → programs → Israel */}
      <div style={{ position: "absolute", left: M, top: 350, display: "flex", alignItems: "center", gap: 24 }}>
        <Pop at={20}>
          <div style={{ width: 300, height: 220, border: `3px solid ${C.ink}`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 10 }}>
            <div style={{ display: "flex" }}>
              {[0, 1, 2].map((k) => (
                <Icon key={k} name="people" at={22 + k * 3} size={70} />
              ))}
            </div>
            <div style={{ ...T.head, fontSize: 32, textTransform: "uppercase", textAlign: "center" }}>{NG.from}</div>
          </div>
        </Pop>
        <FlowArrow w={110} at={34} />
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          {NG.paths.map((pth, i) => {
            const P = PP[pth.who];
            return (
              <Pop key={pth.org} at={40 + i * 8}>
                <div style={{ width: 560, display: "flex", alignItems: "center", gap: 18, background: C.g1, padding: "12px 18px", borderLeft: `8px solid ${C.red}` }}>
                  <Face src={P.photo} size={76} at={44 + i * 8} />
                  <div>
                    <div style={{ ...T.head, fontSize: 36, textTransform: "uppercase" }}>{pth.org}</div>
                    <div style={{ ...T.body, fontSize: 19, color: C.g4 }}>
                      {P.name} · {P.role}
                    </div>
                  </div>
                </div>
              </Pop>
            );
          })}
        </div>
        <FlowArrow w={110} at={60} color={C.red} />
        <Pop at={66}>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
            <CountryShape id={ISO.israel} w={90} h={190} at={66} fill={C.red} />
            <div style={{ ...T.head, fontSize: 34, color: C.red }}>{NG.to}</div>
          </div>
        </Pop>
      </div>
      <div style={{ position: "absolute", left: W - M - 720, top: 640, opacity: ease(f, 80, 90) }}>
        <PhotoCard at={84} src="a2_next_gen_panel.jpg" w={700} h={330} pos="50% 70%" caption={NG.photoCaption} />
      </div>
      <div style={{ position: "absolute", left: M, top: 680, width: 880, display: "flex", flexDirection: "column", gap: 10 }}>
        <Rise at={92}>
          <Mono size={16} color={C.g4}>On stage</Mono>
        </Rise>
        <Rise at={95}>
          <div style={{ ...T.body, fontSize: 26, fontWeight: 600, lineHeight: 1.35 }}>Gidi Mark · Jacqueline Korren · Leah Aguirre</div>
        </Rise>
        <Rise at={98}>
          <div style={{ ...T.body, fontSize: 22, color: C.g4 }}>Moderator: Adi Nirman, Israel Hayom</div>
        </Rise>
      </div>
    </AbsoluteFill>
  );
};

const Push3: React.FC<{ a: number; b: number; children: [React.ReactNode, React.ReactNode, React.ReactNode] }> = ({ a, b, children }) => {
  const f = useCurrentFrame();
  const p1 = ease(f, a, a + 15, 0, 1, inOut);
  const p2 = ease(f, b, b + 15, 0, 1, inOut);
  const x = -W * (p1 + p2);
  return (
    <>
      {p1 < 1 ? <AbsoluteFill style={{ transform: `translateX(${x}px)` }}>{children[0]}</AbsoluteFill> : null}
      {p1 > 0 && p2 < 1 ? <AbsoluteFill style={{ transform: `translateX(${x + W}px)` }}>{children[1]}</AbsoluteFill> : null}
      {p2 > 0 ? <AbsoluteFill style={{ transform: `translateX(${x + 2 * W}px)` }}>{children[2]}</AbsoluteFill> : null}
    </>
  );
};

export const BUSINESS_CUTS = { kaploun: 165, nextgen: 300 };

export const Business: React.FC = () => (
  <Page chapter={5}>
    <Push3 a={BUSINESS_CUTS.kaploun} b={BUSINESS_CUTS.nextgen}>
      <Strauss />
      <Sequence from={BUSINESS_CUTS.kaploun} layout="none">
        <Kaploun />
      </Sequence>
      <Sequence from={BUSINESS_CUTS.nextgen} layout="none">
        <NextGen />
      </Sequence>
    </Push3>
  </Page>
);
