import React, { useEffect, useState } from "react";
import { continueRender, delayRender } from "remotion";
import "@fontsource-variable/archivo/wdth.css";
import "@fontsource/ibm-plex-mono/500.css";
import "@fontsource/ibm-plex-sans/500.css";
import "@fontsource/ibm-plex-sans/600.css";

export const FontGate: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [h] = useState(() => delayRender("fonts"));
  useEffect(() => {
    Promise.all([
      document.fonts.load('900 100px "Archivo Variable"'),
      document.fonts.load('500 20px "IBM Plex Mono"'),
      document.fonts.load('500 20px "IBM Plex Sans"'),
      document.fonts.load('600 20px "IBM Plex Sans"'),
    ]).then(() => continueRender(h));
  }, [h]);
  return <>{children}</>;
};
