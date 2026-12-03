import React from 'react';
import {interpolate} from 'remotion';
import {Story, LayoutKey} from '../data/stories';
import {clamp, easeIn, easeOut, backOut} from '../lib/anim';
import {C, FONT} from '../theme';
import {OUTRO} from '../timeline';

type Props = {story: Story; f: number; d: number; layout: LayoutKey; startAt?: number};

const words = (s: string) => s.split(' ').filter(Boolean);

/** exit transform for an element with stagger index */
const exitStyle = (f: number, d: number, i: number): React.CSSProperties => {
  const t = interpolate(f, [d - OUTRO + i * 2, d - OUTRO + 14 + i * 2], [0, 1], {...clamp, easing: easeIn});
  if (t <= 0) return {};
  return {opacity: 1 - t, translate: `0px ${-40 * t}px`, filter: `blur(${(t * 10).toFixed(1)}px)`};
};

const Chip: React.FC<{text: string; f: number; at: number}> = ({text, f, at}) => {
  const t = interpolate(f, [at, at + 18], [0, 1], {...clamp, easing: easeOut});
  return (
    <div
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 16,
        padding: '10px 26px 10px 22px',
        borderRadius: 999,
        background: 'linear-gradient(90deg, rgba(0,185,155,0.22), rgba(7,93,135,0.28))',
        border: '1.5px solid rgba(0,185,155,0.65)',
        boxShadow: '0 0 30px rgba(0,185,155,0.25), inset 0 1px 0 rgba(255,255,255,0.25)',
        color: C.white,
        fontSize: 32,
        fontWeight: 500,
        letterSpacing: 0.5,
        opacity: t,
        translate: `${(1 - t) * 60}px 0px`,
        clipPath: `inset(0 0 0 ${(1 - t) * 100}%)`,
      }}
    >
      <span style={{width: 14, height: 14, borderRadius: 7, background: C.turq, boxShadow: `0 0 14px ${C.turq}, 0 0 4px #fff`}} />
      {text}
    </div>
  );
};

const Name: React.FC<{text: string; f: number; at: number; size: number}> = ({text, f, at, size}) => (
  <div style={{fontSize: size, fontWeight: 800, lineHeight: 1.05, color: C.white, letterSpacing: -1, textShadow: '0 6px 30px rgba(0,0,0,0.45)'}}>
    {words(text).map((w, i) => {
      const t = interpolate(f, [at + i * 5, at + i * 5 + 20], [0, 1], {...clamp, easing: easeOut});
      return (
        <React.Fragment key={i}>
          <span style={{display: 'inline-block', overflow: 'hidden', verticalAlign: 'bottom', paddingBottom: 8, marginBottom: -8}}>
            <span style={{display: 'inline-block', translate: `0px ${(1 - t) * 110}%`, opacity: Math.min(1, t * 2)}}>{w}</span>
          </span>{' '}
        </React.Fragment>
      );
    })}
  </div>
);

const Title: React.FC<{text: string; f: number; at: number; size: number}> = ({text, f, at, size}) => (
  <div style={{fontSize: size, fontWeight: 700, lineHeight: 1.18, marginTop: 14}}>
    {words(text).map((w, i) => {
      const t = interpolate(f, [at + i * 4, at + i * 4 + 22], [0, 1], {...clamp, easing: backOut});
      const shine = interpolate(f, [at + 20 + i * 3, at + 50 + i * 3], [120, -40], clamp);
      return (
        <React.Fragment key={i}>
          <span
            style={{
              display: 'inline-block',
              backgroundImage: `linear-gradient(100deg, ${C.gold} 0%, ${C.gold} ${shine - 18}%, #FFFDF5 ${shine}%, ${C.gold} ${shine + 18}%, #F2A93B 100%)`,
              WebkitBackgroundClip: 'text',
              backgroundClip: 'text',
              color: 'transparent',
              filter: `drop-shadow(0 0 16px rgba(255,196,92,0.45)) blur(${((1 - Math.min(1, t)) * 8).toFixed(1)}px)`,
              opacity: Math.min(1, t * 1.5),
              scale: `${0.6 + 0.4 * t}`,
              translate: `0px ${(1 - t) * 30}px`,
              padding: '0 2px',
            }}
          >
            {w}
          </span>{' '}
        </React.Fragment>
      );
    })}
  </div>
);

const Body: React.FC<{lines: string[]; f: number; at: number; size: number}> = ({lines, f, at, size}) => {
  let k = 0;
  return (
    <div style={{fontSize: size, fontWeight: 400, lineHeight: 1.48, color: 'rgba(255,244,218,0.96)'}}>
      {lines.map((line, li) => (
        <div key={li} style={{marginTop: li ? 10 : 0}}>
          {words(line).map((w, i) => {
            const idx = k++;
            const t = interpolate(f, [at + idx * 1.4, at + idx * 1.4 + 14], [0, 1], {...clamp, easing: easeOut});
            return (
              <React.Fragment key={i}>
                <span style={{display: 'inline-block', opacity: t, translate: `0px ${(1 - t) * 18}px`, filter: t < 1 ? `blur(${((1 - t) * 6).toFixed(1)}px)` : undefined}}>{w}</span>{' '}
              </React.Fragment>
            );
          })}
        </div>
      ))}
    </div>
  );
};

const glassPanel: React.CSSProperties = {
  background: 'linear-gradient(145deg, rgba(18,58,98,0.62), rgba(7,24,47,0.55))',
  border: '1.5px solid rgba(255,244,218,0.16)',
  boxShadow: '0 30px 80px rgba(0,0,0,0.45), inset 0 1px 0 rgba(255,255,255,0.18)',
  backdropFilter: 'blur(18px)',
  borderRadius: 32,
};

/** gold hairline that draws itself */
const Rule: React.FC<{f: number; at: number; width: number}> = ({f, at, width}) => {
  const t = interpolate(f, [at, at + 24], [0, 1], {...clamp, easing: easeOut});
  return (
    <div style={{height: 3, width: width * t, marginTop: 22, marginBottom: 22, background: `linear-gradient(270deg, ${C.gold}, rgba(255,196,92,0))`, borderRadius: 2, boxShadow: `0 0 12px ${C.gold}`}} />
  );
};

export const StoryText: React.FC<Props> = ({story, f, d, layout, startAt = 26}) => {
  const a = startAt;
  const gentle = story.gentle ? 1.25 : 1;
  const T = {chip: a, name: a + 6, title: a + 22 * gentle, rule: a + 30 * gentle, body: a + 40 * gentle, extra: a + 70 * gentle};
  const panelT = interpolate(f, [T.body - 10, T.body + 12], [0, 1], {...clamp, easing: easeOut});

  const extra = story.extra ? (
    <div
      style={{
        marginTop: 22,
        fontSize: 36,
        fontWeight: 500,
        color: C.gold,
        letterSpacing: 0.5,
        opacity: interpolate(f, [T.extra, T.extra + 20], [0, 1], clamp),
        translate: `0px ${interpolate(f, [T.extra, T.extra + 20], [16, 0], {...clamp, easing: easeOut})}px`,
      }}
    >
      {story.extra}
    </div>
  ) : null;

  const head = (nameSize: number, titleSize: number) => (
    <>
      <div style={exitStyle(f, d, 0)}>
        <Chip text={story.role} f={f} at={T.chip} />
      </div>
      <div style={{marginTop: 22, ...exitStyle(f, d, 1)}}>
        <Name text={story.name} f={f} at={T.name} size={nameSize} />
      </div>
      <div style={exitStyle(f, d, 2)}>
        <Title text={story.title} f={f} at={T.title} size={titleSize} />
      </div>
    </>
  );

  const panel = (children: React.ReactNode, pad = '30px 38px', extraStyle: React.CSSProperties = {}) => (
    <div
      style={{
        ...glassPanel,
        padding: pad,
        opacity: panelT,
        scale: `${0.96 + 0.04 * panelT}`,
        ...extraStyle,
        ...exitStyle(f, d, 3),
      }}
    >
      {children}
    </div>
  );

  const base: React.CSSProperties = {position: 'absolute', direction: 'rtl', fontFamily: FONT, textAlign: 'right'};

  if (layout === 'right' || layout === 'left') {
    return (
      <div style={{...base, top: 0, bottom: 0, width: 800, [layout === 'right' ? 'right' : 'left']: 110, display: 'flex', flexDirection: 'column', justifyContent: 'center'}}>
        {head(96, 60)}
        <Rule f={f} at={T.rule} width={260} />
        {panel(
          <>
            <Body lines={story.text} f={f} at={T.body} size={44} />
            {extra}
          </>,
        )}
      </div>
    );
  }

  if (layout === 'card') {
    return (
      <div style={{...base, top: 0, bottom: 0, right: 100, width: 760, display: 'flex', flexDirection: 'column', justifyContent: 'center'}}>
        <div
          style={{
            ...glassPanel,
            padding: '48px 50px 46px',
            borderRadius: 40,
            opacity: interpolate(f, [a - 8, a + 12], [0, 1], clamp),
            translate: `${interpolate(f, [a - 8, a + 20], [80, 0], {...clamp, easing: easeOut})}px 0px`,
            ...exitStyle(f, d, 0),
          }}
        >
          {head(88, 56)}
          <Rule f={f} at={T.rule} width={240} />
          <div style={{opacity: panelT}}>
            <Body lines={story.text} f={f} at={T.body} size={42} />
            {extra}
          </div>
        </div>
      </div>
    );
  }

  // bottom & top bands: two columns
  const band = (
    <div style={{display: 'flex', flexDirection: 'row', alignItems: 'center', gap: 60}}>
      <div style={{width: 760, flexShrink: 0}}>{head(88, 56)}</div>
      <div style={{width: 3, alignSelf: 'stretch', background: `linear-gradient(${C.gold}, rgba(255,196,92,0))`, opacity: interpolate(f, [T.rule, T.rule + 20], [0, 0.8], clamp)}} />
      <div style={{flex: 1}}>
        {panel(
          <>
            <Body lines={story.text} f={f} at={T.body} size={42} />
            {extra}
          </>,
          '28px 36px',
        )}
      </div>
    </div>
  );
  return <div style={{...base, left: 100, right: 100, ...(layout === 'bottom' ? {bottom: 60} : {top: 64})}}>{band}</div>;
};
