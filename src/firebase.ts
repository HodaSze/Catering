import { initializeApp } from 'firebase/app';
import {
  GoogleAuthProvider,
  User,
  getAuth,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocFromServer,
  getDocs,
  getFirestore,
  initializeFirestore,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';
import {
  CateringPackageId,
  CateringPackageInfo,
  FoodGalleryVideoItem,
  MealSession,
  TierPriceMap,
  VIDEO_GALLERY_CATEGORIES,
  VideoGalleryCategory,
  WeekdayName,
  WeeklyMenuEntry,
} from './data/cateringData';
import {
  MAX_REALPICT_IMAGE_LENGTH,
  isSafeImagePathOrUrl,
  normalizeRealpictUrl,
} from './lib/imageUtils';

const app = initializeApp(firebaseConfig);

function createFirestoreClient() {
  try {
    return initializeFirestore(
      app,
      { experimentalForceLongPolling: true },
      firebaseConfig.firestoreDatabaseId
    );
  } catch {
    return getFirestore(app, firebaseConfig.firestoreDatabaseId);
  }
}

export const db = createFirestoreClient();
export const auth = getAuth(app);

export const PRIMARY_ADMIN_EMAIL = 'dailycateringjogja@gmail.com';

export function formatReadableFirebaseError(
  error: unknown,
  fallbackMessage: string
): string {
  if (!(error instanceof Error)) {
    return fallbackMessage;
  }
  try {
    const parsed = JSON.parse(error.message) as { error?: string };
    if (parsed?.error) {
      const lower = parsed.error.toLowerCase();
      if (lower.includes('permission') || lower.includes('insufficient')) {
        return 'Akses ditolak oleh aturan keamanan database. Pastikan akun Anda terdaftar sebagai Admin atau aturan Firestore sudah dideploy.';
      }
      if (lower.includes('offline') || lower.includes('unavailable')) {
        return 'Koneksi ke server database terputus. Periksa internet Anda lalu coba lagi.';
      }
      return parsed.error;
    }
  } catch {
    // Plain error message
  }
  return error.message || fallbackMessage;
}

const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (
      error instanceof Error &&
      error.message.includes('the client is offline')
    ) {
      console.error('Please check your Firebase configuration.');
    }
  }
}
void testConnection();

export async function signInAdminWithGoogle(): Promise<User> {
  const result = await signInWithPopup(auth, googleProvider);
  return result.user;
}

export async function signOutAdmin(): Promise<void> {
  await signOut(auth);
}

export function emailToInviteId(email: string): string {
  return email
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '_');
}

export async function checkUserIsAdmin(user: User | null): Promise<boolean> {
  if (!user || !user.emailVerified) {
    return false;
  }
  const normalizedEmail = user.email?.trim().toLowerCase() ?? '';
  if (normalizedEmail === PRIMARY_ADMIN_EMAIL) {
    return true;
  }

  const adminPath = `admins/${user.uid}`;
  try {
    const uidSnap = await getDoc(doc(db, 'admins', user.uid));
    if (uidSnap.exists()) {
      return true;
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, adminPath);
  }

  if (normalizedEmail.length >= 3 && normalizedEmail.length <= 180) {
    const inviteId = emailToInviteId(normalizedEmail);
    const invitePath = `admin_invites/${inviteId}`;
    try {
      const inviteSnap = await getDoc(doc(db, 'admin_invites', inviteId));
      if (inviteSnap.exists()) {
        const data = inviteSnap.data();
        return (
          typeof data.email === 'string' &&
          data.email.toLowerCase() === normalizedEmail
        );
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, invitePath);
    }
  }

  return false;
}

const VALID_PACKAGE_IDS = new Set<CateringPackageId>([
  'reguler',
  'funsize',
  'bigsize',
  'fampack',
  'diet',
  'funhealthy',
  'freshealthy',
]);

const VALID_DAYS = new Set<WeekdayName>([
  'Senin',
  'Selasa',
  'Rabu',
  'Kamis',
  'Jumat',
]);

const VALID_SESSIONS = new Set<MealSession>(['Lunch', 'Dinner']);

export async function fetchWeeklyMenuOverrides(): Promise<{
  entries: WeeklyMenuEntry[];
  persistedIds: Set<string>;
}> {
  const collectionPath = 'weekly_menus';
  try {
    const q = query(collection(db, collectionPath), limit(100));
    const snapshot = await getDocs(q);
    const entries: WeeklyMenuEntry[] = [];
    const persistedIds = new Set<string>();

    snapshot.forEach((docSnap) => {
      const data = docSnap.data();
      if (
        typeof data.id === 'string' &&
        typeof data.packageId === 'string' &&
        VALID_PACKAGE_IDS.has(data.packageId as CateringPackageId) &&
        typeof data.day === 'string' &&
        VALID_DAYS.has(data.day as WeekdayName) &&
        typeof data.session === 'string' &&
        VALID_SESSIONS.has(data.session as MealSession) &&
        typeof data.name === 'string' &&
        typeof data.description === 'string'
      ) {
        persistedIds.add(docSnap.id);
        entries.push({
          id: data.id,
          packageId: data.packageId as CateringPackageId,
          day: data.day as WeekdayName,
          session: data.session as MealSession,
          name: data.name,
          description: data.description,
          note: typeof data.note === 'string' ? data.note : '',
        });
      }
    });

    return { entries, persistedIds };
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, collectionPath);
  }
}

function clampString(value: string, maxLength: number): string {
  return value.trim().slice(0, maxLength);
}

export async function saveWeeklyMenuEntry(
  entry: WeeklyMenuEntry,
  adminUid: string
): Promise<void> {
  const docPath = `weekly_menus/${entry.id}`;
  const docRef = doc(db, 'weekly_menus', entry.id);

  const sanitizedName = clampString(entry.name, 120);
  const sanitizedDescription = clampString(entry.description, 500);
  const sanitizedNote = clampString(entry.note, 160);

  if (!sanitizedName || !sanitizedDescription) {
    throw new Error('Nama menu dan deskripsi tidak boleh kosong.');
  }

  let exists = false;
  try {
    const existingSnap = await getDoc(docRef);
    exists = existingSnap.exists();
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, docPath);
  }

  if (exists) {
    try {
      await updateDoc(docRef, {
        name: sanitizedName,
        description: sanitizedDescription,
        note: sanitizedNote,
        updatedBy: adminUid,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, docPath);
    }
  } else {
    try {
      await setDoc(docRef, {
        id: entry.id,
        packageId: entry.packageId,
        day: entry.day,
        session: entry.session,
        name: sanitizedName,
        description: sanitizedDescription,
        note: sanitizedNote,
        updatedBy: adminUid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, docPath);
    }
  }
}

export async function deleteWeeklyMenuEntry(menuId: string): Promise<void> {
  const docPath = `weekly_menus/${menuId}`;
  try {
    await deleteDoc(doc(db, 'weekly_menus', menuId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, docPath);
  }
}

export interface PackagePricelistOverride {
  id: CateringPackageId;
  tagline: string;
  summary: string;
  image: string;
  reusable: TierPriceMap;
  disposable: TierPriceMap;
}

function parseTierPrices(raw: unknown): TierPriceMap | null {
  if (typeof raw !== 'object' || raw === null) return null;
  const obj = raw as Record<string, unknown>;
  const keys = ['harian1', 'harian2', 'makan5', 'makan10', 'makan20', 'makan40'] as const;
  const parsed: Partial<TierPriceMap> = {};
  for (const k of keys) {
    const val = obj[k];
    if (typeof val !== 'number' || !Number.isFinite(val) || val < 0) {
      return null;
    }
    parsed[k] = Math.round(val);
  }
  return parsed as TierPriceMap;
}

export async function fetchPackagePricelistOverrides(): Promise<
  PackagePricelistOverride[]
> {
  const collectionPath = 'package_pricelists';
  try {
    const q = query(collection(db, collectionPath), limit(20));
    const snapshot = await getDocs(q);
    const overrides: PackagePricelistOverride[] = [];

    snapshot.forEach((docSnap) => {
      const data = docSnap.data();
      if (
        typeof data.id === 'string' &&
        VALID_PACKAGE_IDS.has(data.id as CateringPackageId) &&
        typeof data.tagline === 'string' &&
        typeof data.summary === 'string'
      ) {
        const reusable = parseTierPrices(data.reusable);
        const disposable = parseTierPrices(data.disposable);
        const rawImage = typeof data.image === 'string' ? data.image.trim() : '';
        const safeImage = isSafeImagePathOrUrl(rawImage)
          ? normalizeRealpictUrl(rawImage)
          : '';
        if (reusable && disposable) {
          overrides.push({
            id: data.id as CateringPackageId,
            tagline: data.tagline,
            summary: data.summary,
            image: safeImage,
            reusable,
            disposable,
          });
        }
      }
    });

    return overrides;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, collectionPath);
  }
}

function clampPriceMap(map: TierPriceMap): TierPriceMap {
  const clampInt = (n: number) =>
    Math.min(100000000, Math.max(0, Math.round(Number.isFinite(n) ? n : 0)));
  return {
    harian1: clampInt(map.harian1),
    harian2: clampInt(map.harian2),
    makan5: clampInt(map.makan5),
    makan10: clampInt(map.makan10),
    makan20: clampInt(map.makan20),
    makan40: clampInt(map.makan40),
  };
}

export async function savePackagePricelistOverride(
  pkg: Pick<
    CateringPackageInfo,
    'id' | 'tagline' | 'summary' | 'image' | 'reusable' | 'disposable'
  >,
  adminUid: string
): Promise<PackagePricelistOverride> {
  const docPath = `package_pricelists/${pkg.id}`;
  const docRef = doc(db, 'package_pricelists', pkg.id);

  const sanitizedTagline = clampString(pkg.tagline, 80);
  const sanitizedSummary = clampString(pkg.summary, 300);
  const rawImageInput = clampString(
    pkg.image ?? '',
    MAX_REALPICT_IMAGE_LENGTH
  );

  if (!sanitizedTagline || !sanitizedSummary) {
    throw new Error('Tagline dan keterangan paket tidak boleh kosong.');
  }
  if (!isSafeImagePathOrUrl(rawImageInput)) {
    throw new Error(
      'Foto harus berupa gambar valid, path "/", atau URL "https://".'
    );
  }
  const sanitizedImage = normalizeRealpictUrl(rawImageInput);

  const reusable = clampPriceMap(pkg.reusable);
  const disposable = clampPriceMap(pkg.disposable);

  let exists = false;
  try {
    const existingSnap = await getDoc(docRef);
    exists = existingSnap.exists();
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, docPath);
  }

  if (exists) {
    try {
      await updateDoc(docRef, {
        tagline: sanitizedTagline,
        summary: sanitizedSummary,
        image: sanitizedImage,
        reusable,
        disposable,
        updatedBy: adminUid,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, docPath);
    }
  } else {
    try {
      await setDoc(docRef, {
        id: pkg.id,
        tagline: sanitizedTagline,
        summary: sanitizedSummary,
        image: sanitizedImage,
        reusable,
        disposable,
        updatedBy: adminUid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, docPath);
    }
  }

  return {
    id: pkg.id,
    tagline: sanitizedTagline,
    summary: sanitizedSummary,
    image: sanitizedImage,
    reusable,
    disposable,
  };
}

export async function deletePackagePricelistOverride(
  packageId: CateringPackageId
): Promise<void> {
  const docPath = `package_pricelists/${packageId}`;
  try {
    await deleteDoc(doc(db, 'package_pricelists', packageId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, docPath);
  }
}

const VALID_VIDEO_CATEGORIES = new Set<VideoGalleryCategory>(
  VIDEO_GALLERY_CATEGORIES
);

function normalizeVideoCategory(
  rawCategory: string,
  rawPackageTag: string
): VideoGalleryCategory {
  if (VALID_VIDEO_CATEGORIES.has(rawCategory as VideoGalleryCategory)) {
    return rawCategory as VideoGalleryCategory;
  }
  const tagLower = rawPackageTag.toLowerCase();
  const matchedPkg = VIDEO_GALLERY_CATEGORIES.find((cat) =>
    tagLower.includes(cat.toLowerCase().replace('paket ', ''))
  );
  return matchedPkg ?? 'Paket Reguler';
}

export async function fetchFoodGalleryVideos(): Promise<FoodGalleryVideoItem[]> {
  const collectionPath = 'food_gallery_videos';
  try {
    const q = query(collection(db, collectionPath), limit(60));
    const snapshot = await getDocs(q);
    const items: FoodGalleryVideoItem[] = [];

    snapshot.forEach((docSnap) => {
      const data = docSnap.data();
      if (
        typeof data.id === 'string' &&
        typeof data.title === 'string' &&
        typeof data.caption === 'string' &&
        typeof data.category === 'string' &&
        typeof data.duration === 'string' &&
        typeof data.sortOrder === 'number' &&
        Number.isFinite(data.sortOrder)
      ) {
        const rawPackageTag =
          typeof data.packageTag === 'string' ? data.packageTag : '';
        const rawVideoUrl =
          typeof data.videoUrl === 'string' ? data.videoUrl.trim() : '';
        const rawThumbUrl =
          typeof data.thumbnailUrl === 'string' ? data.thumbnailUrl.trim() : '';
        items.push({
          id: data.id,
          title: data.title,
          caption: data.caption,
          category: normalizeVideoCategory(data.category, rawPackageTag),
          duration: data.duration,
          packageTag: rawPackageTag,
          videoUrl: isSafeImagePathOrUrl(rawVideoUrl) ? rawVideoUrl : '',
          thumbnailUrl: isSafeImagePathOrUrl(rawThumbUrl) ? rawThumbUrl : '',
          sortOrder: Math.max(0, Math.min(9999, Math.round(data.sortOrder))),
        });
      }
    });

    return items.sort(
      (a, b) => a.sortOrder - b.sortOrder || a.id.localeCompare(b.id)
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, collectionPath);
  }
}

export async function saveFoodGalleryVideo(
  video: FoodGalleryVideoItem,
  adminUid: string
): Promise<FoodGalleryVideoItem> {
  const cleanId = video.id.trim();
  if (!/^[a-zA-Z0-9_-]{1,64}$/.test(cleanId)) {
    throw new Error(
      'ID video harus terdiri dari 1–64 karakter huruf, angka, tanda hubung, atau garis bawah.'
    );
  }
  if (!VALID_VIDEO_CATEGORIES.has(video.category)) {
    throw new Error('Kategori video tidak valid.');
  }

  const sanitizedTitle = clampString(video.title, 100);
  const sanitizedCaption = clampString(video.caption, 240);
  const sanitizedDuration = clampString(video.duration || 'Story', 16);
  const sanitizedPackageTag = clampString(video.packageTag ?? '', 40);
  const sanitizedVideoUrl = clampString(video.videoUrl ?? '', 500);
  const sanitizedThumbUrl = clampString(
    video.thumbnailUrl ?? '',
    MAX_REALPICT_IMAGE_LENGTH
  );
  const sanitizedSortOrder = Math.max(
    0,
    Math.min(
      9999,
      Math.round(Number.isFinite(video.sortOrder) ? video.sortOrder : 0)
    )
  );

  if (!sanitizedTitle || !sanitizedCaption) {
    throw new Error('Judul dan keterangan video tidak boleh kosong.');
  }
  if (!isSafeImagePathOrUrl(sanitizedVideoUrl)) {
    throw new Error(
      'URL/path video harus diawali "/", "https://", atau dikosongkan.'
    );
  }
  if (!isSafeImagePathOrUrl(sanitizedThumbUrl)) {
    throw new Error(
      'URL/path thumbnail harus diawali "/", "https://", atau dikosongkan.'
    );
  }

  const docPath = `food_gallery_videos/${cleanId}`;
  const docRef = doc(db, 'food_gallery_videos', cleanId);

  let exists = false;
  try {
    const existingSnap = await getDoc(docRef);
    exists = existingSnap.exists();
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, docPath);
  }

  if (exists) {
    try {
      await updateDoc(docRef, {
        title: sanitizedTitle,
        caption: sanitizedCaption,
        category: video.category,
        duration: sanitizedDuration,
        packageTag: sanitizedPackageTag,
        videoUrl: sanitizedVideoUrl,
        thumbnailUrl: sanitizedThumbUrl,
        sortOrder: sanitizedSortOrder,
        updatedBy: adminUid,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, docPath);
    }
  } else {
    try {
      await setDoc(docRef, {
        id: cleanId,
        title: sanitizedTitle,
        caption: sanitizedCaption,
        category: video.category,
        duration: sanitizedDuration,
        packageTag: sanitizedPackageTag,
        videoUrl: sanitizedVideoUrl,
        thumbnailUrl: sanitizedThumbUrl,
        sortOrder: sanitizedSortOrder,
        updatedBy: adminUid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, docPath);
    }
  }

  return {
    id: cleanId,
    title: sanitizedTitle,
    caption: sanitizedCaption,
    category: video.category,
    duration: sanitizedDuration,
    packageTag: sanitizedPackageTag,
    videoUrl: sanitizedVideoUrl,
    thumbnailUrl: sanitizedThumbUrl,
    sortOrder: sanitizedSortOrder,
  };
}

export async function deleteFoodGalleryVideo(videoId: string): Promise<void> {
  const docPath = `food_gallery_videos/${videoId}`;
  try {
    await deleteDoc(doc(db, 'food_gallery_videos', videoId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, docPath);
  }
}

export interface AdminRecord {
  uid: string;
  email: string;
  addedBy: string;
}

export async function fetchAdminsList(): Promise<AdminRecord[]> {
  const collectionPath = 'admins';
  try {
    const q = query(collection(db, collectionPath), limit(50));
    const snapshot = await getDocs(q);
    const records: AdminRecord[] = [];
    snapshot.forEach((docSnap) => {
      const data = docSnap.data();
      if (
        typeof data.uid === 'string' &&
        typeof data.email === 'string' &&
        typeof data.addedBy === 'string'
      ) {
        records.push({
          uid: data.uid,
          email: data.email,
          addedBy: data.addedBy,
        });
      }
    });
    return records;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, collectionPath);
  }
}

export async function addAdminRecord(
  targetUid: string,
  targetEmail: string,
  currentAdminUid: string
): Promise<void> {
  const cleanUid = targetUid.trim();
  const cleanEmail = targetEmail.trim().toLowerCase();
  if (!/^[a-zA-Z0-9_\-]{1,128}$/.test(cleanUid)) {
    throw new Error(
      'UID harus terdiri dari 1–128 karakter huruf, angka, tanda hubung, atau garis bawah.'
    );
  }
  if (cleanEmail.length < 3 || cleanEmail.length > 180 || !cleanEmail.includes('@')) {
    throw new Error('Format email admin tidak valid.');
  }

  const docPath = `admins/${cleanUid}`;
  try {
    await setDoc(doc(db, 'admins', cleanUid), {
      uid: cleanUid,
      email: cleanEmail,
      addedBy: currentAdminUid,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, docPath);
  }
}

export async function removeAdminRecord(targetUid: string): Promise<void> {
  const docPath = `admins/${targetUid}`;
  try {
    await deleteDoc(doc(db, 'admins', targetUid));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, docPath);
  }
}

export interface AdminInviteRecord {
  id: string;
  email: string;
  addedBy: string;
}

export async function fetchAdminInvites(): Promise<AdminInviteRecord[]> {
  const collectionPath = 'admin_invites';
  try {
    const q = query(collection(db, collectionPath), limit(50));
    const snapshot = await getDocs(q);
    const records: AdminInviteRecord[] = [];
    snapshot.forEach((docSnap) => {
      const data = docSnap.data();
      if (
        typeof data.id === 'string' &&
        typeof data.email === 'string' &&
        typeof data.addedBy === 'string'
      ) {
        records.push({
          id: data.id,
          email: data.email,
          addedBy: data.addedBy,
        });
      }
    });
    return records;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, collectionPath);
  }
}

export async function addAdminByEmail(
  targetEmail: string,
  currentAdminUid: string
): Promise<void> {
  const cleanEmail = targetEmail.trim().toLowerCase();
  if (
    cleanEmail.length < 3 ||
    cleanEmail.length > 180 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)
  ) {
    throw new Error('Format email Google admin tidak valid.');
  }
  if (cleanEmail === PRIMARY_ADMIN_EMAIL) {
    throw new Error('Email ini sudah terdaftar sebagai Admin Utama.');
  }

  const inviteId = emailToInviteId(cleanEmail);
  if (!/^[a-z0-9_]{1,180}$/.test(inviteId)) {
    throw new Error('Alamat email tidak dapat diproses.');
  }

  const docPath = `admin_invites/${inviteId}`;
  try {
    await setDoc(doc(db, 'admin_invites', inviteId), {
      id: inviteId,
      email: cleanEmail,
      addedBy: currentAdminUid,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, docPath);
  }
}

export async function removeAdminInvite(inviteId: string): Promise<void> {
  const docPath = `admin_invites/${inviteId}`;
  try {
    await deleteDoc(doc(db, 'admin_invites', inviteId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, docPath);
  }
}
