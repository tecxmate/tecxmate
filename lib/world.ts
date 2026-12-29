/**
 * One page about TECXMATE in each of these languages (Niko, 2026-12-28): only what matters to a reader there, so no
 * VoiceTecx, whose voice models are made for Taiwan Mandarin and English. English and Chinese keep the whole site.
 *
 * Low upkeep on purpose (Niko, 2026-12-28): one page a language, all in this file, core services and products only.
 * Change it when a fact here changes (a product's status, the services, the company); other site changes leave it alone.
 *
 * Manner: Japanese in polite business style (です・ます with いたします, 貴社, 弊社), modest, no slogans. Korean formal (합니다체, 귀사,
 * 당사). German with Sie,
 * French with vous, Italian with the company as voi, Spanish with usted, Swedish plain with ni, Arabic formal
 * and right to left. Every fact is one the English site states.
 * The words were written with AI: a native reader should check each page before it is published.
 */
import type { WorldLang } from "@/lib/world-langs"

export const WORLD_LOCALE: Record<WorldLang, string> = { ja: "ja_JP", de: "de_DE", fr: "fr_FR", it: "it_IT", sv: "sv_SE", ar: "ar_AE", es: "es_ES", ko: "ko_KR" }

export type WorldPage = {
  title: string
  description: string
  menu: { services: string; products: string; company: string }
  h1: string
  lead: string
  call: string
  mail: string
  servicesTitle: string
  services: { name: string; text: string }[]
  productsTitle: string
  productsLead: string
  voltecx: { line: string; text: string; status: string }
  coretecx: { line: string; text: string; status: string }
  bizmap: { line: string; text: string; status: string }
  more: string
  processTitle: string
  process: { name: string; text: string }[]
  companyTitle: string
  company: [string, string][]
  contactTitle: string
  contactText: string
  photo: string
  otherLanguages: string
}

const LEGAL = "TECXMATE COMPANY LIMITED"

export const WORLD: Record<WorldLang, WorldPage> = {
  ja: {
    title: "AI導入支援・システム開発",
    description: "TECXMATEは、企業さまのAI導入、システム連携、業務システムの開発をお手伝いしております。パワーエレクトロニクス向けシミュレーター「Voltecx」なども開発しております。",
    menu: { services: "サービス", products: "製品", company: "会社概要" },
    h1: "AI導入支援とシステム開発",
    lead: "TECXMATEは、AIを活用した製品を開発するとともに、企業さまのシステム連携と社内サーバーへのAI導入をお手伝いしております。日々の業務でお困りのことがございましたら、どうぞお聞かせください。",
    call: "無料相談を予約する",
    mail: "メールで問い合わせる",
    servicesTitle: "サービス",
    services: [
      { name: "システム連携", text: "ERP、CRM、会計システム、ウェブサイトなどをAPIでつなぎます。一つのシステムに登録した受注や顧客の情報が、ほかのシステムにも反映されます。" },
      { name: "オンプレミスAI", text: "貴社のサーバーにオープンなAIモデルを導入し、社内文書や業務システムと連携いたします。AIは社内ネットワークの中で動作し、データも社内に保管されます。" },
      { name: "導入支援エンジニア（FDE）", text: "弊社のエンジニアがプロジェクト期間中、貴社のチームに加わります。現在の業務を確認したうえで、システムの開発から運用のご説明、引き継ぎまで対応いたします。" },
      { name: "受託開発", text: "iOS・Androidアプリ、管理画面、データ分析用の画面など、ご要望に合わせて設計・開発いたします。成果物とソースコードの権利は貴社に帰属します。" },
    ],
    productsTitle: "製品",
    productsLead: "自社で開発している製品をご紹介いたします。",
    voltecx: { line: "パワーエレクトロニクスと基板のシミュレーター", text: "電源回路を設計される技術者の方に向けた回路シミュレーターです。デスクトップとブラウザの両方で動作し、AIによる設計補助を備えております。画面の表示は英語と中国語です。", status: "開発中" },
    coretecx: { line: "自社サーバーで動く企業向けAI", text: "社内のサーバー上で、インターネットに接続せずに動作するAI基盤です。データを社外に出すことなくお使いいただけます。", status: "試験導入にご協力いただける企業さまを募集しております" },
    bizmap: { line: "台湾企業マップ", text: "台湾で登記されている約170万件の事業者を収録した地図です。台湾への進出や、お取引先の調査にお役立ていただけます。画面の表示は中国語と英語です。", status: "無料で公開中" },
    more: "詳細を見る（英語）",
    processTitle: "ご相談から運用まで",
    process: [
      { name: "ご相談", text: "まずは30分ほどお話を伺います。費用はかかりません。" },
      { name: "お見積もり", text: "開発する内容、費用、納期を書面でご提示いたします。" },
      { name: "開発・試用", text: "早い段階でお試しいただき、ご意見をもとに調整いたします。" },
      { name: "運用開始", text: "使い方をご説明し、引き継ぎを行います。その後の保守も承ります。" },
    ],
    companyTitle: "会社概要",
    company: [["会社名", LEGAL], ["本社所在地", "ベトナム・ホーチミン市"], ["事業地域", "台湾、アメリカ、ベトナム"], ["事業内容", "AI製品の開発、AI導入支援、システム連携、受託開発"], ["台湾代表", "Nikolas Doan（段皇方）"]],
    contactTitle: "お問い合わせ",
    contactText: "日本語でお問い合わせいただけます。ご返信は英語、または翻訳を用いた日本語となりますことを、あらかじめご了承ください。",
    photo: "会議テーブルを囲んで話し合うチーム",
    otherLanguages: "言語",
  },
  de: {
    title: "KI-Integration und Softwareentwicklung",
    description: "TECXMATE unterstützt Unternehmen bei KI-Integration, Systemintegration und individueller Software und entwickelt eigene Produkte, darunter Voltecx, einen Simulator für Leistungselektronik.",
    menu: { services: "Leistungen", products: "Produkte", company: "Unternehmen" },
    h1: "KI-Integration und Softwareentwicklung",
    lead: "TECXMATE entwickelt eigene KI-Produkte und unterstützt Unternehmen bei der Systemintegration und beim Einsatz von KI auf eigenen Servern.",
    call: "Kostenloses Erstgespräch vereinbaren",
    mail: "E-Mail schreiben",
    servicesTitle: "Leistungen",
    services: [
      { name: "Systemintegration", text: "Wir verbinden ERP, CRM, Buchhaltung und Website über Schnittstellen. Ein Auftrag oder Kundendatensatz wird in einem System erfasst und in den anderen aktualisiert." },
      { name: "KI auf eigenen Servern", text: "Wir installieren ein offenes KI-Modell auf dem Server Ihres Unternehmens und verbinden es mit internen Dokumenten und Systemen. Das Modell läuft in Ihrem Firmennetz, und die Daten bleiben dort." },
      { name: "Forward Deployed Engineers", text: "Ein Ingenieur von TECXMATE gehört für die Dauer des Projekts zu Ihrem Team, untersucht die heutigen Abläufe und entwickelt die Software gemeinsam mit Ihnen. Einweisung und Übergabe gehören dazu." },
      { name: "Individuelle Software", text: "Apps für iOS und Android, Verwaltungsoberflächen und Datenauswertungen nach Ihren Anforderungen. Produkt und Quellcode gehören Ihnen." },
    ],
    productsTitle: "Produkte",
    productsLead: "Eine Auswahl aus unserer eigenen Entwicklung.",
    voltecx: { line: "Simulator für Leistungselektronik und Leiterplatten", text: "Ein Schaltungssimulator für Ingenieurinnen und Ingenieure, die Stromrichter entwickeln. Er läuft auf dem Desktop und im Browser und enthält eine KI-Hilfe für den Entwurf. Die Oberfläche ist auf Englisch und Chinesisch verfügbar.", status: "In Entwicklung" },
    coretecx: { line: "KI für Unternehmen auf eigenen Servern", text: "Eine KI-Infrastruktur, die ohne Internetverbindung auf Ihren eigenen Servern läuft. Ihre Daten bleiben im Unternehmen.", status: "Wir suchen erste Pilotunternehmen" },
    bizmap: { line: "Unternehmenskarte für Taiwan", text: "Eine Karte mit rund 1,7 Millionen in Taiwan registrierten Betrieben. Sie hilft beim Markteintritt und bei der Suche nach Geschäftspartnern. Die Oberfläche ist auf Chinesisch und Englisch verfügbar.", status: "Kostenlos verfügbar" },
    more: "Mehr erfahren (Englisch)",
    processTitle: "Zusammenarbeit",
    process: [
      { name: "Erstgespräch", text: "30 Minuten, kostenlos. Sie beschreiben die Aufgabe, wir sagen Ihnen, ob wir helfen können." },
      { name: "Angebot", text: "Sie erhalten Umfang, Kosten und Termin schriftlich." },
      { name: "Entwicklung und Test", text: "Ihr Team testet früh, und wir passen die Lösung nach den Rückmeldungen an." },
      { name: "Einführung und Betreuung", text: "Wir weisen Ihr Team ein, übergeben die Lösung und betreuen sie auf Wunsch weiter." },
    ],
    companyTitle: "Unternehmen und Impressum",
    company: [["Firma", LEGAL], ["Hauptsitz", "Ho-Chi-Minh-Stadt, Vietnam"], ["Tätig in", "Taiwan, USA und Vietnam"], ["Tätigkeit", "KI-Produkte, KI-Integration, Systemintegration, individuelle Software"], ["Vertretung in Taiwan", "Nikolas Doan"], ["Anschrift", "Villa Park Villa Compound, Bung Ong Thoan Street, Long Truong Ward, Ho-Chi-Minh-Stadt, Vietnam"], ["Unternehmens- und Steuernummer", "0319431089, eingetragen am 6. März 2026 in Ho-Chi-Minh-Stadt"], ["E-Mail", "official@tecxmate.com"]],
    contactTitle: "Kontakt",
    contactText: "Sie können uns gern auf Deutsch schreiben. Wir antworten auf Englisch oder mit einer Übersetzung ins Deutsche.",
    photo: "Ein Team bespricht sich am Konferenztisch",
    otherLanguages: "Sprachen",
  },
  fr: {
    title: "Intégration de l’IA et développement logiciel",
    description: "TECXMATE accompagne les entreprises dans l’intégration de l’IA, l’intégration de systèmes et le développement sur mesure, et conçoit ses propres produits, dont Voltecx, un simulateur d’électronique de puissance.",
    menu: { services: "Services", products: "Produits", company: "Entreprise" },
    h1: "Intégration de l’IA et développement logiciel",
    lead: "TECXMATE conçoit ses propres produits d’IA et accompagne les entreprises dans l’intégration de leurs systèmes et l’installation de l’IA sur leurs serveurs.",
    call: "Réserver un premier entretien gratuit",
    mail: "Nous écrire",
    servicesTitle: "Services",
    services: [
      { name: "Intégration de systèmes", text: "Nous relions ERP, CRM, comptabilité et site web par des API. Une commande ou une fiche client saisie dans un système est mise à jour dans les autres." },
      { name: "IA sur vos propres serveurs", text: "Nous installons un modèle d’IA ouvert sur le serveur de votre entreprise et le relions à vos documents et systèmes internes. Le modèle fonctionne dans votre réseau, et les données y restent." },
      { name: "Ingénieurs intégrés à votre équipe", text: "Un ingénieur de TECXMATE rejoint votre équipe pendant la durée du projet. Il étudie les méthodes actuelles et développe le logiciel avec vous. La formation et le transfert sont compris." },
      { name: "Développement sur mesure", text: "Applications iOS et Android, interfaces d’administration et tableaux de bord selon vos besoins. Le produit et le code source vous appartiennent." },
    ],
    productsTitle: "Produits",
    productsLead: "Une sélection de ce que nous développons.",
    voltecx: { line: "Simulateur d’électronique de puissance et de circuits imprimés", text: "Un simulateur de circuits destiné aux ingénieurs qui conçoivent des convertisseurs. Il fonctionne sur ordinateur et dans le navigateur, avec une aide à la conception par IA. L’interface est en anglais et en chinois.", status: "En développement" },
    coretecx: { line: "L’IA d’entreprise sur vos propres serveurs", text: "Une infrastructure d’IA qui fonctionne sans connexion à Internet, sur vos propres serveurs. Vos données restent dans l’entreprise.", status: "Nous recherchons de premières entreprises pilotes" },
    bizmap: { line: "Carte des entreprises de Taïwan", text: "Une carte d’environ 1,7 million d’établissements enregistrés à Taïwan, utile pour étudier le marché ou rechercher des partenaires. L’interface est en chinois et en anglais.", status: "Accès gratuit" },
    more: "En savoir plus (en anglais)",
    processTitle: "Déroulement d’un projet",
    process: [
      { name: "Premier entretien", text: "30 minutes, sans frais. Vous décrivez la tâche et nous vous disons si nous pouvons vous aider." },
      { name: "Devis", text: "Vous recevez par écrit le périmètre, le coût et le calendrier." },
      { name: "Développement et essais", text: "Votre équipe essaie l’outil très tôt et nous l’ajustons d’après ses remarques." },
      { name: "Mise en service et suivi", text: "Nous formons votre équipe, vous remettons la solution et en assurons le suivi si vous le souhaitez." },
    ],
    companyTitle: "Entreprise",
    company: [["Raison sociale", LEGAL], ["Siège", "Hô Chi Minh-Ville, Vietnam"], ["Pays d’activité", "Taïwan, États-Unis et Vietnam"], ["Activité", "Produits d’IA, intégration de l’IA, intégration de systèmes, développement sur mesure"], ["Représentant à Taïwan", "Nikolas Doan"]],
    contactTitle: "Contact",
    contactText: "Vous pouvez nous écrire en français. Nous vous répondrons en anglais ou à l’aide d’une traduction en français.",
    photo: "Une équipe en discussion autour d’une table de réunion",
    otherLanguages: "Langues",
  },
  it: {
    title: "Integrazione dell’IA e sviluppo software",
    description: "TECXMATE affianca le aziende nell’integrazione dell’IA, nell’integrazione dei sistemi e nello sviluppo su misura, e realizza prodotti propri, tra cui Voltecx, un simulatore per l’elettronica di potenza.",
    menu: { services: "Servizi", products: "Prodotti", company: "Azienda" },
    h1: "Integrazione dell’IA e sviluppo software",
    lead: "TECXMATE sviluppa prodotti di IA propri e assiste le aziende nell’integrazione dei sistemi e nell’installazione dell’IA sui loro server.",
    call: "Prenotate un primo colloquio gratuito",
    mail: "Scriveteci",
    servicesTitle: "Servizi",
    services: [
      { name: "Integrazione dei sistemi", text: "Colleghiamo ERP, CRM, contabilità e sito web tramite API. Un ordine o una scheda cliente inseriti in un sistema vengono aggiornati negli altri." },
      { name: "IA sui vostri server", text: "Installiamo un modello di IA aperto sul server della vostra azienda e lo colleghiamo ai documenti e ai sistemi interni. Il modello funziona nella rete aziendale e i dati restano lì." },
      { name: "Ingegneri al fianco del vostro team", text: "Un ingegnere di TECXMATE entra nel vostro team per la durata del progetto, studia i processi attuali e sviluppa il software insieme a voi. Formazione e consegna sono comprese." },
      { name: "Sviluppo su misura", text: "App per iOS e Android, pannelli di gestione e analisi dei dati secondo le vostre esigenze. Il prodotto e il codice sorgente sono vostri." },
    ],
    productsTitle: "Prodotti",
    productsLead: "Una selezione dei prodotti che sviluppiamo.",
    voltecx: { line: "Simulatore per elettronica di potenza e circuiti stampati", text: "Un simulatore di circuiti per i progettisti di convertitori di potenza. Funziona su desktop e nel browser e comprende un aiuto alla progettazione basato sull’IA. L’interfaccia è in inglese e cinese.", status: "In sviluppo" },
    coretecx: { line: "L’IA aziendale sui vostri server", text: "Un’infrastruttura di IA che funziona senza connessione a Internet, sui vostri server. I dati restano in azienda.", status: "Cerchiamo le prime aziende pilota" },
    bizmap: { line: "Mappa delle imprese di Taiwan", text: "Una mappa di circa 1,7 milioni di attività registrate a Taiwan, utile per studiare il mercato o cercare partner. L’interfaccia è in cinese e inglese.", status: "Disponibile gratuitamente" },
    more: "Per saperne di più (in inglese)",
    processTitle: "Come lavoriamo",
    process: [
      { name: "Primo colloquio", text: "30 minuti, gratuito. Ci descrivete l’attività e vi diciamo se possiamo aiutarvi." },
      { name: "Preventivo", text: "Ricevete per iscritto contenuti, costi e tempi." },
      { name: "Sviluppo e prove", text: "Il vostro team prova presto lo strumento e noi lo adattiamo in base ai commenti." },
      { name: "Avvio e assistenza", text: "Formiamo il vostro team, consegniamo la soluzione e, se lo desiderate, continuiamo a seguirla." },
    ],
    companyTitle: "Azienda",
    company: [["Ragione sociale", LEGAL], ["Sede", "Ho Chi Minh, Vietnam"], ["Paesi in cui operiamo", "Taiwan, Stati Uniti e Vietnam"], ["Attività", "Prodotti di IA, integrazione dell’IA, integrazione dei sistemi, sviluppo su misura"], ["Rappresentante a Taiwan", "Nikolas Doan"]],
    contactTitle: "Contatti",
    contactText: "Potete scriverci in italiano. Vi risponderemo in inglese o con una traduzione in italiano.",
    photo: "Un team in riunione attorno a un tavolo",
    otherLanguages: "Lingue",
  },
  sv: {
    title: "AI-integration och mjukvaruutveckling",
    description: "TECXMATE hjälper företag med AI-integration, systemintegration och skräddarsydd mjukvara, och utvecklar egna produkter, bland annat Voltecx, en simulator för kraftelektronik.",
    menu: { services: "Tjänster", products: "Produkter", company: "Om företaget" },
    h1: "AI-integration och mjukvaruutveckling",
    lead: "TECXMATE utvecklar egna AI-produkter och hjälper företag med systemintegration och med AI på egna servrar.",
    call: "Boka ett kostnadsfritt första samtal",
    mail: "Skicka e-post",
    servicesTitle: "Tjänster",
    services: [
      { name: "Systemintegration", text: "Vi kopplar ihop affärssystem, CRM, bokföring och webbplats via API:er. En order eller kunduppgift som registreras i ett system uppdateras i de andra." },
      { name: "AI på egna servrar", text: "Vi installerar en öppen AI-modell på företagets egen server och kopplar den till interna dokument och system. Modellen körs i företagets nätverk och uppgifterna stannar där." },
      { name: "Ingenjörer som arbetar med ert team", text: "En ingenjör från TECXMATE ingår i ert team under projektet, går igenom hur arbetet görs i dag och utvecklar programvaran tillsammans med er. Utbildning och överlämning ingår." },
      { name: "Skräddarsydd mjukvara", text: "Appar för iOS och Android, administrationsgränssnitt och dataanalys efter era behov. Produkten och källkoden tillhör er." },
    ],
    productsTitle: "Produkter",
    productsLead: "Ett urval av det vi utvecklar.",
    voltecx: { line: "Simulator för kraftelektronik och kretskort", text: "En kretssimulator för ingenjörer som konstruerar kraftomvandlare. Den fungerar på datorn och i webbläsaren och har inbyggd AI-hjälp för konstruktionen. Gränssnittet finns på engelska och kinesiska.", status: "Under utveckling" },
    coretecx: { line: "AI för företag på egna servrar", text: "En AI-infrastruktur som körs på era egna servrar utan internetanslutning. Era data stannar inom företaget.", status: "Vi söker de första pilotföretagen" },
    bizmap: { line: "Företagskarta över Taiwan", text: "En karta över cirka 1,7 miljoner registrerade verksamheter i Taiwan, till hjälp när ni undersöker marknaden eller söker samarbetspartner. Gränssnittet finns på kinesiska och engelska.", status: "Gratis att använda" },
    more: "Läs mer (på engelska)",
    processTitle: "Så arbetar vi",
    process: [
      { name: "Första samtalet", text: "30 minuter, kostnadsfritt. Ni beskriver uppgiften och vi säger om vi kan hjälpa till." },
      { name: "Offert", text: "Ni får omfattning, kostnad och tidplan skriftligt." },
      { name: "Utveckling och test", text: "Ert team provar tidigt och vi justerar efter synpunkterna." },
      { name: "Driftsättning och stöd", text: "Vi utbildar ert team, lämnar över lösningen och fortsätter gärna med underhållet." },
    ],
    companyTitle: "Om företaget",
    company: [["Företagsnamn", LEGAL], ["Huvudkontor", "Ho Chi Minh-staden, Vietnam"], ["Verksamma i", "Taiwan, USA och Vietnam"], ["Verksamhet", "AI-produkter, AI-integration, systemintegration, skräddarsydd mjukvara"], ["Representant i Taiwan", "Nikolas Doan"]],
    contactTitle: "Kontakt",
    contactText: "Ni får gärna skriva på svenska. Vi svarar på engelska eller med en översättning till svenska.",
    photo: "Ett team i samtal runt ett konferensbord",
    otherLanguages: "Språk",
  },
  ar: {
    title: "دمج الذكاء الاصطناعي وتطوير الأنظمة",
    description: "تساعد TECXMATE الشركات على دمج الذكاء الاصطناعي وربط الأنظمة وتطوير البرمجيات حسب الطلب، وتطوّر منتجاتها الخاصة، ومنها Voltecx لمحاكاة إلكترونيات القدرة.",
    menu: { services: "الخدمات", products: "المنتجات", company: "عن الشركة" },
    h1: "دمج الذكاء الاصطناعي وتطوير الأنظمة",
    lead: "تطوّر TECXMATE منتجاتها الخاصة في الذكاء الاصطناعي، وتساعد الشركات على ربط أنظمتها وتشغيل الذكاء الاصطناعي على خوادمها.",
    call: "احجزوا استشارة أولى مجانية",
    mail: "راسلونا بالبريد الإلكتروني",
    servicesTitle: "الخدمات",
    services: [
      { name: "ربط الأنظمة", text: "نربط أنظمة تخطيط الموارد (ERP) وإدارة العملاء (CRM) والمحاسبة والموقع الإلكتروني عبر واجهات برمجية (API). وعند تسجيل طلب أو بيانات عميل في أحد الأنظمة تُحدَّث في الأنظمة الأخرى." },
      { name: "الذكاء الاصطناعي على خوادمكم", text: "نثبّت نموذج ذكاء اصطناعي مفتوحًا على خادم شركتكم ونربطه بالمستندات والأنظمة الداخلية. يعمل النموذج داخل شبكة الشركة وتبقى البيانات فيها." },
      { name: "مهندسون يعملون مع فريقكم", text: "ينضم مهندس من TECXMATE إلى فريقكم طوال مدة المشروع، ويدرس طريقة العمل الحالية، ويطوّر النظام معكم. ويشمل ذلك التدريب والتسليم." },
      { name: "التطوير حسب الطلب", text: "تطبيقات iOS وAndroid ولوحات إدارة وتحليل بيانات وفق احتياجاتكم. المنتج وشيفرته المصدرية ملك لكم." },
    ],
    productsTitle: "المنتجات",
    productsLead: "مجموعة مختارة من المنتجات التي نطوّرها.",
    voltecx: { line: "محاكاة إلكترونيات القدرة ولوحات الدارات المطبوعة", text: "برنامج لمحاكاة الدارات موجّه إلى المهندسين الذين يصممون محوّلات القدرة. يعمل على الحاسوب وفي المتصفح، ويتضمن مساعدة في التصميم بالذكاء الاصطناعي. الواجهة متاحة بالإنجليزية والصينية.", status: "قيد التطوير" },
    coretecx: { line: "ذكاء اصطناعي للشركات على خوادمها الخاصة", text: "بنية ذكاء اصطناعي تعمل على خوادمكم دون اتصال بالإنترنت، فتبقى بياناتكم داخل الشركة.", status: "نبحث عن أولى الشركات الراغبة في التجربة" },
    bizmap: { line: "خريطة الشركات في تايوان", text: "خريطة تضم نحو 1.7 مليون منشأة مسجلة في تايوان، تفيد في دراسة السوق والبحث عن شركاء. الواجهة متاحة بالصينية والإنجليزية.", status: "متاحة مجانًا" },
    more: "لمعرفة المزيد (بالإنجليزية)",
    processTitle: "طريقة العمل",
    process: [
      { name: "الاستشارة الأولى", text: "30 دقيقة مجانًا. تشرحون المهمة، ونوضح لكم إن كان بإمكاننا المساعدة." },
      { name: "عرض السعر", text: "تستلمون نطاق العمل والتكلفة والموعد كتابةً." },
      { name: "التطوير والتجربة", text: "يجرّب فريقكم الأداة مبكرًا، ونعدّلها وفق ملاحظاته." },
      { name: "التشغيل والدعم", text: "ندرّب فريقكم ونسلّم الحل، ونواصل صيانته إن رغبتم." },
    ],
    companyTitle: "عن الشركة",
    company: [["اسم الشركة", LEGAL], ["المقر الرئيسي", "مدينة هو تشي منه، فيتنام"], ["نعمل في", "تايوان والولايات المتحدة وفيتنام"], ["النشاط", "منتجات الذكاء الاصطناعي، ودمج الذكاء الاصطناعي، وربط الأنظمة، والتطوير حسب الطلب"], ["الممثل في تايوان", "Nikolas Doan"]],
    contactTitle: "تواصلوا معنا",
    contactText: "يسعدنا أن تكتبوا إلينا بالعربية. سنرد بالإنجليزية أو بترجمة إلى العربية.",
    photo: "فريق يتناقش حول طاولة اجتماعات",
    otherLanguages: "اللغات",
  },
  es: {
    title: "Integración de IA y desarrollo de software",
    description: "TECXMATE ayuda a las empresas a integrar la IA, conectar sus sistemas y desarrollar software a medida, y crea productos propios, entre ellos Voltecx, un simulador de electrónica de potencia.",
    menu: { services: "Servicios", products: "Productos", company: "Empresa" },
    h1: "Integración de IA y desarrollo de software",
    lead: "TECXMATE desarrolla sus propios productos de IA y ayuda a las empresas a integrar sus sistemas y a instalar la IA en sus propios servidores.",
    call: "Reservar una primera consulta gratuita",
    mail: "Escribirnos",
    servicesTitle: "Servicios",
    services: [
      { name: "Integración de sistemas", text: "Conectamos ERP, CRM, contabilidad y sitio web mediante API. Un pedido o una ficha de cliente que se registra en un sistema se actualiza en los demás." },
      { name: "IA en sus propios servidores", text: "Instalamos un modelo de IA abierto en el servidor de su empresa y lo conectamos con los documentos y sistemas internos. El modelo funciona dentro de la red de la empresa y los datos permanecen en ella." },
      { name: "Ingenieros integrados en su equipo", text: "Un ingeniero de TECXMATE se incorpora a su equipo durante el proyecto, estudia los procesos actuales y desarrolla el software con ustedes. La formación y la entrega están incluidas." },
      { name: "Desarrollo a medida", text: "Aplicaciones para iOS y Android, paneles de administración y análisis de datos según sus necesidades. El producto y el código fuente son suyos." },
    ],
    productsTitle: "Productos",
    productsLead: "Una selección de lo que desarrollamos.",
    voltecx: { line: "Simulador de electrónica de potencia y circuitos impresos", text: "Un simulador de circuitos para ingenieros que diseñan convertidores de potencia. Funciona en el ordenador y en el navegador, e incluye ayuda de IA para el diseño. La interfaz está disponible en inglés y chino.", status: "En desarrollo" },
    coretecx: { line: "IA para empresas en sus propios servidores", text: "Una infraestructura de IA que funciona sin conexión a Internet en sus propios servidores. Sus datos permanecen en la empresa.", status: "Buscamos las primeras empresas piloto" },
    bizmap: { line: "Mapa de empresas de Taiwán", text: "Un mapa con cerca de 1,7 millones de negocios registrados en Taiwán, útil para estudiar el mercado o buscar socios. La interfaz está disponible en chino e inglés.", status: "Acceso gratuito" },
    more: "Más información (en inglés)",
    processTitle: "Cómo trabajamos",
    process: [
      { name: "Primera consulta", text: "30 minutos, sin coste. Usted describe la tarea y le decimos si podemos ayudarle." },
      { name: "Presupuesto", text: "Recibe por escrito el alcance, el coste y el plazo." },
      { name: "Desarrollo y pruebas", text: "Su equipo prueba la herramienta pronto y la ajustamos según sus comentarios." },
      { name: "Puesta en marcha y soporte", text: "Formamos a su equipo, entregamos la solución y, si lo desea, seguimos ocupándonos del mantenimiento." },
    ],
    companyTitle: "Empresa",
    company: [["Razón social", LEGAL], ["Sede", "Ciudad Ho Chi Minh, Vietnam"], ["Operamos en", "Taiwán, Estados Unidos y Vietnam"], ["Actividad", "Productos de IA, integración de IA, integración de sistemas y desarrollo a medida"], ["Representante en Taiwán", "Nikolas Doan"]],
    contactTitle: "Contacto",
    contactText: "Puede escribirnos en español. Le responderemos en inglés o con una traducción al español.",
    photo: "Un equipo conversa alrededor de una mesa de reuniones",
    otherLanguages: "Idiomas",
  },
  ko: {
    title: "AI 도입 지원 및 시스템 개발",
    description: "TECXMATE는 기업의 AI 도입, 시스템 연동, 맞춤형 소프트웨어 개발을 지원하며, 전력전자 시뮬레이터 Voltecx 등 자체 제품을 개발하고 있습니다.",
    menu: { services: "서비스", products: "제품", company: "회사 소개" },
    h1: "AI 도입 지원 및 시스템 개발",
    lead: "TECXMATE는 자체 AI 제품을 개발하는 한편, 기업의 시스템 연동과 사내 서버 기반 AI 도입을 지원하고 있습니다.",
    call: "무료 상담 예약",
    mail: "이메일 문의",
    servicesTitle: "서비스",
    services: [
      { name: "시스템 연동", text: "ERP, CRM, 회계 시스템, 웹사이트를 API로 연결합니다. 한 시스템에 등록한 주문이나 고객 정보가 다른 시스템에도 반영됩니다." },
      { name: "온프레미스 AI", text: "귀사의 서버에 공개 AI 모델을 설치하고 사내 문서 및 업무 시스템과 연결합니다. AI는 사내 네트워크에서 작동하며 데이터도 사내에 보관됩니다." },
      { name: "전담 엔지니어 협업(FDE)", text: "당사 엔지니어가 프로젝트 기간 동안 귀사 팀에 합류하여 현재 업무 방식을 파악하고 시스템을 함께 개발합니다. 사용 교육과 인수인계까지 지원해 드립니다." },
      { name: "맞춤형 개발", text: "iOS 및 Android 앱, 관리자 페이지, 데이터 분석 화면을 요구 사항에 맞게 설계하고 개발합니다. 결과물과 소스 코드의 권리는 귀사에 있습니다." },
    ],
    productsTitle: "제품",
    productsLead: "당사가 개발하고 있는 제품을 소개합니다.",
    voltecx: { line: "전력전자 및 PCB 시뮬레이터", text: "전력 변환기를 설계하는 엔지니어를 위한 회로 시뮬레이터입니다. 데스크톱과 웹 브라우저에서 사용할 수 있으며, AI 설계 보조 기능을 갖추고 있습니다. 화면은 영어와 중국어로 제공됩니다.", status: "개발 중" },
    coretecx: { line: "자체 서버에서 운영하는 기업용 AI", text: "인터넷 연결 없이 귀사의 서버에서 작동하는 AI 인프라입니다. 데이터가 회사 밖으로 나가지 않습니다.", status: "시범 도입 기업을 모집하고 있습니다" },
    bizmap: { line: "대만 기업 지도", text: "대만에 등록된 약 170만 개 사업체를 담은 지도입니다. 대만 시장 조사나 거래처 발굴에 활용하실 수 있습니다. 화면은 중국어와 영어로 제공됩니다.", status: "무료로 이용 가능" },
    more: "자세히 보기(영어)",
    processTitle: "진행 절차",
    process: [
      { name: "첫 상담", text: "30분간 무료로 진행합니다. 업무 내용을 말씀해 주시면 도움을 드릴 수 있는지 안내해 드립니다." },
      { name: "견적", text: "작업 범위, 비용, 일정을 서면으로 제시해 드립니다." },
      { name: "개발 및 시범 사용", text: "초기 단계부터 직접 사용해 보시고, 의견을 반영하여 조정합니다." },
      { name: "운영 및 유지보수", text: "사용 방법을 교육하고 인수인계를 진행합니다. 이후 유지보수도 지원해 드립니다." },
    ],
    companyTitle: "회사 소개",
    company: [["회사명", LEGAL], ["본사", "베트남 호찌민시"], ["사업 지역", "대만, 미국, 베트남"], ["사업 내용", "AI 제품 개발, AI 도입 지원, 시스템 연동, 맞춤형 개발"], ["대만 대표", "Nikolas Doan"]],
    contactTitle: "문의",
    contactText: "한국어로 문의하실 수 있습니다. 답변은 영어 또는 번역을 거친 한국어로 드리는 점 양해 부탁드립니다.",
    photo: "회의 테이블에 둘러앉아 논의하는 팀",
    otherLanguages: "언어",
  },
}
