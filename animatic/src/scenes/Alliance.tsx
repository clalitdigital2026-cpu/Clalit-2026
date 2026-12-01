import React from "react";
import { useCurrentFrame } from "remotion";
import { C, M, W } from "../lib/brand";
import { ease, lin } from "../lib/anim";
import content from "../content.json";
import { ChapterHead, Note, Page, Rise, Speaker, T } from "../system/Kit";
import { CountryShape, Mono } from "../system/Extras";
import { ISO } from "../graphics/geo";

const A = content.alliance;
const P = content.people.adelson;

/** The bridge: Israel and the US joined by a line that stays fixed while leaders and governments pass beneath it. */
const Bridge: React.FC = () => {
  const f = useCurrentFrame();
  const line = ease(f, 90, 112);
  const x0 = 440;
  const x1 = W - M - 660;
  const pulse = ((f - 112) % 60) / 60;
  const px = f > 112 ? x0 + (x1 - x0) * (pulse < 0.5 ? pulse * 2 : 2 - pulse * 2) : -100;
  const beltO = lin(f, 140, 155);
  return (
    <div style={{ position: "absolute", left: 0, top: 540, width: W, height: 460 }}>
      <div style={{ position: "absolute", left: M + 40, top: 20 }}>
        <CountryShape id={ISO.israel} w={150} h={330} at={70} fill={C.red} />
        <Mono size={20} color={C.ink} style={{ marginTop: 10, opacity: lin(f, 80, 90) }}>{A.il}</Mono>
      </div>
      <div style={{ position: "absolute", right: M, top: 60 }}>
        <CountryShape id={ISO.usa} w={600} h={290} at={76} fill={C.ink} usa />
        <Mono size={20} color={C.ink} style={{ marginTop: 10, textAlign: "right", opacity: lin(f, 86, 96) }}>{A.us}</Mono>
      </div>
      <div style={{ position: "absolute", left: x0, top: 180, width: (x1 - x0) * line, height: 10, background: C.red }} />
      <div style={{ position: "absolute", left: px - 11, top: 174, width: 22, height: 22, borderRadius: "50%", background: C.white, border: `5px solid ${C.red}` }} />
      <Mono size={18} color={C.red} style={{ position: "absolute", left: x0 + (x1 - x0) / 2 - 140, top: 136, width: 280, textAlign: "center", opacity: lin(f, 112, 122) }}>
        The alliance
      </Mono>
      <div style={{ position: "absolute", left: x0, top: 230, width: x1 - x0, height: 70, overflow: "hidden", opacity: beltO, WebkitMaskImage: "linear-gradient(90deg, transparent, black 15%, black 85%, transparent)", maskImage: "linear-gradient(90deg, transparent, black 15%, black 85%, transparent)" }}>
        <div style={{ position: "absolute", top: 10, left: 0, display: "flex", gap: 40, transform: `translateX(${x1 - x0 - (f - 140) * 4.2}px)` }}>
          {[...A.passing, ...A.passing].map((t, i) => (
            <div key={i} style={{ ...T.label, fontSize: 18, padding: "10px 16px", border: `2px solid ${C.g3}`, color: C.g4, whiteSpace: "nowrap" }}>
              {t}
            </div>
          ))}
        </div>
      </div>
      <Mono size={15} color={C.g3} style={{ position: "absolute", left: x0, top: 320, opacity: beltO }}>
        Leaders and governments change. The line stays.
      </Mono>
    </div>
  );
};

export const Alliance: React.FC = () => (
  <Page chapter={1}>
    <ChapterHead n="01" title={content.chapters[0].title} at={2} size={84} />
    <div style={{ position: "absolute", right: M, top: 140 }}>
      <Speaker at={18} name={P.name} role={P.role} photo={P.photo} size={170} roleWidth={560} />
    </div>
    <div style={{ position: "absolute", left: M, top: 370, display: "flex", flexDirection: "column", gap: 16 }}>
      <Rise at={34}>
        <div style={{ ...T.mega, fontSize: 84, color: C.ink }}>{A.headline}</div>
      </Rise>
      <Rise at={44}>
        <div style={{ ...T.body, fontSize: 32, color: C.g4, maxWidth: 1250 }}>{A.line}</div>
      </Rise>
    </div>
    <Bridge />
    <Note text={`${A.tag} · Outlines not to scale`} at={60} />
  </Page>
);
