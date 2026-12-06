import { FormEvent, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { User } from 'firebase/auth';
import {
  Check,
  LogOut,
  PencilLine,
  ShieldCheck,
  Trash2,
  UserPlus,
  X,
} from 'lucide-react';
import {
  AdminInviteRecord,
  AdminRecord,
  PRIMARY_ADMIN_EMAIL,
  addAdminByEmail,
  fetchAdminInvites,
  fetchAdminsList,
  formatReadableFirebaseError,
  removeAdminInvite,
  removeAdminRecord,
} from '../firebase';

interface AdminAuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: User | null;
  isAdmin: boolean;
  authLoading: boolean;
  authError: string | null;
  onSignIn: () => Promise<void>;
  onSignOut: () => Promise<void>;
  onOpenMenuEditor: () => void;
  onNavigateSection?: (sectionId: string) => void;
}

export default function AdminAuthModal({
  isOpen,
  onClose,
  user,
  isAdmin,
  authLoading,
  authError,
  onSignIn,
  onSignOut,
  onOpenMenuEditor,
  onNavigateSection,
}: AdminAuthModalProps) {
  const [invites, setInvites] = useState<AdminInviteRecord[]>([]);
  const [legacyAdmins, setLegacyAdmins] = useState<AdminRecord[]>([]);
  const [loadingAdmins, setLoadingAdmins] = useState(false);
  const [newEmail, setNewEmail] = useState('');
  const [adminActionError, setAdminActionError] = useState<string | null>(null);
  const [adminActionSuccess, setAdminActionSuccess] = useState<string | null>(
    null
  );
  const [submittingAdmin, setSubmittingAdmin] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (!isOpen || !isAdmin) return;
    let cancelled = false;
    setLoadingAdmins(true);
    setAdminActionError(null);
    Promise.all([fetchAdminInvites(), fetchAdminsList()])
      .then(([inviteList, uidList]) => {
        if (!cancelled) {
          setInvites(inviteList);
          setLegacyAdmins(uidList);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setAdminActionError(
            formatReadableFirebaseError(
              err,
              'Gagal memuat daftar admin tambahan.'
            )
          );
        }
      })
      .finally(() => {
        if (!cancelled) setLoadingAdmins(false);
      });
    return () => {
      cancelled = true;
    };
  }, [isOpen, isAdmin]);

  const handleAddAdminEmail = async (event: FormEvent) => {
    event.preventDefault();
    if (!user) return;
    setAdminActionError(null);
    setAdminActionSuccess(null);
    setSubmittingAdmin(true);
    try {
      await addAdminByEmail(newEmail, user.uid);
      const updated = await fetchAdminInvites();
      setInvites(updated);
      setNewEmail('');
      setAdminActionSuccess('Email admin berhasil didaftarkan.');
      setTimeout(() => setAdminActionSuccess(null), 2500);
    } catch (err) {
      setAdminActionError(
        formatReadableFirebaseError(err, 'Gagal mendaftarkan email admin.')
      );
    } finally {
      setSubmittingAdmin(false);
    }
  };

  const handleRemoveInvite = async (inviteId: string) => {
    setAdminActionError(null);
    setAdminActionSuccess(null);
    try {
      await removeAdminInvite(inviteId);
      setInvites((prev) => prev.filter((item) => item.id !== inviteId));
    } catch (err) {
      setAdminActionError(
        formatReadableFirebaseError(err, 'Gagal menghapus akses admin.')
      );
    }
  };

  const handleRemoveLegacyAdmin = async (targetUid: string) => {
    setAdminActionError(null);
    setAdminActionSuccess(null);
    try {
      await removeAdminRecord(targetUid);
      setLegacyAdmins((prev) => prev.filter((item) => item.uid !== targetUid));
    } catch (err) {
      setAdminActionError(
        formatReadableFirebaseError(err, 'Gagal menghapus akses admin.')
      );
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="admin-modal-title"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.98 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl bg-white border border-neutral-200 shadow-2xl overflow-hidden"
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-neutral-100">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#035E2A]" />
                <h2
                  id="admin-modal-title"
                  className="text-sm font-semibold text-[#0D1917]"
                >
                  Portal Admin Daily Catering Jogja
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Tutup jendela admin"
                className="w-8 h-8 rounded-lg hover:bg-neutral-100 flex items-center justify-center text-neutral-500 hover:text-[#0D1917] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-5 max-h-[80vh] overflow-y-auto">
              {!user && (
                <div className="space-y-4">
                  <p className="text-xs text-neutral-600 leading-relaxed">
                    Halaman ini khusus untuk Admin Daily Catering Jogja.
                    Masuk dengan akun Google terdaftar untuk mengelola menu,
                    pricelist, dan galeri video.
                  </p>

                  {authError && (
                    <p
                      role="alert"
                      className="text-xs text-red-600 bg-red-50 border border-red-200 rounded-xl px-3.5 py-2.5"
                    >
                      {authError}
                    </p>
                  )}

                  <button
                    type="button"
                    disabled={authLoading}
                    onClick={() => void onSignIn()}
                    className="w-full py-3 px-4 rounded-xl bg-[#0D1917] text-[#9EFF4D] text-xs font-semibold hover:bg-[#192C28] disabled:opacity-60 transition-colors cursor-pointer"
                  >
                    {authLoading
                      ? 'Memproses Login Google...'
                      : 'Masuk dengan Akun Google'}
                  </button>
                </div>
              )}

              {user && !isAdmin && (
                <div className="space-y-4">
                  <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 space-y-1.5">
                    <p className="text-xs font-semibold text-amber-900">
                      {!user.emailVerified
                        ? 'Email Google Belum Terverifikasi'
                        : 'Email Belum Terdaftar Sebagai Admin'}
                    </p>
                    <p className="text-xs text-amber-800 leading-relaxed">
                      {!user.emailVerified ? (
                        <>
                          Akun{' '}
                          <span className="font-semibold">
                            {user.email ?? 'Google'}
                          </span>{' '}
                          belum memiliki status email terverifikasi. Gunakan
                          akun Google terverifikasi untuk masuk sebagai admin.
                        </>
                      ) : (
                        <>
                          Akun{' '}
                          <span className="font-semibold">
                            {user.email ?? 'Google'}
                          </span>{' '}
                          belum memiliki izin mengedit konten. Masuk dengan
                          akun admin utama ({PRIMARY_ADMIN_EMAIL}) atau minta
                          admin utama mendaftarkan email ini.
                        </>
                      )}
                    </p>
                  </div>

                  {authError && (
                    <p
                      role="alert"
                      className="text-xs text-red-600 bg-red-50 border border-red-200 rounded-xl px-3.5 py-2.5"
                    >
                      {authError}
                    </p>
                  )}

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={authLoading}
                      onClick={() => void onSignOut()}
                      className="flex-1 py-2.5 px-4 rounded-xl border border-neutral-200 text-xs font-medium text-neutral-700 hover:bg-neutral-50 cursor-pointer"
                    >
                      Keluar
                    </button>
                    <button
                      type="button"
                      disabled={authLoading}
                      onClick={() => void onSignIn()}
                      className="flex-1 py-2.5 px-4 rounded-xl bg-[#0D1917] text-[#9EFF4D] text-xs font-semibold hover:bg-[#192C28] cursor-pointer"
                    >
                      {authLoading ? 'Memproses...' : 'Ganti Akun Google'}
                    </button>
                  </div>
                </div>
              )}

              {user && isAdmin && (
                <div className="space-y-5">
                  <div className="rounded-xl border border-neutral-200 bg-[#F7F9F8] p-4 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#035E2A]">
                        <Check className="w-3.5 h-3.5" />
                        Sesi Admin Aktif
                      </span>
                      <p className="text-xs font-medium text-[#0D1917] truncate mt-0.5">
                        {user.email}
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={authLoading}
                      onClick={() => void onSignOut()}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-neutral-200 bg-white text-xs font-medium text-neutral-700 hover:text-[#0D1917] cursor-pointer shrink-0"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>Keluar</span>
                    </button>
                  </div>

                  {authError && (
                    <p
                      role="alert"
                      className="text-xs text-red-600 bg-red-50 border border-red-200 rounded-xl px-3.5 py-2.5"
                    >
                      {authError}
                    </p>
                  )}

                  <div className="space-y-2">
                    <button
                      type="button"
                      onClick={onOpenMenuEditor}
                      className="w-full py-3 px-4 rounded-xl bg-[#0D1917] text-[#9EFF4D] text-xs font-semibold hover:bg-[#192C28] transition-colors flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <PencilLine className="w-3.5 h-3.5" />
                      <span>Buka Editor Menu Minggu Ini</span>
                    </button>
                    {onNavigateSection && (
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => onNavigateSection('paket')}
                          className="py-2 px-3 rounded-xl border border-neutral-200 bg-white hover:border-neutral-300 text-xs font-medium text-[#0D1917] transition-colors cursor-pointer"
                        >
                          Edit Pricelist Paket
                        </button>
                        <button
                          type="button"
                          onClick={() => onNavigateSection('galeri')}
                          className="py-2 px-3 rounded-xl border border-neutral-200 bg-white hover:border-neutral-300 text-xs font-medium text-[#0D1917] transition-colors cursor-pointer"
                        >
                          Kelola Galeri Video
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Email-Only Admin Registry */}
                  <div className="pt-4 border-t border-neutral-100 space-y-3">
                    <div>
                      <h3 className="text-xs font-semibold text-[#0D1917]">
                        Kelola Admin Tambahan
                      </h3>
                      <p className="text-[11px] text-neutral-500 mt-0.5">
                        Admin utama: {PRIMARY_ADMIN_EMAIL}
                      </p>
                    </div>

                    {loadingAdmins ? (
                      <p className="text-xs text-neutral-500">
                        Memuat daftar admin...
                      </p>
                    ) : invites.length > 0 || legacyAdmins.length > 0 ? (
                      <div className="space-y-1.5">
                        {invites.map((rec) => (
                          <div
                            key={rec.id}
                            className="flex items-center justify-between gap-2 rounded-lg border border-neutral-200 px-3 py-2 text-xs"
                          >
                            <p className="font-medium text-[#0D1917] truncate">
                              {rec.email}
                            </p>
                            <button
                              type="button"
                              onClick={() => void handleRemoveInvite(rec.id)}
                              aria-label={`Hapus akses ${rec.email}`}
                              className="p-1.5 rounded-md text-neutral-400 hover:text-red-600 hover:bg-red-50 cursor-pointer shrink-0"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ))}
                        {legacyAdmins.map((rec) => (
                          <div
                            key={rec.uid}
                            className="flex items-center justify-between gap-2 rounded-lg border border-neutral-200 px-3 py-2 text-xs"
                          >
                            <p className="font-medium text-[#0D1917] truncate">
                              {rec.email}
                            </p>
                            <button
                              type="button"
                              onClick={() => void handleRemoveLegacyAdmin(rec.uid)}
                              aria-label={`Hapus akses ${rec.email}`}
                              className="p-1.5 rounded-md text-neutral-400 hover:text-red-600 hover:bg-red-50 cursor-pointer shrink-0"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-[11px] text-neutral-500">
                        Belum ada email admin tambahan yang didaftarkan.
                      </p>
                    )}

                    <form
                      onSubmit={handleAddAdminEmail}
                      className="space-y-2 pt-1"
                    >
                      <div className="flex items-center gap-2">
                        <input
                          type="email"
                          required
                          value={newEmail}
                          onChange={(e) => setNewEmail(e.target.value)}
                          placeholder="Masukkan email Google admin baru"
                          className="flex-1 px-3 py-2 rounded-lg border border-neutral-200 text-xs text-[#0D1917] placeholder:text-neutral-400 focus:outline-none focus:border-[#0D1917]"
                        />
                        <button
                          type="submit"
                          disabled={submittingAdmin}
                          className="inline-flex items-center gap-1 px-3 py-2 rounded-lg bg-[#0D1917] hover:bg-[#192C28] text-xs font-medium text-[#9EFF4D] disabled:opacity-60 cursor-pointer shrink-0"
                        >
                          <UserPlus className="w-3.5 h-3.5" />
                          <span>Tambah</span>
                        </button>
                      </div>

                      {adminActionError && (
                        <p className="text-[11px] text-red-600">
                          {adminActionError}
                        </p>
                      )}
                      {adminActionSuccess && (
                        <p className="text-[11px] text-[#035E2A] font-medium">
                          {adminActionSuccess}
                        </p>
                      )}
                    </form>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
