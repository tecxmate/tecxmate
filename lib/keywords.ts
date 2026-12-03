// Country-specific keyword mapping for SEO
export const countryKeywords = {
  // English (Global/Taiwan)
  en: {
    primary: [
      'technology consultancy',
      'AI development',
      'business automation',
      'web development',
      'startup consulting',
      'SME solutions',
      'digital transformation',
      'tech consulting Taiwan',
      'Taiwan tech consultancy',
      'software development Taiwan',
      'AI integration consulting',
      'tech consulting services',
      'business technology solutions',
    ],
    longTail: [
      'technology consultancy for SMEs Taiwan',
      'AI integration consulting services',
      'business automation solutions Taiwan',
      'web development company Taiwan',
      'startup tech consulting services',
      'digital transformation consulting Taiwan',
      'SME technology solutions Taiwan',
    ],
  },
  
  
  // Chinese (Taiwan/China)
  zh: {
    primary: [
      '技術諮詢',
      'AI開發',
      '業務自動化',
      '網頁開發',
      '新創諮詢',
      '中小企業解決方案',
      '數位轉型',
      '台灣技術諮詢',
      '台灣科技諮詢',
      '軟體開發台灣',
      '技術顧問服務',
      '企業數位化解決方案',
      '流程自動化',
      '商業自動化',
      'AI整合諮詢',
    ],
    longTail: [
      '台灣中小企業技術諮詢',
      'AI整合諮詢服務',
      '台灣業務自動化解決方案',
      '台灣網頁開發公司',
      '新創科技諮詢服務',
      '企業數位轉型顧問',
      '台灣軟體開發服務',
      '數位轉型顧問服務',
      '中小企業科技解決方案',
    ],
  },
}

// Regional variations
export const regionalKeywords = {
  vietnam: {
    en: ['tech consulting Vietnam', 'Vietnam technology services', 'Vietnam software development', 'tech consultancy Vietnam'],
  },
  taiwan: {
    en: ['tech consulting Taiwan', 'Taiwan technology services', 'Taiwan software development', 'tech consultancy Taiwan'],
    zh: ['台灣技術諮詢', '台灣科技服務', '台灣軟體開發', '台灣技術顧問公司'],
  },
  china: {
    en: ['tech consulting China', 'China technology services', 'China software development', 'tech consultancy China'],
    zh: ['中國技術諮詢', '中國科技服務', '中國軟體開發', '中國技術顧問公司'],
  },
}

// Generate country-specific keywords for metadata
export function generateCountryKeywords(baseKeywords: string[] = []): string {
  const allKeywords = [
    ...baseKeywords,
    // English keywords
    ...countryKeywords.en.primary,
    // Chinese keywords
    ...countryKeywords.zh.primary,
    // Regional keywords
    ...regionalKeywords.vietnam.en,
    ...regionalKeywords.taiwan.en,
    ...regionalKeywords.taiwan.zh,
    ...regionalKeywords.china.en,
    ...regionalKeywords.china.zh,
    // Brand
    'tecxmate',
  ]
  
  // Remove duplicates and join
  return [...new Set(allKeywords)].join(', ')
}

// Generate keywords for specific language
export function generateLanguageKeywords(lang: 'en' | 'zh', baseKeywords: string[] = []): string {
  const langKeywords = [
    ...baseKeywords,
    ...countryKeywords[lang].primary,
    ...countryKeywords[lang].longTail,
  ]
  
  if (lang === 'zh') {
    langKeywords.push(...regionalKeywords.taiwan.zh, ...regionalKeywords.china.zh, ...regionalKeywords.taiwan.en, ...regionalKeywords.china.en)
  } else {
    langKeywords.push(...regionalKeywords.vietnam.en, ...regionalKeywords.taiwan.en, ...regionalKeywords.china.en)
  }
  
  langKeywords.push('tecxmate')
  
  return [...new Set(langKeywords)].join(', ')
}

