/**
 * CTO Innovation Gallery: central content file.
 *
 * All product text lives here, separate from the design code.
 * To add a chapter: push another object into a product's `chapters` array.
 * To add a picture: drop the file in src/assets/products/<folder>/ and
 * reference it by "<folder>/<file name without extension>" (see media.ts).
 * To add a video: put the mp4 in src/assets/products/<folder>/ and set
 * `video: '<folder>/<name>'` on a chapter whose visual is 'video'.
 */

export type VisualKey =
  | 'nexus'
  | 'gateway'
  | 'gateway-agents'
  | 'agents'
  | 'cloud'
  | 'identity'
  | 'xray'
  | 'xray-interactive'
  | 'video'
  | 'pending'
  | 'orbit'
  | 'cure-card'
  | 'cure-intro'
  | 'cure-gaze'
  | 'cure-stats'
  | 'cure-journey'
  | 'neteera-card'
  | 'neteera-contactless'
  | 'neteera-tech'
  | 'neteera-healthgate'
  | 'neteera-flow'
  | 'starlink-card'
  | 'starlink-sky'
  | 'starlink-where'
  | 'starlink-photos'
  | 'starlink-voices'
  | 'zen-card'
  | 'zen-chat'
  | 'zen-record'
  | 'zen-tasks'
  | 'md-card'
  | 'md-board'
  | 'md-numbers'
  | 'md-vectors'
  | 'md-table';

export interface Chapter {
  id: string;
  /** Short label in the chapter bar */
  label: string;
  title: string;
  body?: string;
  points?: string[];
  visual: VisualKey;
  /** 'split' = text beside visual, 'wide' = compact text above a full width visual */
  layout?: 'split' | 'wide';
  /** Source line / disclaimer shown under the visual */
  note?: string;
  /** For visual 'video': media key of the video file */
  video?: string;
}

export interface Product {
  id: string;
  name: string;
  /** Small kicker above the name */
  kicker: string;
  /** One sentence for the gallery card */
  tagline: string;
  accent: string;
  accent2: string;
  /** Grid area name on the home bento grid */
  area: string;
  size: 'feature' | 'wide' | 'single';
  cardVisual: VisualKey;
  pending?: boolean;
  /** Architects assigned to the project, shown on the card and the product page */
  architect?: string | string[];
  chapters: Chapter[];
}

export const comingSoon = (name: string): Chapter[] => [
  {
    id: 'soon',
    label: 'בקרוב',
    title: 'התוכן בהכנה',
    body: `החומרים על ${name} יתווספו לגלריה בהמשך.`,
    visual: 'pending',
  },
];

export const products: Product[] = [
  {
    id: 'nexus',
    architect: 'אבירז שמואלוף',
    name: 'Nexus',
    kicker: 'דאטה בזמן אמת ו-EDA',
    tagline: 'שוברים את איי המידע: הזרמת נתונים בזמן אמת בין הקהילה, בתי החולים והדיגיטל',
    accent: '#38d6ff',
    accent2: '#6fe04c',
    area: 'nexus',
    size: 'feature',
    cardVisual: 'nexus',
    chapters: [
      {
        id: 'overview',
        label: 'סקירה',
        title: 'שוברים את איי המידע',
        body: 'הזרמת נתונים בזמן אמת בין הקהילה, בתי החולים והדיגיטל, בלי להעמיס על קליקס וקמיליון.',
        points: ['הזרמת נתונים בזמן אמת', 'Event-Driven Architecture', 'חיבור הקהילה, בתי החולים והדיגיטל', 'בלי להעמיס על קליקס וקמיליון'],
        visual: 'nexus',
      },
      {
        id: 'video',
        label: 'סרטון המוצר',
        title: 'Nexus בפעולה',
        body: 'סרטון ההשקה של Nexus.',
        visual: 'video',
        video: 'nexus/video',
        layout: 'wide',
      },
    ],
  },
  {
    id: 'ai-gateway',
    name: 'Enterprise AI & AI Gateway',
    kicker: 'כביש סלול ל-AI',
    tagline: 'שער אחד ומאובטח לכל המודלים והסוכנים, עם Zero-PII, בקרת עלויות והרשאות',
    accent: '#8b9bff',
    accent2: '#38d6ff',
    area: 'ai',
    size: 'wide',
    cardVisual: 'gateway',
    chapters: [
      {
        id: 'overview',
        label: 'סקירה',
        title: 'כביש סלול ומאובטח ל-AI בכללית',
        body: 'חיבור לכל המודלים דרך שער אחד, עם הגנת פרטיות מלאה ובקרת עלויות.',
        points: ['שער אחד לכל המודלים', 'הגנת פרטיות Zero-PII', 'בקרת עלויות', 'ניהול הרשאות'],
        visual: 'gateway',
      },
      {
        id: 'agents',
        label: 'סוכני AI',
        title: 'גישה מאובטחת לסוכני AI',
        body: 'ניהול גישה של סוכנים דרך שער אחד, באופן מאובטח, לארגון ומחוצה לו.',
        points: ['גישה מאובטחת לארגון ומחוצה לו', 'פרטיות Zero-PII', 'בקרת עלויות והרשאות'],
        visual: 'gateway-agents',
      },
      {
        id: 'video',
        label: 'סרטון',
        title: 'שני סוכנים, בקשה אחת',
        body: 'הדגמה: סוכן חיצוני וסוכן של כללית משוחחים ביניהם בפרוטוקול A2A ומטפלים בבקשה אחת של המשתמש.',
        layout: 'wide',
        visual: 'video',
        video: 'ai-gateway/video',
      },
    ],
  },
  {
    id: 'agentic',
    name: 'Agentic Architecture',
    kicker: 'Amazon Quick',
    tagline: 'סוכני AI שמאיצים פרויקטים',
    accent: '#2de2c4',
    accent2: '#8b9bff',
    area: 'agent',
    size: 'single',
    cardVisual: 'agents',
    chapters: [
      {
        id: 'overview',
        label: 'סקירה',
        title: 'סוכני AI שמאיצים פרויקטים',
        body: 'הנגשת הידע והסטנדרטים של ה-CTO לאגפים, באמצעות סוכני AI.',
        points: ['סקירת פערים אוטומטית', 'שרטוטי ארכיטקטורה', 'ניתוב למסלול ירוק'],
        visual: 'agents',
      },
    ],
  },
  {
    id: 'multicloud',
    name: 'Multi-Cloud',
    kicker: 'ענן היברידי',
    tagline: 'ענן היברידי וגמישות תשתיתית',
    accent: '#5aa9ff',
    accent2: '#2de2c4',
    area: 'cloud',
    size: 'single',
    cardVisual: 'cloud',
    chapters: [
      {
        id: 'overview',
        label: 'סקירה',
        title: 'ענן היברידי וגמישות תשתיתית',
        body: 'הרצת שירותים בענן ובאתרים המקומיים, ללא תלות בספק יחיד.',
        points: ['ענן ואתרים מקומיים', 'ללא Vendor Lock-in', 'סביבות Landing Zones מוכנות מראש לצוותים'],
        visual: 'cloud',
      },
    ],
  },
  {
    id: 'identity',
    architect: ['אודי שטרנפלד', 'אביטל ינאי'],
    name: 'Identity Modernization',
    kicker: 'אסטרטגיית זהויות',
    tagline: 'זהות אחת חכמה ומאובטחת לכל עובד, מערכת וסוכן AI',
    accent: '#6fe04c',
    accent2: '#38d6ff',
    area: 'cure',
    size: 'feature',
    cardVisual: 'identity',
    chapters: [
      {
        id: 'overview',
        label: 'סקירה',
        title: 'זהות אחת חכמה ומאובטחת',
        body: 'זהות אחת לכל עובד, מערכת וסוכן AI. פחות סיסמאות וחיכוך למשתמש, עם דגש על הגנה מפני פריצות.',
        points: ['עובדים, מערכות וסוכני AI', 'פחות סיסמאות וחיכוך', 'הגנה מפני פריצות'],
        visual: 'identity',
      },
    ],
  },
  {
    id: 'xray',
    architect: 'עופר בר',
    name: 'תמונת רנטגן ארגונית',
    kicker: 'מפת מערכות ותלויות',
    tagline: 'מפת Waze חיה של כל המערכות והתשתיות בכללית',
    accent: '#9be7ff',
    accent2: '#ffb547',
    area: 'xray',
    size: 'single',
    cardVisual: 'xray',
    chapters: [
      {
        id: 'overview',
        label: 'סקירה',
        title: 'מפת Waze חיה של כללית',
        body: 'מפה חיה של כל המערכות והתשתיות בכללית.',
        points: ['מניעת תקלות שרשרת', 'זיהוי מערכות מתיישנות', 'צמצום כפילויות באמצעות רציונליזציה'],
        visual: 'xray',
      },
      {
        id: 'try',
        label: 'התנסות',
        title: 'איך נראית תקלת שרשרת?',
        body: 'לחצו על מערכת במפה כדי לראות אילו מערכות תלויות בה.',
        points: ['המחשה בלבד, אינה מפת המערכות האמיתית'],
        visual: 'xray-interactive',
      },
    ],
  },
  {
    id: 'curesight',
    architect: 'עופר בר',
    name: 'CureSight',
    kicker: 'טיפול דיגיטלי בעין עצלה',
    tagline: 'טיפול ביתי בעין עצלה באמצעות צפייה בתכני וידאו ומעקב אחר תנועות העיניים',
    accent: '#4be3a0',
    accent2: '#38d6ff',
    area: 'ident',
    size: 'single',
    cardVisual: 'cure-card',
    chapters: [
      {
        id: 'intro',
        label: 'להכיר את CureSight',
        title: 'טיפול בעין עצלה, מול המסך בבית',
        body: 'טיפול דו-עיני בעין עצלה: הילד צופה בתכני וידאו בבית, והמערכת עוקבת אחר תנועות העיניים. הטיפול נועד לעודד התמדה.',
        points: ['טיפול דו-עיני', 'צפייה בתכני וידאו בבית', 'מעקב אחר תנועות העיניים'],
        visual: 'cure-intro',
      },
      {
        id: 'how',
        label: 'איך זה עובד?',
        title: 'שתי עיניים, תמונה אחת',
        body: 'המערכת עוקבת אחר המבט ומטשטשת בזמן אמת את מרכז התמונה המוצגת לעין החזקה, כדי לעודד את המוח להשתמש בעין העצלה.',
        points: ['הזיזו את העכבר על התמונה', 'אזור הטשטוש נע עם המבט'],
        visual: 'cure-gaze',
      },
      {
        id: 'results',
        label: 'התוצאות מדברות',
        title: 'התוצאות מדברות',
        body: 'נתוני מחקר שהוצגו במצגת המוצר.',
        visual: 'cure-stats',
        layout: 'wide',
        note: 'מקור: מצגת CureSight של היצרן (NovaSight), מרץ 2024. נתוני מחקר, אינם תוצאות הטמעה בכללית.',
      },
      {
        id: 'journey',
        label: 'מסע המטופל',
        title: 'מהמרפאה אל הבית',
        body: 'מסלול הטיפול לפי מודל השירות שהוצג במצגת המוצר.',
        visual: 'cure-journey',
        layout: 'wide',
        note: 'מקור: מצגת CureSight, מרץ 2024.',
      },
    ],
  },
  {
    id: 'neteera',
    architect: 'עופר בר',
    name: 'Neteera',
    kicker: 'ניטור מטופלים ללא מגע',
    tagline: 'ניטור דופק ונשימה ללא מגע, ללא מצלמה וללא חיבור למוניטור',
    accent: '#3cf0d8',
    accent2: '#5aa9ff',
    area: 'neteera',
    size: 'feature',
    cardVisual: 'neteera-card',
    chapters: [
      {
        id: 'contactless',
        label: 'ניטור ללא מגע',
        title: 'ניטור בלי להתחבר למוניטור',
        body: 'פתרון לניטור מטופלים הזקוקים למעקב מתמשך, ללא צורך בחיבור פיזי למוניטור.',
        points: ['ללא מגע', 'ללא מצלמה', 'ללא חיישנים המחוברים לגוף', 'מדידת דופק ונשימה'],
        visual: 'neteera-contactless',
      },
      {
        id: 'tech',
        label: 'הטכנולוגיה',
        title: 'חיישן קטן, תנועות זעירות',
        body: 'החיישן מזהה תנועות זעירות של בית החזה, הנובעות מפעילות הלב והריאות.',
        visual: 'neteera-tech',
        layout: 'wide',
        note: 'מקור: Neteera Platform Technical Overview.',
      },
      {
        id: 'healthgate',
        label: 'HealthGate',
        title: 'HealthGate: עמדת הניטור',
        body: 'לחצו על מטופל כדי לראות את המדדים, המגמות וההתראות שלו.',
        visual: 'neteera-healthgate',
        layout: 'wide',
        note: 'נתוני סימולציה בלבד. המטופלים והמדדים בהדגמה פיקטיביים.',
      },
      {
        id: 'flow',
        label: 'מהחיישן לצוות',
        title: 'מהחיישן לצוות המטפל',
        body: 'המידע זורם מהחיישן, דרך עיבוד המדדים ופלטפורמת HealthGate, אל הצוות המטפל המורשה.',
        visual: 'neteera-flow',
        layout: 'wide',
      },
    ],
  },
  {
    id: 'zenzap',
    architect: 'עופר בר',
    name: 'Zenzap',
    kicker: 'תקשורת ארגונית מאובטחת',
    tagline: 'תקשורת פנים ארגונית מאובטחת לצוותים קליניים ומקצועיים',
    accent: '#5aa9ff',
    accent2: '#2de2c4',
    area: 'zen',
    size: 'single',
    cardVisual: 'zen-card',
    chapters: [
      {
        id: 'chat',
        label: 'תקשורת בין צוותים',
        title: 'תקשורת מאובטחת בין צוותים',
        body: 'מערכת תקשורת פנים ארגונית מאובטחת, בדומה ל-WhatsApp, לצוותים קליניים ומקצועיים: התכתבות 1:1 ובקבוצות, שיתוף תמונות, סרטונים, סקרים ועוד.',
        visual: 'zen-chat',
        layout: 'wide',
        note: 'הדמיה להמחשה',
      },
      {
        id: 'record',
        label: 'מידע מהתיק הרפואי',
        title: 'מידע מהתיק הרפואי, ישר לשיחה',
        body: 'חיבור לתיקים הרפואיים ושיתוף המידע עם הצוות, בתוך השיחה.',
        visual: 'zen-record',
        layout: 'wide',
        note: 'הדמיה להמחשה. אין במסך מידע רפואי אמיתי.',
      },
      {
        id: 'tasks',
        label: 'משימות ו-Group Practice',
        title: 'משימות וטיפול צוותי',
        body: 'ניהול ומעקב אחרי משימות, וטיפול במתודולוגיית Group Practice.',
        visual: 'zen-tasks',
        layout: 'wide',
        note: 'הדמיה להמחשה',
      },
    ],
  },
  {
    id: 'starlink',
    architect: 'אביטל ינאי',
    name: 'Starlink',
    kicker: 'תקשורת לוויינית',
    tagline: 'לראשונה בכללית: מרפאה בדרום מחוברת דרך הלוויין',
    accent: '#6fe04c',
    accent2: '#38d6ff',
    area: 'star',
    size: 'feature',
    cardVisual: 'starlink-card',
    chapters: [
      {
        id: 'sky',
        label: 'מהשמיים למרפאה',
        title: 'מהשמיים למרפאה',
        body: 'לראשונה בכללית: מערכת תקשורת לוויינית מתקדמת במרפאת אל אטרש. גם כשהקו הקרקעי נופל, המרפאה נשארת מחוברת.',
        visual: 'starlink-sky',
        layout: 'wide',
        note: 'הדמיה להמחשה',
      },
      {
        id: 'where',
        label: 'למה דווקא שם',
        title: 'למה דווקא שם?',
        body: 'מרפאת אל אטרש נמצאת בפזורה הבדואית בדרום, באזור שבו תשתיות התקשורת הקרקעיות לא תמיד יציבות.',
        points: [
          'המרפאה נשארת מחוברת גם בתקלות תקשורת',
          'הטיפול במטופלים נמשך',
          'גיוון תשתיות התקשורת של הארגון',
          'זמינות השירותים הרפואיים בשגרה ובחירום',
        ],
        visual: 'starlink-where',
      },
      {
        id: 'field',
        label: 'מהשטח',
        title: 'מהשטח',
        body: 'Starlink של SpaceX נחתה אצלנו: ההתקנה במרפאת אל אטרש.',
        visual: 'starlink-photos',
        layout: 'wide',
      },
      {
        id: 'voices',
        label: 'שותפים לדרך',
        title: 'גם השמיים הם לא הגבול',
        body: 'כי כשמדובר בבריאות המטופלים שלנו, גם השמיים הם לא הגבול.',
        visual: 'starlink-voices',
        layout: 'wide',
      },
    ],
  },
  {
    id: 'monday',
    name: 'Monday',
    kicker: 'ניהול פרויקטים ומשימות',
    tagline: 'שקיפות מלאה וראייה רחבה של העשייה בחטיבה',
    accent: '#fdbc00',
    accent2: '#ff3d57',
    area: 'monday',
    size: 'single',
    cardVisual: 'md-card',
    chapters: [
      {
        id: 'board',
        label: 'בורד אחד לכולם',
        title: 'כולם יודעים מה מונח על השולחן',
        body: 'חטיבת מערכות מידע ודיגיטל עוברת לניהול פרויקטים ומשימות ב-Monday. לא עוד כלי PPM, אלא פלטפורמת עבודה: שיתוף פעולה בין הצוותים, שקיפות מלאה מול השותפים העסקיים וראייה ברורה ורחבה של העשייה.',
        visual: 'md-board',
        layout: 'wide',
        note: 'הדמיה להמחשה. השורות בבורד אינן משימות אמיתיות.',
      },
      {
        id: 'numbers',
        label: 'הבורד במספרים',
        title: 'בורד המשימות של ארכיטקטי ה-CTO',
        body: 'כל המשימות של קבוצת ה-CTO, והסטטוס של כל אחת מהן.',
        visual: 'md-numbers',
        layout: 'wide',
        note: 'מקור: בורד משימות ארכיטקטים, קבוצת CTO · Monday · 27.12.2026',
      },
      {
        id: 'vectors',
        label: 'לפי וקטורים',
        title: 'במה הארכיטקטים עובדים',
        body: 'התפלגות המשימות לפי וקטורי העבודה ולפי סטטוס.',
        visual: 'md-vectors',
        layout: 'wide',
        note: 'מקור: בורד משימות ארכיטקטים, קבוצת CTO · Monday · 27.12.2026',
      },
      {
        id: 'table',
        label: 'על השולחן',
        title: 'מי מחכה לנו על השולחן',
        body: 'משימות על השולחן מיחידות החטיבה, מהמוסדות ומהחברות הבנות.',
        visual: 'md-table',
        layout: 'wide',
        note: 'מקור: בורד משימות ארכיטקטים, קבוצת CTO · Monday · 27.12.2026',
      },
    ],
  },
];

/** Bento layout: 6 columns x 4 rows, read right to left (RTL). */
export const gridAreas = [
  '"nexus nexus ai ai cure cure"',
  '"nexus nexus agent cloud cure cure"',
  '"star star xray monday neteera neteera"',
  '"star star ident zen neteera neteera"',
].join(' ');
