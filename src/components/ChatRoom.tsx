import { useState, useRef, useEffect } from 'react';
import { ArrowRight, Send, Users, Heart, WifiOff } from 'lucide-react';
import type { Room, Message } from '../types';

interface ChatRoomProps {
  room: Room;
  nickname: string;
  messages: Message[];
  connected: boolean;
  onlineUsers: string[];
  onBack: () => void;
  onSend: (content: string) => Promise<void>;
}

function formatTime(iso: string) {
  return new Date(iso).toLocaleTimeString('ar', { hour: '2-digit', minute: '2-digit' });
}

export default function ChatRoom({
  room,
  nickname,
  messages,
  connected,
  onlineUsers,
  onBack,
  onSend,
}: ChatRoomProps) {
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [showUsers, setShowUsers] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length]);

  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    const content = input.trim();
    if (!content || sending) return;
    setInput('');
    setSending(true);
    try {
      await onSend(content);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="h-screen bg-night-950 flex flex-col relative" dir="rtl">
      <div className="absolute top-[-25%] left-1/2 -translate-x-1/2 w-[45rem] h-[26rem] rounded-full bg-gold-500/5 blur-[130px] pointer-events-none" />

      <header className="border-b border-gold-500/10 bg-night-900/85 backdrop-blur-xl shrink-0 relative z-10">
        <div className="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between gap-3">
          <button
            onClick={onBack}
            className="flex items-center gap-2 text-slate-300 hover:text-gold-300 transition-colors px-3 py-2 rounded-2xl hover:bg-white/5 shrink-0"
          >
            <ArrowRight className="w-5 h-5" />
            <span className="hidden sm:block text-sm">الغرف</span>
          </button>
          <div className="min-w-0 text-center">
            <h1 className="text-lg font-bold gold-text truncate">{room.name}</h1>
            {room.description && (
              <p className="text-xs text-slate-500 truncate">{room.description}</p>
            )}
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {connected ? (
              <Heart className="w-4 h-4 text-gold-400 fill-gold-500/40 animate-pulse-soft" />
            ) : (
              <WifiOff className="w-4 h-4 text-rose-400" />
            )}
            <button
              onClick={() => setShowUsers((v) => !v)}
              className="flex items-center gap-1.5 text-sm text-slate-300 hover:text-gold-300 bg-white/5 hover:bg-white/10 px-3 py-2 rounded-2xl transition-colors border border-gold-500/10"
            >
              <Users className="w-4 h-4" />
              {onlineUsers.length}
            </button>
          </div>
        </div>
        {showUsers && (
          <div className="max-w-4xl mx-auto px-4 pb-3 animate-float-in">
            <div className="bg-night-800/90 border border-gold-500/15 rounded-2xl p-4 flex flex-wrap gap-2">
              {onlineUsers.length === 0 ? (
                <span className="text-sm text-slate-500">لا يوجد مستخدمون متصلون</span>
              ) : (
                onlineUsers.map((user) => (
                  <span
                    key={user}
                    className="text-sm bg-white/5 text-slate-200 border border-gold-500/15 px-3 py-1 rounded-full flex items-center gap-1.5"
                  >
                    <span className="w-2 h-2 rounded-full bg-gold-400 animate-pulse-soft" />
                    {user}
                  </span>
                ))
              )}
            </div>
          </div>
        )}
      </header>

      <main className="flex-1 overflow-y-auto relative z-10">
        <div className="max-w-4xl mx-auto px-4 py-6 space-y-4">
          {messages.length === 0 && (
            <div className="text-center py-20">
              <Heart className="w-14 h-14 text-night-600 mx-auto mb-4" />
              <p className="text-slate-500 text-lg">لا توجد رسائل بعد. ابدأ الحديث بكلمة طيبة.</p>
            </div>
          )}
          {messages.map((msg, i) => {
            const prev = messages[i - 1];
            const grouped =
              prev &&
              prev.nickname === msg.nickname &&
              new Date(msg.created_at).getTime() - new Date(prev.created_at).getTime() <
                5 * 60 * 1000;
            const mine = msg.nickname === nickname;
            return (
              <div
                key={msg.id}
                className={`flex flex-col ${mine ? 'items-start' : 'items-end'} animate-float-in`}
              >
                {!grouped && (
                  <div
                    className={`flex items-center gap-2 mb-1.5 ${mine ? 'flex-row-reverse' : ''}`}
                  >
                    <span className="w-7 h-7 rounded-full bg-gradient-to-br from-gold-500 to-gold-700 flex items-center justify-center text-night-950 text-xs font-bold">
                      {msg.nickname.charAt(0)}
                    </span>
                    <span className="text-xs font-bold text-gold-300/90">{msg.nickname}</span>
                    <span className="text-[10px] text-slate-500">{formatTime(msg.created_at)}</span>
                  </div>
                )}
                <div
                  className={`max-w-[75%] px-5 py-3 leading-relaxed ${
                    mine
                      ? 'bg-gradient-to-l from-gold-600 via-gold-500 to-gold-600 text-night-950 font-medium rounded-3xl rounded-tr-md shadow-glow-sm'
                      : 'bg-night-700/80 text-slate-100 border border-gold-500/10 rounded-3xl rounded-tl-md'
                  }`}
                >
                  {msg.content}
                </div>
              </div>
            );
          })}
          <div ref={bottomRef} />
        </div>
      </main>

      <footer className="border-t border-gold-500/10 bg-night-900/85 backdrop-blur-xl shrink-0 relative z-10">
        <form onSubmit={send} className="max-w-4xl mx-auto px-4 py-4 flex items-center gap-3">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="اكتب كلمة طيبة..."
            maxLength={1000}
            className="flex-1 bg-night-800 border border-gold-500/20 rounded-2xl px-5 py-3.5 text-white placeholder-night-600 outline-none focus:border-gold-500/60 focus:shadow-glow-sm transition-all duration-300"
          />
          <button
            type="submit"
            disabled={!input.trim() || sending}
            className="w-13 h-13 p-3.5 shrink-0 bg-gradient-to-l from-gold-600 via-gold-500 to-gold-600 hover:brightness-110 disabled:from-night-600 disabled:via-night-600 disabled:to-night-600 disabled:text-slate-500 text-night-950 rounded-2xl flex items-center justify-center transition-all duration-300 hover:shadow-glow disabled:shadow-none disabled:cursor-not-allowed"
          >
            <Send className="w-5 h-5 -scale-x-100" />
          </button>
        </form>
      </footer>
    </div>
  );
}
