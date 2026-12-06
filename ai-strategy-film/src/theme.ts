import {staticFile, continueRender, delayRender} from 'remotion';
import content from '../content.json';

export const C = {
	green: content.brand.green, // sampled from the official logo
	cyan: content.brand.cyan, // sampled from the official logo
	navy: content.brand.deepNavy,
	dark: content.brand.darkBlue,
	electric: content.brand.electricCyan,
	ice: content.brand.iceWhite,
	glow: 'rgba(0, 200, 240, 0.55)',
	greenGlow: 'rgba(0, 166, 81, 0.6)',
};

export const FONT = `'Heebo', 'Assistant', sans-serif`;

const weights = [300, 400, 500, 700, 800, 900];
let loaded = false;
export const loadFonts = () => {
	if (loaded || typeof document === 'undefined') return;
	loaded = true;
	const handle = delayRender('fonts');
	const faces: FontFace[] = [];
	for (const w of weights) {
		for (const sub of ['hebrew', 'latin']) {
			faces.push(
				new FontFace('Heebo', `url(${staticFile(`fonts/heebo-${sub}-${w}-normal.woff2`)}) format('woff2')`, {
					weight: String(w),
					unicodeRange: sub === 'hebrew' ? 'U+0590-05FF, U+200C-2010, U+20AA, U+25CC, U+FB1D-FB4F' : 'U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+2000-206F, U+2074, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD',
				}),
			);
		}
	}
	Promise.all(faces.map((f) => f.load().then((ff) => document.fonts.add(ff))))
		.then(() => continueRender(handle))
		.catch((e) => {
			console.error(e);
			continueRender(handle);
		});
};

export const content_ = content;
