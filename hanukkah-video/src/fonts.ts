import {loadFont} from '@remotion/fonts';
import {staticFile} from 'remotion';

const weights = ['300', '400', '500', '700', '800', '900'];

export const fontsLoaded = Promise.all(
  weights.flatMap((w) => [
    loadFont({family: 'HeeboHe', url: staticFile(`fonts/heebo-hebrew-${w}-normal.woff2`), weight: w}),
    loadFont({family: 'HeeboLat', url: staticFile(`fonts/heebo-latin-${w}-normal.woff2`), weight: w}),
  ]),
);
