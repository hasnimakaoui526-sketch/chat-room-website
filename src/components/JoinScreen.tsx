import { useState } from 'react';
import { Heart, ArrowLeft, Sparkles, User, LogIn, UserPlus, Mail, Lock } from 'lucide-react';

interface JoinScreenProps {
  onJoin: (nickname: string) => void;
  onSignIn: (email: string, password: string) => Promise<void>;
  onSignUp: (nickname: string, email: string, password: string) => Promise<void>;
}

type Mode = 'choose' | 'guest' | 'signin' | 'signup';

const COLORS = ['bg-gold-500', 'bg-emerald-600', 'bg-amber-600', 'bg-rose-600', 'bg-sky-700'];

export default function JoinScreen({ onJoin, onSignIn, onSignUp }: JoinScreenProps) {
  const [mode, setMode] = useState<Mode>('choose');
  const [nickname, setNickname] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const color = COLORS[nickname.trim().length % COLORS.length];

  const back = () => {
    setMode('choose');
    setError(null);
    setPassword('');
  };

  const handleGuest = (e: React.FormEvent) => {
    e.preventDefault();
    if (nickname.trim().length >= 2) onJoin(nickname.trim());
  };

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await onSignIn(email.trim(), password);
    } catch (err) {
      setError(
        err instanceof Error && err.message.includes('Invalid login')
          ? 'البريد الإلكتروني أو كلمة المرور غير صحيحة'
          : 'تعذّر تسجيل الدخول، تحقق من البيانات وحاول مجدداً'
      );
    } finally {
      setBusy(false);
    }
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await onSignUp(nickname.trim(), email.trim(), password);
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      if (msg.includes('already registered')) {
        setError('هذا البريد الإلكتروني مسجل بالفعل، جرّب تسجيل الدخول');
      } else if (msg.includes('Password')) {
        setError('كلمة المرور يجب أن تكون 6 أحرف على الأقل');
      } else {
        setError('تعذّر إنشاء الحساب، تحقق من البيانات وحاول مجدداً');
      }
    } finally {
      setBusy(false);
    }
  };

  const options: { key: Mode; icon: typeof User; title: string; desc: string }[] = [
    { key: 'guest', icon: User, title: 'الدخول كزائر', desc: 'باسم مستعار فقط، دون حساب' },
    { key: 'signin', icon: LogIn, title: 'تسجيل الدخول', desc: 'لدي حساب بالفعل' },
    { key: 'signup', icon: UserPlus, title: 'إنشاء حساب', desc: 'حساب دائم بالبريد الإلكتروني' },
  ];

  return (
    <div
      className="min-h-screen bg-night-950 flex items-center justify-center p-4 relative overflow-hidden"
      dir="rtl"
    >
      <div className="absolute top-[-25%] left-1/2 -translate-x-1/2 w-[42rem] h-[42rem] rounded-full bg-gold-500/8 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-20%] right-[-10%] w-[28rem] h-[28rem] rounded-full bg-gold-700/10 blur-[100px] pointer-events-none" />

      <div className="w-full max-w-md relative animate-float-in">
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-24 h-24 rounded-full ambient-glow bg-night-800 mb-7 shadow-glow">
            <Heart className="w-11 h-11 text-gold-400 fill-gold-500/30" />
          </div>
          <h1 className="text-5xl font-extrabold mb-4 gold-text tracking-tight">شات المحبة</h1>
          <p className="text-slate-400 leading-relaxed text-lg">
            حيث تلتقي القلوب في حوار راقٍ
          </p>
        </div>

        <div className="ambient-glow bg-night-800/80 rounded-3xl p-8 shadow-2xl backdrop-blur-xl">
          {mode === 'choose' && (
            <div className="space-y-3 animate-float-in">
              {options.map(({ key, icon: Icon, title, desc }) => (
                <button
                  key={key}
                  onClick={() => setMode(key)}
                  className="w-full flex items-center gap-4 text-right bg-night-900/70 hover:bg-night-700 border border-gold-500/15 hover:border-gold-500/50 rounded-2xl p-4 transition-all duration-300 hover:shadow-glow-sm group"
                >
                  <span className="shrink-0 w-12 h-12 rounded-full bg-gold-500/10 border border-gold-500/30 flex items-center justify-center group-hover:bg-gold-500 transition-colors duration-300">
                    <Icon className="w-5 h-5 text-gold-400 group-hover:text-night-950 transition-colors" />
                  </span>
                  <span>
                    <span className="block text-white font-bold">{title}</span>
                    <span className="block text-xs text-slate-500 mt-0.5">{desc}</span>
                  </span>
                </button>
              ))}
            </div>
          )}

          {mode === 'guest' && (
            <form onSubmit={handleGuest} className="animate-float-in">
              <FormTitle title="الدخول كزائر" onBack={back} />
              <label className="block text-sm font-medium text-gold-300/90 mb-3">
                الاسم المستعار
              </label>
              <div className="flex items-center gap-4 bg-night-900 border border-gold-500/20 rounded-2xl px-5 py-4 focus-within:border-gold-500/60 focus-within:shadow-glow-sm transition-all duration-300">
                <span
                  className={`w-11 h-11 rounded-full ${color} flex items-center justify-center text-white font-bold text-xl shrink-0`}
                >
                  {nickname.trim().charAt(0) || '؟'}
                </span>
                <input
                  autoFocus
                  type="text"
                  value={nickname}
                  onChange={(e) => setNickname(e.target.value)}
                  placeholder="اكتب اسمك هنا"
                  maxLength={20}
                  className="flex-1 bg-transparent text-white placeholder-night-600 text-lg outline-none"
                />
              </div>
              <SubmitButton disabled={nickname.trim().length < 2} label="ادخل إلى شات المحبة" />
              <p className="mt-5 text-xs text-slate-500 flex items-center justify-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-gold-500/70" />
                لا حاجة لحساب أو كلمة مرور
              </p>
            </form>
          )}

          {mode === 'signin' && (
            <form onSubmit={handleSignIn} className="animate-float-in">
              <FormTitle title="تسجيل الدخول" onBack={back} />
              <EmailField email={email} setEmail={setEmail} />
              <PasswordField password={password} setPassword={setPassword} />
              {error && <p className="text-sm text-rose-400 mb-4">{error}</p>}
              <SubmitButton disabled={busy || !email.trim() || !password} label={busy ? 'جارٍ الدخول...' : 'تسجيل الدخول'} />
            </form>
          )}

          {mode === 'signup' && (
            <form onSubmit={handleSignUp} className="animate-float-in">
              <FormTitle title="إنشاء حساب" onBack={back} />
              <label className="block text-sm font-medium text-gold-300/90 mb-2">
                الاسم المستعار
              </label>
              <input
                type="text"
                value={nickname}
                onChange={(e) => setNickname(e.target.value)}
                placeholder="اسمك في الدردشة"
                maxLength={20}
                className="w-full bg-night-900 border border-gold-500/20 rounded-2xl px-4 py-3.5 text-white placeholder-night-600 outline-none focus:border-gold-500/60 focus:shadow-glow-sm transition-all duration-300 mb-4"
              />
              <EmailField email={email} setEmail={setEmail} />
              <PasswordField password={password} setPassword={setPassword} />
              {error && <p className="text-sm text-rose-400 mb-4">{error}</p>}
              <SubmitButton
                disabled={busy || nickname.trim().length < 2 || !email.trim() || password.length < 6}
                label={busy ? 'جارٍ الإنشاء...' : 'إنشاء الحساب'}
              />
              <p className="mt-5 text-xs text-slate-500 text-center">
                كلمة المرور 6 أحرف على الأقل
              </p>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

function FormTitle({ title, onBack }: { title: string; onBack: () => void }) {
  return (
    <div className="flex items-center gap-3 mb-6">
      <button
        type="button"
        onClick={onBack}
        className="w-9 h-9 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center text-slate-400 hover:text-gold-300 transition-colors"
      >
        <ArrowRightSmall />
      </button>
      <h2 className="text-xl font-bold text-white">{title}</h2>
    </div>
  );
}

function ArrowRightSmall() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M5 12h14" />
      <path d="m12 5 7 7-7 7" />
    </svg>
  );
}

function EmailField({ email, setEmail }: { email: string; setEmail: (v: string) => void }) {
  return (
    <div className="mb-4">
      <label className="block text-sm font-medium text-gold-300/90 mb-2">
        البريد الإلكتروني
      </label>
      <div className="flex items-center gap-3 bg-night-900 border border-gold-500/20 rounded-2xl px-4 py-3.5 focus-within:border-gold-500/60 transition-all duration-300">
        <Mail className="w-5 h-5 text-night-600 shrink-0" />
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
          dir="ltr"
          className="flex-1 bg-transparent text-white placeholder-night-600 outline-none text-left"
        />
      </div>
    </div>
  );
}

function PasswordField({
  password,
  setPassword,
}: {
  password: string;
  setPassword: (v: string) => void;
}) {
  return (
    <div className="mb-4">
      <label className="block text-sm font-medium text-gold-300/90 mb-2">كلمة المرور</label>
      <div className="flex items-center gap-3 bg-night-900 border border-gold-500/20 rounded-2xl px-4 py-3.5 focus-within:border-gold-500/60 transition-all duration-300">
        <Lock className="w-5 h-5 text-night-600 shrink-0" />
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="••••••••"
          dir="ltr"
          className="flex-1 bg-transparent text-white placeholder-night-600 outline-none text-left"
        />
      </div>
    </div>
  );
}

function SubmitButton({ disabled, label }: { disabled: boolean; label: string }) {
  return (
    <button
      type="submit"
      disabled={disabled}
      className="mt-2 w-full bg-gradient-to-l from-gold-600 via-gold-500 to-gold-600 hover:brightness-110 disabled:from-night-600 disabled:via-night-600 disabled:to-night-600 disabled:text-slate-500 disabled:cursor-not-allowed text-night-950 font-bold text-lg py-4 rounded-2xl transition-all duration-300 flex items-center justify-center gap-2.5 hover:shadow-glow disabled:shadow-none"
    >
      <ArrowLeft className="w-5 h-5" />
      {label}
    </button>
  );
}
