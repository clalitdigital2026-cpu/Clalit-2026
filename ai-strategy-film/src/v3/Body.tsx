/* v3 body: scenes S2-S7a (film time 15.35 -> 152.55). All times are absolute film seconds; narration
 * times come from film.json (written by tools/v3/build_film.py), so a re-cut of the audio re-times the picture.
 * Status language follows the deck: real-time pipeline + free-text NLP = "בפיתוח" (in development),
 * Gemini / Copilot / Kiro / Antigravity = "בהטמעה" (in rollout); the AI Factory and the clouds are existing. */
import React from 'react';
import {AbsoluteFill, Sequence} from 'remotion';
import {FPS, ease, mix, ramp} from '../cues';
import film from './film.json';
import {Clip, GlitchTitle, Line, NeuralSphere, Scrim, Slam, StreamAccent, WhiteFlash, useT} from './kit';
import {TXT} from './text';
import {CapabilityWorld} from './worlds';
import {Badge, CloudDiagram, DarkBg, DocToInsight, Exploded, Label, Lanes, LayerStack, Pillars, Pipeline, Prediction, ToolPair, ToolReveal, VisitSummary} from './bodyKit';

type Sc = keyof typeof film.words;
const W = (sc: Sc, i: number) => film.words[sc][i].s;
const E = (sc: Sc, i: number) => film.words[sc][i].e;

const Win: React.FC<{a: number; b: number; children: React.ReactNode}> = ({a, b, children}) => (
	<Sequence from={Math.round(a * FPS)} durationInFrames={Math.max(1, Math.round((b - a) * FPS))} layout="none">
		{children}
	</Sequence>
);

const CARDS = TXT.pillars.cards;
const V = TXT.value;

/** v3.3: pull the camera back out of the last world onto the three pillars */
const PullBack: React.FC<{a: number; children: React.ReactNode}> = ({a, children}) => {
	const t = useT();
	const k = ramp(t, a, a + 0.7, ease);
	return <AbsoluteFill style={{transform: `scale(${mix(2.2, 1, k)})`, filter: `blur(${((1 - k) * 12).toFixed(2)}px)`}}>{children}</AbsoluteFill>;
};

const S2: React.FC = () => {
	const ig = [W('s2', 9), W('s2', 10), W('s2', 11)];
	const fa = film.words.fillA.map((x) => x.s); // bridging narration: the deck's capability cards
	return (
		<>
			{/* "כדי להוביל ב-AI" over the stream */}
			<StreamAccent tin={15.35} tout={18.0} path={[[2000, 300], [1300, 700], [700, 350], [-80, 640]]} seed={11} />
			<StreamAccent tin={15.6} tout={18.0} path={[[-80, 820], [600, 500], [1300, 900], [2000, 600]]} seed={12} />
			<Line words={['כדי', 'להוביל', 'ב-AI']} times={[W('s2', 0), W('s2', 1), W('s2', 2)]} tout={W('s2', 6) - 0.12} size={150} accent={['AI']} />
			{/* "שלוש יכולות עיקריות" */}
			<Slam tin={W('s2', 6) - 0.05} tout={ig[0] - 0.1} y={430} lines={[{text: '3', size: 360, accent: ['3']}]} />
			<Line words={['יכולות', 'עיקריות']} times={[W('s2', 7), W('s2', 8)]} tout={ig[0] - 0.1} size={96} weight={300} y={720} />
			{/* the three capabilities as objects, then (v3.3) the camera dives into each one: its own colour world,
			    one card + micro-animation per item the narrator names; then it pulls back out to the focus pair */}
			<Pillars tin={ig[0] - 0.15} tout={fa[0] - 0.35} ignite={ig} keys={[{t: 0, focus: -1}, {t: fa[0] - 1.45, focus: 0}]} dive={{t: fa[0] - 0.35, idx: 0}} />
			<CapabilityWorld idx={0} tin={fa[0] - 0.4} tout={fa[9] - 0.45} items={[{t: fa[2]}, {t: fa[5]}, {t: fa[6]}]} />
			<CapabilityWorld idx={1} tin={fa[9] - 0.45} tout={fa[19] - 0.45} items={[{t: fa[11], badge: true}, {t: fa[15]}, {t: fa[17], badge: true}]} synthetic />
			<CapabilityWorld idx={2} tin={fa[19] - 0.45} tout={fa[26] - 0.45} items={[{t: fa[20]}, {t: fa[22]}, {t: fa[23]}]} />
			<PullBack a={fa[26] - 0.45}>
				<Pillars tin={fa[26] - 0.45} tout={41.95} ignite={[fa[26] - 1.5, fa[26] - 1.5, fa[26] - 1.5]} keys={[{t: 0, focus: -1}]} focusPair={[fa[26], 41.95]} />
			</PullBack>
			{/* "אז מאיפה מתחילים?" */}
			<Clip src="f2_engineer" from={41.95} to={W('s3', 3)} startAt={0.5} rate={1.0} zoom={[1.02, 1.14]} enter="whip" />
			<Win a={W('s3', 0) - 0.3} b={W('s3', 3)}>
				<Scrim amount={0.6} />
			</Win>
			<Line words={['אז', 'מאיפה', 'מתחילים?']} times={[W('s3', 0), W('s3', 1), W('s3', 2)]} tout={W('s3', 3) - 0.02} size={130} />
		</>
	);
};

const S3: React.FC = () => {
	const fb = film.words.fillB.map((x) => x.s);
	const hit = W('s3', 3); // "מהתשתית." on the b29 hit (calmer take)
	const af = W('s3', 6); // "ה-AI Factory" on the big b33.5 hit
	return (
		<>
			<Clip src="f2_dive" from={hit} to={af} startAt={0.2} rate={1.15} zoom={[1.0, 1.25]} enter="flash" exit="zoomThrough" punch={0.12} />
			<Slam tin={hit} tout={hit + 1.6} lines={[{text: 'מהתשתית', size: 210, accent: ['מהתשתית']}]} />
			<Clip src="f3_reveal" from={af} to={W('s3', 10) + 0.0} startAt={0.3} rate={1.0} zoom={[1.0, 1.12]} enter="flash" punch={0.12} />
			<Win a={af} b={W('s3', 10)}>
				<Scrim amount={0.55} />
			</Win>
			<Slam tin={af + 0.05} tout={W('s3', 10) - 0.05} lines={[{text: 'AI FACTORY', size: 200, accent: ['AI'], ltr: true}, {text: 'של כללית', size: 110, weight: 300}]} />
			<Clip src="f3_flythrough" from={W('s3', 10)} to={W('s3', 15) - 0.05} startAt={0} rate={0.95} zoom={[1.02, 1.12]} enter="whip" />
			<Win a={W('s3', 10)} b={W('s3', 15) - 0.05}>
				<Scrim where="bottom" amount={0.75} />
			</Win>
			<Line words={['סביבת', 'מחשוב', 'עוצמתית']} times={[W('s3', 10), W('s3', 11), W('s3', 12)]} tout={W('s3', 15) - 0.08} size={96} y={890} accent={['עוצמתית']} />
			<Clip src="f3_gpu" from={W('s3', 15) - 0.05} to={W('s3', 18) - 0.05} startAt={0.6} rate={1.0} zoom={[1.08, 1.18]} enter="glitch" />
			<Label tin={W('s3', 15)} tout={W('s3', 18) - 0.1} eyebrow={TXT.infra.factory} title={TXT.infra.dgxLabel} x={130} y={820} size={70} />
			<Clip src="f3_fiber" from={W('s3', 18) - 0.05} to={W('s3', 22) - 0.25} startAt={0.4} rate={1.2} zoom={[1.02, 1.15]} enter="whip" />
			<Win a={W('s3', 18) - 0.05} b={W('s3', 22) - 0.25}>
				<Scrim amount={0.7} />
			</Win>
			<Line words={['לצד', 'תשתיות', 'ענן', 'ציבורי']} times={[W('s3', 18), W('s3', 19), W('s3', 20), W('s3', 21)]} tout={W('s3', 22) - 0.3} size={104} accent={['ענן']} />
			{/* architecture: DGX on the side, exactly three clouds; Nimbus is context, not a fourth cloud */}
			<Clip src="f3_clouds" from={W('s3', 22) - 0.25} to={fb[6] - 0.3} startAt={0.3} rate={0.65} zoom={[1.0, 1.1]} dim={0.45} blur={2} enter="fade" />
			{/* "בנוסף, אנחנו מחוברים לנימבוס, הענן הממשלתי": the Nimbus label lands on the word */}
			<CloudDiagram tin={W('s3', 22) - 0.25} tout={fb[6] - 0.3} cloudT={[W('s3', 22), W('s3', 23), W('s3', 24)]} nimbusT={fb[3] - 0.15} />
			{/* "יחד, התשתית שלנו משלבת פלטפורמות AI מתקדמות, עוצמת עיבוד ייעודית, וענן": layers named as they are spoken */}
			<Exploded tin={fb[6] - 0.3} tout={E('fillB', 16) + 0.6} labelT={[fb[10] - 0.1, fb[13] - 0.1, fb[16] - 0.1]} />
			<WhiteFlash at={fb[6] - 0.3} dur={0.2} peak={0.5} />
			{/* back to the three capabilities: 01 done, camera travels to 02 */}
			{/* v3.2: held longer (client: too short to read) -> 01 ✓, then the camera glides to 02 on "בואו נדבר על היכולת השנייה" */}
			<Pillars tin={E('fillB', 16) + 0.55} tout={W('s4', 5) - 0.05} ignite={[60.0, 60.1, 60.2]} keys={[{t: 0, focus: 0}, {t: W('s4', 0) - 0.35, focus: 1}]} done={[E('fillB', 16) + 1.0, 99999, 99999]} />
			<Line words={['היכולת', 'השנייה']} times={[W('s4', 3), W('s4', 4)]} tout={W('s4', 5) - 0.08} size={84} weight={300} y={150} />
		</>
	);
};

const S4: React.FC = () => (
	<>
		{/* "הדאטה." on the b59.5 hit */}
		<Clip src="f4_lake" from={W('s4', 5) - 0.05} to={78.9} startAt={0.5} rate={1.0} zoom={[1.04, 1.16]} enter="flash" punch={0.12} />
		<Win a={W('s4', 5) - 0.05} b={78.9}>
			<Scrim amount={0.5} />
		</Win>
		<Slam tin={W('s4', 5) - 0.02} tout={W('s4', 10) - 0.1} lines={[{text: 'הדאטה', size: 240, accent: ['הדאטה']}]} />
		<Line words={['הנכס', 'המשמעותי', 'ביותר']} times={[W('s4', 10), W('s4', 11), W('s4', 12)]} tout={78.85} size={120} accent={['המשמעותי']} />
		<Clip src="f4_analyst" from={78.9} to={82.1} startAt={0.6} rate={1.0} zoom={[1.03, 1.12]} grade="bright" enter="whip" />
		<Win a={78.9} b={82.1}>
			<Scrim where="bottom" amount={0.7} />
		</Win>
		<Line words={['תובנות', 'בעלות', 'ערך']} times={[W('s4', 16), W('s4', 17), W('s4', 18)]} tout={82.05} size={100} y={880} accent={['ערך']} />
		{/* in development */}
		<Pipeline tin={82.1} tout={85.9} />
		<Clip src="f4_paper" from={85.9} to={88.9} startAt={0.8} rate={1.0} zoom={[1.03, 1.12]} grade="bright" enter="whip" />
		<Win a={85.9} b={88.9}>
			<Scrim where="bottom" amount={0.75} />
		</Win>
		<Label tin={86.0} tout={88.85} eyebrow={TXT.data.eyebrow} title={TXT.data.nlp} x={130} y={800} size={68} />
		<Badge tin={86.0} tout={88.85} text={TXT.status.inDev} x={130} y={720} />
		<DocToInsight tin={88.9} tout={W('fillC', 0) - 0.05} />
		{/* "ולמדעני הנתונים, אנו מפתחים סביבות מחקר ופיתוח מאובטחות, לפיתוח מהיר של פתרונות קליניים" */}
		<Clip src="f4_research" from={W('fillC', 0) - 0.05} to={W('fillC', 13) - 0.1} startAt={0.3} rate={0.95} zoom={[1.02, 1.12]} grade="bright" enter="whip" />
		<Win a={W('fillC', 0) - 0.05} b={W('fillC', 13) - 0.1}>
			<Scrim where="bottom" amount={0.7} />
		</Win>
		<Label tin={W('fillC', 4)} tout={W('fillC', 13) - 0.15} eyebrow={TXT.data.eyebrow} title={TXT.data.research} sub={TXT.data.researchSub} x={130} y={760} size={70} />
		<Badge tin={W('fillC', 4)} tout={W('fillC', 13) - 0.15} text={TXT.status.inDev} x={130} y={680} />
		{/* "והכל, תוך שמירה על תקני אבטחה ופרטיות מחמירים" */}
		<Clip src="p1_dc" from={W('fillC', 13) - 0.1} to={E('fillC', 20) + 0.35} startAt={0.4} rate={0.6} zoom={[1.0, 1.1]} dim={0.35} enter="fade" exit="zoomThrough" />
		<Label tin={W('fillC', 14)} tout={E('fillC', 20) + 0.3} eyebrow={TXT.data.eyebrow} title={TXT.data.security} x={0} y={470} size={80} align="center" />
		<NeuralSphere tin={E('fillC', 20) + 0.25} tout={W('s5', 5) - 0.05} z0={-1600} z1={-750} />
	</>
);

const S5: React.FC = () => {
	const s3 = W('s5', 0);
	return (
		<>
			<Slam tin={s3 - 0.02} tout={W('s5', 5) - 0.1} y={540} lines={[{text: '03', size: 150, weight: 300}, {text: 'מודלי שפה', size: 200, accent: ['שפה']}]} />
			<LayerStack tin={W('s5', 5) - 0.05} tout={W('s5', 9) - 0.05} />
			<Prediction tin={W('s5', 9) - 0.05} tout={111.2} />
			<Clip src="f5_ward" from={111.2} to={112.95} startAt={0.4} rate={1.1} zoom={[1.03, 1.12]} grade="bright" enter="whip" />
			<Win a={111.2} b={112.95}>
				<Scrim where="bottom" amount={0.6} />
			</Win>
			<Line words={['לתובנות']} times={[W('s5', 15)]} tout={112.9} size={110} y={900} accent={['לתובנות']} />
			<Clip src="f5_typing" from={112.95} to={114.35} startAt={0.3} rate={1.1} zoom={[1.03, 1.1]} grade="warm" enter="cut" />
			<VisitSummary tin={114.35} tout={116.95} />
			<Clip src="f5_callcenter" from={116.95} to={W('s6', 0) - 0.05} startAt={0.2} rate={1.0} zoom={[1.03, 1.12]} grade="bright" enter="whip" />
			<Win a={116.95} b={W('s6', 0) - 0.05}>
				<Scrim where="bottom" amount={0.7} />
			</Win>
			<Line words={['שירות', 'טוב', 'יותר']} times={[W('s5', 28), W('s5', 29), W('s5', 30)]} tout={W('s5', 31) + 1.2} size={110} y={880} accent={['טוב']} />
		</>
	);
};

const S6: React.FC = () => (
	<>
		<Clip src="f6_office" from={W('s6', 0) - 0.05} to={W('s6', 4) + 0.2} startAt={0.4} rate={1.1} zoom={[1.02, 1.12]} grade="bright" enter="glitch" />
		<Win a={W('s6', 0) - 0.05} b={W('s6', 4) + 0.2}>
			<Scrim amount={0.55} />
		</Win>
		<Line words={['ומה', 'עם', 'עובדי', 'כללית?']} times={[W('s6', 0), W('s6', 1), W('s6', 2), W('s6', 3)]} tout={W('s6', 4) + 0.15} size={124} accent={['כללית']} />
		<Clip src="f6_meeting" from={W('s6', 4) + 0.2} to={W('s6', 9) - 0.05} startAt={0.6} rate={1.0} zoom={[1.03, 1.12]} grade="bright" enter="whip" />
		<Lanes tin={W('s6', 9) - 0.05} tout={W('s6', 18) - 0.05} split={W('s6', 16)} />
		<Line words={['כלי', 'AI', 'למגוון', 'פתרונות']} times={[W('s6', 14), W('s6', 15), W('s6', 16), W('s6', 17)]} tout={W('s6', 18) - 0.1} size={120} y={340} accent={['AI']} />
		<Line words={['התחלנו', 'להטמיע']} times={[W('s6', 10), W('s6', 11)]} tout={W('s6', 14) - 0.1} size={110} y={340} weight={300} />
		<Badge tin={W('s6', 11)} tout={W('s6', 18) - 0.1} text={TXT.status.rollout} x={830} y={460} color="#00A651" />
		<Clip src="f6_colleagues" from={W('s6', 18) - 0.05} to={W('s6', 23) - 0.05} startAt={0.2} rate={1.0} zoom={[1.03, 1.1]} grade="bright" enter="whip" />
		<Win a={W('s6', 18) - 0.05} b={W('s6', 23) - 0.05}>
			<Scrim where="bottom" amount={0.7} />
		</Win>
		<Line words={['לעבודה', 'השוטפת']} times={[W('s6', 18), W('s6', 19)]} tout={W('s6', 23) - 0.1} size={104} y={880} />
		<ToolReveal tin={W('s6', 23) - 0.05} tout={W('s6', 25) - 0.05} name={TXT.tools.office[0]} kind={0} lane={TXT.tools.lanes[0]} />
		<ToolReveal tin={W('s6', 25) - 0.05} tout={W('s6', 27) - 0.05} name={TXT.tools.office[1]} kind={1} lane={TXT.tools.lanes[0]} />
		<ToolPair tin={W('s6', 27) - 0.05} tout={W('s6', 32) - 0.05} names={[TXT.tools.office[0], TXT.tools.office[1]]} kinds={[0, 1]} lane={TXT.tools.lanes[0]} caption={TXT.tools.officeCaption} />
		{/* f6_devs: only the first ~1.6 s (later frames show stray lettering) */}
		<Clip src="f6_devs" from={W('s6', 32) - 0.05} to={W('s6', 37) - 0.05} startAt={0} rate={0.95} zoom={[1.04, 1.12]} enter="flash" />
		<Win a={W('s6', 32) - 0.05} b={W('s6', 37) - 0.05}>
			<Scrim where="bottom" amount={0.7} />
		</Win>
		<Line words={['לצוותי', 'הפיתוח']} times={[W('s6', 32), W('s6', 33)]} tout={W('s6', 37) - 0.1} size={110} y={880} accent={['הפיתוח']} />
		<ToolReveal tin={W('s6', 37) - 0.05} tout={W('s6', 39) - 0.05} name={TXT.tools.dev[0]} kind={2} lane={TXT.tools.lanes[1]} />
		<ToolReveal tin={W('s6', 39) - 0.05} tout={W('s6', 40) - 0.05} name={TXT.tools.dev[1]} kind={3} lane={TXT.tools.lanes[1]} />
		<ToolPair tin={W('s6', 40) - 0.05} tout={W('s7a', 0) - 0.4} names={[TXT.tools.dev[0], TXT.tools.dev[1]]} kinds={[2, 3]} lane={TXT.tools.lanes[1]} caption={TXT.tools.devCaption} />
	</>
);

const S7a: React.FC = () => {
	const q = W('s7a', 0);
	return (
		<>
			<StreamAccent tin={q - 0.5} tout={W('s7a', 6)} path={[[2000, 540], [1300, 300], [600, 800], [-80, 540]]} seed={21} />
			<GlitchTitle tin={q - 0.05} tout={W('s7a', 6) - 0.1} text="אז מה כל זה נותן לנו?" accent={['נותן']} size={150} />
			<Clip src="f7_walk" from={W('s7a', 6) - 0.1} to={W('s7a', 9) - 0.1} startAt={0.5} rate={1.0} zoom={[1.03, 1.12]} grade="bright" enter="flash" />
			<Win a={W('s7a', 6) - 0.1} b={W('s7a', 9) - 0.1}>
				<Scrim where="bottom" amount={0.7} />
			</Win>
			<Label tin={W('s7a', 6) - 0.05} tout={W('s7a', 9) - 0.15} eyebrow={V[0].eyebrow} title={V[0].title} x={0} y={730} size={104} align="center" eyebrowSize={46} />
			<Clip src="f7_team_calm" from={W('s7a', 9) - 0.1} to={W('s7a', 13) - 0.1} startAt={0.6} rate={1.0} zoom={[1.06, 1.14]} grade="bright" enter="whip" />
			<Win a={W('s7a', 9) - 0.1} b={W('s7a', 13) - 0.1}>
				<Scrim where="bottom" amount={0.7} />
			</Win>
			<Label tin={W('s7a', 9) - 0.05} tout={W('s7a', 13) - 0.15} eyebrow={V[1].eyebrow} title={V[1].title} x={0} y={730} size={104} align="center" eyebrowSize={46} />
			<Clip src="f7_doctor_time" from={W('s7a', 13) - 0.1} to={film.poc2} startAt={0.4} rate={0.95} zoom={[1.03, 1.12]} grade="warm" enter="flash" />
			<Win a={W('s7a', 13) - 0.1} b={film.poc2}>
				<Scrim where="bottom" amount={0.7} />
			</Win>
			<Label tin={W('s7a', 13) - 0.05} tout={film.poc2 - 0.1} eyebrow={V[2].eyebrow} title={V[2].title} x={0} y={730} size={104} align="center" eyebrowSize={46} />
		</>
	);
};

export const Body: React.FC = () => {
	const t = useT();
	if (t < film.body - 0.05 || t > film.poc2 + 0.05) return null;
	return (
		<AbsoluteFill>
			<DarkBg tin={film.body} tout={film.poc2} />
			<S2 />
			<S3 />
			<S4 />
			<S5 />
			<S6 />
			<S7a />
		</AbsoluteFill>
	);
};
export {E};
