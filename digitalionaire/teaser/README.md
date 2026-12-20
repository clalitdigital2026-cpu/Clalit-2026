# טייזר למשחק (1024×1024, 24 שניות)

הסרטון המוכן: `../content/digitalionaire-teaser-1024.mp4`

בנייה מחדש:
```bash
cd digitalionaire/teaser
npm i @fontsource/rubik@5.1.0 @fontsource/heebo@5.1.0   # הפונטים של המשחק
cp ../src/assets/clalit-logo.png logo.png
python3 music.py music.wav                               # פסקול מקורי (סינתזה)
mkdir -p frames && node render.cjs "$PWD"                 # 720 פריימים (Playwright)
ffmpeg -framerate 30 -i frames/%04d.png -i music.wav -c:v libx264 -crf 17 -pix_fmt yuv420p \
  -movflags +faststart -c:a aac -b:a 192k -shortest ../content/digitalionaire-teaser-1024.mp4
```
כל האנימציה מוגדרת בפונקציה `renderAt(t)` בקובץ `teaser.html`, לפי זמן בשניות.
