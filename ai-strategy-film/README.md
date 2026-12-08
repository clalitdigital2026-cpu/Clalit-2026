# סרטון אסטרטגיית AI | כללית, חטיבת מערכות מידע ודיגיטל 2026

> **הגרסה העדכנית היא גרסה 3** (CLALIT AI 2026 | THE REVOLUTION IS HERE): ראו `v3/README.md`. המסמך שלהלן מתאר את גרסה 2.

סרטון של 180 שניות, 1920x1080, 30fps, H.264, עם קריינות בעברית, מוזיקה מקורית ואפקטים.
הסרטון בנוי משלוש שכבות: וידאו קולנועי שיוצר ב-Grok, גרפיקה בקוד (Remotion/React/Canvas) וסאונד שנבנה בקוד.

## תוצרים

| תוצר | נתיב |
|---|---|
| הסרטון המלא | `out/clalit_ai_strategy_2026.mp4` |
| קריינות בלבד | `out/stems/voiceover.wav` |
| מוזיקה בלבד | `out/stems/music.wav`, `out/stems/music_only.mp3` |
| אפקטים בלבד | `out/stems/sfx.wav` |
| מיקס סופי | `public/audio/mix.wav` (‎-14 LUFS, ‎-1 dBTP) |
| כתוביות עבריות | `out/subtitles_he.srt` |
| קובץ הגדרות מרכזי | `content.json` |
| טיימליין מפורט | `docs/TIMELINE.md` (נוצר אוטומטית), `src/timeline.json` |
| ספר קריאייטיב ורשימת שוטים | `docs/CREATIVE_BIBLE.md` |
| כל הפרומפטים | `prompts/PROMPTS.md`, `prompts/shots.json`, יומן בקשות `prompts/grok_log.jsonl` |
| קטעי Grok | `public/grok/*.mp4` (31 שוטים), טייקים שנפסלו ב-`public/grok/_rejected/` |
| קוד מקור | `src/` (סצנות ב-`src/scenes/S1..S7.tsx`), כלים ב-`tools/` |

## דוח כלים (מה נעשה בפועל)

| רכיב | כלי | הערות |
|---|---|---|
| וידאו קולנועי | xAI `grok-imagine-video-1.5`, ‏1080p | 31 שוטים. Grok לא התבקש ליצור טקסט, לוגו או עברית. 3 טייקים נפסלו ויוצרו מחדש בגלל שילוט או לוגו מזויף שה-AI המציא. |
| קריינות | ElevenLabs `eleven_v4`, הקול Nimrod (Warm and Confident), עברית ישראלית | קול ישראלי מקורי מספריית ElevenLabs (מסלול Starter, עם רישיון מסחרי), ללא שכפול קול הקריין מהרפרנס. הוקלט טייק אחד לכל סצנה, כדי שהאינטונציה תזרום, ופוצל לשורות לפי חותמות הזמן של המילים (`tools/import_vo_elevenlabs.py`, ‏`public/vo/elevenlabs_scenes/`). כל שורה נבדקה בתמלול (xAI STT). תיקוני הגייה בניקוד: "וּבִקְלָלִית" (כ' דגושה של שם המותג), "וְעַד", "מְיַעֲלִים", "מְנַבֵּאֶת" (בסצנה 7 נלקח טייק 2). |
| קריינות קודמת | xAI TTS, הקול `helios` | הוחלפה בעקבות משוב על מבטא זר. הסקריפט `tools/gen_vo.py` (‏`npm run vo-xai`) נשמר. |
| מוזיקה ואפקטים | סינתזה בקוד (`tools/make_audio.py`, numpy/scipy) | אפקטים בגרסה 2: בלי צפצופים סינתטיים; תנועות אוויר רכות, swells של הדהוד הפוך, פסנתר. פסקול מקורי (110 BPM, ‏D minor שעובר ל-F major באנושי), עם דאקינג לקריינות ואפקטים שמסונכרנים למילים. לא נעשה שימוש במוזיקה מספרייה או במודל מוזיקה. |
| גרפיקה | Remotion 4 + React + Canvas 2D (הטלת 3D בקוד) | בחרתי ב-Canvas 2D ולא ב-Three.js/WebGL כדי לקבל רינדור יציב ודטרמיניסטי ב-headless. |
| לוגו | הקובץ המקורי בלבד | `public/brand/clalit-logo-transparent.png`: הקובץ המקורי בהגדלת Lanczos ×4 עם הסרת רקע לבן. לא נוצר מחדש ב-AI. אנימציית החלקיקים נדגמת מצורת הלוגו ומתחלפת בלוגו המקורי. |

**מגבלות שכדאי לדעת:**
- הרזולוציה היא 1080p ולא 4K, כי Grok מייצר עד 1080p, והגדלה מלאכותית ל-4K לא הייתה מוסיפה פרטים אמיתיים. הגרפיקה בקוד יכולה להיות מרונדרת ב-4K (`--scale=2`), אבל שכבות הווידאו יישארו 1080p במקור.
- כל הנתונים במסך (גרפים, סיכום ביקור, עומסים) סינתטיים ומסומנים "נתונים סינתטיים להמחשה". לא נוספו מספרים או הישגים שאינם בבריף.
- הכלים Gemini Enterprise ו-Microsoft Copilot מוצגים בשמם ועם אייקון מופשט בלבד. לא נעשה שימוש בלוגו של היצרנים.

## הרצה ורינדור מחדש

דרישות: Node 18+, ‏Python 3.10+ (numpy, scipy), ‏ffmpeg, וגישה ל-xAI API (משתנה `XAI_API_KEY`) רק אם מייצרים מחדש וידאו או קריינות.

```bash
npm install
npm run render          # רינדור מלא -> out/clalit_ai_strategy_2026.mp4
npm run studio          # תצוגה מקדימה ועריכה ב-Remotion Studio
npm run qa-stills -- 12.5 95 178   # פריימים לבדיקה -> out/qa/
```

### שינוי טקסטים, תזמונים או קריינות

כל הטקסטים נמצאים ב-`content.json`: משפטי הקריינות (`vo[].text`, עם `say` אופציונלי לניקוד הגייה), טקסטים על המסך (`onScreen`), אורך סצנה (`durationSeconds`) והשהיות (`pauseAfter`, ‏`leadIn`).

אחרי שינוי מריצים את השרשרת לפי הסדר:

```bash
# קריינות: מפיקים את טייק הסצנה ב-ElevenLabs (קול Nimrod, ‏eleven_v4), שומרים כ-public/vo/elevenlabs_scenes/<scene>.mp3
# ומעדכנים את נקודות הפיצול ב-splits.json לפי חותמות הזמן של המילים
npm run vo        # מפצל לשורות, בודק כל שורה בתמלול, כותב vo_manifest.json
npm run timeline  # מחשב מחדש את src/timeline.json, את ה-SRT ואת docs/TIMELINE.md
npm run audio     # בונה מחדש מוזיקה, אפקטים ומיקס, מעוגנים לתזמוני המילים החדשים
npm run render
```

כל אנימציה וכל אפקט קול מעוגנים למילה מדוברת ב-`src/timeline.json`, ולכן שינוי בקריינות מזיז את כל הסצנה באופן אוטומטי.

### החלפת שוט Grok

עורכים את הפרומפט ב-`prompts/shots.json`, מוחקים או מעבירים את הקובץ הקיים ב-`public/grok/`, ואז מריצים:

```bash
npm run grok -- s5_er      # רק השוטים שצוינו (או בלי ארגומנט: כל מה שחסר)
npm run prompts-doc        # מעדכן את prompts/PROMPTS.md
```

## מבנה הקוד

```
content.json            קובץ הגדרות מרכזי: טקסטים, קריינות, צבעי מותג, אורך סצנות
src/Film.tsx            הרכבת 7 הסצנות עם מעברים חופפים, וינייט, גריין ואודיו
src/cues.ts             עיגון לטיימליין: RW(scene, line, wordIdx) = זמן מילה מדוברת
src/scenes/S1..S7.tsx   הסצנות
src/components/         Shot (וידאו + גריידינג + מעברים), Type (טיפוגרפיה קינטית RTL),
                        EnergyStream (מוטיב זרם האנרגיה), Canvas (חלקיקים ו-3D), Overlays
tools/                  gen_vo, gen_grok, build_timeline, make_audio, make_prompts_doc, stills
```
