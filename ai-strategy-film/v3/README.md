# CLALIT AI 2026 | THE REVOLUTION IS HERE (גרסה 3)

סרט אסטרטגיית AI של חטיבת מערכות מידע ודיגיטל, לפי `סטוריבורד_חדש_27.pptx`.
גרסה 3.3 (תיקונים לפי משוב, ראו סעיף 0 בספר הקריאייטיב). 2:57 (177.1 שניות), ‏1920x1080, ‏30fps, ‏H.264, ‏AAC 320k, מיקס ב-‎-14 LUFS ו-‎-1 dBTP.

## תוצרים

| תוצר | נתיב |
|---|---|
| הסרט המלא | `out/v3/clalit_ai_2026_v3.mp4` |
| כתוביות עבריות | `out/v3/clalit_ai_2026_v3.he.srt` |
| קריינות בלבד | `public/v3/audio/film_vo.wav` (טייקים מקוריים: `public/v3/vo/`) |
| מוזיקה בלבד | `public/v3/audio/film_music.wav` (קבצי המקור: `public/v3/music/`) |
| אפקטים בלבד | `public/v3/audio/film_sfx.wav` (קבצי המקור: `public/v3/sfx/`) |
| מיקס סופי | `public/v3/audio/film_mix.wav` |
| קטעי Grok | `public/v3/grok/` (39 שוטים) |
| פרומפטים | וידאו: `v3/prompts/shots.json` (יומן: `v3/prompts/grok_log.jsonl`), קריינות: `v3/prompts/vo_prompts.md` |
| טקסטים על המסך (קובץ מרכזי) | `src/v3/text.ts` |
| זמני מילים ומבנה | `src/v3/film.json` (נוצר אוטומטית), `src/v3/timing.json` |
| ספר קריאייטיב, הערות הדק, רשימת שוטים | `v3/CREATIVE_BIBLE_v3.md` |
| קוד מקור | `src/v3/` (‏`Film3.tsx`, ‏`Body.tsx`, ‏`bodyKit.tsx`, ‏`kit.tsx`, ‏`POC1.tsx`, ‏`POC2.tsx`, ‏`worlds.tsx`), כלים ב-`tools/v3/` |

## כלים

| שכבה | כלי |
|---|---|
| וידאו קולנועי | xAI `grok-imagine-video-1.5`, ‏1080p. בלי טקסט, עברית או לוגו מ-Grok. |
| קריינות | ElevenLabs `eleven_v4`, הקול Nimrod (‏`ZiofZHcEBTn5sRySe5h8`). טייק אחד לכל סצנה, ניקוד להגייה (כְּלָלִית, לְאִיגּוּם, שמְיַעֲלוֹת). |
| מוזיקה | ElevenLabs Music v2.5 (‏`open_B`, ‏`body_A`, ‏`finale_A`), אינסטרומנטלי, 129.2 BPM. |
| אפקטים | ElevenLabs SFX (whoosh, glitch, impact, logo reveal). |
| גרפיקה ועריכה | Remotion 4, ‏React, ‏Canvas 2D. |
| לוגו | הקובץ המקורי בלבד. |

## רינדור מחדש

```bash
cd ai-strategy-film
npm install

# 1. אודיו: POC stems, ואז הסרט המלא (מיקס, סטמים, src/v3/film.json)
python3 tools/v3/build_poc_audio.py
python3 tools/v3/build_film.py
python3 tools/v3/make_srt.py

# 2. וידאו (בסביבה הזו צריך את דפדפן ה-headless המקומי ו-swangle)
npx remotion render src/index.ts V3-Film out/v3/clalit_ai_2026_v3.mp4 \
  --codec=h264 --crf=16 --audio-codec=aac --audio-bitrate=320k \
  [--browser-executable=<chrome-headless-shell> --gl=swangle]

# תצוגה מקדימה
npx remotion studio          # V3-Film, V3-POC1, V3-POC2 בתיקייה v3
COMP=V3-Film node tools/stills.mjs 50 90 140   # פריימי בדיקה ל-out/qa/
```

**שינוי טקסט על המסך:** עורכים את `src/v3/text.ts` ומרנדרים (שלב 2 בלבד). שורות שמסונכרנות לקריינות נמצאות ב-`src/v3/Body.tsx` ליד אינדקס המילה שלהן.

**שינוי קריינות:** מפיקים טייק חדש לסצנה (אותו קול ומודל), שומרים ב-`public/v3/vo/<scene>.mp3`, מעדכנים את חותמות הזמן ב-`public/v3/vo/words.json` (מתמלול), ומריצים את שלבים 1 ו-2. התמונה מתוזמנת לפי `film.json`, ולכן הכותרות זזות יחד עם הקריינות. מיקום כל משפט על המוזיקה נקבע בטבלה `PLACE` שב-`tools/v3/build_film.py`.

**החלפת שוט Grok:** עורכים את הפרומפט ב-`v3/prompts/shots.json` ומריצים:
```bash
GROK_SPEC=v3/prompts/shots.json GROK_OUT=public/v3/grok python3 tools/gen_grok.py <shot_id>
```

## כללים שנשמרו
- אין MRI או ציוד הדמיה. DGX בצד ולא במרכז הדיאגרמה. בדיוק שלושה עננים; נימבוס מופיע כהקשר בלבד.
- "בפיתוח" להזרמה בזמן אמת ולעיבוד טקסט חופשי; "בהטמעה" ל-Gemini Enterprise, ‏Microsoft Copilot, ‏Kiro ו-Antigravity.
- אין מספרים שלא מופיעים בדק. כל הגרפים והמסמכים סינתטיים ומסומנים "נתונים סינתטיים להמחשה". לא הועבר לכלים חיצוניים מידע רפואי או ארגוני אמיתי.
- שמות הכלים מוצגים עם סמלים מופשטים בלבד, בלי לוגו של היצרנים.
