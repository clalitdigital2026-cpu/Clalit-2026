// Prompt + parsing for the "✨ תמציא לי תשובות מצחיקות" feature. Shared by the artifact backend and Cloud Functions.

export type AiStyleKey = 'funny' | 'confusing' | 'professional' | 'mixed';

const STYLE_TEXT: Record<AiStyleKey, string> = {
  funny: 'מצחיקות, שנונות ומפתיעות – הומור של עובדי מערכות מידע ודיגיטל: טכנולוגיה, באגים, בירוקרטיה, ישיבות, מדפסות, קבוצות וואטסאפ, רפואה דיגיטלית. עדיין קשורות לנושא השאלה.',
  confusing: 'מבלבלות ואמינות – נשמעות נכונות לגמרי, מאותו תחום ובאותו סגנון וניסוח כמו התשובה הנכונה, אבל שגויות בבירור למי שמכיר את הנושא.',
  professional: 'מקצועיות ורציניות – מסיחים מתחום הטכנולוגיה והדיגיטל, באותו אורך ומבנה כמו התשובה הנכונה.',
  mixed: 'שילוב: שתיים מקצועיות ואמינות ואחת מצחיקה ושנונה.',
};

export function buildAiPrompt(p: {
  question: string; correct: string; difficulty: string; style: AiStyleKey; category?: string; count: number; avoid: string[];
}): string {
  const style = p.difficulty === 'hard' && p.style === 'funny' ? 'mixed' : p.style;
  return [
    'אתה כותב תשובות שגויות (מסיחים) לשעשועון טריוויה בשם "מי רוצה להיות דיגיטליונר?" בכנס של חטיבת מערכות מידע ודיגיטל בכללית.',
    `קטגוריה: ${p.category ?? 'כללי'}`,
    `רמת קושי: ${p.difficulty === 'easy' ? 'קל' : p.difficulty === 'medium' ? 'בינוני' : 'קשה'}`,
    `השאלה: ${p.question}`,
    `התשובה הנכונה: ${p.correct}`,
    '',
    `כתוב בדיוק ${p.count} תשובות שגויות בעברית. סגנון: ${STYLE_TEXT[style]}`,
    'כללים:',
    '- כל תשובה קצרה: עד 8 מילים, בלי נקודה בסוף.',
    '- אף תשובה לא נכונה בטעות, ואף תשובה לא זהה או קרובה מדי לתשובה הנכונה.',
    '- בלי תוכן פוגע, בלי לעג לחולים, למטופלים, לרופאים או לקבוצות אנשים.',
    p.difficulty === 'hard' ? '- זו שאלה קשה: המסיחים צריכים להיות אמינים כדי לשמור על האתגר.' : '',
    p.avoid.length ? `- אל תחזור על: ${p.avoid.map((a) => `"${a}"`).join(', ')}` : '',
    '',
    `החזר JSON בלבד בצורה: {"answers": ["...", "..."]} עם ${p.count} פריטים.`,
  ].filter(Boolean).join('\n');
}

export function parseAiAnswers(raw: unknown, count: number, correct: string): string[] {
  let obj: unknown = raw;
  if (typeof raw === 'string') {
    const m = raw.match(/\{[\s\S]*\}/);
    try { obj = JSON.parse(m ? m[0] : raw); } catch { obj = { answers: raw.split('\n') }; }
  }
  const arr = Array.isArray(obj) ? obj : (obj as { answers?: unknown })?.answers;
  if (!Array.isArray(arr)) throw new Error('תשובת ה-AI לא בפורמט הצפוי');
  const norm = (s: string) => s.replace(/\s+/g, ' ').trim().toLowerCase();
  const out: string[] = [];
  for (const a of arr) {
    if (typeof a !== 'string') continue;
    const t = a.replace(/^[\s\-*•\d.)]+/, '').replace(/[.。]+$/, '').trim().slice(0, 90);
    if (!t || norm(t) === norm(correct) || out.some((o) => norm(o) === norm(t))) continue;
    out.push(t);
  }
  if (!out.length) throw new Error('ה-AI לא החזיר תשובות שמישות');
  return out.slice(0, count);
}
