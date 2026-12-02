import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import {
  ArrowLeft,
  AlertCircle,
  CheckCircle2,
  Loader2,
  Eye,
  EyeOff,
  Mail,
  KeyRound,
  ShieldCheck,
  Lock,
  ExternalLink,
} from 'lucide-react';
import { User, UserRole } from '../types';

interface AuthPageProps {
  initialMode?: 'login' | 'register' | 'forgot_password' | 'reset_password';
  initialAccountType?: 'reader' | 'writer';
  resetToken?: string;
  onSuccess: (role?: UserRole, user?: User) => void;
  onCancel: () => void;
  onNavigate?: (mode: 'login' | 'register' | 'forgot_password' | 'reset_password', token?: string) => void;
  language: 'en' | 'id';
}

export const AuthPage: React.FC<AuthPageProps> = ({
  initialMode = 'login',
  initialAccountType = 'reader',
  resetToken = '',
  onSuccess,
  onCancel,
  onNavigate,
  language,
}) => {
  const isIndo = language === 'id';
  const { login, register, requestPasswordReset, verifyResetToken, resetPassword } = useAuth();
  const [mode, setMode] = useState<'login' | 'register' | 'forgot_password' | 'reset_password'>(initialMode);

  // Sync mode with initialMode prop when it changes
  useEffect(() => {
    if (initialMode) {
      setMode(initialMode);
      if (initialMode !== 'reset_password') {
        setResetCompleted(false);
      }
    }
  }, [initialMode]);

  // Writer / Reader portal toggle for login and registration (Admin can never be registered)
  const [loginRoleTab, setLoginRoleTab] = useState<'all' | 'writer'>(
    initialAccountType === 'writer' ? 'writer' : 'all'
  );
  const [registerRole, setRegisterRole] = useState<'reader' | 'writer'>(initialAccountType);

  useEffect(() => {
    if (initialAccountType === 'writer') {
      setLoginRoleTab('writer');
      setRegisterRole('writer');
    } else {
      setLoginRoleTab('all');
      setRegisterRole('reader');
    }
  }, [initialAccountType]);

  // Extract token from prop or URL hash/query
  const [activeToken, setActiveToken] = useState<string>(() => {
    if (resetToken) return resetToken;
    try {
      const hash = window.location.hash;
      if (hash.includes('token=')) {
        return decodeURIComponent(hash.split('token=')[1].split('&')[0]);
      }
      const search = new URLSearchParams(window.location.search);
      if (search.get('token')) {
        return search.get('token')!;
      }
    } catch (e) {}
    return '';
  });

  useEffect(() => {
    if (resetToken) {
      setActiveToken(resetToken);
    }
  }, [resetToken]);

  // Listen to hash change for token if on reset_password
  useEffect(() => {
    const handleHash = () => {
      const hash = window.location.hash;
      if (hash.includes('token=')) {
        const tokenVal = decodeURIComponent(hash.split('token=')[1].split('&')[0]);
        setActiveToken(tokenVal);
      }
    };
    window.addEventListener('hashchange', handleHash);
    return () => window.removeEventListener('hashchange', handleHash);
  }, []);

  // Form states
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showLoginPassword, setShowLoginPassword] = useState(false);

  // Register states
  const [regFullName, setRegFullName] = useState('');
  const [regUsername, setRegUsername] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regConfirmPassword, setRegConfirmPassword] = useState('');

  // Forgot password states
  const [forgotEmail, setForgotEmail] = useState('');
  const [isForgotLoading, setIsForgotLoading] = useState(false);
  const [forgotResult, setForgotResult] = useState<{
    success: boolean;
    message: string;
    emailSent: boolean;
    devResetLink?: string;
    token?: string;
  } | null>(null);

  // Reset password states
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmNewPassword, setShowConfirmNewPassword] = useState(false);
  const [isResetLoading, setIsResetLoading] = useState(false);
  const [resetCompleted, setResetCompleted] = useState(false);
  const [resetUserEmail, setResetUserEmail] = useState('');

  // Notifications
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  // Clear messages on mode switch
  const switchMode = (newMode: 'login' | 'register' | 'forgot_password' | 'reset_password', token?: string) => {
    setMode(newMode);
    setErrorMessage('');
    setSuccessMessage('');
    if (newMode !== 'reset_password') {
      setResetCompleted(false);
    }
    if (token) {
      setActiveToken(token);
    } else if (newMode === 'login' || newMode === 'register') {
      setActiveToken('');
    }
    onNavigate?.(newMode, token);
  };

  // Submit LOGIN
  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');

    if (!identifier.trim()) {
      setErrorMessage(isIndo ? 'Silakan masukkan email atau username.' : 'Please enter your email or username.');
      return;
    }

    const res = login(
      identifier,
      password,
      loginRoleTab === 'writer' ? 'writer' : undefined
    );
    if (res.success && res.user) {
      onSuccess(res.user.role, res.user);
    } else {
      setErrorMessage(res.error || (isIndo ? 'Gagal masuk.' : 'Login failed.'));
    }
  };

  // Submit REGISTER
  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');

    if (!regFullName.trim() || !regUsername.trim() || !regEmail.trim() || !regPassword) {
      setErrorMessage(isIndo ? 'Harap lengkapi semua kolom pendaftaran.' : 'Please fill out all required fields.');
      return;
    }

    if (regPassword !== regConfirmPassword) {
      setErrorMessage(isIndo ? 'Konfirmasi kata sandi tidak cocok.' : 'Passwords do not match.');
      return;
    }

    // Strict role allowlist: only 'reader' or 'writer' (never 'admin')
    const safeRole: 'reader' | 'writer' = registerRole === 'writer' ? 'writer' : 'reader';
    const res = register(regFullName, regUsername, regEmail, regPassword, safeRole);
    if (res.success && res.user) {
      onSuccess(res.user.role, res.user);
    } else {
      setErrorMessage(res.error || (isIndo ? 'Pendaftaran gagal.' : 'Registration failed.'));
    }
  };

  // Submit FORGOT PASSWORD
  const handleForgotSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');
    setForgotResult(null);

    const cleanEmail = forgotEmail.trim();
    if (!cleanEmail) {
      setErrorMessage(isIndo ? 'Silakan masukkan alamat email akun Anda.' : 'Please enter your registered email address.');
      return;
    }

    // Format validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(cleanEmail)) {
      setErrorMessage(isIndo ? 'Format alamat email tidak valid.' : 'Invalid email address format.');
      return;
    }

    setIsForgotLoading(true);

    try {
      // Simulate real verification processing delay
      await new Promise((resolve) => setTimeout(resolve, 600));

      const res = await requestPasswordReset(cleanEmail);
      setIsForgotLoading(false);

      if (!res.success) {
        setErrorMessage(res.error || res.message || (isIndo ? 'Gagal memproses permohonan.' : 'Request failed.'));
      } else {
        setForgotResult(res);
        setSuccessMessage(res.message);
      }
    } catch (err: any) {
      setIsForgotLoading(false);
      setErrorMessage(isIndo ? 'Terjadi kesalahan sistem saat memproses permintaan.' : 'An error occurred while processing your request.');
    }
  };

  // Submit RESET PASSWORD
  const handleResetSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');

    if (!activeToken) {
      setErrorMessage(isIndo ? 'Token verifikasi tidak ditemukan.' : 'Verification token is missing.');
      return;
    }

    if (!newPassword) {
      setErrorMessage(isIndo ? 'Silakan masukkan kata sandi baru.' : 'Please enter a new password.');
      return;
    }

    if (newPassword.length < 8) {
      setErrorMessage(isIndo ? 'Kata sandi baru harus memiliki panjang minimal 8 karakter.' : 'New password must be at least 8 characters long.');
      return;
    }

    if (newPassword !== confirmNewPassword) {
      setErrorMessage(isIndo ? 'Konfirmasi kata sandi baru tidak sesuai.' : 'New passwords do not match.');
      return;
    }

    setIsResetLoading(true);

    try {
      const checkBefore = verifyResetToken(activeToken);
      if (checkBefore.email) {
        setResetUserEmail(checkBefore.email);
      }
      await new Promise((resolve) => setTimeout(resolve, 600));
      const res = await resetPassword(activeToken, newPassword);
      setIsResetLoading(false);

      if (!res.success) {
        setErrorMessage(res.error || (isIndo ? 'Gagal mengatur ulang kata sandi.' : 'Failed to reset password.'));
      } else {
        setResetCompleted(true);
        setSuccessMessage(res.message || (isIndo ? 'Kata sandi Anda berhasil diperbarui.' : 'Your password has been successfully reset.'));
      }
    } catch (err: any) {
      setIsResetLoading(false);
      setErrorMessage(isIndo ? 'Terjadi kesalahan saat menyimpan kata sandi baru.' : 'An error occurred while saving the new password.');
    }
  };

  // Token Verification Status for reset mode
  const tokenStatus = mode === 'reset_password' ? verifyResetToken(activeToken) : null;

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#23201E] flex flex-col justify-between py-12 px-6 paper-texture relative selection:bg-[#E8DFD0]">
      {/* Top Header with Back Button */}
      <div className="max-w-4xl mx-auto w-full flex items-center justify-between pb-8">
        <button
          onClick={() => {
            if (mode === 'forgot_password' || mode === 'reset_password') {
              setResetCompleted(false);
              switchMode('login');
            } else {
              onCancel();
            }
          }}
          className="flex items-center gap-2 text-xs uppercase tracking-[0.2em] font-medium text-[#73665F] hover:text-[#23201E] transition-colors group cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
          <span>
            {mode === 'forgot_password' || mode === 'reset_password'
              ? (isIndo ? 'Kembali ke Masuk' : 'Back to Sign In')
              : (isIndo ? 'Kembali ke Katalog' : 'Back to Stories')}
          </span>
        </button>

        <span className="font-serif text-2xl font-light tracking-[0.2em] uppercase text-[#23201E]">
          L’ÉCRIN
        </span>
      </div>

      {/* Main Luxury Editorial Container */}
      <div className="max-w-md mx-auto w-full bg-[#FAF7F2] border border-[#E8DFD0] shadow-sm p-8 sm:p-12 relative my-auto">
        {/* Subtle Ornamental Top Line */}
        <div className="flex items-center justify-center gap-2 mb-6 text-xs uppercase tracking-[0.25em] text-[#8C7E78]">
          <span className="w-8 h-px bg-[#B38E5A]" />
          <span>
            {mode === 'login' && (isIndo ? 'Akses Akun' : 'Member Access')}
            {mode === 'register' && (isIndo ? 'Registrasi Pembaca' : 'Reader Enrollment')}
            {mode === 'forgot_password' && (isIndo ? 'Pemulihan Akun' : 'Account Recovery')}
            {mode === 'reset_password' && (isIndo ? 'Kata Sandi Baru' : 'New Credentials')}
          </span>
          <span className="w-8 h-px bg-[#B38E5A]" />
        </div>

        {/* Headings */}
        <h1 className="font-serif text-3xl sm:text-4xl text-center font-light text-[#23201E] tracking-tight mb-2">
          {mode === 'login' && (isIndo ? 'Masuk ke L’ÉCRIN' : 'Sign in to L’ÉCRIN')}
          {mode === 'register' && (isIndo ? 'Daftar Akun Baru' : 'Create an Account')}
          {mode === 'forgot_password' && (isIndo ? 'Lupa Kata Sandi' : 'Forgot Password')}
          {mode === 'reset_password' && (isIndo ? 'Atur Ulang Sandi' : 'Reset Password')}
        </h1>

        <p className="text-xs text-[#73665F] text-center font-serif italic mb-8 max-w-xs mx-auto leading-relaxed">
          {mode === 'login' &&
            (loginRoleTab === 'writer'
              ? isIndo
                ? '«Masuk ke Dashboard Penulis untuk menulis dan mengelola karya Anda.»'
                : '«Sign in to the Writer Dashboard to write and manage your stories.»'
              : isIndo
              ? '«Masukkan akun Administrator, Penulis, atau Pembaca Anda.»'
              : '«Enter your Administrator, Writer, or Reader credentials.»')}
          {mode === 'register' &&
            (registerRole === 'writer'
              ? isIndo
                ? '«Daftar sebagai Penulis untuk menerbitkan novel dan mengelola bab karya Anda.»'
                : '«Register as a Writer to author novels and manage your chapters.»'
              : isIndo
              ? '«Bergabunglah bersama ribuan pembaca setia untuk menyimpan dan menandai kisah favoritmu.»'
              : '«Join our literary circle to save, bookmark, and follow unreleased chapters.»')}
          {mode === 'forgot_password' &&
            (isIndo
              ? '«Masukkan alamat email akun Anda. Kami akan memproses pembuatan tautan reset kata sandi yang aman.»'
              : '«Enter your registered email address. We will generate a secure password reset link.»')}
          {mode === 'reset_password' &&
            (isIndo
              ? '«Buat kata sandi baru untuk akun Anda. Minimal 8 karakter demi keamanan.»'
              : '«Set a new secure password for your account. Minimum 8 characters.»')}
        </p>

        {/* Error Notification */}
        {errorMessage && (
          <div className="mb-6 p-3.5 bg-[#8C3B45]/10 border border-[#8C3B45]/30 text-[#8C3B45] text-xs flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span className="leading-relaxed">{errorMessage}</span>
          </div>
        )}

        {/* Success Notification */}
        {successMessage && (
          <div className="mb-6 p-3.5 bg-[#3D5A45]/10 border border-[#3D5A45]/30 text-[#3D5A45] text-xs flex items-start gap-2.5">
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
            <span className="leading-relaxed">{successMessage}</span>
          </div>
        )}

        {/* ======================================================== */}
        {/* VIEW 1: LOGIN FORM                                      */}
        {/* ======================================================== */}
        {mode === 'login' && (
          <form onSubmit={handleLoginSubmit} className="space-y-5">
            {/* Account Type Selector: Pembaca/Admin vs Penulis */}
            <div className="grid grid-cols-2 border border-[#D5C9B8] bg-[#F5F0EA] text-[10px] uppercase tracking-wider font-semibold">
              <button
                type="button"
                onClick={() => {
                  setLoginRoleTab('all');
                  setErrorMessage('');
                }}
                className={`py-2 text-center transition-colors cursor-pointer ${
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
                  setErrorMessage('');
                }}
                className={`py-2 text-center transition-colors cursor-pointer ${
                  loginRoleTab === 'writer'
                    ? 'bg-[#8C3B45] text-white'
                    : 'text-[#73665F] hover:text-[#23201E]'
                }`}
              >
                {isIndo ? 'Masuk Penulis' : 'Writer Login'}
              </button>
            </div>

            <div>
              <label className="text-[11px] uppercase tracking-wider text-[#73665F] block mb-1.5 font-medium">
                {isIndo ? 'Email atau Username' : 'Email or Username'}
              </label>
              <input
                type="text"
                required
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder={loginRoleTab === 'writer' ? 'clemence / clemence@lecrin.id' : 'admin / madeleine'}
                className="w-full bg-[#FAF7F2] border border-[#D5C9B8] px-3.5 py-2.5 text-sm text-[#23201E] focus:border-[#8C3B45] focus:outline-none transition-colors"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-[11px] uppercase tracking-wider text-[#73665F] font-medium block">
                  {isIndo ? 'Kata Sandi' : 'Password'}
                </label>
                {/* 1. TOMBOL LUPA PASSWORD */}
                <button
                  type="button"
                  onClick={() => switchMode('forgot_password')}
                  className="text-[11px] text-[#8C3B45] hover:text-[#722F37] hover:underline cursor-pointer font-medium transition-colors"
                >
                  {isIndo ? 'Lupa Password?' : 'Forgot Password?'}
                </button>
              </div>

              <div className="relative">
                <input
                  type={showLoginPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-[#FAF7F2] border border-[#D5C9B8] px-3.5 pr-10 py-2.5 text-sm text-[#23201E] focus:border-[#8C3B45] focus:outline-none transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowLoginPassword(!showLoginPassword)}
                  className="absolute right-3 top-3 text-[#8C7E78] hover:text-[#23201E] cursor-pointer"
                  title={showLoginPassword ? 'Hide password' : 'Show password'}
                >
                  {showLoginPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Quick Demo Helper Hint */}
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
                        onSuccess(res.user.role, res.user);
                      }
                    }}
                    className="font-medium text-[#3D5A45] hover:underline cursor-pointer"
                  >
                    Pembaca (madeleine)
                  </button>
                </div>
              )}
            </div>

            <button
              type="submit"
              className="w-full py-3.5 bg-[#23201E] hover:bg-[#383330] text-[#FAF7F2] text-xs uppercase tracking-[0.2em] font-semibold transition-colors mt-2 cursor-pointer shadow-xs"
            >
              {loginRoleTab === 'writer' ? (isIndo ? 'MASUK SEBAGAI PENULIS' : 'SIGN IN AS WRITER') : 'SIGN IN'}
            </button>

            <div className="pt-4 text-center border-t border-[#E8DFD0]">
              <span className="text-xs text-[#73665F]">
                {isIndo ? 'Belum memiliki akun? ' : "Don't have an account? "}
              </span>
              <button
                type="button"
                onClick={() => {
                  if (loginRoleTab === 'writer') setRegisterRole('writer');
                  switchMode('register');
                }}
                className="text-xs font-semibold text-[#8C3B45] hover:underline cursor-pointer"
              >
                {loginRoleTab === 'writer'
                  ? isIndo
                    ? 'Daftar sebagai Penulis'
                    : 'Register as a Writer'
                  : isIndo
                  ? 'Daftar akun sekarang'
                  : 'Create an account'}
              </button>
            </div>
          </form>
        )}

        {/* ======================================================== */}
        {/* VIEW 2: REGISTER FORM                                   */}
        {/* ======================================================== */}
        {mode === 'register' && (
          <form onSubmit={handleRegisterSubmit} className="space-y-4">
            {/* Role Selector: ONLY Reader or Writer (Admin cannot be registered) */}
            <div>
              <label className="text-[11px] uppercase tracking-wider text-[#73665F] block mb-1.5 font-medium">
                {isIndo ? 'Daftar Sebagai *' : 'Account Role *'}
              </label>
              <div className="grid grid-cols-2 border border-[#D5C9B8] bg-[#F5F0EA] text-[10px] uppercase tracking-wider font-semibold">
                <button
                  type="button"
                  onClick={() => setRegisterRole('reader')}
                  className={`py-2 text-center transition-colors cursor-pointer ${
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
                  className={`py-2 text-center transition-colors cursor-pointer ${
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
              <label className="text-[11px] uppercase tracking-wider text-[#73665F] block mb-1 font-medium">
                {isIndo ? 'Nama Lengkap *' : 'Full Name *'}
              </label>
              <input
                type="text"
                required
                value={regFullName}
                onChange={(e) => setRegFullName(e.target.value)}
                placeholder="Madeleine Vance"
                className="w-full bg-[#FAF7F2] border border-[#D5C9B8] px-3 py-2 text-sm text-[#23201E] focus:border-[#8C3B45] focus:outline-none"
              />
            </div>

            <div>
              <label className="text-[11px] uppercase tracking-wider text-[#73665F] block mb-1 font-medium">
                {isIndo ? 'Username *' : 'Username *'}
              </label>
              <input
                type="text"
                required
                value={regUsername}
                onChange={(e) => setRegUsername(e.target.value)}
                placeholder="madeleine_v"
                className="w-full bg-[#FAF7F2] border border-[#D5C9B8] px-3 py-2 text-sm text-[#23201E] focus:border-[#8C3B45] focus:outline-none"
              />
            </div>

            <div>
              <label className="text-[11px] uppercase tracking-wider text-[#73665F] block mb-1 font-medium">
                {isIndo ? 'Email *' : 'Email Address *'}
              </label>
              <input
                type="email"
                required
                value={regEmail}
                onChange={(e) => setRegEmail(e.target.value)}
                placeholder="pembaca@lecrin.id"
                className="w-full bg-[#FAF7F2] border border-[#D5C9B8] px-3 py-2 text-sm text-[#23201E] focus:border-[#8C3B45] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-[11px] uppercase tracking-wider text-[#73665F] block mb-1 font-medium">
                  {isIndo ? 'Kata Sandi *' : 'Password *'}
                </label>
                <input
                  type="password"
                  required
                  value={regPassword}
                  onChange={(e) => setRegPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-[#FAF7F2] border border-[#D5C9B8] px-3 py-2 text-sm text-[#23201E] focus:border-[#8C3B45] focus:outline-none"
                />
              </div>

              <div>
                <label className="text-[11px] uppercase tracking-wider text-[#73665F] block mb-1 font-medium">
                  {isIndo ? 'Ulangi Sandi *' : 'Confirm Password *'}
                </label>
                <input
                  type="password"
                  required
                  value={regConfirmPassword}
                  onChange={(e) => setRegConfirmPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-[#FAF7F2] border border-[#D5C9B8] px-3 py-2 text-sm text-[#23201E] focus:border-[#8C3B45] focus:outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3.5 bg-[#8C3B45] hover:bg-[#722F37] text-white text-xs uppercase tracking-[0.2em] font-semibold transition-colors mt-2 cursor-pointer shadow-xs"
            >
              CREATE ACCOUNT
            </button>

            <div className="pt-4 text-center border-t border-[#E8DFD0]">
              <span className="text-xs text-[#73665F]">
                {isIndo ? 'Sudah memiliki akun? ' : 'Already have an account? '}
              </span>
              <button
                type="button"
                onClick={() => switchMode('login')}
                className="text-xs font-semibold text-[#8C3B45] hover:underline cursor-pointer"
              >
                {isIndo ? 'Masuk sekarang (Sign in)' : 'Sign in'}
              </button>
            </div>
          </form>
        )}

        {/* ======================================================== */}
        {/* VIEW 3: FORGOT PASSWORD FORM (Item 2 & 3)                */}
        {/* ======================================================== */}
        {mode === 'forgot_password' && (
          <div className="space-y-5">
            {!forgotResult ? (
              <form onSubmit={handleForgotSubmit} className="space-y-5">
                <div>
                  <label className="text-[11px] uppercase tracking-wider text-[#73665F] block mb-1.5 font-medium">
                    {isIndo ? 'Alamat Email Terdaftar' : 'Registered Email Address'}
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-[#8C7E78] absolute left-3.5 top-3" />
                    <input
                      type="email"
                      required
                      value={forgotEmail}
                      onChange={(e) => setForgotEmail(e.target.value)}
                      placeholder="madeleine.v@pembaca.id atau admin@lecrin.id"
                      className="w-full bg-[#FAF7F2] border border-[#D5C9B8] pl-10 pr-3.5 py-2.5 text-sm text-[#23201E] focus:border-[#8C3B45] focus:outline-none transition-colors"
                      disabled={isForgotLoading}
                    />
                  </div>
                  <p className="text-[10px] text-[#8C7E78] mt-1.5 font-serif italic">
                    {isIndo
                      ? 'Format email harus valid (misal: user@domain.com).'
                      : 'Must be a valid email format (e.g., user@domain.com).'}
                  </p>
                </div>

                {/* Submit button with loading state */}
                <button
                  type="submit"
                  disabled={isForgotLoading}
                  className="w-full py-3.5 bg-[#23201E] hover:bg-[#383330] disabled:bg-[#73665F] text-[#FAF7F2] text-xs uppercase tracking-[0.2em] font-semibold transition-colors mt-2 cursor-pointer shadow-xs flex items-center justify-center gap-2"
                >
                  {isForgotLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin text-[#FAF7F2]" />
                      <span>{isIndo ? 'MEMPROSES PERMOHONAN...' : 'PROCESSING REQUEST...'}</span>
                    </>
                  ) : (
                    <span>{isIndo ? 'KIRIM LINK RESET PASSWORD' : 'SEND RESET LINK'}</span>
                  )}
                </button>
              </form>
            ) : (
              /* Confirmation & Verification state */
              <div className="space-y-4">
                <div className="p-4 bg-[#F5F0EA] border border-[#D5C9B8] rounded-xs space-y-3">
                  <div className="flex items-start gap-2.5 text-xs text-[#23201E]">
                    <CheckCircle2 className="w-4 h-4 text-[#3D5A45] shrink-0 mt-0.5" />
                    <div className="space-y-1">
                      <p className="font-semibold text-xs text-[#23201E]">
                        {isIndo ? 'Permintaan Berhasil Diproses' : 'Request Successfully Processed'}
                      </p>
                      <p className="text-[11px] text-[#73665F] leading-relaxed">
                        {forgotResult.message}
                      </p>
                    </div>
                  </div>

                  {/* Honest Email Gateway Notice & Secure Verification Link (Requirements 3 & 6) */}
                  <div className="pt-3 border-t border-[#E8DFD0] text-[11px] text-[#73665F] space-y-2">
                    <div className="flex items-start gap-2">
                      <Mail className="w-3.5 h-3.5 text-[#B38E5A] shrink-0 mt-0.5" />
                      <div>
                        <p className="font-medium text-[#23201E]">
                          {isIndo ? 'Status Pengiriman Email:' : 'Email Delivery Status:'}
                        </p>
                        <p className="text-[10px] text-[#73665F] leading-relaxed mt-0.5">
                          {isIndo
                            ? 'Pengiriman email langsung ke kotak masuk membutuhkan konfigurasi gateway SMTP di environment server (.env).'
                            : 'Direct email delivery to inbox requires SMTP gateway credentials in the server environment (.env).'}
                        </p>
                      </div>
                    </div>

                    {forgotResult.token && (
                      <div className="mt-2 pt-2 border-t border-[#E8DFD0] space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] uppercase tracking-wider text-[#8C3B45] font-semibold">
                            {isIndo ? 'Tautan Verifikasi Reset (15 Menit):' : 'Secure Verification Link (15 Mins):'}
                          </span>
                          <span className="text-[9px] font-mono text-[#8C7E78]">
                            Token Aktif
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={() => {
                            switchMode('reset_password', forgotResult.token);
                          }}
                          className="w-full py-2.5 px-3 bg-[#8C3B45] hover:bg-[#722F37] text-white text-xs font-semibold tracking-wider uppercase transition-colors text-center cursor-pointer shadow-xs flex items-center justify-center gap-2"
                        >
                          <KeyRound className="w-3.5 h-3.5" />
                          <span>{isIndo ? 'Buka Halaman Reset Password ↗' : 'Open Reset Password Page ↗'}</span>
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setForgotResult(null);
                    setForgotEmail('');
                    setSuccessMessage('');
                    setErrorMessage('');
                  }}
                  className="w-full py-2 text-xs text-[#73665F] hover:text-[#23201E] underline cursor-pointer text-center"
                >
                  {isIndo ? 'Kirim permohonan untuk email lain' : 'Request for another email'}
                </button>
              </div>
            )}

            {/* Back to Login Link */}
            <div className="pt-4 text-center border-t border-[#E8DFD0]">
              <span className="text-xs text-[#73665F]">
                {isIndo ? 'Sudah ingat kata sandi Anda? ' : 'Remember your password? '}
              </span>
              <button
                type="button"
                onClick={() => switchMode('login')}
                className="text-xs font-semibold text-[#8C3B45] hover:underline cursor-pointer"
              >
                {isIndo ? 'Kembali ke Masuk (Sign in)' : 'Back to Sign in'}
              </button>
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* VIEW 4: RESET PASSWORD FORM (Item 4 & 5)                 */}
        {/* ======================================================== */}
        {mode === 'reset_password' && (
          <div className="space-y-5">
            {resetCompleted ? (
              /* Success state after updating password */
              <div className="space-y-4">
                <div className="p-4 bg-[#3D5A45]/10 border border-[#3D5A45]/30 rounded-xs text-center space-y-2">
                  <div className="w-10 h-10 rounded-full bg-[#3D5A45]/20 text-[#3D5A45] flex items-center justify-center mx-auto">
                    <CheckCircle2 className="w-6 h-6" />
                  </div>
                  <h3 className="font-serif text-lg text-[#23201E]">
                    {isIndo ? 'Kata Sandi Berhasil Disimpan' : 'Password Successfully Reset'}
                  </h3>
                  <p className="text-xs text-[#73665F] leading-relaxed">
                    {isIndo
                      ? 'Kata sandi baru Anda telah diamankan (terenkripsi SHA-256). Token ini telah ditandai kedaluwarsa dan tidak dapat dipakai lagi.'
                      : 'Your new password has been secured (SHA-256 hashed). This token has been invalidated.'}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    const emailToUse = resetUserEmail || tokenStatus?.email || '';
                    setResetCompleted(false);
                    setIdentifier(emailToUse);
                    setPassword('');
                    setActiveToken('');
                    switchMode('login');
                  }}
                  className="w-full py-3.5 bg-[#23201E] hover:bg-[#383330] text-[#FAF7F2] text-xs uppercase tracking-[0.2em] font-semibold transition-colors cursor-pointer shadow-xs flex items-center justify-center gap-2"
                >
                  <Lock className="w-4 h-4" />
                  <span>{isIndo ? 'MASUK KE AKUN SEKARANG' : 'SIGN IN NOW'}</span>
                </button>
              </div>
            ) : !tokenStatus?.valid ? (
              /* Invalid, Expired, or Used Token state */
              <div className="space-y-4">
                <div className="p-4 bg-[#8C3B45]/10 border border-[#8C3B45]/30 rounded-xs space-y-2">
                  <div className="flex items-start gap-2.5 text-xs text-[#8C3B45]">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-semibold text-xs">
                        {isIndo ? 'Tautan Tidak Valid atau Kedaluwarsa' : 'Invalid or Expired Link'}
                      </p>
                      <p className="text-[11px] leading-relaxed mt-1 text-[#8C3B45]">
                        {tokenStatus?.error ||
                          (isIndo
                            ? 'Tautan reset tidak memiliki token verifikasi yang valid, telah kedaluwarsa (15 menit), atau sudah pernah digunakan.'
                            : 'Verification link is invalid, expired (15 mins), or has already been used.')}
                      </p>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => switchMode('forgot_password')}
                  className="w-full py-3 bg-[#8C3B45] hover:bg-[#722F37] text-white text-xs uppercase tracking-[0.18em] font-semibold transition-colors cursor-pointer shadow-xs"
                >
                  {isIndo ? 'AJUKAN TAUTAN RESET BARU' : 'REQUEST NEW RESET LINK'}
                </button>

                <div className="pt-2 text-center">
                  <button
                    type="button"
                    onClick={() => switchMode('login')}
                    className="text-xs text-[#73665F] hover:text-[#23201E] hover:underline cursor-pointer"
                  >
                    {isIndo ? 'Kembali ke Halaman Masuk' : 'Back to Sign In'}
                  </button>
                </div>
              </div>
            ) : (
              /* Valid Token Form: Input new password */
              <form onSubmit={handleResetSubmit} className="space-y-4">
                {/* Verified Account Banner */}
                <div className="p-2.5 bg-[#FAF3EA] border border-[#E8DFD0] rounded-xs flex items-center gap-2 text-xs text-[#73665F]">
                  <ShieldCheck className="w-4 h-4 text-[#3D5A45] shrink-0" />
                  <div className="truncate">
                    <span className="text-[10px] uppercase tracking-wider block text-[#8C7E78]">
                      {isIndo ? 'Akun Terverifikasi:' : 'Verified Account:'}
                    </span>
                    <span className="font-medium text-[#23201E] truncate block">
                      {tokenStatus.email}
                    </span>
                  </div>
                </div>

                {/* Input 1: Kata Sandi Baru */}
                <div>
                  <label className="text-[11px] uppercase tracking-wider text-[#73665F] block mb-1 font-medium">
                    {isIndo ? 'Kata Sandi Baru *' : 'New Password *'}
                  </label>
                  <div className="relative">
                    <input
                      type={showNewPassword ? 'text' : 'password'}
                      required
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="Minimal 8 karakter"
                      className="w-full bg-[#FAF7F2] border border-[#D5C9B8] px-3.5 pr-10 py-2.5 text-sm text-[#23201E] focus:border-[#8C3B45] focus:outline-none transition-colors"
                      disabled={isResetLoading}
                    />
                    <button
                      type="button"
                      onClick={() => setShowNewPassword(!showNewPassword)}
                      className="absolute right-3 top-3 text-[#8C7E78] hover:text-[#23201E] cursor-pointer"
                    >
                      {showNewPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  <p className="text-[10px] text-[#8C7E78] mt-1 font-serif italic">
                    {isIndo ? 'Kebijakan keamanan: minimal 8 karakter.' : 'Security policy: minimum 8 characters.'}
                  </p>
                </div>

                {/* Input 2: Konfirmasi Kata Sandi Baru */}
                <div>
                  <label className="text-[11px] uppercase tracking-wider text-[#73665F] block mb-1 font-medium">
                    {isIndo ? 'Konfirmasi Kata Sandi Baru *' : 'Confirm New Password *'}
                  </label>
                  <div className="relative">
                    <input
                      type={showConfirmNewPassword ? 'text' : 'password'}
                      required
                      value={confirmNewPassword}
                      onChange={(e) => setConfirmNewPassword(e.target.value)}
                      placeholder="Ketik ulang kata sandi baru"
                      className="w-full bg-[#FAF7F2] border border-[#D5C9B8] px-3.5 pr-10 py-2.5 text-sm text-[#23201E] focus:border-[#8C3B45] focus:outline-none transition-colors"
                      disabled={isResetLoading}
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmNewPassword(!showConfirmNewPassword)}
                      className="absolute right-3 top-3 text-[#8C7E78] hover:text-[#23201E] cursor-pointer"
                    >
                      {showConfirmNewPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  {confirmNewPassword && (
                    <p
                      className={`text-[10px] mt-1 ${
                        newPassword === confirmNewPassword ? 'text-[#3D5A45]' : 'text-[#8C3B45]'
                      }`}
                    >
                      {newPassword === confirmNewPassword
                        ? (isIndo ? '✓ Kata sandi cocok.' : '✓ Passwords match.')
                        : (isIndo ? '✗ Kata sandi belum cocok.' : '✗ Passwords do not match.')}
                    </p>
                  )}
                </div>

                {/* Submit button with loading state */}
                <button
                  type="submit"
                  disabled={isResetLoading}
                  className="w-full py-3.5 bg-[#8C3B45] hover:bg-[#722F37] disabled:bg-[#73665F] text-white text-xs uppercase tracking-[0.2em] font-semibold transition-colors mt-2 cursor-pointer shadow-xs flex items-center justify-center gap-2"
                >
                  {isResetLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin text-white" />
                      <span>{isIndo ? 'MENYIMPAN KATA SANDI...' : 'SAVING PASSWORD...'}</span>
                    </>
                  ) : (
                    <span>{isIndo ? 'SIMPAN PASSWORD BARU' : 'SAVE NEW PASSWORD'}</span>
                  )}
                </button>

                <div className="pt-2 text-center">
                  <button
                    type="button"
                    onClick={() => switchMode('login')}
                    className="text-xs text-[#73665F] hover:text-[#23201E] hover:underline cursor-pointer"
                  >
                    {isIndo ? 'Batal dan kembali ke halaman masuk' : 'Cancel and return to login'}
                  </button>
                </div>
              </form>
            )}
          </div>
        )}
      </div>

      {/* Footer Minimalist */}
      <div className="text-center text-[10px] uppercase tracking-[0.24em] text-[#8C7E78] pt-8">
        L’ÉCRIN EDITIONS · MMXXVI
      </div>
    </div>
  );
};
