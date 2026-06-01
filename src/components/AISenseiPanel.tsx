import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Sparkles, Send, Bot, User, BrainCircuit, RefreshCw, Star, Info, Zap, ChevronRight 
} from 'lucide-react';
import { ChatMessage, JikanAnime, WatchlistItem } from '../types';
import { Language, TRANSLATIONS, getAnimeTitle } from '../localization';

interface AISenseiPanelProps {
  watchlist: WatchlistItem[];
  animeList: JikanAnime[];
  onSelectAnime: (anime: JikanAnime) => void;
  language: Language;
}

const SUGGESTED_PROMPTS_LOCALIZED: Record<Language, string[]> = {
  en: [
    "Recommend me dark, mind-bending thrillers like Death Note.",
    "What is a masterpiece slice-of-life that'll make me cry?",
    "Suggest a hidden gem with a rating higher than 8.0.",
    "Review my Watchlist and recommend what I should watch next."
  ],
  ja: [
    "デスノートのようなダークで頭脳戦を楽しめるスリラーを教えてください。",
    "泣ける日常系（スライスオブライフ）の傑作を教えて。",
    "スコアが8.0以上の隠れた名作アニメをおすすめして。",
    "私の保管庫リストをレビューして、次に観るべき作品を提案してください。"
  ],
  es: [
    "Recomiéndame thrillers oscuros y psicológicos como Death Note.",
    "¿Cuál es una obra maestra de recuentos de la vida que me haga llorar?",
    "Sugiéreme una joya oculta con una valoración mayor a 8.0.",
    "Revisa mi lista y recomiéndame qué debería ver a continuación."
  ],
  fr: [
    "Recommande-moi des thrillers sombres et psychologiques comme Death Note.",
    "Quel est le chef-d'œuvre tranche de vie qui me fera pleurer ?",
    "Suggère-moi une pépite cachée avec une note supérieure à 8.0.",
    "Découvre mon coffre de visionnage et conseille mon prochain anime."
  ],
  de: [
    "Empfiehl mir düstere, psychologische Thriller wie Death Note.",
    "Was ist ein Slice-of-Life-Meisterwerk, das mich zum Weinen bringt?",
    "Schlage mir einen Geheimtipp mit einer Wertung über 8.0 vor.",
    "Schau dir meinen Tresor an und sag mir, was ich als Nächstes sehen soll."
  ],
};

export default function AISenseiPanel({
  watchlist,
  animeList,
  onSelectAnime,
  language,
}: AISenseiPanelProps) {
  const t = TRANSLATIONS[language];
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputVal, setInputVal] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Initialize with a welcome message on mount and update when language changes
  useEffect(() => {
    setMessages([
      {
        id: 'welcome',
        role: 'model',
        content: t.senseiWelcome,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }
    ]);
  }, [language]);

  // Safe scrolling behavior
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const handleSendMessage = async (textToSend: string) => {
    if (!textToSend.trim() || loading) return;

    const userMsg: ChatMessage = {
      id: `msg-${Date.now()}-user`,
      role: 'user',
      content: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    setInputVal('');
    setLoading(true);

    try {
      const historyToSend = [...messages, userMsg].map(m => ({
        role: m.role,
        content: m.content
      }));

      const res = await fetch('/api/gemini/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: historyToSend,
          contextAnimeList: animeList,
          contextWatchlist: watchlist,
          language: language
        })
      });

      const data = await res.json();

      if (data.error) {
        setMessages(prev => [...prev, {
          id: `msg-${Date.now()}-error`,
          role: 'model',
          content: `${t.connFailed} (${data.error})`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }]);
      } else {
        // Find suggested anime from globally synced list
        let matchingAnimeIds: number[] = [];
        if (data.recommendedTitles && Array.isArray(data.recommendedTitles)) {
          data.recommendedTitles.forEach((recTitle: string) => {
            const match = animeList.find(a => 
              a.title.toLowerCase().includes(recTitle.toLowerCase()) || 
              (a.title_english && a.title_english.toLowerCase().includes(recTitle.toLowerCase()))
            );
            if (match) {
              matchingAnimeIds.push(match.mal_id);
            }
          });
        }

        setMessages(prev => [...prev, {
          id: `msg-${Date.now()}-model`,
          role: 'model',
          content: data.reply || "No reply",
          suggestedAnimeIds: matchingAnimeIds.length > 0 ? matchingAnimeIds : undefined,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }]);
      }
    } catch (err) {
      console.error(err);
      setMessages(prev => [...prev, {
        id: `msg-${Date.now()}-error`,
        role: 'model',
        content: t.connFailed,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }]);
    } finally {
      setLoading(false);
    }
  };

  const handleClearHistory = () => {
    setMessages([
      {
        id: `welcome-${Date.now()}`,
        role: 'model',
        content: t.historyCleared,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }
    ]);
  };

  const SUGGESTED_PROMPTS = SUGGESTED_PROMPTS_LOCALIZED[language] || SUGGESTED_PROMPTS_LOCALIZED.en;

  return (
    <div className="flex flex-col h-[650px] sm:h-[700px] bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl">
      
      {/* Panel header banner */}
      <div className="bg-slate-950 p-4 border-b border-slate-800 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-rose-500 flex items-center justify-center text-white shadow">
              <Sparkles className="w-5 h-5 animate-pulse" />
            </div>
            <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-500 rounded-full border-2 border-slate-950" />
          </div>
          <div>
            <h3 className="text-sm font-black text-white flex items-center gap-1 uppercase">
              {t.aiSensei}
            </h3>
            <p className="text-[10px] text-indigo-400 font-bold uppercase tracking-wider">{t.geminiModelDesc}</p>
          </div>
        </div>

        <button
          onClick={handleClearHistory}
          title="Reset conversation"
          className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg cursor-pointer transition border border-transparent hover:border-slate-800"
        >
          <RefreshCw className="w-4 h-4" />
        </button>
      </div>

      {/* Messages Scroll Log */}
      <div className="flex-grow overflow-y-auto p-4 space-y-4 bg-slate-950/20">
        <AnimatePresence initial={false}>
          {messages.map((m) => {
            const isModel = m.role === 'model';
            return (
              <motion.div
                key={m.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`flex gap-3 max-w-[85%] ${isModel ? 'self-start' : 'self-end ml-auto flex-row-reverse'}`}
              >
                {/* Avatar */}
                <div className={`w-8 h-8 rounded-full shrink-0 flex items-center justify-center ${
                  isModel 
                    ? 'bg-indigo-600/30 text-indigo-300 border border-indigo-500/20' 
                    : 'bg-slate-800 text-slate-300'
                }`}>
                  {isModel ? <Bot className="w-4.5 h-4.5" /> : <User className="w-4.5 h-4.5" />}
                </div>

                {/* Content Bubble container */}
                <div className="space-y-2">
                  <div className={`p-3.5 rounded-2xl text-xs sm:text-sm leading-relaxed ${
                    isModel 
                      ? 'bg-slate-900 border border-slate-800/80 text-slate-200 rounded-tl-none' 
                      : 'bg-indigo-600/80 text-white rounded-tr-none shadow-md'
                  }`}>
                    {/* Render message formatting - simpler parse for robust execution */}
                    <div className="whitespace-pre-wrap font-sans space-y-1 text-slate-200 animate-fade-in">
                      {m.content.split('\n\n').map((paragraph, pIdx) => {
                        return (
                          <p key={pIdx}>
                            {paragraph.split('**').map((part, partIdx) => {
                              if (partIdx % 2 === 1) {
                                return <strong key={partIdx} className="text-white font-bold">{part}</strong>;
                              }
                              return part;
                            })}
                          </p>
                        );
                      })}
                    </div>

                    <span className="block text-[8px] text-slate-400 text-right mt-1.5 font-mono">{m.timestamp}</span>
                  </div>

                  {/* Recommendations interactive grid node */}
                  {isModel && m.suggestedAnimeIds && (
                    <div className="space-y-2 mt-2">
                      <p className="text-[10px] font-bold text-indigo-400 capitalize flex items-center gap-1">
                        <Zap className="w-3 h-3 animate-pulse" />
                        {t.interactiveMatches}
                      </p>
                      <div className="grid grid-cols-1 gap-2">
                        {m.suggestedAnimeIds.map(animeId => {
                          const matchedAnime = animeList.find(a => a.mal_id === animeId);
                          if (!matchedAnime) return null;
                          return (
                            <div 
                              key={animeId}
                              onClick={() => onSelectAnime(matchedAnime)}
                              className="flex items-center gap-2.5 p-2 bg-slate-900/90 hover:bg-slate-850 border border-indigo-500/10 hover:border-indigo-500/30 rounded-xl cursor-pointer shadow transition"
                            >
                              <img 
                                src={matchedAnime.images.jpg.small_image_url || matchedAnime.images.jpg.image_url} 
                                alt={getAnimeTitle(matchedAnime, language)}
                                referrerPolicy="no-referrer"
                                className="w-8 h-10 object-cover rounded"
                              />
                              <div className="min-w-0 flex-grow">
                                <h4 className="text-[11px] font-black text-slate-100 truncate leading-snug">{getAnimeTitle(matchedAnime, language)}</h4>
                                <div className="flex items-center gap-1 mt-0.5">
                                  {matchedAnime.score && (
                                    <span className="text-[9px] text-amber-400 font-bold">★ {matchedAnime.score}</span>
                                  )}
                                  <span className="text-[9px] text-slate-400 font-mono">({matchedAnime.type})</span>
                                </div>
                              </div>
                              <ChevronRight className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>

        {loading && (
          <motion.div
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex gap-3 max-w-[85%] self-start"
          >
            <div className="w-8 h-8 rounded-full bg-indigo-600/30 text-indigo-300 border border-indigo-500/20 flex items-center justify-center shrink-0">
              <Bot className="w-4.5 h-4.5" />
            </div>
            <div className="bg-slate-900 p-4 rounded-2xl rounded-tl-none border border-slate-800 text-slate-400 flex items-center gap-2">
              <div className="flex gap-1.5 animate-pulse">
                <span className="w-2 h-2 rounded-full bg-indigo-400 animate-bounce" />
                <span className="w-2 h-2 rounded-full bg-indigo-400 animate-bounce delay-150" />
                <span className="w-2 h-2 rounded-full bg-indigo-400 animate-bounce delay-300" />
              </div>
              <span className="text-xs font-mono">{t.senseiThinking}</span>
            </div>
          </motion.div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Suggested Prompts rail footer or text area */}
      <div className="p-4 bg-slate-950 border-t border-slate-800 shrink-0 space-y-3">
        {messages.length <= 1 && (
          <div className="space-y-1.5">
            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest px-1.5">Suggested conversations</p>
            <div className="flex flex-wrap gap-2">
              {SUGGESTED_PROMPTS.map((prompt, i) => (
                <button
                  key={i}
                  onClick={() => handleSendMessage(prompt)}
                  className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-indigo-300 border border-slate-800 rounded-full text-[11px] text-left transition cursor-pointer font-medium max-w-full truncate"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        )}

        <form 
          onSubmit={(e) => { e.preventDefault(); handleSendMessage(inputVal); }}
          className="flex gap-2"
        >
          <input
            type="text"
            value={inputVal}
            onChange={(e) => setInputVal(e.target.value)}
            placeholder={t.askSenseiPlaceholder}
            className="flex-grow px-4 py-2 text-sm bg-slate-900 border border-slate-800 rounded-lg text-slate-100 placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
          <button
            type="submit"
            disabled={!inputVal.trim() || loading}
            className="p-2.5 bg-indigo-600 disabled:bg-slate-800 text-white rounded-lg hover:bg-indigo-500 transition cursor-pointer disabled:text-slate-500"
          >
            <Send className="w-4 h-4 fill-white animate-pulse" />
          </button>
        </form>
      </div>

    </div>
  );
}
