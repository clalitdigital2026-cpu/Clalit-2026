/**
 * ==========================================================
 *  תוכן הסיפורים — קובץ הנתונים המרכזי של הסרטון
 * ==========================================================
 * כדי לערוך טקסט: שנו את השדות כאן בלבד.
 * כדי להוסיף עובד/ת: הוסיפו אובייקט חדש למערך.
 *   - visual: שם ההמחשה (ראו src/visuals/index.ts). אפשר להשתמש ב-"generic".
 *   - layout: מיקום הטקסט מול ההמחשה ("right" | "left" | "bottom" | "top" | "card").
 *   - transition: סוג המעבר אל הסצנה הבאה.
 *   - seconds: (לא חובה) משך מותאם אישית. אחרת מחושב לפי אורך הטקסט.
 *   - text: מערך של שורות/פסקאות. כל איבר מוצג בשורה חדשה.
 */

export type VisualKey =
  | 'bi-listen'
  | 'small-lights'
  | 'seat-score'
  | 'puzzle'
  | 'support-net'
  | 'ai-heart'
  | 'bridge'
  | 'stairs'
  | 'simplify'
  | 'tree'
  | 'spotlight'
  | 'summit'
  | 'maze'
  | 'round-table'
  | 'worlds'
  | 'generic';

export type LayoutKey = 'right' | 'left' | 'bottom' | 'top' | 'card';

export type TransitionKey =
  | 'morph-spark'
  | 'spot-drop'
  | 'dreidel'
  | 'light-wave'
  | 'tunnel'
  | 'zoom-through'
  | 'whip'
  | 'cube'
  | 'word'
  | 'burst';

export type Story = {
  id: number;
  name: string;
  role: string;
  title: string;
  text: string[];
  extra?: string;
  visual: VisualKey;
  layout: LayoutKey;
  transition: TransitionKey;
  /** מילה למעבר הטיפוגרפי (אם transition = "word") */
  transitionWord?: string;
  seconds?: number;
  /** קצב רגוע יותר (לסיפורים רגישים) */
  gentle?: boolean;
};

export const stories: Story[] = [
  {
    id: 1,
    name: 'ינאי ברדוש',
    role: 'דיגיטל ודאטה',
    title: 'תמיד יש מי שמקשיב',
    text: ['חברי לצוות תמיכת BI שמקשיבים לי בכל דבר, בעבודה וגם בחיים האישיים.'],
    visual: 'bi-listen',
    layout: 'right',
    transition: 'morph-spark',
  },
  {
    id: 2,
    name: 'גליה סינואני',
    role: 'משאבי מערכות ליבה',
    title: 'הדברים הקטנים מאירים בגדול',
    text: [
      'לא תמיד צריך לעשות דברים גדולים כדי להאיר. לפעמים מילה טובה, הקשבה, סבלנות ולב פתוח הם כל מה שצריך כדי לעשות את ההבדל.',
    ],
    visual: 'small-lights',
    layout: 'bottom',
    transition: 'spot-drop',
  },
  {
    id: 3,
    name: 'מיכל הדס',
    role: 'דיגיטל ודאטה',
    title: 'המציאות: 1, האפליקציה: 0',
    text: ['נקודת האור שלי: יש לי מקום לשבת בהגיעי למשרד.', 'לפי האפליקציה: אין לי מקום לשבת.', 'בינתיים, המציאות מובילה.'],
    visual: 'seat-score',
    layout: 'left',
    transition: 'dreidel',
  },
  {
    id: 4,
    name: 'אמיר בגון',
    role: 'משאבי מערכות ליבה',
    title: 'הכוח של הביחד',
    text: [
      'נקודת האור שלי היא הצוות. המקצועיות, שיתוף הפעולה והמוכנות לעזור ולתמוך אחד בשני, בהיבט האישי והמקצועי.',
    ],
    visual: 'puzzle',
    layout: 'right',
    transition: 'light-wave',
  },
  {
    id: 5,
    name: 'דוד שפיצר',
    role: 'פיתוח',
    title: 'כשמקום העבודה הופך למשענת',
    text: [
      'לאחר שאשתי עברה אירוע מוחי, קיבלתי במשך שמונה חודשים תמיכה מההנהלה ומאנשים רבים, שאפשרו לי להמשיך לעבוד לצד התמיכה באשתי ובשיקומה.',
    ],
    extra: 'בילינסון | רעות | בית לוינשטיין',
    visual: 'support-net',
    layout: 'card',
    transition: 'tunnel',
    gentle: true,
  },
  {
    id: 6,
    name: 'נטלי כהן',
    role: 'דיגיטל ודאטה',
    title: 'טכנולוגיה עם שליחות',
    text: [
      'נקודת האור שלי היא צוותי C-Pi. אנשים מקצועיים, יוזמים וחולמים, שרותמים את כוח ה-AI והטכנולוגיה כדי לשפר את הרפואה, למנוע מחלות ולהציל חיים.',
    ],
    visual: 'ai-heart',
    layout: 'left',
    transition: 'zoom-through',
  },
  {
    id: 7,
    name: 'גלית ויסקופר',
    role: 'משאבי מערכות ליבה',
    title: 'תמיד יש על מי להישען',
    text: ['מתן יורוביץ, המנהל הישיר שלי, וחן מולד, מנהלת מדור האחות, שמעניקים כתף, עצה ומנסים לסייע.'],
    visual: 'bridge',
    layout: 'top',
    transition: 'whip',
  },
  {
    id: 8,
    name: 'מירית אלימלך',
    role: 'מפתחת למידה דיגיטלית',
    title: 'כל יום הוא הזדמנות לצמוח',
    text: ['ההזדמנות לצמוח ולהתפתח ברמה האישית והמקצועית, ולרכוש מיומנויות חדשות בכל יום מחדש.'],
    visual: 'stairs',
    layout: 'right',
    transition: 'cube',
  },
  {
    id: 9,
    name: 'חן פז',
    role: 'מדריכה בסיירת ההדרכה',
    title: 'כשהטכנולוגיה עובדת בשבילנו',
    text: [
      'החיבור בין אנשים לטכנולוגיה והיכולת להפוך את הדיגיטל לכלי שמקל על הצוותים בשטח ומייעל את שגרת יומם.',
    ],
    visual: 'simplify',
    layout: 'left',
    transition: 'word',
    transitionWord: 'צומחים',
  },
  {
    id: 10,
    name: 'יהל קבלו',
    role: 'מדריכה בסיירת ההדרכה',
    title: 'לומדים, צומחים ומתקדמים',
    text: ['האנשים שאני עובדת איתם, הכלים והידע שאני רוכשת וההזדמנות להמשיך ללמוד, לצמוח ולהתפתח.'],
    visual: 'tree',
    layout: 'right',
    transition: 'spot-drop',
  },
  {
    id: 11,
    name: 'דנה מאיק',
    role: 'מדריכה בסיירת ההדרכה',
    title: 'כשנותנים לי מקום לזרוח',
    text: [
      'התחושה שרואים אותי ואת היכולות שלי. הגמישות, ההקשבה והתאמת הפרויקטים לחוזקות שלי מאפשרות לי להביא את עצמי לידי ביטוי.',
    ],
    visual: 'spotlight',
    layout: 'bottom',
    transition: 'burst',
  },
  {
    id: 12,
    name: 'נועה בן שחר',
    role: 'מדריכה בסיירת ההדרכה',
    title: 'אנשים שעושים את ההבדל',
    text: [
      'האנשים שעובדים איתי הופכים את שגרת העבודה לנעימה יותר, את האתגרים לקלים יותר ואת ההצלחות למשמעותיות יותר.',
    ],
    visual: 'summit',
    layout: 'left',
    transition: 'dreidel',
  },
  {
    id: 13,
    name: 'אדם קרני',
    role: 'מדריך בסיירת ההדרכה',
    title: 'הופכים את המורכב לפשוט',
    text: [
      'להפוך מערכת חדשה ומאיימת למשהו פשוט וברור. לראות את החיוך וההקלה של הצוותים ולדעת שאני העוגן שלהם עד שהם מרגישים בטוחים.',
    ],
    visual: 'maze',
    layout: 'right',
    transition: 'light-wave',
  },
  {
    id: 14,
    name: 'עדן ברינה',
    role: 'מנהלת פרויקטים',
    title: 'האנרגיה שבמפגש',
    text: ['המפגשים עם חברי הצוות, העבודה המשותפת, הפגישות והשיחות שתמיד מלוות באווירה טובה.'],
    visual: 'round-table',
    layout: 'top',
    transition: 'zoom-through',
  },
  {
    id: 15,
    name: 'רותם כרמי',
    role: 'מפתחת הדרכה',
    title: 'כל אדם הוא עולם',
    text: [
      'נקודת האור שלי הן השיחות עם האנשים בארוחות הצהריים. כל אחד עולם משלו. אני אוהבת להקשיב לאנשים ולדבר איתם.',
    ],
    visual: 'worlds',
    layout: 'card',
    transition: 'tunnel',
  },
];

/** טקסטים של הפתיח והסיום */
export const copy = {
  introTitle: ['מאירים את החטיבה', 'בסיפורים שלכם'],
  introSub: 'חטיבת מערכות מידע ודיגיטל | כללית',
  introLine: 'לכל אחד מאיתנו יש נקודת אור.',
  finaleWords: ['אנשים.', 'הקשבה.', 'שותפות.', 'צמיחה.', 'חדשנות.', 'שליחות.'],
  finaleHeadline: 'כי האור של החטיבה מתחיל באנשים שלה.',
  finaleGreeting: 'חג חנוכה שמח!',
  finaleSign: 'חטיבת מערכות מידע ודיגיטל של כללית',
};
