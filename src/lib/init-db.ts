import type { Pool } from "pg";

const SEED_FOODS = [
  {
    name: "Pesce azzurro (salmone, sgombro, sardine)",
    category: "Proteine",
    recommendation: "recommended",
    benefits: "Ricco di Omega-3 (EPA e DHA) con azione antinfiammatoria naturale.",
    notes: "Preferire cotture delicate al forno o al vapore 2-3 volte a settimana.",
  },
  {
    name: "Verdure a foglia verde (spinaci, bietole, cavolo riccio)",
    category: "Verdure",
    recommendation: "recommended",
    benefits: "Forniscono magnesio, folati, fibre e antiossidanti utili per il tono muscolare e il metabolismo degli estrogeni.",
    notes: "Ottime sia cotte al vapore che saltate leggermente con olio EVO.",
  },
  {
    name: "Curcuma e Zenzero",
    category: "Spezie",
    recommendation: "recommended",
    benefits: "Curcumina e gingerolo aiutano a modulare la risposta infiammatoria e i crampi.",
    notes: "Abbinare la curcuma a un pizzico di pepe nero e olio EVO per migliorarne l'assorbimento.",
  },
  {
    name: "Frutti di bosco (mirtilli, lamponi, more)",
    category: "Frutta",
    recommendation: "recommended",
    benefits: "Ricchi di polifenoli e antociani antiossidanti a basso indice glicemico.",
    notes: "Ideali a colazione o come spuntino.",
  },
  {
    name: "Olio extravergine d'oliva (EVO)",
    category: "Grassi sani",
    recommendation: "recommended",
    benefits: "Contiene oleocantale e grassi monoinsaturi protettivi.",
    notes: "Usare preferibilmente a crudo sui piatti.",
  },
  {
    name: "Semi di lino e semi di chia",
    category: "Semi e Frutta secca",
    recommendation: "recommended",
    benefits: "Fonte vegetale di Omega-3 (ALA), fibre e lignani utili per l'equilibrio intestinale.",
    notes: "Macinare i semi di lino al momento o lasciarli in ammollo per assorbirli meglio.",
  },
  {
    name: "Cereali integrali naturalmente senza glutine (quinoa, grano saraceno, riso integrale)",
    category: "Cereali",
    recommendation: "recommended",
    benefits: "Rilascio energetico graduale, fibre e minor impatto glicemico rispetto alle farine raffinate.",
    notes: "Molte persone con endometriosi trovano sollievo riducendo il glutine.",
  },
  {
    name: "Legumi decorticati (lenticchie rosse, ceci decorticati)",
    category: "Proteine",
    recommendation: "recommended",
    benefits: "Proteine vegetali, ferro e fibre; la versione decorticata riduce il gonfiore addominale.",
    notes: "Iniziare con piccole porzioni ben cotte con alloro o finocchietto.",
  },
  {
    name: "Carni rosse e salumi",
    category: "Proteine",
    recommendation: "moderate",
    benefits: "Un consumo frequente è associato a una maggiore produzione di prostaglandine pro-infiammatorie.",
    notes: "Limitare il consumo e preferire tagli magri occasionali o alternative vegetali/pesce.",
  },
  {
    name: "Zuccheri raffinati e dolci industriali",
    category: "Dolci e Snack",
    recommendation: "moderate",
    benefits: "I picchi glicemici favoriscono stati infiammatori e stanchezza.",
    notes: "Preferire cioccolato fondente >=80% o frutta fresca.",
  },
  {
    name: "Latticini vaccini",
    category: "Latticini",
    recommendation: "moderate",
    benefits: "In alcune persone possono accentuare gonfiore o infiammazione intestinale.",
    notes: "Valutare la tolleranza individuale; provare alternative vegetali non zuccherate (avena, mandorla).",
  },
  {
    name: "Caffeina in eccesso e alcolici",
    category: "Bevande",
    recommendation: "moderate",
    benefits: "Possono interferire con il sonno, il metabolismo epatico degli estrogeni e i crampi.",
    notes: "Sostituire parte dei caffè con tisane a base di camomilla, zenzero, melissa o finocchio.",
  },
];

const SEED_RECIPES = [
  {
    title: "Porridge d'avena con mirtilli, semi di lino e cannella",
    meal_type: "Colazione",
    prep_minutes: 10,
    ingredients: [
      "50g fiocchi d'avena (certificati senza glutine se sensibili)",
      "200ml bevanda vegetale di mandorla o avena senza zuccheri",
      "1 cucchiaio di semi di lino macinati",
      "1 manciata di mirtilli freschi",
      "1/2 cucchiaino di cannella",
    ],
    steps: [
      "Scalda i fiocchi d'avena con la bevanda vegetale a fuoco dolce per 5-6 minuti mescolando.",
      "Spegni il fuoco e aggiungi la cannella.",
      "Trasferisci in una ciotola e completa con i mirtilli e i semi di lino macinati.",
    ],
    benefits: "Colazione a basso indice glicemico ricca di fibre, Omega-3 vegetali e antiossidanti.",
  },
  {
    title: "Salmone al forno con curcuma, zucchine e quinoa",
    meal_type: "Pranzo",
    prep_minutes: 25,
    ingredients: [
      "150g filetto di salmone",
      "70g quinoa ben sciacquata",
      "1 zucchina media a rondelle",
      "1 cucchiaino di curcuma + pizzico di pepe nero",
      "1 cucchiaio di olio extravergine d'oliva",
      "Succo di mezzo limone",
    ],
    steps: [
      "Cuoci la quinoa in acqua bollente leggermente salata per circa 12-15 minuti.",
      "Disponi il salmone e le zucchine su una teglia, condisci con curcuma, pepe nero e limone.",
      "Inforna a 180°C per 15-18 minuti, poi aggiungi l'olio EVO a crudo prima di servire.",
    ],
    benefits: "Piatto completo ricco di Omega-3, proteine leggere e curcumina antinfiammatoria.",
  },
  {
    title: "Vellutata di zucca, zenzero e lenticchie rosse decorticate",
    meal_type: "Cena",
    prep_minutes: 30,
    ingredients: [
      "300g zucca già pulita a cubetti",
      "60g lenticchie rosse decorticate",
      "1 cm di radice di zenzero fresco grattugiato",
      "1/2 porro",
      "Brodo vegetale leggero q.b.",
      "1 cucchiaio di olio EVO e semi di zucca",
    ],
    steps: [
      "Stufa il porro con un filo d'acqua e lo zenzero per 3 minuti.",
      "Aggiungi la zucca, le lenticchie sciacquate e copri con brodo vegetale.",
      "Cuoci per 20 minuti finché tutto è tenero, frulla fino a ottenere una crema liscia.",
      "Servi tiepida con olio EVO a crudo e una manciata di semi di zucca.",
    ],
    benefits: "Cena calda, digeribile e anti-gonfiore, ottima nei giorni di dolore pelvico.",
  },
  {
    title: "Insalata tiepida di grano saraceno, spinacini e avocado",
    meal_type: "Pranzo",
    prep_minutes: 20,
    ingredients: [
      "70g grano saraceno in chicchi",
      "2 manciate di spinacini freschi",
      "1/2 avocado a fette",
      "1 cucchiaio di semi di zucca o noci",
      "Limone e olio EVO",
    ],
    steps: [
      "Sciacqua il grano saraceno e cuocilo per circa 12 minuti in acqua bollente.",
      "Scola e lascia intiepidire leggermente, poi uniscilo agli spinacini in una ciotola.",
      "Aggiungi l'avocado, i semi e condisci con succo di limone e olio EVO.",
    ],
    benefits: "Naturalmente priva di glutine, ricca di magnesio, grassi buoni e fibre.",
  },
  {
    title: "Tisana lenitiva camomilla, zenzero e melissa",
    meal_type: "Tisane e Snack",
    prep_minutes: 8,
    ingredients: [
      "250ml acqua",
      "1 cucchiaio di fiori di camomilla",
      "1 cucchiaino di foglie di melissa",
      "2 fettine sottili di zenzero fresco",
    ],
    steps: [
      "Porta l'acqua a ebollizione con le fettine di zenzero e lascia sobbollire 2 minuti.",
      "Spegni il fuoco, aggiungi camomilla e melissa e lascia in infusione coperta per 5-6 minuti.",
      "Filtra e bevi calda, preferibilmente senza zuccheri aggiunti.",
    ],
    benefits: "Aiuta a rilassare la muscolatura liscia e a ridurre tensione e gonfiore.",
  },
];

export async function initializeDatabase(pool: Pool): Promise<void> {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS app_settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS appointments (
      id SERIAL PRIMARY KEY,
      title TEXT NOT NULL,
      category TEXT NOT NULL DEFAULT 'Visita specialistica',
      appointment_date DATE NOT NULL,
      appointment_time TEXT NOT NULL DEFAULT '09:00',
      doctor TEXT NOT NULL DEFAULT '',
      location TEXT NOT NULL DEFAULT '',
      notes TEXT NOT NULL DEFAULT '',
      notify_telegram BOOLEAN NOT NULL DEFAULT TRUE,
      notify_hours_before INTEGER NOT NULL DEFAULT 24,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS exams (
      id SERIAL PRIMARY KEY,
      title TEXT NOT NULL,
      category TEXT NOT NULL DEFAULT 'Altro',
      exam_date DATE NOT NULL,
      facility TEXT NOT NULL DEFAULT '',
      notes TEXT NOT NULL DEFAULT '',
      file_name TEXT NOT NULL,
      original_name TEXT NOT NULL,
      mime_type TEXT NOT NULL,
      file_size INTEGER NOT NULL DEFAULT 0,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS medications (
      id SERIAL PRIMARY KEY,
      name TEXT NOT NULL,
      dosage TEXT NOT NULL DEFAULT '',
      category TEXT NOT NULL DEFAULT 'Terapia',
      times_json TEXT NOT NULL DEFAULT '["08:00"]',
      as_needed BOOLEAN NOT NULL DEFAULT FALSE,
      active BOOLEAN NOT NULL DEFAULT TRUE,
      notify_telegram BOOLEAN NOT NULL DEFAULT TRUE,
      notes TEXT NOT NULL DEFAULT '',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS medication_logs (
      id SERIAL PRIMARY KEY,
      medication_id INTEGER NOT NULL REFERENCES medications(id) ON DELETE CASCADE,
      log_date DATE NOT NULL,
      scheduled_time TEXT NOT NULL,
      taken_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      UNIQUE(medication_id, log_date, scheduled_time)
    );

    CREATE TABLE IF NOT EXISTS expenses (
      id SERIAL PRIMARY KEY,
      title TEXT NOT NULL,
      amount NUMERIC(10, 2) NOT NULL,
      category TEXT NOT NULL DEFAULT 'Visita specialistica',
      expense_date DATE NOT NULL,
      payment_method TEXT NOT NULL DEFAULT 'Carta',
      deductible BOOLEAN NOT NULL DEFAULT TRUE,
      notes TEXT NOT NULL DEFAULT '',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS symptom_logs (
      id SERIAL PRIMARY KEY,
      log_date DATE NOT NULL UNIQUE,
      pain_level INTEGER NOT NULL DEFAULT 0,
      energy_level INTEGER NOT NULL DEFAULT 5,
      notes TEXT NOT NULL DEFAULT '',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS food_items (
      id SERIAL PRIMARY KEY,
      name TEXT NOT NULL,
      category TEXT NOT NULL DEFAULT 'Altro',
      recommendation TEXT NOT NULL DEFAULT 'recommended',
      benefits TEXT NOT NULL DEFAULT '',
      notes TEXT NOT NULL DEFAULT '',
      is_custom BOOLEAN NOT NULL DEFAULT FALSE,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS recipes (
      id SERIAL PRIMARY KEY,
      title TEXT NOT NULL,
      meal_type TEXT NOT NULL DEFAULT 'Pranzo',
      prep_minutes INTEGER NOT NULL DEFAULT 20,
      ingredients_json TEXT NOT NULL DEFAULT '[]',
      steps_json TEXT NOT NULL DEFAULT '[]',
      benefits TEXT NOT NULL DEFAULT '',
      is_favorite BOOLEAN NOT NULL DEFAULT FALSE,
      is_custom BOOLEAN NOT NULL DEFAULT FALSE,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS notification_logs (
      id SERIAL PRIMARY KEY,
      notification_key TEXT NOT NULL UNIQUE,
      sent_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      status TEXT NOT NULL DEFAULT 'sent',
      details TEXT NOT NULL DEFAULT ''
    );
  `);

  // Default settings
  const defaultSettings: Array<[string, string]> = [
    ["telegram_enabled", "false"],
    ["telegram_bot_token", ""],
    ["telegram_chat_id", ""],
    ["pin_enabled", "false"],
    ["pin_hash", ""],
    ["user_name", ""],
  ];

  for (const [key, value] of defaultSettings) {
    await pool.query(
      `INSERT INTO app_settings (key, value) VALUES ($1, $2) ON CONFLICT (key) DO NOTHING`,
      [key, value]
    );
  }

  // Seed foods once
  const foodCountRes = await pool.query<{ count: string }>(
    `SELECT COUNT(*)::text AS count FROM food_items`
  );
  if (Number(foodCountRes.rows[0]?.count ?? "0") === 0) {
    for (const item of SEED_FOODS) {
      await pool.query(
        `INSERT INTO food_items (name, category, recommendation, benefits, notes, is_custom)
         VALUES ($1, $2, $3, $4, $5, FALSE)`,
        [item.name, item.category, item.recommendation, item.benefits, item.notes]
      );
    }
  }

  // Seed recipes once
  const recipeCountRes = await pool.query<{ count: string }>(
    `SELECT COUNT(*)::text AS count FROM recipes`
  );
  if (Number(recipeCountRes.rows[0]?.count ?? "0") === 0) {
    for (const recipe of SEED_RECIPES) {
      await pool.query(
        `INSERT INTO recipes (title, meal_type, prep_minutes, ingredients_json, steps_json, benefits, is_favorite, is_custom)
         VALUES ($1, $2, $3, $4, $5, $6, FALSE, FALSE)`,
        [
          recipe.title,
          recipe.meal_type,
          recipe.prep_minutes,
          JSON.stringify(recipe.ingredients),
          JSON.stringify(recipe.steps),
          recipe.benefits,
        ]
      );
    }
  }
}
