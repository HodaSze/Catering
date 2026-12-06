export type DietaryMode = 'reguler' | 'diet' | 'pedas';

export interface CoveredArea {
  name: string;
  kind: 'area' | 'campus';
}

export const COVERED_AREAS: CoveredArea[] = [
  { name: 'Area Jakal', kind: 'area' },
  { name: 'Condongcatur', kind: 'area' },
  { name: 'Minomartani', kind: 'area' },
  { name: 'Wedomartani', kind: 'area' },
  { name: 'Sariharjo', kind: 'area' },
  { name: 'Sardonoharjo', kind: 'area' },
  { name: 'Sinduharjo', kind: 'area' },
  { name: 'Jl Palagan', kind: 'area' },
  { name: 'Seturan', kind: 'area' },
  { name: 'Babarsari', kind: 'area' },
  { name: 'Jl Monjali', kind: 'area' },
  { name: 'Area Tugu', kind: 'area' },
  { name: 'Jl Tajem', kind: 'area' },
  { name: 'Jl Besi Jangkang', kind: 'area' },
  { name: 'UII', kind: 'campus' },
  { name: 'UNY', kind: 'campus' },
  { name: 'UGM', kind: 'campus' },
  { name: 'UPN', kind: 'campus' },
  { name: 'AMIKOM', kind: 'campus' },
  { name: 'UAJY', kind: 'campus' },
  { name: 'SADHAR', kind: 'campus' },
  { name: 'UIN SUKA', kind: 'campus' },
  { name: 'UMY', kind: 'campus' },
  { name: 'ALMAATA', kind: 'campus' },
  { name: 'UIN AISYAH', kind: 'campus' },
  { name: 'POLTEKES', kind: 'campus' },
  { name: 'UTY', kind: 'campus' },
  { name: 'Area UAD', kind: 'campus' },
  { name: 'Dalam Ringroad', kind: 'area' },
];

export interface DailyHighlightMeal {
  id: string;
  slotLabel: string;
  timeWindow: string;
  title: string;
  sides: string;
  calories: number;
  price: number;
}

export type WeekdayName = 'Senin' | 'Selasa' | 'Rabu' | 'Kamis' | 'Jumat';
export type MealSession = 'Lunch' | 'Dinner';
export type CateringPackageId =
  | 'reguler'
  | 'funsize'
  | 'bigsize'
  | 'fampack'
  | 'diet'
  | 'funhealthy'
  | 'freshealthy';

export type PackagingType = 'reusable' | 'disposable';
export type PricelistTierId =
  | 'harian1'
  | 'harian2'
  | 'makan5'
  | 'makan10'
  | 'makan20'
  | 'makan40';

export type TierPriceMap = Record<PricelistTierId, number>;

export interface PricelistTierMeta {
  id: PricelistTierId;
  label: string;
  sublabel: string;
  mealCount: number;
  supportsReusable: boolean;
  supportsLunchAndDinner: boolean;
}

export const PRICELIST_TIERS: PricelistTierMeta[] = [
  { id: 'harian1', label: 'Harian 1', sublabel: '1x antar', mealCount: 1, supportsReusable: false, supportsLunchAndDinner: false },
  { id: 'harian2', label: 'Harian 2', sublabel: '2x antar', mealCount: 2, supportsReusable: false, supportsLunchAndDinner: true },
  { id: 'makan5', label: '5x Makan', sublabel: '5 sesi makan', mealCount: 5, supportsReusable: true, supportsLunchAndDinner: false },
  { id: 'makan10', label: '10x Makan', sublabel: '10 sesi makan', mealCount: 10, supportsReusable: true, supportsLunchAndDinner: true },
  { id: 'makan20', label: '20x Makan', sublabel: '20 sesi makan', mealCount: 20, supportsReusable: true, supportsLunchAndDinner: true },
  { id: 'makan40', label: '40x Makan', sublabel: '40 sesi makan', mealCount: 40, supportsReusable: true, supportsLunchAndDinner: true },
];

export const PACKAGING_OPTIONS: {
  id: PackagingType;
  label: string;
  note: string;
}[] = [
  {
    id: 'reusable',
    label: 'Box Reusable',
    note: 'Wadah mealbox pakai ulang higienis, lebih hemat & ramah lingkungan.',
  },
  {
    id: 'disposable',
    label: 'Disposable',
    note: 'Kemasan food-grade sekali pakai, praktis tanpa perlu pengembalian wadah.',
  },
];

export interface CateringPackageInfo {
  id: CateringPackageId;
  name: string;
  tagline: string;
  pricePerMeal: number;
  summary: string;
  /** Isi dengan path foto realpict paket, misal '/assets/packages/reguler.jpg' */
  image?: string;
  imageAlt: string;
  reusable: TierPriceMap;
  disposable: TierPriceMap;
}

export interface WeeklyMenuEntry {
  id: string;
  packageId: CateringPackageId;
  day: WeekdayName;
  session: MealSession;
  name: string;
  description: string;
  note: string;
}

export interface DeliveryZone {
  id: string;
  area: string;
  landmarks: string;
  etaWindow: string;
  shippingFee: string;
}

export interface SubscriptionDuration {
  id: 'harian' | 'mingguan' | 'bulanan';
  name: string;
  durationLabel: string;
  daysCount: number;
  discountFactor: number;
  summary: string;
}

export const WEEKDAYS: WeekdayName[] = [
  'Senin',
  'Selasa',
  'Rabu',
  'Kamis',
  'Jumat',
];

export const CATERING_PACKAGES: CateringPackageInfo[] = [
  {
    id: 'reguler',
    name: 'Paket Reguler',
    tagline: 'Porsi Harian Seimbang',
    pricePerMeal: 22000,
    summary: 'Nasi, lauk utama, sayur rumahan, dan pelengkap untuk kebutuhan makan harian.',
    imageAlt: 'Foto asli sajian Paket Reguler Daily Catering Jogja',
    reusable: {
      harian1: 0,
      harian2: 0,
      makan5: 97000,
      makan10: 190000,
      makan20: 370000,
      makan40: 720000,
    },
    disposable: {
      harian1: 22000,
      harian2: 43000,
      makan5: 107000,
      makan10: 210000,
      makan20: 410000,
      makan40: 800000,
    },
  },
  {
    id: 'funsize',
    name: 'Paket Funsize',
    tagline: 'Porsi Ringkas & Hemat',
    pricePerMeal: 18000,
    summary: 'Takaran pas untuk makan ringan yang praktis dan tetap mengenyangkan.',
    imageAlt: 'Foto asli sajian Paket Funsize Daily Catering Jogja',
    reusable: {
      harian1: 0,
      harian2: 0,
      makan5: 78000,
      makan10: 152000,
      makan20: 295000,
      makan40: 575000,
    },
    disposable: {
      harian1: 18000,
      harian2: 35000,
      makan5: 88000,
      makan10: 172000,
      makan20: 335000,
      makan40: 655000,
    },
  },
  {
    id: 'bigsize',
    name: 'Paket Bigsize',
    tagline: 'Porsi Ekstra Kenyang',
    pricePerMeal: 28000,
    summary: 'Tambahan porsi lauk utama dan nasi lebih banyak untuk aktivitas padat.',
    imageAlt: 'Foto asli sajian Paket Bigsize Daily Catering Jogja',
    reusable: {
      harian1: 0,
      harian2: 0,
      makan5: 127000,
      makan10: 248000,
      makan20: 485000,
      makan40: 950000,
    },
    disposable: {
      harian1: 28000,
      harian2: 55000,
      makan5: 137000,
      makan10: 268000,
      makan20: 525000,
      makan40: 1030000,
    },
  },
  {
    id: 'fampack',
    name: 'Paket Fampack',
    tagline: 'Paket Lauk Keluarga (3–4 Pax)',
    pricePerMeal: 70000,
    summary: 'Lauk pauk dan sayur porsi bersama yang praktis disajikan di rumah.',
    imageAlt: 'Foto asli sajian Paket Fampack keluarga Daily Catering Jogja',
    reusable: {
      harian1: 0,
      harian2: 0,
      makan5: 315000,
      makan10: 620000,
      makan20: 1210000,
      makan40: 2360000,
    },
    disposable: {
      harian1: 70000,
      harian2: 138000,
      makan5: 340000,
      makan10: 670000,
      makan20: 1310000,
      makan40: 2560000,
    },
  },
  {
    id: 'diet',
    name: 'Paket Diet',
    tagline: 'Kalori Terkontrol',
    pricePerMeal: 27000,
    summary: 'Menu rendah minyak dengan takaran karbohidrat kompleks dan protein terukur.',
    imageAlt: 'Foto asli sajian Paket Diet Daily Catering Jogja',
    reusable: {
      harian1: 0,
      harian2: 0,
      makan5: 122000,
      makan10: 240000,
      makan20: 465000,
      makan40: 910000,
    },
    disposable: {
      harian1: 27000,
      harian2: 53000,
      makan5: 132000,
      makan10: 260000,
      makan20: 505000,
      makan40: 990000,
    },
  },
  {
    id: 'funhealthy',
    name: 'Paket Funhealthy',
    tagline: 'Sehat & Tetap Nikmat',
    pricePerMeal: 25000,
    summary: 'Perpaduan menu rumahan favorit yang diolah lebih ringan dan ramah nutrisi.',
    imageAlt: 'Foto asli sajian Paket Funhealthy Daily Catering Jogja',
    reusable: {
      harian1: 0,
      harian2: 0,
      makan5: 112000,
      makan10: 220000,
      makan20: 430000,
      makan40: 840000,
    },
    disposable: {
      harian1: 25000,
      harian2: 49000,
      makan5: 122000,
      makan10: 240000,
      makan20: 470000,
      makan40: 920000,
    },
  },
  {
    id: 'freshealthy',
    name: 'Paket Freshealthy',
    tagline: 'Tinggi Serat & Protein Segar',
    pricePerMeal: 29000,
    summary: 'Dominasi sayuran segar, protein bersih, dan pengolahan minim proses.',
    imageAlt: 'Foto asli sajian Paket Freshealthy Daily Catering Jogja',
    reusable: {
      harian1: 0,
      harian2: 0,
      makan5: 132000,
      makan10: 258000,
      makan20: 505000,
      makan40: 985000,
    },
    disposable: {
      harian1: 29000,
      harian2: 57000,
      makan5: 142000,
      makan10: 278000,
      makan20: 545000,
      makan40: 1065000,
    },
  },
];

export const HERO_HIGHLIGHT_ITEMS: string[] = [
  'Fresh dimasak setiap hari',
  'Bebas MSG berlebih',
  'Free Ongkir area Jogja',
];

export const HERO_HIGHLIGHT_DETAILS: Record<string, string> = {
  'Fresh dimasak setiap hari': 'Dapur mulai produksi pukul 06.30 WIB dengan bahan pasar lokal Sleman.',
  'Bebas MSG berlebih': 'Menggunakan rempah Nusantara tanpa pengawet buatan.',
  'Free Ongkir area Jogja': 'Gratis ongkir area tercover Yogyakarta.',
};

export const HERO_CLOCHE_MEALS: Record<DietaryMode, DailyHighlightMeal[]> = {
  reguler: [
    {
      id: 'reg-siang',
      slotLabel: 'Lunch',
      timeWindow: '11.00–12.15',
      title: 'Ayam Bakar Madu Jogja',
      sides: 'Nasi putih pulen · Tumis buncis wortel · Sambal bawang',
      calories: 560,
      price: 20000,
    },
    {
      id: 'reg-malam',
      slotLabel: 'Dinner',
      timeWindow: '17.30–18.45',
      title: 'Empal Gepuk & Sayur Asem',
      sides: 'Tahu tempe bacem · Lalapan segar · Sambal terasi',
      calories: 590,
      price: 20000,
    },
  ],
  diet: [
    {
      id: 'diet-siang',
      slotLabel: 'Lunch',
      timeWindow: '11.00–12.15',
      title: 'Dada Ayam Panggang Herbs',
      sides: 'Nasi merah organik · Brokoli kukus · Jagung manis',
      calories: 410,
      price: 25000,
    },
    {
      id: 'diet-malam',
      slotLabel: 'Dinner',
      timeWindow: '17.30–18.45',
      title: 'Ikan Dori Kukus Jahe',
      sides: 'Edamame · Pakcoy bawang putih · Tanpa minyak goreng',
      calories: 380,
      price: 25000,
    },
  ],
  pedas: [
    {
      id: 'pedas-siang',
      slotLabel: 'Lunch',
      timeWindow: '11.00–12.15',
      title: 'Ayam Suwir Kemangi Mercon',
      sides: 'Nasi hangat · Telur dadar krispi · Timun lalap',
      calories: 540,
      price: 20000,
    },
    {
      id: 'pedas-malam',
      slotLabel: 'Dinner',
      timeWindow: '17.30–18.45',
      title: 'Cumi Hitam Sambal Ijo',
      sides: 'Oseng daun pepaya · Kerupuk udang · Nasi pandan',
      calories: 575,
      price: 22000,
    },
  ],
};

export const JOGJA_DELIVERY_ZONES: DeliveryZone[] = [
  {
    id: 'ugm-pogung',
    area: 'Pogung · UGM · Jakal',
    landmarks: 'Kampus UGM, Sardjito, Jakal KM 4–9',
    etaWindow: '11.00 – 11.40 WIB',
    shippingFee: 'Gratis Ongkir',
  },
  {
    id: 'seturan-babarsari',
    area: 'Seturan · Babarsari · Condongcatur',
    landmarks: 'UPN, Atma Jaya, Ambarrukmo, Hartono',
    etaWindow: '11.15 – 11.55 WIB',
    shippingFee: 'Gratis Ongkir',
  },
  {
    id: 'kotabaru-tugu',
    area: 'Kotabaru · Tugu · Malioboro',
    landmarks: 'Gondokusuman, Cik Di Tiro, Stasiun Tugu',
    etaWindow: '11.20 – 12.00 WIB',
    shippingFee: 'Gratis Ongkir',
  },
  {
    id: 'bantul-kasihan',
    area: 'Kasihan · Ringroad Selatan',
    landmarks: 'UMY, Tamantirto, Prawirotaman',
    etaWindow: '11.30 – 12.15 WIB',
    shippingFee: 'Gratis Ongkir',
  },
];

// Starter template menu mingguan (Senin–Jumat, Lunch & Dinner) yang dapat diperbarui manual setiap minggu.
const BASE_WEEKLY_BY_DAY: Record<
  WeekdayName,
  { lunch: [string, string]; dinner: [string, string] }
> = {
  Senin: {
    lunch: [
      'Ayam Bakar Madu & Tumis Buncis',
      'Nasi hangat, ayam bakar madu bumbu rempah, tumis buncis wortel, dan sambal bawang.',
    ],
    dinner: [
      'Soto Ayam Kampung & Perkedel',
      'Kuah kaldu kuning bening, suwiran ayam kampung, soun, telur rebus, dan perkedel kentang.',
    ],
  },
  Selasa: {
    lunch: [
      'Mangut Lele Asap & Tempe Garit',
      'Lele asap kuah santan ringan bumbu kencur, oseng kacang panjang, dan tempe garit hangat.',
    ],
    dinner: [
      'Beef Teriyaki & Pakcoy Bawang',
      'Irisan daging sapi tumis saus teriyaki rumahan, pakcoy rebus, dan taburan wijen.',
    ],
  },
  Rabu: {
    lunch: [
      'Garang Asem Ayam Kampung',
      'Ayam kuah segar belimbing wuluh kukus daun pisang, bakwan jagung, dan kerupuk udang.',
    ],
    dinner: [
      'Ikan Dori Fillet Saus Asam Manis',
      'Fillet dori lembut dengan saus tomat nanas segar, capcay sayur, dan nasi pulen.',
    ],
  },
  Kamis: {
    lunch: [
      'Empal Gepuk & Sayur Asem Segar',
      'Daging sapi empuk bumbu ketumbar, sayur asem melinjo, tahu bacem, dan sambal terasi.',
    ],
    dinner: [
      'Chicken Katsu & Salad Kol Wijen',
      'Ayam katsu renyah saus wijen sangrai, irisan kol wortel segar, dan sup jagung hangat.',
    ],
  },
  Jumat: {
    lunch: [
      'Nasi Liwet Teri & Telur Pindang',
      'Nasi gurih daun salam, suwiran opor ayam ringan, telur pindang, dan tumis labu siam.',
    ],
    dinner: [
      'Tuna Bakar Sambal Matah & Urap',
      'Ikan tuna panggang teflon, sambal matah kecombrang, sayur urap kelapa muda, dan tempe.',
    ],
  },
};

const CARB_NOTE = '*Free pilih carb (nasi putih, nasi merah, & kentang rebus)';

export const PACKAGE_NOTES: Record<CateringPackageId, string> = {
  reguler: CARB_NOTE,
  funsize: CARB_NOTE,
  bigsize: CARB_NOTE,
  fampack: 'Paket sayur tanpa karbo',
  diet: CARB_NOTE,
  funhealthy: CARB_NOTE,
  freshealthy: CARB_NOTE,
};

export const PACKAGE_TITLE_PREFIX: Record<CateringPackageId, string> = {
  reguler: '',
  funsize: 'Funsize · ',
  bigsize: 'Bigsize · ',
  fampack: 'Fampack · ',
  diet: 'Diet · ',
  funhealthy: 'Funhealthy · ',
  freshealthy: 'Freshealthy · ',
};

export function stripPackageTitlePrefix(title: string): string {
  const trimmed = title.trim();
  for (const prefix of Object.values(PACKAGE_TITLE_PREFIX)) {
    if (prefix && trimmed.startsWith(prefix)) {
      return trimmed.slice(prefix.length).trim();
    }
  }
  return trimmed;
}

export function formatMenuNameForPackage(
  rawTitle: string,
  packageId: CateringPackageId
): string {
  const baseTitle = stripPackageTitlePrefix(rawTitle);
  const prefix = PACKAGE_TITLE_PREFIX[packageId] ?? '';
  return `${prefix}${baseTitle}`.slice(0, 120);
}

export const INITIAL_WEEKLY_MENU: WeeklyMenuEntry[] = CATERING_PACKAGES.flatMap(
  (pkg) =>
    WEEKDAYS.flatMap((day) => {
      const dayTemplate = BASE_WEEKLY_BY_DAY[day];
      const prefix = PACKAGE_TITLE_PREFIX[pkg.id];
      return [
        {
          id: `${pkg.id}-${day.toLowerCase()}-lunch`,
          packageId: pkg.id,
          day,
          session: 'Lunch' as MealSession,
          name: `${prefix}${dayTemplate.lunch[0]}`,
          description: dayTemplate.lunch[1],
          note: PACKAGE_NOTES[pkg.id],
        },
        {
          id: `${pkg.id}-${day.toLowerCase()}-dinner`,
          packageId: pkg.id,
          day,
          session: 'Dinner' as MealSession,
          name: `${prefix}${dayTemplate.dinner[0]}`,
          description: dayTemplate.dinner[1],
          note: PACKAGE_NOTES[pkg.id],
        },
      ];
    })
);

export const SUBSCRIPTION_DURATIONS: SubscriptionDuration[] = [
  {
    id: 'harian',
    name: 'Harian',
    durationLabel: '1 Hari',
    daysCount: 1,
    discountFactor: 1,
    summary: 'Pesan satuan harian untuk mencoba menu kami.',
  },
  {
    id: 'mingguan',
    name: 'Mingguan',
    durationLabel: '5 Hari (Senin–Jumat)',
    daysCount: 5,
    discountFactor: 0.95,
    summary: 'Jadwal kerja Senin sampai Jumat tanpa repot pesan ulang.',
  },
  {
    id: 'bulanan',
    name: 'Bulanan',
    durationLabel: '20 Hari (Senin–Jumat)',
    daysCount: 20,
    discountFactor: 0.9,
    summary: 'Lebih hemat untuk 4 minggu penuh, bisa jeda hari libur.',
  },
];

export type OrderMealSession = 'Lunch' | 'Dinner' | 'Lunch & Dinner';

export const DELIVERY_TIME_WINDOWS: {
  id: OrderMealSession;
  label: string;
  timeRange: string;
  detail: string;
}[] = [
  {
    id: 'Lunch',
    label: 'Lunch',
    timeRange: '10.00 – 13.00 WIB',
    detail: 'Pengantaran makan siang mulai pukul 10.00 hingga 13.00 WIB.',
  },
  {
    id: 'Dinner',
    label: 'Dinner',
    timeRange: '16.00 – 19.00 WIB',
    detail: 'Pengantaran makan malam mulai pukul 16.00 hingga 19.00 WIB.',
  },
  {
    id: 'Lunch & Dinner',
    label: 'Lunch & Dinner',
    timeRange: '10.00–13.00 & 16.00–19.00 WIB',
    detail: 'Pengantaran dua sesi setiap hari (makan siang dan makan malam).',
  },
];

export const WHATSAPP_ORDER_CONFIG = {
  phoneNumber: '628972949200',
  displayNumber: '+62 897 2949 200',
  accountName: 'Admin WhatsApp Daily Catering Jogja',
};

export function buildWhatsAppOrderMessage(params: {
  packageName: string;
  packagingLabel: string;
  tierLabel: string;
  tierSublabel: string;
  mealSession: OrderMealSession;
  portions: number;
  zoneArea?: string;
  totalPrice: number;
  selectedMenusCount?: number;
  customerName?: string;
  customerPhone?: string;
  deliveryAddress?: string;
  houseLandmark?: string;
  dropOffSpot?: string;
  mapsLink?: string;
  allergies?: string;
  notes?: string;
}): string {
  const packageSummary = `${params.packageName} (${params.tierLabel} · ${params.mealSession} · ${params.portions} porsi · Estimasi ${formatRupiah(params.totalPrice)})`;
  const addressValue = (params.deliveryAddress ?? params.zoneArea ?? '').trim();
  const noteParts: string[] = [];
  if (params.notes?.trim()) {
    noteParts.push(params.notes.trim());
  }
  if (params.selectedMenusCount && params.selectedMenusCount > 0) {
    noteParts.push(`Menu pilihan: ${params.selectedMenusCount} item`);
  }

  const lines = [
    'FORMAT PEMESANAN DAILY CATERING JOGJA',
    '',
    `Nama : ${params.customerName?.trim() || ''}`,
    `No Hp/ WA : ${params.customerPhone?.trim() || ''}`,
    `Alamat Pengiriman : ${addressValue}`,
    `Ciri ciri kos/rumah : ${params.houseLandmark?.trim() || ''}`,
    `Tempat peletakkan catering : ${params.dropOffSpot?.trim() || ''}`,
    `Link maps: ${params.mapsLink?.trim() || ''}`,
    `Paket : ${packageSummary}`,
    `Reusable / Disposable : ${params.packagingLabel}`,
    `Alergi : ${params.allergies?.trim() || ''}`,
    `Notes : ${noteParts.join(' · ')}`,
  ];

  return lines.join('\n');
}

export function buildWhatsAppOrderUrl(message: string): string {
  return `https://wa.me/${WHATSAPP_ORDER_CONFIG.phoneNumber}?text=${encodeURIComponent(message)}`;
}

export function formatRupiah(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export type VideoGalleryCategory =
  | 'Paket Reguler'
  | 'Paket Funsize'
  | 'Paket Bigsize'
  | 'Paket Fampack'
  | 'Paket Diet'
  | 'Paket Funhealthy'
  | 'Paket Freshealthy';

export const VIDEO_GALLERY_CATEGORIES: VideoGalleryCategory[] = [
  'Paket Reguler',
  'Paket Funsize',
  'Paket Bigsize',
  'Paket Fampack',
  'Paket Diet',
  'Paket Funhealthy',
  'Paket Freshealthy',
];

export interface FoodGalleryVideoItem {
  id: string;
  title: string;
  caption: string;
  category: VideoGalleryCategory;
  duration: string;
  packageTag: string;
  videoUrl: string;
  thumbnailUrl: string;
  sortOrder: number;
}

export const INITIAL_GALLERY_VIDEOS: FoodGalleryVideoItem[] = [
  {
    id: 'vid_paket_reguler',
    title: 'Menu Harian Paket Reguler — Ayam Bakar Madu',
    caption:
      'Porsi makan harian seimbang dengan lauk utama, pelengkap, sayur, dan pilihan nasi putih, nasi merah, atau kentang.',
    category: 'Paket Reguler',
    duration: 'Otomatis',
    packageTag: 'Lunch & Dinner',
    videoUrl: '',
    thumbnailUrl: '',
    sortOrder: 0,
  },
  {
    id: 'vid_paket_funsize',
    title: 'Menu Harian Paket Funsize — Praktis & Ringkas',
    caption:
      'Porsi pas untuk aktivitas kampus dan kerja harian dengan rotasi menu Nusantara hingga Asia setiap Senin–Jumat.',
    category: 'Paket Funsize',
    duration: 'Otomatis',
    packageTag: 'Porsi Ringkas',
    videoUrl: '',
    thumbnailUrl: '',
    sortOrder: 1,
  },
  {
    id: 'vid_paket_bigsize',
    title: 'Menu Harian Paket Bigsize — Ekstra Protein',
    caption:
      'Sajian porsi besar dengan 2 lauk utama dan variasi tumisan segar untuk kebutuhan energi harian maksimal.',
    category: 'Paket Bigsize',
    duration: 'Otomatis',
    packageTag: 'Double Protein',
    videoUrl: '',
    thumbnailUrl: '',
    sortOrder: 2,
  },
  {
    id: 'vid_paket_fampack',
    title: 'Menu Harian Paket Fampack — Lauk Keluarga',
    caption:
      'Paket lauk keluarga tanpa nasi untuk 3–4 orang dengan rasa rumahan higienis siap santap di rumah.',
    category: 'Paket Fampack',
    duration: 'Otomatis',
    packageTag: '3–4 Porsi',
    videoUrl: '',
    thumbnailUrl: '',
    sortOrder: 3,
  },
  {
    id: 'vid_paket_diet',
    title: 'Menu Harian Paket Diet — Rendah Kalori & Minyak',
    caption:
      'Olahan panggang dan kukus terukur nutrisi dengan sayuran segar untuk program defisit kalori harian.',
    category: 'Paket Diet',
    duration: 'Otomatis',
    packageTag: 'High Protein',
    videoUrl: '',
    thumbnailUrl: '',
    sortOrder: 4,
  },
  {
    id: 'vid_paket_funhealthy',
    title: 'Menu Harian Paket Funhealthy — Rice Bowl & Jus',
    caption:
      'Kombinasi menu sehat rendah minyak plus Cold Pressed Juice 250ml yang segar dikirim tiap pengantaran.',
    category: 'Paket Funhealthy',
    duration: 'Otomatis',
    packageTag: 'Plus Jus 250ml',
    videoUrl: '',
    thumbnailUrl: '',
    sortOrder: 5,
  },
  {
    id: 'vid_paket_freshealthy',
    title: 'Menu Harian Paket Freshealthy — Salad & Jus',
    caption:
      'Perpaduan hidangan bersih rendah lemak, salad segar, dan Cold Pressed Juice untuk kesegaran sepanjang hari.',
    category: 'Paket Freshealthy',
    duration: 'Otomatis',
    packageTag: 'Plus Salad & Jus',
    videoUrl: '',
    thumbnailUrl: '',
    sortOrder: 6,
  },
];

export type FaqCategory =
  | 'Semua'
  | 'Menu & Paket'
  | 'Pemesanan WA'
  | 'Pengantaran & Kemasan';

export const FAQ_CATEGORIES: FaqCategory[] = [
  'Semua',
  'Menu & Paket',
  'Pemesanan WA',
  'Pengantaran & Kemasan',
];

export interface FaqItem {
  id: string;
  category: Exclude<FaqCategory, 'Semua'>;
  question: string;
  answer: string;
  highlights?: string[];
  ctaLabel?: string;
  targetSection?: string;
}

export const CATERING_FAQS: FaqItem[] = [
  {
    id: 'faq-cara-pesan-wa',
    category: 'Pemesanan WA',
    question: 'Bagaimana alur pemesanan di Daily Catering Jogja?',
    answer:
      'Semua pemesanan diproses langsung melalui WhatsApp resmi Daily Catering Jogja. Anda cukup cek menu mingguan, pilih paket & kemasan, tentukan sesi Lunch atau Dinner, lalu kirim format pesanan yang sudah disiapkan ke WhatsApp admin.',
    highlights: [
      'Tanpa ribet formulir panjang — langsung terhubung dengan admin',
      'Bisa konsultasi pilihan paket, alergi, maupun jadwal mulai langganan',
    ],
    ctaLabel: 'Pesan via WhatsApp Sekarang',
    targetSection: 'pesan',
  },
  {
    id: 'faq-jam-antar',
    category: 'Pengantaran & Kemasan',
    question: 'Pukul berapa jadwal pengantaran sesi Lunch dan Dinner?',
    answer:
      'Tim kurir kami mengantar dalam dua jendela pengantaran harian agar makanan tiba dalam kondisi hangat dan segar. Pengantaran berjalan sesuai rute driver sehingga tidak bisa request jam pengantaran khusus.',
    highlights: [
      'Catering Lunch diantar pukul 10.00 – 13.00 WIB',
      'Catering Dinner diantar pukul 16.00 – 19.00 WIB',
      'Tidak bisa request jam pengantaran, driver OTW sesuai rute',
    ],
    ctaLabel: 'Lihat Simulasi Pengantaran',
    targetSection: 'cara-pesan',
  },
  {
    id: 'faq-kemasan-reusable',
    category: 'Pengantaran & Kemasan',
    question: 'Apa beda kemasan Box Reusable dan Disposable?',
    answer:
      'Box Reusable menggunakan wadah mealbox pakai ulang yang higienis dan lebih hemat untuk langganan, sedangkan Disposable memakai kemasan food-grade sekali pakai yang praktis tanpa pengembalian wadah.',
    highlights: [
      'Paket Harian 1 (1x antar) & Harian 2 (2x antar) khusus kemasan Disposable',
      'Box Reusable tersedia mulai paket 5x, 10x, 20x, hingga 40x Makan',
      'Box Reusable dikembalikan dalam keadaan bersih di pengantaran selanjutnya',
    ],
    ctaLabel: 'Bandingkan Harga di Pricelist',
    targetSection: 'paket',
  },
  {
    id: 'faq-free-carb',
    category: 'Menu & Paket',
    question: 'Apakah saya bisa memilih jenis karbohidrat sendiri?',
    answer:
      'Bisa! Seluruh paket personal (kecuali Paket Fampack porsi keluarga) mendapatkan fasilitas *Free pilih carb* sesuai selera dan target nutrisi Anda.',
    highlights: [
      'Pilihan gratis: Nasi Putih, Nasi Merah, atau Kentang Rebus',
      'Cukup cantumkan pilihan karbohidrat saat konfirmasi di WhatsApp',
    ],
    ctaLabel: 'Cek Jadwal Menu Senin–Jumat',
    targetSection: 'menu',
  },
  {
    id: 'faq-rotasi-menu',
    category: 'Menu & Paket',
    question: 'Apakah menu Lunch dan Dinner selalu berbeda setiap hari?',
    answer:
      'Ya, kami menyusun rotasi menu dari hari Senin sampai Jumat dengan hidangan berbeda antara sesi Lunch dan Dinner pada ketujuh paket agar Anda tidak pernah bosan.',
    highlights: [
      'Jadwal Senin–Jumat diperbarui rutin setiap pekan',
      'Tersedia menu rumahan Nusantara hingga menu diet rendah minyak',
    ],
    ctaLabel: 'Lihat Menu Minggu Ini',
    targetSection: 'menu',
  },
  {
    id: 'faq-pilih-paket',
    category: 'Menu & Paket',
    question: 'Bagaimana cara memilih paket yang paling cocok untuk kebutuhan saya?',
    answer:
      'Daily Catering Jogja menyediakan 7 pilihan paket yang dapat disesuaikan dengan porsi dan tujuan harian Anda: Reguler untuk harian seimbang, Funsize untuk porsi ringkas, Bigsize untuk porsi ekstra, Fampack untuk paket lauk tanpa nasi, serta Diet, Funhealthy, dan Freshealthy untuk gaya hidup sehat.',
    highlights: [
      'Klik "Lihat Pricelist" di tiap kartu paket untuk rincian harga lengkap',
      'Tersedia pilihan Harian 1 hingga langganan 40x Makan',
    ],
    ctaLabel: 'Jelajahi 7 Pilihan Paket',
    targetSection: 'paket',
  },
  {
    id: 'faq-jeda-langganan',
    category: 'Pemesanan WA',
    question: 'Bagaimana jika ada hari saya sedang ke luar kota atau ingin skip makan?',
    answer:
      'Kuota langganan Anda (5x, 10x, 20x, atau 40x Makan) sangat fleksibel. Untuk ketentuan skip catering dan deposit, Anda dapat mengonfirmasi ke admin melalui WhatsApp maksimal H-1 sebelum jam 20.00.',
    highlights: [
      'Ketentuan skip catering dan deposit bisa konfirmasi ke admin maksimal H-1 sebelum jam 20.00',
      'Sisa kuota makan tidak hangus jika dikonfirmasi sebelum batas waktu',
      'Bisa ubah alamat kirim sementara di area Yogyakarta',
    ],
    ctaLabel: 'Hubungi Admin via WhatsApp',
    targetSection: 'pesan',
  },
  {
    id: 'faq-area-antar-jogja',
    category: 'Pengantaran & Kemasan',
    question: 'Area mana saja yang tercover dan apakah ada biaya ongkos kirim?',
    answer:
      'Kami melayani pengantaran gratis ongkir untuk berbagai kawasan dalam Ringroad dan area kampus Yogyakarta seperti Jakal, Pogung, UGM, UNY, Seturan, Babarsari, Condongcatur, Malioboro, hingga area UMY dan UAD.',
    highlights: [
      'Gratis ongkir untuk seluruh area tercover Yogyakarta',
      'Share lokasi akurat cukup dikirim saat chat di WhatsApp',
    ],
    ctaLabel: 'Kirim Lokasi via WhatsApp',
    targetSection: 'pesan',
  },
];


