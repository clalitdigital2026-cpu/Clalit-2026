/* v3: every on-screen string of the body (S2-S7a) in one place. Edit here, then re-render (see v3/README).
 * Narration-synced lines (Line/Slam words) live in Body.tsx next to their word indices, because their
 * timing comes from film.json; their spelling matches the VO script. Status badges follow the deck:
 * IN_DEV = in development, ROLLOUT = in rollout. */
export const TXT = {
	status: {inDev: 'בפיתוח', rollout: 'בהטמעה'},
	synthetic: 'נתונים סינתטיים להמחשה',
	pillars: {
		names: ['תשתיות', 'דאטה', 'מודלים'],
		focus: 'מיקוד מרכזי',
		cards: [
			{title: 'תשתיות מחשוב', sub: 'פלטפורמות AI מתקדמות, ענן ועוצמת עיבוד ייעודית'},
			{title: 'דאטה איכותי', sub: 'מידע רפואי בזמן אמת, אגמי נתונים ועיבוד טקסט'},
			{title: 'המודלים', sub: 'מודלי שפה וחיזוי לדיוק תהליכים קליניים'},
		],
	},
	// v3.3 capability worlds (S2): one card per item the narrator names, from the deck cards
	worlds: [
		{title: 'תשתיות מחשוב', items: ['פלטפורמות AI מתקדמות', 'ענן', 'עוצמת עיבוד ייעודית']},
		{title: 'דאטה איכותי', items: ['מידע רפואי בזמן אמת', 'אגמי נתונים', 'עיבוד טקסט']},
		{title: 'המודלים', items: ['מודלי שפה', 'חיזוי', 'דיוק תהליכים קליניים']},
	],
	infra: {
		factory: 'AI Factory',
		dgx: 'שרתי DGX',
		dgxLabel: 'שרתי DGX מתקדמים',
		clouds: ['AWS', 'Google Cloud Platform', 'Microsoft Azure'],
		nimbus: 'ענן ציבורי · במסגרת נימבוס, הענן הממשלתי',
		layers: ['פלטפורמות AI מתקדמות', 'עוצמת עיבוד ייעודית', 'ענן'],
	},
	data: {
		eyebrow: '02 דאטה',
		cloud: 'ענן',
		sources: 'מקורות מידע',
		pipeline: 'הזרמת נתונים חיה',
		nlp: 'עיבוד טקסט רפואי חופשי (NLP)',
		stages: ['RAW DATA', 'PROCESSING', 'INSIGHTS'],
		chips: ['אבחנות', 'טיפול תרופתי', 'המלצות מעקב', 'סיכום מובנה'],
		research: 'סביבות מחקר ופיתוח',
		researchSub: 'סביבות מאובטחות למדעני נתונים, לפיתוח מהיר של פתרונות קליניים',
		security: 'תקני אבטחה ופרטיות מחמירים',
	},
	models: {
		eyebrow: '03 מודלים',
		stack: ['תשתיות', 'דאטה', 'מודלי שפה'],
		prediction: 'חיזוי קליני ואופרטיבי',
		today: 'היום',
		forecast: 'תחזית',
		visitTitle: 'סיכום ביקור',
		visitNote: 'טיוטה לעיון ולאישור הרופא',
		visitLabel: 'מודלי שפה ייעודיים לבריאות',
		before: 'לפני',
		after: 'אחרי',
	},
	tools: {
		lanes: ['לעבודה השוטפת', 'לצוותי הפיתוח'],
		office: ['Gemini Enterprise', 'Microsoft Copilot'],
		dev: ['Kiro', 'Antigravity'],
		officeCaption: 'מייעלות את העבודה השוטפת במשרד',
		devCaption: 'לפיתוח מהיר שמבוסס על בינה מלאכותית',
	},
	value: [
		{eyebrow: 'איכות רפואית עילאית', title: 'רפואה חכמה יותר'},
		{eyebrow: 'פינוי זמן לרופאים', title: 'פחות עומס על הצוותים'},
		{eyebrow: 'מנהיגות ארגונית', title: 'ויותר זמן למטופל'},
	],
};
