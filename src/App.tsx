/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import { MotionConfig } from 'motion/react';
import { onAuthStateChanged, User } from 'firebase/auth';
import AdminAuthModal from './components/AdminAuthModal';
import Header from './components/Header';
import HeroSection from './components/HeroSection';
import MenuAndOrderSection from './components/MenuAndOrderSection';
import {
  CATERING_PACKAGES,
  CateringPackageId,
  CateringPackageInfo,
  FoodGalleryVideoItem,
  INITIAL_GALLERY_VIDEOS,
  INITIAL_WEEKLY_MENU,
  WeeklyMenuEntry,
} from './data/cateringData';
import {
  PackagePricelistOverride,
  auth,
  checkUserIsAdmin,
  deleteFoodGalleryVideo,
  deletePackagePricelistOverride,
  deleteWeeklyMenuEntry,
  fetchFoodGalleryVideos,
  fetchPackagePricelistOverrides,
  fetchWeeklyMenuOverrides,
  saveFoodGalleryVideo,
  savePackagePricelistOverride,
  saveWeeklyMenuEntry,
  signInAdminWithGoogle,
  signOutAdmin,
} from './firebase';

function mergeWeeklyMenus(
  baseMenus: WeeklyMenuEntry[],
  overrides: WeeklyMenuEntry[]
): WeeklyMenuEntry[] {
  if (overrides.length === 0) return baseMenus;
  const overrideMap = new Map(overrides.map((item) => [item.id, item]));
  return baseMenus.map((item) => overrideMap.get(item.id) ?? item);
}

function mergePackages(
  basePackages: CateringPackageInfo[],
  overrides: PackagePricelistOverride[]
): CateringPackageInfo[] {
  if (overrides.length === 0) return basePackages;
  const overrideMap = new Map(overrides.map((item) => [item.id, item]));
  return basePackages.map((pkg) => {
    const ov = overrideMap.get(pkg.id);
    if (!ov) return pkg;
    return {
      ...pkg,
      tagline: ov.tagline,
      summary: ov.summary,
      image: ov.image || pkg.image,
      pricePerMeal: ov.disposable.harian1,
      reusable: { ...ov.reusable, harian1: 0, harian2: 0 },
      disposable: ov.disposable,
    };
  });
}

function mergeGalleryVideos(
  baseVideos: FoodGalleryVideoItem[],
  persistedVideos: FoodGalleryVideoItem[]
): FoodGalleryVideoItem[] {
  if (persistedVideos.length === 0) return baseVideos;
  const overrideMap = new Map(persistedVideos.map((v) => [v.id, v]));
  const merged = baseVideos.map((v) => overrideMap.get(v.id) ?? v);
  const baseIds = new Set(baseVideos.map((v) => v.id));
  const extras = persistedVideos.filter((v) => !baseIds.has(v.id));
  return [...merged, ...extras].sort(
    (a, b) => a.sortOrder - b.sortOrder || a.id.localeCompare(b.id)
  );
}

function isTransientConnectivityError(err: unknown): boolean {
  const rawMessage = err instanceof Error ? err.message : String(err);
  const lower = rawMessage.toLowerCase();
  return (
    lower.includes('the client is offline') ||
    lower.includes('unavailable') ||
    lower.includes('network-request-failed') ||
    lower.includes('could not reach cloud firestore')
  );
}

function shouldOpenAdminFromUrl(): boolean {
  if (typeof window === 'undefined') return false;
  const params = new URLSearchParams(window.location.search);
  return window.location.hash === '#admin' || params.get('admin') === '1';
}

export default function App() {
  const [portions, setPortions] = useState(1);
  const [selectedMenuIds, setSelectedMenuIds] = useState<string[]>([]);

  // Firebase Auth & Admin state
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [isAdminModalOpen, setIsAdminModalOpen] = useState(
    shouldOpenAdminFromUrl
  );
  const [editorOpenSignal, setEditorOpenSignal] = useState(0);

  // Firestore Weekly Menu, Package Pricelist & Video Gallery state
  const [weeklyMenu, setWeeklyMenu] =
    useState<WeeklyMenuEntry[]>(INITIAL_WEEKLY_MENU);
  const [packages, setPackages] =
    useState<CateringPackageInfo[]>(CATERING_PACKAGES);
  const [galleryVideos, setGalleryVideos] = useState<FoodGalleryVideoItem[]>(
    INITIAL_GALLERY_VIDEOS
  );
  const [isMenuLoading, setIsMenuLoading] = useState(true);
  const [fatalError, setFatalError] = useState<Error | null>(null);

  if (fatalError) {
    throw fatalError;
  }

  useEffect(() => {
    const handleHashChange = () => {
      if (shouldOpenAdminFromUrl()) {
        setIsAdminModalOpen(true);
      }
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      if (!nextUser) {
        setIsAdmin(false);
        return;
      }
      void checkUserIsAdmin(nextUser)
        .then((adminStatus) => {
          setIsAdmin(adminStatus);
        })
        .catch((err) => {
          setIsAdmin(false);
          if (!isTransientConnectivityError(err)) {
            setFatalError(
              err instanceof Error ? err : new Error(String(err))
            );
          }
        });
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    let cancelled = false;
    setIsMenuLoading(true);
    Promise.all([
      fetchWeeklyMenuOverrides(),
      fetchPackagePricelistOverrides(),
      fetchFoodGalleryVideos(),
    ])
      .then(([{ entries }, pricelistOverrides, persistedVideos]) => {
        if (!cancelled) {
          setWeeklyMenu(mergeWeeklyMenus(INITIAL_WEEKLY_MENU, entries));
          setPackages(mergePackages(CATERING_PACKAGES, pricelistOverrides));
          setGalleryVideos(
            mergeGalleryVideos(INITIAL_GALLERY_VIDEOS, persistedVideos)
          );
        }
      })
      .catch((err) => {
        if (!cancelled && !isTransientConnectivityError(err)) {
          setFatalError(
            err instanceof Error ? err : new Error(String(err))
          );
        }
      })
      .finally(() => {
        if (!cancelled) {
          setIsMenuLoading(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const handleNavigate = (sectionId: string) => {
    const target = document.getElementById(sectionId);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleToggleMenu = (id: string) => {
    setSelectedMenuIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleAdminSignIn = async () => {
    setAuthLoading(true);
    setAuthError(null);
    try {
      const signedInUser = await signInAdminWithGoogle();
      const adminStatus = await checkUserIsAdmin(signedInUser);
      setIsAdmin(adminStatus);
    } catch (err) {
      const code =
        typeof err === 'object' && err !== null && 'code' in err
          ? String((err as { code?: string }).code)
          : '';
      if (
        code === 'auth/popup-closed-by-user' ||
        code === 'auth/cancelled-popup-request'
      ) {
        setAuthError('Login Google dibatalkan. Silakan coba lagi.');
      } else if (code === 'auth/popup-blocked') {
        setAuthError(
          'Pop-up login diblokir browser. Izinkan pop-up untuk melanjutkan.'
        );
      } else {
        setAuthError(
          err instanceof Error
            ? err.message
            : 'Gagal masuk dengan akun Google.'
        );
      }
    } finally {
      setAuthLoading(false);
    }
  };

  const handleAdminSignOut = async () => {
    setAuthLoading(true);
    setAuthError(null);
    try {
      await signOutAdmin();
      setIsAdmin(false);
    } catch (err) {
      setAuthError(
        err instanceof Error ? err.message : 'Gagal keluar dari sesi admin.'
      );
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSaveDayMenu = async (
    lunchEntry: WeeklyMenuEntry,
    dinnerEntry: WeeklyMenuEntry
  ) => {
    if (!user || !isAdmin) {
      throw new Error('Hanya Admin terverifikasi yang dapat mengubah menu.');
    }
    await Promise.all([
      saveWeeklyMenuEntry(lunchEntry, user.uid),
      saveWeeklyMenuEntry(dinnerEntry, user.uid),
    ]);
    setWeeklyMenu((prev) =>
      prev.map((item) => {
        if (item.id === lunchEntry.id) return lunchEntry;
        if (item.id === dinnerEntry.id) return dinnerEntry;
        return item;
      })
    );
  };

  const handleResetDayMenu = async (lunchId: string, dinnerId: string) => {
    if (!user || !isAdmin) {
      throw new Error('Hanya Admin terverifikasi yang dapat mereset menu.');
    }
    await Promise.all([
      deleteWeeklyMenuEntry(lunchId),
      deleteWeeklyMenuEntry(dinnerId),
    ]);
    const defaultLunch = INITIAL_WEEKLY_MENU.find((m) => m.id === lunchId);
    const defaultDinner = INITIAL_WEEKLY_MENU.find((m) => m.id === dinnerId);
    setWeeklyMenu((prev) =>
      prev.map((item) => {
        if (item.id === lunchId && defaultLunch) return defaultLunch;
        if (item.id === dinnerId && defaultDinner) return defaultDinner;
        return item;
      })
    );
  };

  const handleSavePackagePricelist = async (
    updatedPkg: CateringPackageInfo
  ) => {
    if (!user || !isAdmin) {
      throw new Error(
        'Hanya Admin terverifikasi yang dapat mengubah pricelist.'
      );
    }
    const saved = await savePackagePricelistOverride(updatedPkg, user.uid);
    setPackages((prev) =>
      prev.map((pkg) =>
        pkg.id === saved.id
          ? {
              ...pkg,
              tagline: saved.tagline,
              summary: saved.summary,
              image: saved.image || undefined,
              pricePerMeal: saved.disposable.harian1,
              reusable: { ...saved.reusable, harian1: 0, harian2: 0 },
              disposable: saved.disposable,
            }
          : pkg
      )
    );
  };

  const handleResetPackagePricelist = async (packageId: CateringPackageId) => {
    if (!user || !isAdmin) {
      throw new Error(
        'Hanya Admin terverifikasi yang dapat mereset pricelist.'
      );
    }
    await deletePackagePricelistOverride(packageId);
    const defaultPkg = CATERING_PACKAGES.find((p) => p.id === packageId);
    if (defaultPkg) {
      setPackages((prev) =>
        prev.map((pkg) => (pkg.id === packageId ? defaultPkg : pkg))
      );
    }
  };

  const handleSaveGalleryVideo = async (video: FoodGalleryVideoItem) => {
    if (!user || !isAdmin) {
      throw new Error(
        'Hanya Admin terverifikasi yang dapat menambahkan atau mengubah video.'
      );
    }
    const saved = await saveFoodGalleryVideo(video, user.uid);
    setGalleryVideos((prev) => {
      const exists = prev.some((item) => item.id === saved.id);
      const next = exists
        ? prev.map((item) => (item.id === saved.id ? saved : item))
        : [...prev, saved];
      return [...next].sort(
        (a, b) => a.sortOrder - b.sortOrder || a.id.localeCompare(b.id)
      );
    });
  };

  const handleDeleteGalleryVideo = async (videoId: string) => {
    if (!user || !isAdmin) {
      throw new Error(
        'Hanya Admin terverifikasi yang dapat menghapus video.'
      );
    }
    await deleteFoodGalleryVideo(videoId);
    const starterFallback = INITIAL_GALLERY_VIDEOS.find(
      (item) => item.id === videoId
    );
    if (starterFallback) {
      setGalleryVideos((prev) =>
        prev.map((item) => (item.id === videoId ? starterFallback : item))
      );
    } else {
      setGalleryVideos((prev) => prev.filter((item) => item.id !== videoId));
    }
  };

  const handleOpenMenuEditorFromModal = () => {
    setIsAdminModalOpen(false);
    setEditorOpenSignal((prev) => prev + 1);
    handleNavigate('menu');
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-white text-[#0D1917]">
        <Header
          selectedMenuCount={selectedMenuIds.length}
          activeZoneName="Yogyakarta"
          onNavigate={handleNavigate}
        />

        <main>
          <HeroSection
            onPrimaryCtaClick={() => handleNavigate('paket')}
            onConsultLocationClick={() => handleNavigate('pesan')}
          />

          <MenuAndOrderSection
            weeklyMenu={weeklyMenu}
            packages={packages}
            galleryVideos={galleryVideos}
            isMenuLoading={isMenuLoading}
            isAdmin={isAdmin}
            adminEmail={user?.email ?? null}
            editorOpenSignal={editorOpenSignal}
            onSaveDayMenu={handleSaveDayMenu}
            onResetDayMenu={handleResetDayMenu}
            onSavePackagePricelist={handleSavePackagePricelist}
            onResetPackagePricelist={handleResetPackagePricelist}
            onSaveGalleryVideo={handleSaveGalleryVideo}
            onDeleteGalleryVideo={handleDeleteGalleryVideo}
            onOpenAdminModal={() => setIsAdminModalOpen(true)}
            onSignOutAdmin={handleAdminSignOut}
            selectedMenuIds={selectedMenuIds}
            onToggleMenu={handleToggleMenu}
            portions={portions}
            onChangePortions={setPortions}
          />
        </main>

        <AdminAuthModal
          isOpen={isAdminModalOpen}
          onClose={() => setIsAdminModalOpen(false)}
          user={user}
          isAdmin={isAdmin}
          authLoading={authLoading}
          authError={authError}
          onSignIn={handleAdminSignIn}
          onSignOut={handleAdminSignOut}
          onOpenMenuEditor={handleOpenMenuEditorFromModal}
        />
      </div>
    </MotionConfig>
  );
}
