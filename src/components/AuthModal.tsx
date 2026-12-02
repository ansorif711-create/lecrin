import React, { useState, useEffect } from 'react';
import { User } from '../types';
import { useAuth } from '../context/AuthContext';
import {
  X,
  AlertCircle,
  Check,
  Lock,
  User as UserIcon,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser?: User | null;
  allUsers?: User[];
  onSelectUser?: (user: User) => void;
  onRegisterReader?: (name: string, email: string) => void;
  onNavigateToAdmin?: () => void;
  onNavigateToWriter?: () => void;
  onReaderLoginSuccess?: (user: User) => void;
  language?: 'en' | 'id';
  initialTab?: 'login' | 'register';
  onForgotPassword?: () => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  currentUser: _currentUser,
  allUsers: _allUsers,
  onSelectUser,
  onRegisterReader,
  onNavigateToAdmin,
  onNavigateToWriter,
  onReaderLoginSuccess,
  language = 'id',
  initialTab = 'login',
  onForgotPassword,
}) => {
  const isIndo = language === 'id';
  const { login, register } = useAuth();

  const [tab, setTab] = useState<'login' | 'register'>(initialTab);
  const [loginRoleTab, setLoginRoleTab] = useState<'all' | 'writer'>('all');
  const [registerRole, setRegisterRole] = useState<'reader' | 'writer'>('reader');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');

  // Register form
  const [regName, setRegName] = useState('');
  const [regUsername, setRegUsername] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');

  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    if (isOpen) {
      setTab(initialTab);
      setErrorMsg('');
      setSuccessMsg('');
    }
  }, [isOpen, initialTab]);

  if (!isOpen) return null;

  const handleManualLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (!identifier.trim()) {
      setErrorMsg(isIndo ? 'Silakan masukkan username atau email.' : 'Please enter your username or email.');
      return;
    }

    const res = login(
      identifier.trim(),
      password,
      loginRoleTab === 'writer' ? 'writer' : undefined
    );
    if (res.success && res.user) {

      if (res.user.role === 'admin') {
        setSuccessMsg(isIndo ? 'Berhasil masuk sebagai Admin. Mengalihkan ke Dashboard...' : 'Signed in as Admin. Redirecting...');
        setTimeout(() => {
          onClose();
          setSuccessMsg('');
          onNavigateToAdmin?.();
        }, 350);
      } else if (res.user.role === 'writer') {
        setSuccessMsg(isIndo ? 'Berhasil masuk sebagai Penulis. Mengalihkan ke Writer Studio...' : 'Signed in as Writer. Redirecting...');
        setTimeout(() => {
          onClose();
          setSuccessMsg('');
          onNavigateToWriter?.();
        }, 350);
      } else {
        // PEMBACA: Tutup modal dan langsung buka ucapan selamat datang gelap elegan mewah
        onClose();
        setSuccessMsg('');
        onReaderLoginSuccess?.(res.user);
      }
    } else {
      setErrorMsg(res.error || (isIndo ? 'Username atau kata sandi tidak cocok.' : 'Invalid credentials.'));
    }
  };

  const handleManualRegister = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (!regName.trim() || !regUsername.trim() || !regEmail.trim() || !regPassword) {
      setErrorMsg(isIndo ? 'Lengkapi semua kolom pendaftaran.' : 'Please fill all required fields.');
      return;
    }

    const safeRole: 'reader' | 'writer' = registerRole === 'writer' ? 'writer' : 'reader';
    const res = register(regName.trim(), regUsername.trim(), regEmail.trim(), regPassword, safeRole);
    if (res.success && res.user) {
      onClose();
      if (res.user.role === 'writer') {
        onNavigateToWriter?.();
      } else {
        onReaderLoginSuccess?.(res.user);
      }
    } else {
      setErrorMsg(res.error || (isIndo ? 'Gagal mendaftar.' : 'Registration failed.'));
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-[#FAF7F2] border border-[#E8DFD0] w-full max-w-md shadow-2xl p-7 sm:p-9 relative my-auto">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-1 text-[#8C7E78] hover:text-[#23201E] cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="text-center pb-5 border-b border-[#E8DFD0] mb-5">
          <span className="text-[10px] uppercase tracking-[0.25em] text-[#8C7E78] block mb-1 font-mono">
            L’ÉCRIN EDITIONS
          </span>
          <h2 className="font-serif text-2xl sm:text-3xl font-light text-[#23201E]">
            {tab === 'login'
              ? (isIndo ? 'Masuk ke Akun' : 'Sign In')
              : (isIndo ? 'Daftar Pembaca Baru' : 'Create Account')}
          </h2>
          <p className="text-xs text-[#73665F] font-serif italic mt-1 max-w-xs mx-auto">
            {tab === 'login'
              ? (isIndo ? 'Masukkan akun Administrator, Penulis, atau Pembaca Anda.' : 'Enter your Administrator, Writer, or Reader account.')
              : (isIndo ? 'Daftar akun Pembaca atau Penulis di platform sastra L’ÉCRIN.' : 'Register as a Reader or Writer on L’ÉCRIN.')}
          </p>
        </div>

        {/* Tabs: Masuk / Daftar */}
        <div className="flex border-b border-[#E8DFD0] mb-4 text-xs uppercase tracking-wider font-medium">
          <button
            type="button"
            onClick={() => {
              setTab('login');
              setErrorMsg('');
              setSuccessMsg('');
            }}
            className={`flex-1 py-2.5 text-center border-b-2 transition-colors cursor-pointer ${
              tab === 'login'
                ? 'border-[#8C3B45] text-[#8C3B45] font-bold'
                : 'border-transparent text-[#73665F] hover:text-[#23201E]'
            }`}
          >
            {isIndo ? 'Masuk (Sign In)' : 'Sign In'}
          </button>
          <button
            type="button"
            onClick={() => {
              setTab('register');
              setErrorMsg('');
              setSuccessMsg('');
            }}
            className={`flex-1 py-2.5 text-center border-b-2 transition-colors cursor-pointer ${
              tab === 'register'
                ? 'border-[#8C3B45] text-[#8C3B45] font-bold'
                : 'border-transparent text-[#73665F] hover:text-[#23201E]'
            }`}
          >
            {isIndo ? 'Daftar Akun' : 'Register'}
          </button>
        </div>

        {/* Masuk Cepat sebagai Pembaca Langsung */}
        {tab === 'login' && (
          <div className="mb-4">
            <button
              type="button"
              onClick={() => {
                const res = login('madeleine', 'password123');
                if (res.success && res.user) {
                  onClose();
                  onReaderLoginSuccess?.(res.user);
                }
              }}
              className="w-full py-2.5 px-3 bg-gradient-to-r from-[#FFFDF9] via-[#FAF6F0] to-[#F5ECE0] hover:from-[#F5ECE0] hover:to-[#FAF6F0] border border-[#D4AF37]/90 rounded-xs text-[#7A5B20] text-xs font-serif font-medium tracking-wide flex items-center justify-center gap-2 shadow-2xs hover:shadow-xs cursor-pointer transition-all"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#B38728]" />
              <span>{isIndo ? '✦ Masuk Cepat sebagai Pembaca (Madeleine) ✦' : '✦ Quick Reader Sign In (Madeleine) ✦'}</span>
            </button>
          </div>
        )}

        {/* Notifications */}
        {errorMsg && (
          <div className="mb-4 p-3 bg-[#8C3B45]/10 border border-[#8C3B45]/30 text-[#8C3B45] text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {successMsg && (
          <div className="mb-4 p-3 bg-[#3D5A45]/10 border border-[#3D5A45]/30 text-[#3D5A45] text-xs flex items-center gap-2">
            <Check className="w-4 h-4 shrink-0" />
            <span>{successMsg}</span>
          </div>
        )}

        {/* TAB 1: FORM LOGIN */}
        {tab === 'login' && (
          <form onSubmit={handleManualLogin} className="space-y-4">
            {/* Login Account Type Toggle */}
            <div className="grid grid-cols-2 border border-[#D5C9B8] bg-[#F5F0EA] text-[10px] uppercase tracking-wider font-semibold">
              <button
                type="button"
                onClick={() => {
                  setLoginRoleTab('all');
                  setErrorMsg('');
                }}
                className={`py-1.5 text-center transition-colors cursor-pointer ${
                  loginRoleTab === 'all'
                    ? 'bg-[#23201E] text-[#FAF7F2]'
                    : 'text-[#73665F] hover:text-[#23201E]'
                }`}
              >
                {isIndo ? 'Pembaca / Admin' : 'Reader / Admin'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setLoginRoleTab('writer');
                  setErrorMsg('');
                }}
                className={`py-1.5 text-center transition-colors cursor-pointer ${
                  loginRoleTab === 'writer'
                    ? 'bg-[#8C3B45] text-white'
                    : 'text-[#73665F] hover:text-[#23201E]'
                }`}
              >
                {isIndo ? 'Masuk Penulis' : 'Writer Login'}
              </button>
            </div>

            <div>
              <label className="text-[11px] uppercase tracking-wider text-[#73665F] font-medium block mb-1">
                {isIndo ? 'Email atau Username' : 'Email or Username'}
              </label>
              <div className="relative">
                <UserIcon className="w-4 h-4 text-[#8C7E78] absolute left-3 top-3" />
                <input
                  type="text"
                  required
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder={loginRoleTab === 'writer' ? 'clemence / clemence@lecrin.id' : 'admin / madeleine'}
                  className="w-full bg-white border border-[#D5C9B8] pl-9.5 pr-3.5 py-2.5 text-xs text-[#23201E] focus:border-[#8C3B45] focus:outline-none transition-colors"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-[11px] uppercase tracking-wider text-[#73665F] font-medium block">
                  {isIndo ? 'Kata Sandi' : 'Password'}
                </label>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onForgotPassword?.();
                  }}
                  className="text-[10px] text-[#8C3B45] hover:text-[#722F37] hover:underline cursor-pointer font-medium transition-colors"
                >
                  {isIndo ? 'Lupa Password?' : 'Forgot Password?'}
                </button>
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#8C7E78] absolute left-3 top-3" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-white border border-[#D5C9B8] pl-9.5 pr-3.5 py-2.5 text-xs text-[#23201E] focus:border-[#8C3B45] focus:outline-none transition-colors"
                />
              </div>
            </div>

            {/* Quick Demo Hint */}
            <div className="p-2.5 bg-[#F5F0EA] border border-[#E8DFD0] rounded-xs text-[10px] text-[#73665F] flex flex-wrap items-center justify-between gap-2">
              <span>{loginRoleTab === 'writer' ? 'Akun Penulis:' : 'Akun Demo:'}</span>
              {loginRoleTab === 'writer' ? (
                <div className="flex flex-wrap items-center gap-1.5">
                  {[
                    { u: 'euphamia', label: 'euphamia' },
                    { u: 'clemence', label: 'clemence' },
                    { u: 'julian', label: 'julian' },
                    { u: 'camille', label: 'camille' },
                    { u: 'sophie', label: 'sophie' },
                    { u: 'kenji', label: 'kenji' },
                    { u: 'maya', label: 'maya' },
                  ].map((w, idx) => (
                    <React.Fragment key={w.u}>
                      {idx > 0 && <span className="text-[#D5C9B8]">·</span>}
                      <button
                        type="button"
                        onClick={() => {
                          setLoginRoleTab('writer');
                          setIdentifier(w.u);
                          setPassword('password123');
                        }}
                        className="font-medium text-[#7A5B20] hover:underline cursor-pointer"
                      >
                        {w.label}
                      </button>
                    </React.Fragment>
                  ))}
                </div>
              ) : (
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setLoginRoleTab('all');
                      setIdentifier('admin');
                      setPassword('admin');
                    }}
                    className="font-medium text-[#8C3B45] hover:underline cursor-pointer"
                  >
                    Admin (admin / admin)
                  </button>
                  <span className="text-[#D5C9B8]">·</span>
                  <button
                    type="button"
                    onClick={() => {
                      setLoginRoleTab('writer');
                      setIdentifier('euphamia');
                      setPassword('password123');
                    }}
                    className="font-medium text-[#7A5B20] hover:underline cursor-pointer"
                  >
                    Penulis (euphamia)
                  </button>
                  <span className="text-[#D5C9B8]">·</span>
                  <button
                    type="button"
                    onClick={() => {
                      const res = login('madeleine', 'password123');
                      if (res.success && res.user) {
                        onClose();
                        onReaderLoginSuccess?.(res.user);
                      } else {
                        setIdentifier('madeleine');
                        setPassword('password123');
                      }
                    }}
                    className="font-medium text-[#3D5A45] hover:underline cursor-pointer"
                    title={isIndo ? 'Masuk langsung sebagai Pembaca' : 'Sign in as Reader'}
                  >
                    Pembaca (madeleine)
                  </button>
                </div>
              )}
            </div>

            <button
              type="submit"
              className="w-full py-3 bg-[#23201E] hover:bg-[#383330] text-[#FAF7F2] text-xs uppercase tracking-[0.2em] font-semibold transition-colors mt-2 cursor-pointer shadow-xs"
            >
              {loginRoleTab === 'writer'
                ? isIndo
                  ? 'MASUK SEBAGAI PENULIS'
                  : 'SIGN IN AS WRITER'
                : isIndo
                ? 'MASUK KE AKUN'
                : 'SIGN IN'}
            </button>

            <div className="pt-2 text-center">
              <span className="text-xs text-[#73665F]">
                {isIndo ? 'Belum punya akun? ' : "Don't have an account? "}
              </span>
              <button
                type="button"
                onClick={() => {
                  if (loginRoleTab === 'writer') setRegisterRole('writer');
                  setTab('register');
                  setErrorMsg('');
                }}
                className="text-xs font-semibold text-[#8C3B45] hover:underline cursor-pointer"
              >
                {loginRoleTab === 'writer'
                  ? isIndo
                    ? 'Daftar sebagai penulis'
                    : 'Register as writer'
                  : isIndo
                  ? 'Daftar sekarang'
                  : 'Register here'}
              </button>
            </div>
          </form>
        )}

        {/* TAB 2: FORM REGISTER */}
        {tab === 'register' && (
          <form onSubmit={handleManualRegister} className="space-y-3">
            {/* Account Role Selector: ONLY Reader or Writer (Admin cannot be registered) */}
            <div>
              <label className="text-[11px] uppercase tracking-wider text-[#73665F] font-medium block mb-1">
                {isIndo ? 'Daftar Sebagai *' : 'Register As *'}
              </label>
              <div className="grid grid-cols-2 border border-[#D5C9B8] bg-[#F5F0EA] text-[10px] uppercase tracking-wider font-semibold">
                <button
                  type="button"
                  onClick={() => setRegisterRole('reader')}
                  className={`py-1.5 text-center transition-colors cursor-pointer ${
                    registerRole === 'reader'
                      ? 'bg-[#23201E] text-[#FAF7F2]'
                      : 'text-[#73665F] hover:text-[#23201E]'
                  }`}
                >
                  {isIndo ? 'Pembaca (Reader)' : 'Reader'}
                </button>
                <button
                  type="button"
                  onClick={() => setRegisterRole('writer')}
                  className={`py-1.5 text-center transition-colors cursor-pointer ${
                    registerRole === 'writer'
                      ? 'bg-[#8C3B45] text-white'
                      : 'text-[#73665F] hover:text-[#23201E]'
                  }`}
                >
                  {isIndo ? 'Penulis (Writer)' : 'Writer'}
                </button>
              </div>
            </div>
            <div>
              <label className="text-[11px] uppercase tracking-wider text-[#73665F] font-medium block mb-1">
                {isIndo ? 'Nama Lengkap *' : 'Full Name *'}
              </label>
              <input
                type="text"
                required
                value={regName}
                onChange={(e) => setRegName(e.target.value)}
                placeholder="Madeleine Vance"
                className="w-full bg-white border border-[#D5C9B8] px-3 py-2 text-xs text-[#23201E] focus:border-[#8C3B45] focus:outline-none"
              />
            </div>

            <div>
              <label className="text-[11px] uppercase tracking-wider text-[#73665F] font-medium block mb-1">
                {isIndo ? 'Username *' : 'Username *'}
              </label>
              <input
                type="text"
                required
                value={regUsername}
                onChange={(e) => setRegUsername(e.target.value)}
                placeholder="madeleine_v"
                className="w-full bg-white border border-[#D5C9B8] px-3 py-2 text-xs text-[#23201E] focus:border-[#8C3B45] focus:outline-none"
              />
            </div>

            <div>
              <label className="text-[11px] uppercase tracking-wider text-[#73665F] font-medium block mb-1">
                {isIndo ? 'Email *' : 'Email Address *'}
              </label>
              <input
                type="email"
                required
                value={regEmail}
                onChange={(e) => setRegEmail(e.target.value)}
                placeholder="pembaca@lecrin.id"
                className="w-full bg-white border border-[#D5C9B8] px-3 py-2 text-xs text-[#23201E] focus:border-[#8C3B45] focus:outline-none"
              />
            </div>

            <div>
              <label className="text-[11px] uppercase tracking-wider text-[#73665F] font-medium block mb-1">
                {isIndo ? 'Kata Sandi *' : 'Password *'}
              </label>
              <input
                type="password"
                required
                value={regPassword}
                onChange={(e) => setRegPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-white border border-[#D5C9B8] px-3 py-2 text-xs text-[#23201E] focus:border-[#8C3B45] focus:outline-none"
              />
            </div>

            <button
              type="submit"
              className="w-full py-2.5 bg-[#8C3B45] hover:bg-[#722F37] text-white text-xs uppercase tracking-[0.18em] font-semibold transition-colors mt-2 cursor-pointer shadow-xs"
            >
              {registerRole === 'writer'
                ? isIndo
                  ? 'DAFTAR SEBAGAI PENULIS'
                  : 'REGISTER AS WRITER'
                : isIndo
                ? 'DAFTAR SEBAGAI PEMBACA'
                : 'CREATE ACCOUNT'}
            </button>

            <div className="pt-2 text-center">
              <span className="text-xs text-[#73665F]">
                {isIndo ? 'Sudah memiliki akun? ' : 'Already have an account? '}
              </span>
              <button
                type="button"
                onClick={() => {
                  setTab('login');
                  setErrorMsg('');
                }}
                className="text-xs font-semibold text-[#8C3B45] hover:underline cursor-pointer"
              >
                {isIndo ? 'Masuk sekarang' : 'Sign in'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
