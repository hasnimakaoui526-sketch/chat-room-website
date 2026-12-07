import { useState } from 'react';
import { Plus, LogIn, Heart, LogOut } from 'lucide-react';
import type { Room } from '../types';

interface RoomListProps {
  rooms: Room[];
  nickname: string;
  loading: boolean;
  error: string | null;
  onEnterRoom: (room: Room) => void;
  onCreateRoom: (name: string, description: string) => Promise<void>;
  onSignOut: () => void;
}

export default function RoomList({
  rooms,
  nickname,
  loading,
  error,
  onEnterRoom,
  onCreateRoom,
  onSignOut,
}: RoomListProps) {
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [creating, setCreating] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setCreating(true);
    setFormError(null);
    try {
      await onCreateRoom(name.trim(), description.trim());
      setName('');
      setDescription('');
      setShowForm(false);
    } catch (err) {
      setFormError(
        err instanceof Error && err.message.includes('duplicate')
          ? 'يوجد غرفة بهذا الاسم بالفعل'
          : 'تعذّر إنشاء الغرفة، حاول مرة أخرى'
      );
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="min-h-screen bg-night-950 relative" dir="rtl">
      <div className="absolute top-[-20%] left-1/2 -translate-x-1/2 w-[50rem] h-[30rem] rounded-full bg-gold-500/6 blur-[130px] pointer-events-none" />

      <header className="border-b border-gold-500/10 bg-night-900/80 backdrop-blur-xl sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-full ambient-glow bg-night-800 flex items-center justify-center">
              <Heart className="w-5 h-5 text-gold-400 fill-gold-500/30" />
            </div>
            <h1 className="text-2xl font-extrabold gold-text">شات المحبة</h1>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-sm text-slate-300 hidden sm:block">مرحباً، {nickname}</span>
            <button
              onClick={onSignOut}
              className="flex items-center gap-1.5 text-sm text-slate-400 hover:text-gold-300 transition-colors px-3 py-1.5 rounded-xl hover:bg-white/5"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden sm:block">تغيير الاسم</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-10 relative">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl font-bold text-white">غرف اللقاء</h2>
            <p className="text-sm text-slate-500 mt-1">
              {loading ? 'جارٍ التحميل...' : `${rooms.length} غرفة بانتظاركم`}
            </p>
          </div>
          <button
            onClick={() => setShowForm((v) => !v)}
            className="flex items-center gap-2 bg-gradient-to-l from-gold-600 via-gold-500 to-gold-600 text-night-950 font-bold px-5 py-2.5 rounded-2xl transition-all duration-300 hover:brightness-110 hover:shadow-glow"
          >
            <Plus className="w-5 h-5" />
            غرفة جديدة
          </button>
        </div>

        {showForm && (
          <form
            onSubmit={submit}
            className="ambient-glow bg-night-800/80 rounded-3xl p-6 mb-8 space-y-5 animate-float-in"
          >
            <div>
              <label className="block text-sm font-medium text-gold-300/90 mb-2">اسم الغرفة</label>
              <input
                autoFocus
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="مثال: مجلس الود"
                maxLength={40}
                className="w-full bg-night-900 border border-gold-500/20 rounded-2xl px-4 py-3 text-white placeholder-night-600 outline-none focus:border-gold-500/60 focus:shadow-glow-sm transition-all duration-300"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gold-300/90 mb-2">
                الوصف <span className="text-slate-500">(اختياري)</span>
              </label>
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="ما موضوع هذه الغرفة؟"
                maxLength={100}
                className="w-full bg-night-900 border border-gold-500/20 rounded-2xl px-4 py-3 text-white placeholder-night-600 outline-none focus:border-gold-500/60 focus:shadow-glow-sm transition-all duration-300"
              />
            </div>
            {formError && <p className="text-sm text-rose-400">{formError}</p>}
            <button
              type="submit"
              disabled={!name.trim() || creating}
              className="bg-gradient-to-l from-gold-600 via-gold-500 to-gold-600 hover:brightness-110 disabled:from-night-600 disabled:via-night-600 disabled:to-night-600 disabled:text-slate-500 text-night-950 font-bold px-7 py-2.5 rounded-2xl transition-all duration-300 disabled:cursor-not-allowed"
            >
              {creating ? 'جارٍ الإنشاء...' : 'إنشاء الغرفة'}
            </button>
          </form>
        )}

        {error && (
          <div className="bg-rose-500/10 border border-rose-500/30 text-rose-300 rounded-2xl p-4 mb-8 text-sm">
            {error}
          </div>
        )}

        {!loading && rooms.length === 0 && !error && (
          <div className="text-center py-24">
            <Heart className="w-16 h-16 text-night-600 mx-auto mb-5" />
            <p className="text-slate-400 text-lg">لا توجد غرف بعد. كن أول من يفتح باب اللقاء!</p>
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          {rooms.map((room, i) => (
            <button
              key={room.id}
              onClick={() => onEnterRoom(room)}
              style={{ animationDelay: `${Math.min(i * 60, 360)}ms` }}
              className="group text-right ambient-glow bg-night-800/70 hover:bg-night-700/70 rounded-3xl p-6 transition-all duration-300 hover:shadow-glow hover:-translate-y-0.5 animate-float-in"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h3 className="text-xl font-bold text-gold-300 group-hover:text-gold-400 transition-colors truncate">
                    {room.name}
                  </h3>
                  {room.description && (
                    <p className="text-sm text-slate-400 mt-2 leading-relaxed line-clamp-2">
                      {room.description}
                    </p>
                  )}
                  <p className="text-xs text-slate-500 mt-4">
                    {room.created_by ? `فتحها ${room.created_by}` : 'غرفة عامة'}
                  </p>
                </div>
                <div className="shrink-0 flex items-center justify-center w-11 h-11 rounded-full border border-gold-500/30 group-hover:bg-gold-500 group-hover:border-gold-500 transition-all duration-300">
                  <LogIn className="w-5 h-5 text-gold-400 group-hover:text-night-950" />
                </div>
              </div>
            </button>
          ))}
        </div>
      </main>
    </div>
  );
}
