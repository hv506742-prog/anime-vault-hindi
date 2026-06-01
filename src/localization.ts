export type Language = 'en' | 'ja' | 'es' | 'fr' | 'de';

export interface TranslationDict {
  appName: string;
  discover: string;
  myVault: string;
  aiSensei: string;
  localVaultReady: string;
  curatedSeasonHighlight: string;
  watchInfo: string;
  addToList: string;
  saved: string;
  filterSearchTitle: string;
  searchPlaceholder: string;
  allGenres: string;
  allTypes: string;
  sortBy: string;
  score: string;
  popularity: string;
  title: string;
  episodes: string;
  resetFilters: string;
  topRatedSeries: string;
  catalog: string;
  apiSync: string;
  foundXOfY: string;
  noAnimeFound: string;
  synopsisAndDetails: string;
  myVaultTracker: string;
  aiThemeAnalyzer: string;
  globalRating: string;
  rankStatus: string;
  popularityRank: string;
  typeEpCount: string;
  averageLength: string;
  airingStatus: string;
  ageRating: string;
  productionStudio: string;
  viewOnMAL: string;
  genresAndThemes: string;
  synopsis: string;
  noSynopsis: string;
  translateSynopsis: string;
  translating: string;
  configureVaultLog: string;
  watchStatus: string;
  planToWatch: string;
  watching: string;
  completed: string;
  notTracking: string;
  watchingProgress: string;
  trackProgressDesc: string;
  personalNotesLabel: string;
  notesPlaceholder: string;
  saveUpdates: string;
  intellectualAudit: string;
  geminiModelDesc: string;
  deepAnalysisTitle: string;
  analyticalMotifs: string;
  whatMakesThisOutstanding: string;
  askSenseiPlaceholder: string;
  interactiveMatches: string;
  historyCleared: string;
  senseiWelcome: string;
  senseiThinking: string;
  connFailed: string;
  vaultStatsTitle: string;
  totalTracked: string;
  episodesWatched: string;
  yourRating: string;
  statusLogEmpty: string;
  addedOn: string;
  noNotes: string;
  personalNotes: string;
  watchEpisodesAndMovies: string;
  selectTrack: string;
  videoQuality: string;
  sourceServer: string;
  directDownload: string;
  torrentMagnet: string;
  extended1500EpDatabase: string;
  hindiTrack: string;
  tamilTrack: string;
  englishTrack: string;
  spanishTrack: string;
  japaneseTrack: string;
  mostPopularAnime: string;
}

export const LANGUAGES: { code: Language; label: string; flag: string }[] = [
  { code: 'en', label: 'English', flag: '🇺🇸' },
  { code: 'ja', label: '日本語', flag: '🇯🇵' },
  { code: 'es', label: 'Español', flag: '🇪🇸' },
  { code: 'fr', label: 'Français', flag: '🇫🇷' },
  { code: 'de', label: 'Deutsch', flag: '🇩🇪' },
];

export const TRANSLATIONS: Record<Language, TranslationDict> = {
  en: {
    appName: "ANIMEVAULT",
    discover: "Discover",
    myVault: "My Vault",
    aiSensei: "AI Sensei",
    localVaultReady: "Local Vault Ready",
    curatedSeasonHighlight: "Curated Season Highlight",
    watchInfo: "Watch Info",
    addToList: "+ My List",
    saved: "✓ Saved",
    filterSearchTitle: "Filter & Search Catalog",
    searchPlaceholder: "Search series by titles, studios or release...",
    allGenres: "Select Genre",
    allTypes: "Show All Types",
    sortBy: "Sort by",
    score: "Rating Score",
    popularity: "Popularity",
    title: "Alphabetical Title",
    episodes: "Episode Count",
    resetFilters: "Reset Filters",
    topRatedSeries: "Top Rated Series",
    catalog: "Catalog",
    apiSync: "API Sync",
    foundXOfY: "Found {count} titles",
    noAnimeFound: "No anime matched your active filters.",
    synopsisAndDetails: "Synopsis & Details",
    myVaultTracker: "My Vault Tracker",
    aiThemeAnalyzer: "AI Theme Analyzer",
    globalRating: "Global Rating",
    rankStatus: "Rank Status",
    popularityRank: "Popularity Rank",
    typeEpCount: "Type & Episodes",
    averageLength: "Average Length",
    airingStatus: "Airing Status",
    ageRating: "Age Rating",
    productionStudio: "Production Studio",
    viewOnMAL: "View on MyAnimeList.net",
    genresAndThemes: "Genres & Themes",
    synopsis: "Synopsis",
    noSynopsis: "No description provided.",
    translateSynopsis: "✨ Translate Synopsis",
    translating: "Translating...",
    configureVaultLog: "Configure Your Personal Vault Log",
    watchStatus: "Watch Status",
    planToWatch: "Plan to Watch",
    watching: "Watching",
    completed: "Completed",
    notTracking: "Not Tracking",
    watchingProgress: "Watching Progress",
    trackProgressDesc: "Track how far you are in this series",
    personalNotesLabel: "Personal Notes & Reviews",
    notesPlaceholder: "What makes this anime special to you? Note key impressions, favorite character or song...",
    saveUpdates: "Save Updates",
    intellectualAudit: "Sensei's Intellectual Audit",
    geminiModelDesc: "Google Gemini 3.5 Assistant",
    deepAnalysisTitle: "Deep Analysis & Ideology",
    analyticalMotifs: "Analytical Motifs Examined",
    whatMakesThisOutstanding: "What Makes This Outstanding",
    askSenseiPlaceholder: "Ask Sensei for perfect recommendations, review your vault...",
    interactiveMatches: "Interactive Vault matches:",
    historyCleared: "History cleared. Let us chart a new cosmos of recommendations, traveler. What genre or anime shall we explore?",
    senseiWelcome: "Konnichiwa! I am your **Anime Sensei** 🌸. \n\nI am deeply synchronized with the great database of world-class animation. Tell me what visual styles, storylines, or emotional cues you're looking for, or ask me for an absolute critical analysis. \n\n*What story shall we unlock today?*",
    senseiThinking: "Sensei is analytically pondering...",
    connFailed: "Apologies, the connection to the celestial gateway was cut. Check your network or API settings.",
    vaultStatsTitle: "Personal Vault Analytics",
    totalTracked: "Total Tracked",
    episodesWatched: "Episodes Watched",
    yourRating: "Your Rating",
    statusLogEmpty: "Your personal vault is entirely empty! Go explore the Discover tab and add some masterpieces.",
    addedOn: "Added on",
    noNotes: "No personal notes recorded yet.",
    personalNotes: "Personal Notes",
    watchEpisodesAndMovies: "Videos & Streams",
    selectTrack: "Audio Language Track",
    videoQuality: "Video Quality",
    sourceServer: "Streaming Servers",
    directDownload: "Direct Link Downloads",
    torrentMagnet: "Torrent & Magnet Mirrors",
    extended1500EpDatabase: "Unlock 1500-Ep Extended Database",
    hindiTrack: "Hindi (हिन्दी Dub/Sub)",
    tamilTrack: "Tamil (தமிழ் Dub/Sub)",
    englishTrack: "English (Dub/Sub Stereo)",
    spanishTrack: "Spanish (Español Dub/Sub)",
    japaneseTrack: "Japanese (日本語 Original Native)",
    mostPopularAnime: "Most Popular Anime"
  },
  ja: {
    appName: "ANIMEVAULT",
    discover: "発見",
    myVault: "マイ保管庫",
    aiSensei: "AI先生",
    localVaultReady: "ローカル保管庫準備完了",
    curatedSeasonHighlight: "今シーズンのハイライト",
    watchInfo: "詳細情報",
    addToList: "+ マイリスト",
    saved: "✓ 保存済み",
    filterSearchTitle: "カタログをフィルター・検索",
    searchPlaceholder: "タイトル、スタジオ、またはリリースで検索...",
    allGenres: "ジャンル選択",
    allTypes: "すべてのタイプ",
    sortBy: "並び順",
    score: "評価スコア",
    popularity: "人気順",
    title: "タイトル順",
    episodes: "エピソード数",
    resetFilters: "フィルターリセット",
    topRatedSeries: "最高評価のシリーズ",
    catalog: "カタログ",
    apiSync: "API 同期",
    foundXOfY: "{count}件のタイトルが見つかりました",
    noAnimeFound: "フィルターに一致するアニメが見つかりませんでした。",
    synopsisAndDetails: "あらすじと詳細",
    myVaultTracker: "マイ追跡トラッカー",
    aiThemeAnalyzer: "AIテーマ分析",
    globalRating: "総合評価",
    rankStatus: "順位実績",
    popularityRank: "人気順位",
    typeEpCount: "タイプ・話数",
    averageLength: "平均時間",
    airingStatus: "放送状況",
    ageRating: "対象年齢",
    productionStudio: "制作スタジオ",
    viewOnMAL: "MyAnimeList.net で表示する",
    genresAndThemes: "ジャンル・テーマ",
    synopsis: "あらすじ",
    noSynopsis: "説明は提供されていません。",
    translateSynopsis: "✨ あらすじを日本語に翻訳",
    translating: "翻訳中...",
    configureVaultLog: "個人保管庫ログの設定",
    watchStatus: "視聴ステータス",
    planToWatch: "視聴予定",
    watching: "視聴中",
    completed: "視聴完了",
    notTracking: "追跡解除",
    watchingProgress: "視聴進行状況",
    trackProgressDesc: "このシリーズでの視聴話数を更新",
    personalNotesLabel: "個人のメモやレビュー",
    notesPlaceholder: "このアニメのどこが特別ですか？主な印象、お気に入りのキャラクターや曲をメモしてください...",
    saveUpdates: "変更を保存",
    intellectualAudit: "先生の高度な分析",
    geminiModelDesc: "Google Gemini 3.5 アシスタント",
    deepAnalysisTitle: "深い分析とテーマ、世界観",
    analyticalMotifs: "分析された重要モチーフ",
    whatMakesThisOutstanding: "ここが特に傑出している理由",
    askSenseiPlaceholder: "完璧なおすすめ、保管庫の確認など、先生に何でも聞いてください...",
    interactiveMatches: "インタラクティブな該当作品:",
    historyCleared: "履歴がクリアされました。新しい推奨の世界を探索しましょう。どんなジャンルや作品から始めますか？",
    senseiWelcome: "こんにちは！私はあなたのアニメ先生です 🌸。\n\n私は世界クラスのアニメーションデータベースと完全に同期しています。あなたが求めている視覚的なスタイル、ストーリー、感情的な刺激があれば何でも教えてください。また、批判的な分析が必要な場合も気軽にお尋ねください。\n\n*今日はどのような物語を紐解きましょうか？*",
    senseiThinking: "先生が論理的に考慮しています...",
    connFailed: "申し訳ありません。天界のゲートウェイへの接続が切断されました。ネットワークまたはAPI設定を確認してください。",
    vaultStatsTitle: "マイコレクションのデータ分析",
    totalTracked: "登録数",
    episodesWatched: "視聴エピソード数",
    yourRating: "マイ評価",
    statusLogEmpty: "あなたの保管庫は現在空です！「発見」タブを探索し、いくつかの名作を追加してみましょう。",
    addedOn: "追加日",
    noNotes: "個人メモはまだ記録されていません。",
    personalNotes: "個人メモ",
    watchEpisodesAndMovies: "動画とストリーミング",
    selectTrack: "音声音声トラック",
    videoQuality: "画質解像度",
    sourceServer: "配信ストリームサーバー",
    directDownload: "直接ダウンロードリンク",
    torrentMagnet: "トレントマグネットミラー",
    extended1500EpDatabase: "1500話拡張データベースを有効化",
    hindiTrack: "ヒンディー語 (हिन्दी 吹替/字幕)",
    tamilTrack: "タミル語 (தமிழ் 吹替/字幕)",
    englishTrack: "英語 (Dub/Sub ステレオ)",
    spanishTrack: "スペイン語 (Español 吹替/字幕)",
    japaneseTrack: "日本語 (オリジナル音声)",
    mostPopularAnime: "最も人気のあるアニメ"
  },
  es: {
    appName: "ANIMEVAULT",
    discover: "Descubrir",
    myVault: "Mi Bóveda",
    aiSensei: "Sensei IA",
    localVaultReady: "Bóveda Local Lista",
    curatedSeasonHighlight: "Destacado de la Temporada",
    watchInfo: "Info de Vídeo",
    addToList: "+ Mi Lista",
    saved: "✓ Guardado",
    filterSearchTitle: "Filtrar y Buscar Catálogo",
    searchPlaceholder: "Buscar series por títulos, estudios o lanzamiento...",
    allGenres: "Seleccionar Género",
    allTypes: "Mostrar Todos",
    sortBy: "Ordenar por",
    score: "Puntuación de Rating",
    popularity: "Popularidad",
    title: "Título Alfabético",
    episodes: "Número de Episodios",
    resetFilters: "Restablecer Filtros",
    topRatedSeries: "Series Mejor Valoradas",
    catalog: "Catálogo",
    apiSync: "Sincronizado",
    foundXOfY: "Encontrados {count} títulos",
    noAnimeFound: "Ningún anime coincide con los filtros activos.",
    synopsisAndDetails: "Sinopsis y Detalles",
    myVaultTracker: "Mi Rastreador",
    aiThemeAnalyzer: "Analizador de Temas IA",
    globalRating: "Puntuación Global",
    rankStatus: "Rango de Éxito",
    popularityRank: "Rango de Popularidad",
    typeEpCount: "Tipo y Episodios",
    averageLength: "Duración Promedio",
    airingStatus: "Estado de Emisión",
    ageRating: "Clasificación de Edad",
    productionStudio: "Estudio de Producción",
    viewOnMAL: "Ver en MyAnimeList.net",
    genresAndThemes: "Géneros y Temas",
    synopsis: "Sinopsis",
    noSynopsis: "No se ha proporcionado una descripción.",
    translateSynopsis: "✨ Traducir Sinopsis al Español",
    translating: "Traduciendo...",
    configureVaultLog: "Configura tu Registro de Bóveda",
    watchStatus: "Estado de Visualización",
    planToWatch: "Planeo Ver",
    watching: "Viendo",
    completed: "Completado",
    notTracking: "Sin Seguir",
    watchingProgress: "Progreso de Episodios",
    trackProgressDesc: "Lleva el control de qué capítulos has visto",
    personalNotesLabel: "Reseñas e Impresiones Personales",
    notesPlaceholder: "¿Qué hace especial a este anime para ti? Escribe tus opiniones, personajes o canciones favoritas...",
    saveUpdates: "Guardar Cambios",
    intellectualAudit: "Auditoría Intelectual del Sensei",
    geminiModelDesc: "Asistente Google Gemini 3.5",
    deepAnalysisTitle: "Análisis Profundo e Ideología",
    analyticalMotifs: "Motivos Analíticos Examinados",
    whatMakesThisOutstanding: "Qué lo Hace Sobresaliente",
    askSenseiPlaceholder: "Pregúntale al Sensei por recomendaciones perfectas, revisa tu bóveda...",
    interactiveMatches: "Coincidencias interactivas de bóveda:",
    historyCleared: "Historial borrado. Tracemos un nuevo cosmos de recomendaciones, viajero. ¿Qué género o anime exploramos hoy?",
    senseiWelcome: "¡Konnichiwa! Soy tu **Anime Sensei** 🌸. \n\nEstoy profundamente sincronizado con la vasta base de datos de animación mundial. Cuéntame qué estilos visuales, líneas argumentales o tonos emocionales estás buscando, o pídeme un análisis crítico exhaustivo. \n\n*¿Qué historia revelaremos hoy?*",
    senseiThinking: "El Sensei está analizando intelectualmente...",
    connFailed: "Disculpas, la conexión con las puertas divinas se ha cortado. Revisa tu red o ajustes de API.",
    vaultStatsTitle: "Analíticas de tu Bóveda",
    totalTracked: "Total Guardado",
    episodesWatched: "Episodios Vistos",
    yourRating: "Tu Valoración",
    statusLogEmpty: "¡Tu bóveda personal está vacía! Ve a explorar la pestaña Descubrir e incorpora grandes obras de arte.",
    addedOn: "Añadido el",
    noNotes: "No se han escrito notas personales aún.",
    personalNotes: "Notas Personales",
    watchEpisodesAndMovies: "Videos y Transmisiones",
    selectTrack: "Pista de Audio Idioma",
    videoQuality: "Calidad de Video",
    sourceServer: "Servidores de Streaming",
    directDownload: "Descargas Directas",
    torrentMagnet: "Enlaces Torrent y Magnet",
    extended1500EpDatabase: "Desbloquear Base de Datos de 1500 Ep.",
    hindiTrack: "Hindi (Dub/Sub हिन्दी)",
    tamilTrack: "Tamil (Dub/Sub தமிழ்)",
    englishTrack: "Inglés (Dub/Sub Estéreo)",
    spanishTrack: "Español (Dub/Sub Nativo)",
    japaneseTrack: "Japonés (日本語 Audio Original)",
    mostPopularAnime: "Animes Más Populares"
  },
  fr: {
    appName: "ANIMEVAULT",
    discover: "Découvrir",
    myVault: "Mon Coffre",
    aiSensei: "Sensei IA",
    localVaultReady: "Coffre Local Prêt",
    curatedSeasonHighlight: "Vedette de la Saison",
    watchInfo: "Plus d'infos",
    addToList: "+ Ma Liste",
    saved: "✓ Sauvegardé",
    filterSearchTitle: "Filtrer & Rechercher",
    searchPlaceholder: "Rechercher par titre, studio, année...",
    allGenres: "Sélectionner Genre",
    allTypes: "Tous les types",
    sortBy: "Trier par",
    score: "Note d'Évaluation",
    popularity: "Popularité",
    title: "Titre Alphabétique",
    episodes: "Nombre d'Épisodes",
    resetFilters: "Réinitialiser",
    topRatedSeries: "Séries les Mieux Notées",
    catalog: "Catalogue",
    apiSync: "API Synchro",
    foundXOfY: "{count} titres trouvés",
    noAnimeFound: "Aucun anime ne correspond aux filtres actifs.",
    synopsisAndDetails: "Synopsis & Détails",
    myVaultTracker: "Mon Suivi de Visionnage",
    aiThemeAnalyzer: "Analyse de Thèmes IA",
    globalRating: "Note Globale",
    rankStatus: "Classement d'Élite",
    popularityRank: "Rang de Popularité",
    typeEpCount: "Format & Épisodes",
    averageLength: "Durée Moyenne",
    airingStatus: "Statut de Diffusion",
    ageRating: "Classification d'Âge",
    productionStudio: "Studio de Production",
    viewOnMAL: "Voir sur MyAnimeList.net",
    genresAndThemes: "Genres & Thèmes",
    synopsis: "Synopsis",
    noSynopsis: "Aucun synopsis disponible.",
    translateSynopsis: "✨ Traduire le Synopsis en Français",
    translating: "Traduction...",
    configureVaultLog: "Configurer Votre Suivi Personnel",
    watchStatus: "Statut de Visionnage",
    planToWatch: "À Regarder",
    watching: "En cours",
    completed: "Terminé",
    notTracking: "Non Suivi",
    watchingProgress: "Progression d'Épisodes",
    trackProgressDesc: "Suivez votre progression dans la série",
    personalNotesLabel: "Notes Personnelles & Critiques",
    notesPlaceholder: "Qu'est-ce qui rend cet anime spécial pour vous ? Notez vos impressions, personnages ou chansons préférés...",
    saveUpdates: "Enregistrer les modifications",
    intellectualAudit: "Audit Intellectuel du Sensei",
    geminiModelDesc: "Assistant Google Gemini 3.5",
    deepAnalysisTitle: "Analyse Profonde & Idéologique",
    analyticalMotifs: "Motifs Analytiques Examinés",
    whatMakesThisOutstanding: "Pourquoi c'est Exceptionnel",
    askSenseiPlaceholder: "Demander au Sensei des recommandations parfaites, examiner votre coffre...",
    interactiveMatches: "Correspondances interactives :",
    historyCleared: "Historique réinitialisé. Tracons un nouveau cosmos de recommandations, cher voyageur. Quel genre ou anime allons-nous explorer ?",
    senseiWelcome: "Konnichiwa ! Je suis votre **Anime Sensei** 🌸. \n\nJe suis intimement connecté à la plus grande base de données d'animation du monde. Dites-moi quels styles visuels, scénarios ou émotions vous recherchez, ou demandez-moi une critique critique poussée. \n\n*Quelle histoire allons-nous débloquer aujourd'hui ?*",
    senseiThinking: "Le Sensei réfléchit de manière analytique...",
    connFailed: "Désolé, la connexion vers la passerelle céleste a été coupée. Vérifiez vos paramètres réseau ou votre clé API.",
    vaultStatsTitle: "Analyses de Mon Coffre",
    totalTracked: "Total Suivi",
    episodesWatched: "Épisodes Vus",
    yourRating: "Votre Note",
    statusLogEmpty: "Votre coffre est entièrement vide ! Allez explorer l'onglet Découvrir pour y ajouter de merveilleux chefs-d'œuvre.",
    addedOn: "Ajouté le",
    noNotes: "Aucune note personnelle enregistrée.",
    personalNotes: "Notes de Visionnage",
    watchEpisodesAndMovies: "Vidéos & Streaming",
    selectTrack: "Piste Audio de Langue",
    videoQuality: "Qualité Vidéo",
    sourceServer: "Serveurs de Diffusion",
    directDownload: "Téléchargements Directs",
    torrentMagnet: "Miroirs Torrent & Magnet",
    extended1500EpDatabase: "Débloquer la base de 1500 épisodes",
    hindiTrack: "Hindi (Dub/Sub हिन्दी)",
    tamilTrack: "Tamil (Dub/Sub தமிழ்)",
    englishTrack: "Anglais (Dub/Sub Stéréo)",
    spanishTrack: "Espagnol (Dub/Sub)",
    japaneseTrack: "Japonais (日本語 Original)",
    mostPopularAnime: "Animes les Plus Populaires"
  },
  de: {
    appName: "ANIMEVAULT",
    discover: "Entdecken",
    myVault: "Mein Tresor",
    aiSensei: "AI Sensei",
    localVaultReady: "Lokaler Tresor Bereit",
    curatedSeasonHighlight: "Saison-Highlight",
    watchInfo: "Info ansehen",
    addToList: "+ Meine Liste",
    saved: "✓ Gespeichert",
    filterSearchTitle: "Katalog filtern & durchsuchen",
    searchPlaceholder: "Nach Titel, Studio oder Jahr suchen...",
    allGenres: "Genre auswählen",
    allTypes: "Alle Typen",
    sortBy: "Sortieren nach",
    score: "Bewertungsschnitt",
    popularity: "Beliebtheit",
    title: "Alphabetischer Titel",
    episodes: "Episodenanzahl",
    resetFilters: "Filter zurücksetzen",
    topRatedSeries: "Am besten bewertete Serien",
    catalog: "Katalog",
    apiSync: "API-Synchronisiert",
    foundXOfY: "Es wurden {count} Titel gefunden",
    noAnimeFound: "Keine Anime entsprechen den Filtern.",
    synopsisAndDetails: "Handlung & Details",
    myVaultTracker: "Mein Tracker",
    aiThemeAnalyzer: "KI Themen-Analyse",
    globalRating: "Globale Bewertung",
    rankStatus: "Rangstatus",
    popularityRank: "Popularitäts-Rang",
    typeEpCount: "Format & Episoden",
    averageLength: "Durchschnittslänge",
    airingStatus: "Ausstrahlungsstatus",
    ageRating: "Altersfreigabe",
    productionStudio: "Studio",
    viewOnMAL: "Auf MyAnimeList.net ansehen",
    genresAndThemes: "Genres & Themen",
    synopsis: "Handlung",
    noSynopsis: "Keine Beschreibung verfügbar.",
    translateSynopsis: "✨ Handlung ins Deutsche übersetzen",
    translating: "Übersetzt...",
    configureVaultLog: "Konfiguriere deinen persönlichen Tracker",
    watchStatus: "Status",
    planToWatch: "Geplant",
    watching: "Am Schauen",
    completed: "Abgeschlossen",
    notTracking: "Nicht auf Liste",
    watchingProgress: "Fortschritt",
    trackProgressDesc: "Verfolge wie viele Episoden du geschaut hast",
    personalNotesLabel: "Eigene Notizen & Rezensionen",
    notesPlaceholder: "Was macht diesen Anime für dich besonders? Notiere deine Eindrücke, Charaktere oder Musikstücke...",
    saveUpdates: "Fortschritt speichern",
    intellectualAudit: "Analyse des Sensei",
    geminiModelDesc: "Google Gemini 3.5 Assistent",
    deepAnalysisTitle: "Tiefenanalyse & Philosophie",
    analyticalMotifs: "Analysierte Motive",
    whatMakesThisOutstanding: "Besondere Stärken dieses Werks",
    askSenseiPlaceholder: "Frage den Sensei nach perfekten Empfehlungen, überprüfe deinen Tresor...",
    interactiveMatches: "Interaktive Tresor-Übereinstimmungen:",
    historyCleared: "Konversationsverlauf gelöscht. Lass uns ein neues Universum an Empfehlungen erschließen. Welche Genres interessieren dich?",
    senseiWelcome: "Konnichiwa! Ich bin dein **Anime Sensei** 🌸. \n\nIch bin vollkommen synchronisiert mit dem großen globalen Archiv der Anime-Geschichte. Verrate mir einfach deine bevorzugten visuellen Welten oder Emotionen, oder fordere mich zu einer tiefgreifenden Kritik heraus. \n\n*Welche Saga entschlüsseln wir heute?*",
    senseiThinking: "Sensei wägt seine Gedanken ab...",
    connFailed: "Verbindung zum Server fehlgeschlagen. Überprüfe die Netzwerkeinstellungen oder deine API-Keys.",
    vaultStatsTitle: "Tresor-Statistiken",
    totalTracked: "Einträge Gesamt",
    episodesWatched: "Episoden Gesehen",
    yourRating: "Deine Wertung",
    statusLogEmpty: "Dein Tresor ist noch völlig leer! Entdecke den Katalog und füge deine Favoriten hinzu.",
    addedOn: "Hinzugefügt am",
    noNotes: "Bisher sind keine Notizen vermerkt.",
    personalNotes: "Eigene Notizen",
    watchEpisodesAndMovies: "Videos & Streams",
    selectTrack: "Audio-Sprachspur",
    videoQuality: "Videoqualität",
    sourceServer: "Streaming-Server",
    directDownload: "Direkte Download-Links",
    torrentMagnet: "Torrent & Magnet-Mirrors",
    extended1500EpDatabase: "Datenbank auf 1500 Episoden erweitern",
    hindiTrack: "Hindi (Snchr./Untert. हिन्दी)",
    tamilTrack: "Tamil (Snchr./Untert. தமிழ்)",
    englishTrack: "Englisch (Dub/Sub Stereo)",
    spanishTrack: "Spanisch (Snchr./Untert. Español)",
    japaneseTrack: "Japanisch (日本語 Original)",
    mostPopularAnime: "Beliebteste Anime"
  },
};

// Translate Jikan genres on-the-fly for ES, FR, DE, JA
const genreTranslationMap: Record<string, Record<Language, string>> = {
  "Action": { en: "Action", ja: "アクション", es: "Acción", fr: "Action", de: "Action" },
  "Adventure": { en: "Adventure", ja: "冒aventure", es: "Aventura", fr: "Aventure", de: "Abenteuer" },
  "Award Winning": { en: "Award Winning", ja: "受賞作", es: "Premiado", fr: "Lauréat", de: "Prämiert" },
  "Comedy": { en: "Comedy", ja: "コメディ", es: "Comedia", fr: "Comédie", de: "Komödie" },
  "Drama": { en: "Drama", ja: "ドラマ", es: "Drama", fr: "Drame", de: "Drama" },
  "Fantasy": { en: "Fantasy", ja: "ファンタジー", es: "Fantasía", fr: "Fantasy", de: "Fantasy" },
  "Gore": { en: "Gore", ja: "グロテスク", es: "Gore", fr: "Gore", de: "Gore" },
  "Horror": { en: "Horror", ja: "ホラー", es: "Terror", fr: "Horreur", de: "Horror" },
  "Mystery": { en: "Mystery", ja: "ミステリー", es: "Misterio", fr: "Mystère", de: "Mysterie" },
  "Romance": { en: "Romance", ja: "ロマンス", es: "Romance", fr: "Romance", de: "Romantik" },
  "Sci-Fi": { en: "Sci-Fi", ja: "SF", es: "Ciencia Ficción", fr: "Science-Fiction", de: "Science-Fiction" },
  "Slice of Life": { en: "Slice of Life", ja: "日常・スライスオブライフ", es: "Recuentos de la Vida", fr: "Tranche de Vie", de: "Alltagsdrama" },
  "Sports": { en: "Sports", ja: "スポーツ", es: "Deportes", fr: "Sports", de: "Sport" },
  "Supernatural": { en: "Supernatural", ja: "超自然・オカルト", es: "Sobrenatural", fr: "Surnaturel", de: "Übernatürlich" },
  "Suspense": { en: "Suspense", ja: "サスペンス", es: "Suspenso", fr: "Suspense", de: "Thriller und Spannung" },
  "Military": { en: "Military", ja: "ミリタリー", es: "Militar", fr: "Militaire", de: "Militär" },
  "Historical": { en: "Historical", ja: "歴史", es: "Histórico", fr: "Historique", de: "Historisch" },
};

export function translateGenre(genreName: string, lang: Language): string {
  const match = genreTranslationMap[genreName];
  if (match && match[lang]) return match[lang];
  return genreName;
}

// Translate Jikan airing statuses
const statusTranslationMap: Record<string, Record<Language, string>> = {
  "Finished Airing": { en: "Finished Airing", ja: "放送終了", es: "Emisión Finalizada", fr: "Diffusion Terminée", de: "Ausstrahlung Beendet" },
  "Currently Airing": { en: "Currently Airing", ja: "現在放送中", es: "En Emisión", fr: "En cours de diffusion", de: "Wird ausgestrahlt" },
  "Not yet aired": { en: "Not yet aired", ja: "放送開始前", es: "Aún no emitido", fr: "Pas encore diffusé", de: "Noch nicht ausgestrahlt" },
};

export function translateStatus(status: string, lang: Language): string {
  if (!status) return "";
  const match = statusTranslationMap[status];
  if (match && match[lang]) return match[lang];
  return status;
}

// Translate Jikan Type labels
const typeTranslationMap: Record<string, Record<Language, string>> = {
  "TV": { en: "TV Series", ja: "テレビ作品", es: "Serie de TV", fr: "Série TV", de: "TV-Serie" },
  "Movie": { en: "Movie", ja: "映画", es: "Película", fr: "Film", de: "Spielfilm" },
  "OVA": { en: "OVA", ja: "OVA", es: "OVA", fr: "OVA", de: "OVA" },
  "ONA": { en: "ONA", ja: "ONA", es: "ONA", fr: "ONA", de: "ONA" },
  "Special": { en: "Special", ja: "特別篇", es: "Especial", fr: "Spécial", de: "Spezial" },
};

export function translateType(type: string, lang: Language): string {
  if (!type) return "TV";
  const match = typeTranslationMap[type.toUpperCase()] || typeTranslationMap[type] || null;
  if (match && match[lang]) return match[lang];
  return type;
}

// Elegant utility to get local title based on selected language
export function getAnimeTitle(anime: { title: string; title_english?: string | null; title_japanese?: string | null }, lang: Language): string {
  if (lang === 'ja' && anime.title_japanese) {
    return anime.title_japanese;
  }
  if (lang === 'en' && anime.title_english) {
    return anime.title_english;
  }
  // For other languages or absent fields, we can prefer English name if available, otherwise native main Romaji title
  return anime.title_english || anime.title;
}
