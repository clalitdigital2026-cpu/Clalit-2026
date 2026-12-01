import React from "react";
import { AbsoluteFill, Sequence, useCurrentFrame } from "remotion";
import { C, M } from "../lib/brand";
import { ease, lin } from "../lib/anim";
import content from "../content.json";
import { Bar, Chip, Page, PhotoCard, Rise, T } from "../system/Kit";
import { IconCalendar, IconPin } from "../system/Diagrams";

const E = content.event;

/** Phase A: the event identity, centred. */
const Identity: React.FC = () => {
  const f = useCurrentFrame();
  const exit = ease(f, 84, 96);
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", transform: `translateY(${-70 * exit}px)`, opacity: 1 - exit }}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
        <Bar at={0} w={220} h={14} style={{ marginBottom: 26 }} />
        <Rise at={4} dist={80}>
          <div style={{ ...T.mega, fontSize: 220, color: C.ink }}>{E.name1}</div>
        </Rise>
        <Rise at={9} dist={80}>
          <div style={{ ...T.mega, fontSize: 220, color: C.red }}>{E.name2}</div>
        </Rise>
        <div style={{ display: "flex", gap: 18, marginTop: 40 }}>
          <Chip at={24} dark text={E.city} size={30} />
          <Chip at={30} icon={<IconCalendar at={32} />} text={E.date} size={30} />
          <Chip at={36} icon={<IconPin at={38} />} text={E.venue} size={30} />
        </div>
      </div>
    </AbsoluteFill>
  );
};

/** Phase B: what the summit was — intro line, agenda, real photos. */
const Overview: React.FC = () => {
  const f = useCurrentFrame();
  const hi = Math.floor(lin(f, 60, 110, 0, 5));
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: M, top: 160, width: 760, display: "flex", flexDirection: "column", gap: 18 }}>
        <Rise at={0}>
          <div style={{ ...T.label, fontSize: 20, color: C.red }}>
            {E.city} · {E.date}
          </div>
        </Rise>
        <Rise at={3}>
          <div style={{ ...T.head, fontSize: 64, color: C.ink, maxWidth: 740 }}>{E.intro}</div>
        </Rise>
        <Bar at={14} w={120} style={{ marginTop: 18 }} />
        <Rise at={18}>
          <div style={{ ...T.label, fontSize: 18, color: C.g4 }}>{E.agendaLabel}</div>
        </Rise>
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {content.chapters.map((c, i) => (
            <Rise key={c.n} at={22 + i * 5}>
              <div style={{ display: "flex", alignItems: "baseline", gap: 18, borderBottom: `2px solid ${C.g2}`, paddingBottom: 8 }}>
                <div style={{ ...T.head, fontSize: 34, color: i < hi ? C.red : C.g3, width: 52 }}>{c.n}</div>
                <div style={{ ...T.body, fontWeight: 600, fontSize: 30, color: C.ink }}>{c.title}</div>
              </div>
            </Rise>
          ))}
        </div>
      </div>
      <div style={{ position: "absolute", left: 960, top: 165 }}>
        <PhotoCard at={8} src="a2_next_gen_panel.jpg" w={840} h={440} caption="On stage · The Next Generation of Jewish Leadership" />
      </div>
      <div style={{ position: "absolute", left: 960, top: 690 }}>
        <PhotoCard at={16} src="a4_table_flags.jpg" w={460} h={290} offset="none" />
      </div>
      <div style={{ position: "absolute", left: 1460, top: 680 }}>
        <PhotoCard at={22} src="a1_times_square_mic.jpg" w={340} h={300} pos="50% 40%" offset="tl" />
      </div>
    </AbsoluteFill>
  );
};

export const Opening: React.FC = () => (
  <Page chapter={0}>
    <Sequence durationInFrames={100} layout="none" name="Identity">
      <Identity />
    </Sequence>
    <Sequence from={90} layout="none" name="Overview">
      <Overview />
    </Sequence>
  </Page>
);
