import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { User, ActivityItem, PasswordResetToken } from '../types';
import { INITIAL_USERS, INITIAL_ACTIVITIES } from '../data/mockUsers';

interface AuthContextType {
  currentUser: User | null;
  allUsers: User[];
  activities: ActivityItem[];
  login: (identifier: string, password?: string, requiredRole?: 'writer') => { success: boolean; error?: string; user?: User };
  register: (
    name: string,
    username: string,
    email: string,
    password?: string,
    role?: 'reader' | 'writer'
  ) => { success: boolean; error?: string; user?: User; pendingApproval?: boolean };
  logout: () => void;
  switchUser: (user: User) => void;
  suspendUser: (userId: string) => void;
  reactivateUser: (userId: string) => void;
  approveUser: (userId: string) => void;
  rejectUser: (userId: string) => void;
  mergeRemoteUsers: (remoteUsers: User[]) => void;
  mergeRemoteActivities: (remoteActivities: ActivityItem[]) => void;
  addActivity: (activity: Omit<ActivityItem, 'id'>) => void;
  requestPasswordReset: (email: string) => Promise<{
    success: boolean;
    message: string;
    emailSent: boolean;
    devResetLink?: string;
    token?: string;
    error?: string;
  }>;
  verifyResetToken: (token: string) => {
    valid: boolean;
    email?: string;
    error?: string;
  };
  resetPassword: (token: string, newPassword: string) => Promise<{
    success: boolean;
    error?: string;
    message?: string;
  }>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [allUsers, setAllUsers] = useState<User[]>(() => {
    try {
      const stored = localStorage.getItem('lecrin_auth_users');
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) {
          const normalized = parsed.map((u: User) =>
            (u.role as string) === 'author' ? { ...u, role: 'writer' as const } : u
          );
          const existingIds = new Set(normalized.map((u: User) => u.id));
          const missingInitial = INITIAL_USERS.filter((u) => !existingIds.has(u.id));
          return [...normalized, ...missingInitial];
        }
      }
    } catch (e) {}
    return INITIAL_USERS;
  });

  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    try {
      const stored = localStorage.getItem('lecrin_current_session_user');
      if (stored) {
        const parsed = JSON.parse(stored);
        if (parsed && parsed.id) {
          if (parsed.status && parsed.status !== 'active') {
            return null;
          }
          if ((parsed.role as string) === 'author') {
            return { ...parsed, role: 'writer' };
          }
          return parsed;
        }
      }
    } catch (e) {}
    // Unauthenticated by default so user can click 'MASUK' at top right
    return null;
  });

  const [activities, setActivities] = useState<ActivityItem[]>(() => {
    try {
      const stored = localStorage.getItem('lecrin_activities');
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {}
    return INITIAL_ACTIVITIES;
  });

  // Save changes
  useEffect(() => {
    try {
      localStorage.setItem('lecrin_auth_users', JSON.stringify(allUsers));
    } catch (e) {}
  }, [allUsers]);

  useEffect(() => {
    try {
      if (currentUser) {
        localStorage.setItem('lecrin_current_session_user', JSON.stringify(currentUser));
      } else {
        localStorage.removeItem('lecrin_current_session_user');
      }
    } catch (e) {}
  }, [currentUser]);

  useEffect(() => {
    try {
      localStorage.setItem('lecrin_activities', JSON.stringify(activities));
    } catch (e) {}
  }, [activities]);

  const addActivity = (item: Omit<ActivityItem, 'id'>) => {
    const newItem: ActivityItem = {
      ...item,
      id: `act-${Date.now()}`,
    };
    setActivities((prev) => [newItem, ...prev.slice(0, 40)]);
  };

  const login = (
    identifier: string,
    password?: string,
    requiredRole?: 'writer'
  ): { success: boolean; error?: string; user?: User } => {
    const cleanId = identifier.trim().toLowerCase();
    const user = allUsers.find(
      (u) => u.username.toLowerCase() === cleanId || u.email.toLowerCase() === cleanId
    );

    if (!user) {
      return {
        success: false,
        error: 'Akun tidak ditemukan. Silakan periksa kembali email atau username Anda.',
      };
    }

    if (user.status === 'suspended') {
      return {
        success: false,
        error: 'Akun Anda sedang ditangguhkan oleh Administrator. Silakan hubungi redaksi L’ÉCRIN untuk bantuan.',
      };
    }

    // Password verification
    if (user.password && (!password || user.password !== password)) {
      return {
        success: false,
        error: 'Kata sandi tidak sesuai. Silakan coba kembali.',
      };
    }

    if (user.status === 'pending') {
      return {
        success: false,
        error: 'Akun Penulis Anda masih menunggu persetujuan (ACC) Administrator. Silakan tunggu konfirmasi Admin sebelum masuk.',
      };
    }

    if (user.status === 'rejected') {
      return {
        success: false,
        error: 'Pengajuan akun Penulis Anda tidak disetujui oleh Administrator.',
      };
    }

    if (requiredRole && user.role !== requiredRole) {
      return {
        success: false,
        error: 'Portal ini khusus akun Penulis. Silakan gunakan akun Penulis atau pilih masuk Pembaca / Admin.',
      };
    }

    // Update lastLogin
    const updatedUser: User = {
      ...user,
      lastLogin: 'Baru saja (Sedang Aktif)',
    };

    setAllUsers((prev) => prev.map((u) => (u.id === user.id ? updatedUser : u)));
    setCurrentUser(updatedUser);

    addActivity({
      type: 'chapter',
      title:
        updatedUser.role === 'admin'
          ? 'Administrator masuk ke konsol'
          : updatedUser.role === 'writer'
          ? 'Penulis masuk ke dashboard penulis'
          : 'Pembaca masuk ke sesi membaca',
      username: updatedUser.username,
      timestamp: 'Baru saja',
      detail: `${updatedUser.name} masuk ke akun`,
    });

    return { success: true, user: updatedUser };
  };

  const register = (
    name: string,
    username: string,
    email: string,
    password?: string,
    requestedRole: 'reader' | 'writer' = 'reader'
  ): { success: boolean; error?: string; user?: User; pendingApproval?: boolean } => {
    const cleanUser = username.trim().toLowerCase();
    const cleanEmail = email.trim().toLowerCase();

    // Enforce strict role allowlist: admin role can NEVER be assigned during registration
    const assignedRole: 'reader' | 'writer' = requestedRole === 'writer' ? 'writer' : 'reader';

    // Check duplicate username or email
    const existing = allUsers.find(
      (u) => u.username.toLowerCase() === cleanUser || u.email.toLowerCase() === cleanEmail
    );

    if (existing) {
      return {
        success: false,
        error: 'Username atau email ini sudah terdaftar. Silakan gunakan yang lain atau masuk ke akun Anda.',
      };
    }

    const isWriterSignup = assignedRole === 'writer';
    const userId = isWriterSignup ? `writer-${Date.now()}` : `reader-${Date.now()}`;
    const newUser: User = {
      id: userId,
      ...(isWriterSignup ? { authorId: userId } : {}),
      name: name.trim(),
      username: cleanUser,
      email: cleanEmail,
      password: password || 'password123',
      role: assignedRole,
      status: isWriterSignup ? 'pending' : 'active',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80',
      bio:
        isWriterSignup
          ? 'Calon penulis karya sastra original di platform L’ÉCRIN.'
          : 'Pembaca baru di platform sastra L’ÉCRIN.',
      createdAt: 'Hari ini',
      lastLogin: isWriterSignup ? 'Menunggu ACC Admin' : 'Baru saja (Sedang Aktif)',
      ...(!isWriterSignup
        ? {
            booksReadCount: 0,
            currentlyReading: 'Menjelajahi koleksi novel',
            savedStoriesCount: 0,
            bookmarksCount: 0,
          }
        : {}),
    };

    setAllUsers((prev) => [...prev, newUser]);

    if (!isWriterSignup) {
      setCurrentUser(newUser);
    }

    addActivity({
      type: 'register',
      title: isWriterSignup
        ? 'Pengajuan akun penulis baru (menunggu ACC)'
        : 'Pembaca baru mendaftar',
      username: newUser.username,
      timestamp: 'Baru saja',
      detail: isWriterSignup
        ? `${newUser.name} mengajukan pendaftaran penulis & menunggu persetujuan Admin`
        : `${newUser.name} resmi bergabung sebagai pembaca`,
    });

    return {
      success: true,
      user: newUser,
      pendingApproval: isWriterSignup,
    };
  };

  const logout = () => {
    setCurrentUser(null);
  };

  const switchUser = (user: User) => {
    if (user.status !== 'active') return;
    setCurrentUser(user);
  };

  const suspendUser = (userId: string) => {
    setAllUsers((prev) =>
      prev.map((u) => (u.id === userId ? { ...u, status: 'suspended' } : u))
    );
    if (currentUser?.id === userId) {
      setCurrentUser(null);
    }
  };

  const reactivateUser = (userId: string) => {
    setAllUsers((prev) =>
      prev.map((u) => (u.id === userId ? { ...u, status: 'active' } : u))
    );
  };

  const approveUser = (userId: string) => {
    const target = allUsers.find((u) => u.id === userId);
    setAllUsers((prev) =>
      prev.map((u) =>
        u.id === userId
          ? {
              ...u,
              status: 'active',
              lastLogin:
                u.lastLogin === 'Menunggu ACC Admin' || !u.lastLogin
                  ? 'Disetujui Admin (Siap masuk)'
                  : u.lastLogin,
            }
          : u
      )
    );
    if (target) {
      addActivity({
        type: 'register',
        title: 'Admin menyetujui akun penulis (ACC)',
        username: target.username,
        timestamp: 'Baru saja',
        detail: `Akun penulis ${target.name} (@${target.username}) telah di-ACC oleh Administrator`,
      });
    }
  };

  const rejectUser = (userId: string) => {
    const target = allUsers.find((u) => u.id === userId);
    setAllUsers((prev) =>
      prev.map((u) => (u.id === userId ? { ...u, status: 'rejected' } : u))
    );
    if (currentUser?.id === userId) {
      setCurrentUser(null);
    }
    if (target) {
      addActivity({
        type: 'register',
        title: 'Admin menolak pengajuan akun penulis',
        username: target.username,
        timestamp: 'Baru saja',
        detail: `Pengajuan akun penulis ${target.name} (@${target.username}) ditolak`,
      });
    }
  };

  const mergeRemoteUsers = useCallback((remoteUsers: User[]) => {
    if (!Array.isArray(remoteUsers) || remoteUsers.length === 0) return;
    setAllUsers((prev) => {
      const localIndexById = new Map(prev.map((u, idx) => [u.id, idx]));
      let changed = false;
      const merged = [...prev];

      for (const remote of remoteUsers) {
        if (!remote?.id) continue;
        const existingIdx = localIndexById.get(remote.id);
        if (existingIdx === undefined) {
          merged.push(remote);
          localIndexById.set(remote.id, merged.length - 1);
          changed = true;
        } else {
          const local = merged[existingIdx];
          const nextUser: User = {
            ...local,
            ...remote,
            password: local.password ?? remote.password,
            passwordHash: local.passwordHash ?? remote.passwordHash,
          };
          const same =
            local.name === nextUser.name &&
            local.username === nextUser.username &&
            local.email === nextUser.email &&
            local.role === nextUser.role &&
            local.status === nextUser.status &&
            local.lastLogin === nextUser.lastLogin &&
            local.bio === nextUser.bio;
          if (!same) {
            merged[existingIdx] = nextUser;
            changed = true;
          }
        }
      }
      return changed ? merged : prev;
    });
  }, []);

  const mergeRemoteActivities = useCallback((remoteActivities: ActivityItem[]) => {
    if (!Array.isArray(remoteActivities) || remoteActivities.length === 0) return;
    setActivities((prev) => {
      const seen = new Set(prev.map((a) => a.id));
      const additions = remoteActivities.filter((a) => a?.id && !seen.has(a.id));
      if (additions.length === 0) return prev;
      return [...prev, ...additions].slice(0, 60);
    });
  }, []);

  // Persistent password reset tokens storage
  const [resetTokens, setResetTokens] = useState<PasswordResetToken[]>(() => {
    try {
      const stored = localStorage.getItem('lecrin_password_reset_tokens');
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch (e) {}
    return [];
  });

  useEffect(() => {
    try {
      localStorage.setItem('lecrin_password_reset_tokens', JSON.stringify(resetTokens));
    } catch (e) {}
  }, [resetTokens]);

  const requestPasswordReset = async (
    email: string
  ): Promise<{ success: boolean; message: string; emailSent: boolean; devResetLink?: string; token?: string; error?: string }> => {
    const cleanEmail = email.trim().toLowerCase();

    // Validasi format email standar
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!cleanEmail || !emailRegex.test(cleanEmail)) {
      return {
        success: false,
        emailSent: false,
        message: 'Format alamat email tidak valid. Silakan periksa kembali email Anda.',
        error: 'Format email tidak valid',
      };
    }

    // Rate limiting: Batasi permintaan reset maksimal 1 kali per 60 detik per email
    const recentRequest = resetTokens.find(
      (t) => t.email.toLowerCase() === cleanEmail && Date.now() - t.createdAt < 60 * 1000
    );
    if (recentRequest) {
      return {
        success: false,
        emailSent: false,
        message: 'Permintaan reset kata sandi terlalu sering. Harap tunggu 1 menit sebelum mengirim ulang permohonan.',
        error: 'Rate limit: Harap tunggu 1 menit.',
      };
    }

    // Cari user di database
    const user = allUsers.find((u) => u.email.toLowerCase() === cleanEmail);

    // Pesan konfirmasi yang aman (tidak membocorkan apakah email terdaftar atau tidak sesuai Aturan 3 & 5)
    const confirmationMessage =
      'Jika alamat email terdaftar pada sistem L’ÉCRIN, instruksi pemulihan beserta tautan verifikasi telah diproses. Silakan periksa kotak masuk (Inbox) atau folder Spam email Anda.';

    // Jika akun tidak ditemukan, kembalikan pesan konfirmasi netral
    if (!user) {
      return {
        success: true,
        emailSent: false,
        message: confirmationMessage,
      };
    }

    // Jika akun ditangguhkan
    if (user.status === 'suspended') {
      return {
        success: false,
        emailSent: false,
        message: 'Akun Anda sedang ditangguhkan. Silakan hubungi Administrator untuk bantuan pemulihan.',
        error: 'Akun ditangguhkan',
      };
    }

    // Buat token unik aman dengan masa berlaku 15 menit
    const secureToken = `${typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID().replace(/-/g, '') : Math.random().toString(36).substring(2)}${Date.now().toString(36)}`;
    const expiresAt = Date.now() + 15 * 60 * 1000; // 15 menit

    const newTokenRecord: PasswordResetToken = {
      token: secureToken,
      email: user.email,
      expiresAt,
      used: false,
      createdAt: Date.now(),
    };

    // Bersihkan token lama untuk email ini dan simpan token baru
    const updatedTokenList = [
      newTokenRecord,
      ...resetTokens.filter((t) => t.email.toLowerCase() !== cleanEmail),
    ].slice(0, 50);

    setResetTokens(updatedTokenList);
    try {
      localStorage.setItem('lecrin_password_reset_tokens', JSON.stringify(updatedTokenList));
    } catch (e) {}

    // Susun link reset password yang valid
    const origin = window.location.origin;
    const pathname = window.location.pathname;
    const devResetLink = `${origin}${pathname}#/reset-password?token=${secureToken}`;

    addActivity({
      type: 'complete',
      title: 'Permintaan reset kata sandi',
      username: user.username,
      timestamp: 'Baru saja',
      detail: `Tautan pemulihan dibuat untuk ${user.email}`,
    });

    return {
      success: true,
      emailSent: false,
      message: confirmationMessage,
      devResetLink,
      token: secureToken,
    };
  };

  const verifyResetToken = (
    token: string
  ): { valid: boolean; email?: string; error?: string } => {
    if (!token || typeof token !== 'string') {
      return {
        valid: false,
        error: 'Tautan reset tidak memiliki token verifikasi yang valid.',
      };
    }

    let tokenPool = resetTokens;
    try {
      const stored = localStorage.getItem('lecrin_password_reset_tokens');
      if (stored) {
        tokenPool = JSON.parse(stored);
      }
    } catch (e) {}

    const tokenRecord = tokenPool.find((t) => t.token === token.trim());

    if (!tokenRecord) {
      return {
        valid: false,
        error: 'Tautan verifikasi tidak ditemukan atau tidak valid. Silakan ajukan permohonan baru.',
      };
    }

    if (tokenRecord.used) {
      return {
        valid: false,
        error: 'Tautan reset kata sandi ini sudah pernah digunakan dan tidak dapat dipakai lagi demi keamanan.',
      };
    }

    if (Date.now() > tokenRecord.expiresAt) {
      return {
        valid: false,
        error: 'Tautan reset kata sandi telah kedaluwarsa (masa berlaku 15 menit telah habis). Silakan ajukan tautan baru.',
      };
    }

    return {
      valid: true,
      email: tokenRecord.email,
    };
  };

  const resetPassword = async (
    token: string,
    newPassword: string
  ): Promise<{ success: boolean; error?: string; message?: string }> => {
    const tokenCheck = verifyResetToken(token);
    if (!tokenCheck.valid || !tokenCheck.email) {
      return {
        success: false,
        error: tokenCheck.error || 'Token tidak valid atau telah kedaluwarsa.',
      };
    }

    // Validasi panjang password minimal 8 karakter
    if (!newPassword || newPassword.length < 8) {
      return {
        success: false,
        error: 'Kata sandi baru harus memiliki panjang minimal 8 karakter.',
      };
    }

    const userIndex = allUsers.findIndex(
      (u) => u.email.toLowerCase() === tokenCheck.email!.toLowerCase()
    );

    if (userIndex === -1) {
      return {
        success: false,
        error: 'Pengguna yang terkait dengan email ini tidak ditemukan.',
      };
    }

    const user = allUsers[userIndex];

    // Buat hash SHA-256 untuk keamanan (tidak menyimpan password semata-mata dalam teks biasa)
    let passwordHash = '';
    try {
      if (typeof crypto !== 'undefined' && crypto.subtle) {
        const encoder = new TextEncoder();
        const data = encoder.encode(newPassword);
        const hashBuffer = await crypto.subtle.digest('SHA-256', data);
        const hashArray = Array.from(new Uint8Array(hashBuffer));
        passwordHash = hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
      }
    } catch (e) {}

    const updatedUser: User = {
      ...user,
      password: newPassword,
      passwordHash: passwordHash || user.passwordHash,
    };

    const updatedUsers = [...allUsers];
    updatedUsers[userIndex] = updatedUser;

    setAllUsers(updatedUsers);
    try {
      localStorage.setItem('lecrin_auth_users', JSON.stringify(updatedUsers));
    } catch (e) {}

    // Jika pengguna sedang login di sesi ini, perbarui session
    if (currentUser?.id === user.id) {
      setCurrentUser(updatedUser);
      try {
        localStorage.setItem('lecrin_current_session_user', JSON.stringify(updatedUser));
      } catch (e) {}
    }

    // Tandai token sebagai used: true agar tidak bisa dipakai ulang
    let tokenPool = resetTokens;
    try {
      const stored = localStorage.getItem('lecrin_password_reset_tokens');
      if (stored) {
        tokenPool = JSON.parse(stored);
      }
    } catch (e) {}

    const updatedTokenPool = tokenPool.map((t) =>
      t.token === token.trim() ? { ...t, used: true } : t
    );
    setResetTokens(updatedTokenPool);
    try {
      localStorage.setItem('lecrin_password_reset_tokens', JSON.stringify(updatedTokenPool));
    } catch (e) {}

    addActivity({
      type: 'complete',
      title: 'Kata sandi akun berhasil direset',
      username: user.username,
      timestamp: 'Baru saja',
      detail: `Kata sandi baru berhasil disimpan untuk akun @${user.username}`,
    });

    return {
      success: true,
      message: 'Kata sandi Anda berhasil diperbarui. Silakan masuk menggunakan kata sandi baru Anda.',
    };
  };

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        allUsers,
        activities,
        login,
        register,
        logout,
        switchUser,
        suspendUser,
        reactivateUser,
        approveUser,
        rejectUser,
        mergeRemoteUsers,
        mergeRemoteActivities,
        addActivity,
        requestPasswordReset,
        verifyResetToken,
        resetPassword,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
