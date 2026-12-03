# מאירים את החטיבה בסיפורים שלכם

סרטון Motion Graphics לחנוכה עבור חטיבת מערכות מידע ודיגיטל של כללית, להקרנה בלולאה על מסך הלובי.
נבנה ב-Remotion + React, ‏1920×1080, ‏30fps, כ-3:22 דקות, עברית מלאה ו-RTL, פונט Heebo (מקומי).

## הרצה מהירה

```bash
cd hanukkah-video
npm install
npm run dev          # Remotion Studio – תצוגה מקדימה, כולל קומפוזיציה נפרדת לכל סיפור (Stories/Story-01…15)
npm run render       # ייצוא MP4 עם מוזיקה  -> out/hanukkah-lights.mp4
npm run render:silent  # ייצוא MP4 ללא סאונד
```

> אם אין גישה לאינטרנט בזמן הרינדור, יש להוסיף `--browser-executable=<path-to-chrome>` לפקודה.

## עריכת תוכן / הוספת עובדים

כל התוכן נמצא בקובץ אחד: **`src/data/stories.ts`**

| שדה | משמעות |
| --- | --- |
| `name`, `role`, `title`, `text`, `extra` | שם, אגף/תפקיד, כותרת קריאייטיבית, טקסט (מערך שורות), שורה משלימה |
| `visual` | ההמחשה (ראו `src/visuals/index.ts`). לעובד חדש אפשר `"generic"` |
| `layout` | מיקום הטקסט: `right` · `left` · `bottom` · `top` · `card` |
| `transition` | המעבר לסצנה הבאה: `morph-spark` · `spot-drop` · `dreidel` · `light-wave` · `tunnel` · `zoom-through` · `whip` · `cube` · `word` · `burst` |
| `seconds` | (לא חובה) משך מותאם. אחרת מחושב לפי אורך הטקסט (9–13.5 שנ׳) |
| `gentle` | קצב רגוע יותר (משמש בסיפור של דוד שפיצר) |

טקסטי הפתיח והסיום נמצאים באותו קובץ (`copy`).

אחרי שינוי טקסטים/משכים, כדי לסנכרן מחדש את אפקטי הסאונד למעברים:

```bash
npm run soundtrack   # מחשב timeline.json ומייצר public/audio/soundtrack.mp3 (דורש python3 + numpy + ffmpeg)
```

## מבנה

```
src/
  data/stories.ts         תוכן (15 סיפורים + פתיח/סיום)
  timeline.ts             חישוב משכים, מעברים ואורך כולל
  Video.tsx               הקומפוזיציה הראשית (TransitionSeries)
  scenes/Intro.tsx        פתיח: נקודת אור, שובל, משיכת מצלמה, כותרת קינטית
  scenes/StoryScene.tsx   מעטפת סיפור: הגעת נקודת האור, מצלמה, טקסט, התפרקות לחלקיקים
  scenes/Finale.tsx       סיום: 15 נקודות אור → מילים → חנוכייה → ברכה ולוגו → זום ללהבה (לולאה)
  visuals/V01…V15         המחשה ייחודית לכל סיפור
  transitions/            10 מעברי אור מותאמים
  components/             רקע, טיפוגרפיה, דמויות, אובייקטים, הגדרות SVG
public/
  fonts/                  Heebo (עברית + לטינית) – מקומי
  brand/clalit-logo.png   הלוגו הרשמי שסופק
  audio/soundtrack.mp3    פסקול מקורי (סינתזה פרוצדורלית, ללא דגימות – ללא בעיית זכויות)
```

## לולאה

הפריים האחרון זהה לפריים הראשון (נקודת אור קטנה במרכז חלל כהה), והרקע מחושב כפונקציה מחזורית של אורך הסרטון – כך שההקרנה בלולאה רציפה ללא קפיצה.
