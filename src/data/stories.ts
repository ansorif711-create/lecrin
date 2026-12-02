import { Story, Author } from '../types';
import {
  story1Chapters,
  story2Chapters,
  story3Chapters,
  story4Chapters,
  story5Chapters,
  story6Chapters,
  story7Chapters,
  story8Chapters,
} from './storyChapters';
import coverTheThingsWeNeverSaid from '../assets/images/cover_the_things_we_never_said_1790820363263.jpg';
import coverAfterTheLastTrain from '../assets/images/cover_after_the_last_train_1790820376491.jpg';
import coverLettersWeNeverSent from '../assets/images/cover_letters_we_never_sent_1790820392667.jpg';
import coverSeatBesideWindow from '../assets/images/cover_seat_beside_window_1790820414180.jpg';
import coverSummerLastBell from '../assets/images/cover_summer_last_bell_1790823035716.jpg';
import coverAutumnSymphony from '../assets/images/cover_autumn_symphony_1790823736969.jpg';
import coverStarlitRooftop from '../assets/images/cover_starlit_rooftop_1790823751299.jpg';
import coverRainyLockers from '../assets/images/cover_rainy_lockers_1790823765188.jpg';

export const LEGACY_COVER_MAP: Record<string, string> = {
  '/src/assets/images/cover_the_things_we_never_said_1790820363263.jpg': coverTheThingsWeNeverSaid,
  '/src/assets/images/cover_after_the_last_train_1790820376491.jpg': coverAfterTheLastTrain,
  '/src/assets/images/cover_letters_we_never_sent_1790820392667.jpg': coverLettersWeNeverSent,
  '/src/assets/images/cover_seat_beside_window_1790820414180.jpg': coverSeatBesideWindow,
  '/src/assets/images/cover_summer_last_bell_1790823035716.jpg': coverSummerLastBell,
  '/src/assets/images/cover_autumn_symphony_1790823736969.jpg': coverAutumnSymphony,
  '/src/assets/images/cover_starlit_rooftop_1790823751299.jpg': coverStarlitRooftop,
  '/src/assets/images/cover_rainy_lockers_1790823765188.jpg': coverRainyLockers,
};

const COVER_FILENAME_MATCHERS: Array<{ token: string; asset: string }> = [
  { token: 'cover_the_things_we_never_said', asset: coverTheThingsWeNeverSaid },
  { token: 'cover_after_the_last_train', asset: coverAfterTheLastTrain },
  { token: 'cover_letters_we_never_sent', asset: coverLettersWeNeverSent },
  { token: 'cover_seat_beside_window', asset: coverSeatBesideWindow },
  { token: 'cover_summer_last_bell', asset: coverSummerLastBell },
  { token: 'cover_autumn_symphony', asset: coverAutumnSymphony },
  { token: 'cover_starlit_rooftop', asset: coverStarlitRooftop },
  { token: 'cover_rainy_lockers', asset: coverRainyLockers },
];

export const resolveStoryCover = (coverImage: string, storyId?: string): string => {
  if (!coverImage) {
    const fallback = STORIES.find((b) => b.id === storyId);
    return fallback ? fallback.coverImage : '';
  }
  if (coverImage.startsWith('builtin:')) {
    const targetId = coverImage.replace('builtin:', '').trim();
    const builtIn = STORIES.find((b) => b.id === targetId || b.id === storyId);
    if (builtIn) return builtIn.coverImage;
  }
  if (coverImage.startsWith('data:image')) return coverImage;
  if (LEGACY_COVER_MAP[coverImage]) return LEGACY_COVER_MAP[coverImage];
  const matchedToken = COVER_FILENAME_MATCHERS.find((m) => coverImage.includes(m.token));
  if (matchedToken) return matchedToken.asset;
  // If an old non-external /assets/ or /src/ path was cached for a built-in story, restore its bundled cover
  if (!coverImage.startsWith('http://') && !coverImage.startsWith('https://')) {
    const builtIn = STORIES.find((b) => b.id === storyId);
    if (builtIn) return builtIn.coverImage;
  }
  return coverImage;
};

export const AUTHORS: Record<string, Author> = {
  'clemence-roy': {
    id: 'clemence-roy',
    name: 'Clémence Roy',
    bio: 'Novelis yang mengeksplorasi geografi rapuh persahabatan masa SMA, perasaan yang tak sempat terucap, dan nostalgia sore hari yang tenang.',
    location: 'Lyon & Montreal',
    followers: 14200,
    storiesCount: 3,
    notableQuote: 'Momen-momen paling sunyi di masa muda kerap kali menjadi hal yang paling lama menggema dalam hidup kita saat dewasa.',
  },
  'julian-vance': {
    id: 'julian-vance',
    name: 'Julian Vance',
    bio: 'Menulis romansa hangat berbalut perjalanan kereta malam, jalanan kota yang basah oleh hujan, dan percakapan di bawah payung yang sama.',
    location: 'Edinburgh',
    followers: 9840,
    storiesCount: 2,
    notableQuote: 'Ada kejujuran tertentu yang hanya hadir ketika kereta terakhir telah diumumkan berangkat.',
  },
  'sophie-marchand': {
    id: 'sophie-marchand',
    name: 'Sophie Marchand',
    bio: 'Mantan pustakawan sekolah yang beralih menjadi penulis YA, terpesona oleh surat-surat lama yang terlupakan dan keberanian sederhana untuk tumbuh dewasa.',
    location: 'Bordeaux',
    followers: 11300,
    storiesCount: 3,
    notableQuote: 'Sepucuk surat yang tak pernah kau kirimkan pun tetap membentuk siapa dirimu yang menuliskannya.',
  },
  'kenji-sato': {
    id: 'kenji-sato',
    name: 'Kenji Sato',
    bio: 'Penulis kisah kehidupan sekolah yang hangat, makan siang di atap sekolah, mengayuh sepeda pulang saat senja, dan manisnya rasa suka pertama.',
    location: 'Kamakura',
    followers: 16700,
    storiesCount: 2,
    notableQuote: 'Jendela kelasku menghadap ke arah laut, namun pandanganku hanya tertuju pada bangku di sebelahku.',
  },
  'camille-laurent': {
    id: 'camille-laurent',
    name: 'Camille Laurent',
    bio: 'Novelis fiksi coming-of-age intim tentang persahabatan masa sekolah, lapangan olahraga musim panas, dan manisnya cinta pertama.',
    location: 'Geneva & Nice',
    followers: 12400,
    storiesCount: 3,
    notableQuote: 'Persahabatan terbaik adalah ketika kalian tak perlu lagi pura-pura kuat di hadapan satu sama lain.',
  },
  'maya-lin': {
    id: 'maya-lin',
    name: 'Maya Lin',
    bio: 'Menulis romansa hangat tentang klub astronomi malam hari, kaset pita pinjaman, dan perasaan jujur sebelum kelulusan.',
    location: 'Taipei & San Francisco',
    followers: 18500,
    storiesCount: 4,
    notableQuote: 'Di bawah hamparan jutaan bintang tengah malam, tak ada lagi yang perlu kita sembunyikan.',
  },
  'euphamia': {
    id: 'euphamia',
    name: 'Euphamia',
    bio: 'Penulis karya sastra original Euphamia di platform L’ÉCRIN.',
    location: 'Indonesia',
    followers: 4200,
    storiesCount: 1,
    notableQuote: 'Setiap kisah selalu menemukan pembacanya pada waktu yang paling tepat.',
  },
};

// 8 Masterpiece Literary Novels with 12 authentic, complete, deeply written chapters each
export const STORIES: Story[] = [
  {
    id: 'the-things-we-never-said',
    title: 'The Things We Never Said',
    titleId: 'Hal-Hal yang Tak Pernah Kita Ucapkan',
    subtitle: 'A L’ÉCRIN ORIGINAL',
    author: 'Clémence Roy',
    authorId: 'clemence-roy',
    authorBio: 'Novelis yang mengeksplorasi geografi rapuh persahabatan masa SMA dan perasaan yang tak sempat terucap.',
    genre: 'Young Adult · Romance · Coming of Age',
    primaryCategory: 'Romance',
    moods: ['Romantic', 'Bittersweet', 'Emotional', 'Cozy'],
    description:
      'Two childhood classmates spend their final high school year pretending that nothing has changed between them, until the small avoidances they keep practicing begin to demand the truth.',
    descriptionId:
      'Dua teman masa kecil menghabiskan tahun terakhir SMA berpura-pura bahwa tak ada yang berubah di antara mereka, hingga momen-momen kecil yang terus mereka hindari mulai menuntut kejujuran hati.',
    coverImage: coverTheThingsWeNeverSaid,
    spineColor: '#362420',
    accentColor: '#8C3B45',
    readTime: '12 Bab · 1.8 jam',
    publishedYear: '2026',
    featured: true,
    trending: true,
    editorsPick: true,
    sweetAndSlow: true,
    schoolDays: true,
    rating: 4.96,
    ratingCount: 2410,
    featuredQuote:
      'If you never say a thing aloud, it stays preserved in amber. But amber is also where dead things stay.',
    featuredQuoteId:
      'Jika kau tak pernah mengucapkannya dengan jujur, perasaan itu tetap terjaga di dalam ambar. Namun di dalam ambar pulalah segala hal yang telah mati terperangkap selamanya.',
    chapters: story1Chapters,
    reviews: [
      {
        id: 'rev-1',
        userName: 'Aurelia D.',
        userHandle: '@aurelia_reads',
        rating: 5,
        date: '2 days ago',
        chapterReferenced: 'Chapter 3: The Cassette Tape in the Mailbox',
        content:
          '«Bagian kaset pita Satie dan pensil kayu cedar itu membuat air mataku menetes. Clémence Roy menangkap degup jantung dan ketakutan manis kehilangan sahabat lebih baik dari siapa pun.»',
        likes: 312,
      },
      {
        id: 'rev-2',
        userName: 'Matteo Chen',
        userHandle: '@matteo_pages',
        rating: 5,
        date: '1 week ago',
        chapterReferenced: 'Chapter 2: A Map of Small Avoidances',
        content:
          '«Pensil cedar yang didorong pelan di atas meja... aroma jeruk clementine di lorong perpustakaan tua... Ini bukan sekadar fiksi biasa, ini adalah novel yang sangat menyentuh hati.»',
        likes: 189,
      },
      {
        id: 'rev-3',
        userName: 'Séléna V.',
        userHandle: '@selena_lit',
        rating: 5,
        date: '3 weeks ago',
        chapterReferenced: 'Chapter 5: Frost on Lockers Seven and Eight',
        content:
          '«Syal rajut wol merah di tengah embun beku bulan Desember. Sungguh cerita yang layak dibaca setiap kali musim dingin tiba.»',
        likes: 420,
      },
    ],
  },
  {
    id: 'after-the-last-train',
    title: 'After the Last Train',
    titleId: 'Selepas Kereta Terakhir',
    subtitle: 'A L’ÉCRIN ORIGINAL',
    author: 'Julian Vance',
    authorId: 'julian-vance',
    authorBio: 'Menulis romansa hangat berbalut perjalanan kereta malam dan jalanan kota yang basah oleh hujan.',
    genre: 'Romance · Slice of Life',
    primaryCategory: 'Romance',
    moods: ['Romantic', 'Cozy', 'Bittersweet', 'Comforting'],
    description:
      'A delayed 23:14 commuter train in misty Edinburgh brings together two weary strangers who discover they have been watching each other from opposite benches all autumn long.',
    descriptionId:
      'Kereta komuter malam pukul 23.14 yang terlambat di Edinburgh mempertemukan dua sosok lelah yang menyadari bahwa mereka diam-diam telah saling memperhatikan dari bangku peron sepanjang musim gugur.',
    coverImage: coverAfterTheLastTrain,
    spineColor: '#1F2A38',
    accentColor: '#BFA175',
    readTime: '12 Bab · 1.7 jam',
    publishedYear: '2026',
    featured: true,
    trending: true,
    editorsPick: false,
    sweetAndSlow: true,
    lateNight: true,
    rating: 4.92,
    ratingCount: 1890,
    featuredQuote:
      'The city is never as gentle as when its schedules have failed and nobody is expected anywhere anymore.',
    featuredQuoteId:
      'Kota ini tak pernah selembut ketika jadwalnya berantakan dan tak ada lagi yang ditunggu di mana pun.',
    chapters: story2Chapters,
    reviews: [
      {
        id: 'rev-4',
        userName: 'Tessa W.',
        userHandle: '@tessa_reads',
        rating: 5,
        date: '4 days ago',
        chapterReferenced: 'Chapter 2: Silver Thermos and Midnight Black',
        content:
          '«Kopi panas dari termos perak di peron empat yang beku... Julian Vance menulis romansa malam yang membuat pembaca ingin sengaja ketinggalan kereta.»',
        likes: 198,
      },
    ],
  },
  {
    id: 'letters-we-never-sent',
    title: 'Letters We Never Sent',
    titleId: 'Surat-Surat yang Tak Pernah Kami Kirim',
    subtitle: 'A L’ÉCRIN ORIGINAL',
    author: 'Sophie Marchand',
    authorId: 'sophie-marchand',
    authorBio: 'Mantan pustakawan sekolah yang beralih menjadi penulis YA, terpesona oleh surat-surat lama yang terlupakan.',
    genre: 'Drama · Coming of Age',
    primaryCategory: 'Coming of Age',
    moods: ['Bittersweet', 'Emotional', 'Hopeful', 'Romantic'],
    description:
      'A blue folded letter discovered inside a century-old poetry book at the seaside library sparks an anonymous correspondence that will change two young catalogers forever.',
    descriptionId:
      'Sepucuk surat biru yang terselip di dalam buku puisi berusia seratus tahun di perpustakaan tepi laut memicu korespondensi anonim yang mengubah hidup dua penjaga naskah selamanya.',
    coverImage: coverLettersWeNeverSent,
    spineColor: '#4A2A2A',
    accentColor: '#C29B96',
    readTime: '12 Bab · 1.6 jam',
    publishedYear: '2026',
    featured: true,
    trending: false,
    editorsPick: true,
    schoolDays: true,
    rating: 4.93,
    ratingCount: 1420,
    featuredQuote:
      'We write down what we cannot bear to speak, hoping that time will either deliver it or forgive us.',
    featuredQuoteId:
      'Kita menuliskan apa yang tak sanggup kita ucapkan, berharap sang waktu akan menyampaikannya atau memaafkan kita.',
    chapters: story3Chapters,
    reviews: [
      {
        id: 'rev-5',
        userName: 'Noémie B.',
        userHandle: '@noemie_lit',
        rating: 5,
        date: '5 days ago',
        chapterReferenced: 'Chapter 1: The Poetry Shelf in Aisle Seven',
        content:
          '«Surat-surat rahasia di dalam buku Rilke dan wangi melati kering... Sophie Marchand menuliskan keindahan cinta pertama dengan kelembutan yang sangat menyentuh kalbu.»',
        likes: 145,
      },
    ],
  },
  {
    id: 'the-seat-beside-the-window',
    title: 'The Seat Beside the Window',
    titleId: 'Bangku di Samping Jendela',
    subtitle: 'A L’ÉCRIN ORIGINAL',
    author: 'Kenji Sato',
    authorId: 'kenji-sato',
    authorBio: 'Penulis kisah kehidupan sekolah yang hangat, makan siang di atap sekolah, dan manisnya rasa suka pertama.',
    genre: 'School Life · Coming of Age',
    primaryCategory: 'School Life',
    moods: ['Cozy', 'Hopeful', 'Romantic', 'Comforting'],
    description:
      'A flying math exam paper lands on Hana’s desk in the seaside classroom, setting off an unforgettable season of private tutoring, sunset bicycle rides, and unspoken devotion.',
    descriptionId:
      'Selembar kertas ujian matematika yang terbang mendarat di pangkuan Hana di ruang kelas pesisir laut, memicu musim tak terlupakan penuh bimbingan belajar, boncengan sepeda senja, dan cinta yang tulus.',
    coverImage: coverSeatBesideWindow,
    spineColor: '#2D3A30',
    accentColor: '#8C7E78',
    readTime: '12 Bab · 1.8 jam',
    publishedYear: '2026',
    featured: false,
    trending: true,
    editorsPick: true,
    sweetAndSlow: true,
    schoolDays: true,
    rating: 4.96,
    ratingCount: 1680,
    featuredQuote:
      'You don’t have to speak loudly to be heard. Sometimes all it takes is playing the same measure until the other person looks up.',
    featuredQuoteId:
      'Kau tak perlu berbicara keras agar didengar. Terkadang yang dibutuhkan hanyalah memainkan birama nada yang sama hingga orang di sebelahmu menoleh.',
    chapters: story4Chapters,
    reviews: [
      {
        id: 'rev-6',
        userName: 'Rina T.',
        userHandle: '@rina_pages',
        rating: 5,
        date: '1 week ago',
        chapterReferenced: 'Chapter 3: The Bicycle Ride Along the Seawall',
        content:
          '«Boncengan sepeda di tepi laut saat senja dan es semangka... Adegan ini begitu puitis dan manis. Kenji Sato sungguh maestro dalam meramu perasaan masa remaja.»',
        likes: 167,
      },
    ],
  },
  {
    id: 'summer-before-the-last-bell',
    title: 'Summer Before the Last Bell',
    titleId: 'Musim Panas Sebelum Bel Terakhir',
    subtitle: 'A L’ÉCRIN ORIGINAL',
    author: 'Camille Laurent',
    authorId: 'camille-laurent',
    authorBio: 'Novelis fiksi coming-of-age intim tentang persahabatan masa sekolah, lapangan olahraga musim panas, dan manisnya cinta pertama.',
    genre: 'School Life · Romance · Friendship',
    primaryCategory: 'School Life',
    moods: ['Romantic', 'Cozy', 'Hopeful', 'Comforting'],
    description:
      'On the red clay courts of the French Riviera, two lifelong tennis doubles partners realize their final high school summer is their last chance to admit what lies beyond friendship.',
    descriptionId:
      'Di lapangan tenis tanah liat pesisir Riviera Prancis, dua sahabat pasangan ganda menyadari bahwa musim panas terakhir masa SMA adalah kesempatan terakhir mereka untuk mengakui isi hati.',
    coverImage: coverSummerLastBell,
    spineColor: '#2C3E35',
    accentColor: '#556B2F',
    readTime: '12 Bab · 1.7 jam',
    publishedYear: '2026',
    featured: true,
    trending: true,
    editorsPick: true,
    sweetAndSlow: true,
    schoolDays: true,
    rating: 4.97,
    ratingCount: 1940,
    featuredQuote:
      'Some friendships are so deep that falling in love feels like simply learning how to speak your own name properly.',
    featuredQuoteId:
      'Sebagian persahabatan begitu dalam hingga jatuh cinta terasa seperti akhirnya belajar bagaimana mengeja namamu sendiri dengan benar.',
    chapters: story5Chapters,
    reviews: [
      {
        id: 'rev-7',
        userName: 'Nadya L.',
        userHandle: '@nadya_reads',
        rating: 5,
        date: '2 days ago',
        chapterReferenced: 'Chapter 1: Red Clay Courts and Sunlit Serves',
        content:
          '«Limonade dingin di terik musim panas dan raket tenis... Camille Laurent menangkap kehangatan persahabatan dan getaran cinta pertama dengan sangat memukau!»',
        likes: 243,
      },
    ],
  },
  {
    id: 'autumn-symphony-in-room-4b',
    title: 'Autumn Symphony in Room 4B',
    titleId: 'Simfoni Musim Gugur di Ruang 4B',
    subtitle: 'A L’ÉCRIN ORIGINAL',
    author: 'Camille Laurent',
    authorId: 'camille-laurent',
    authorBio: 'Novelis fiksi coming-of-age intim tentang persahabatan masa sekolah, lapangan olahraga musim panas, dan manisnya cinta pertama.',
    genre: 'Romance · Drama · School Life',
    primaryCategory: 'Romance',
    moods: ['Romantic', 'Emotional', 'Bittersweet', 'Cozy'],
    description:
      'Two rival conservatory students forced to share a rehearsal room discover that the cello and piano chords they play begin to express emotions too dangerous to put into words.',
    descriptionId:
      'Dua murid konservatori yang terpaksa berbagi ruang latihan menemukan bahwa akord selo dan tuts piano yang mereka mainkan mulai mengungkapkan perasaan yang terlalu mendalam untuk diucapkan.',
    coverImage: coverAutumnSymphony,
    spineColor: '#4A1E24',
    accentColor: '#B8860B',
    readTime: '12 Bab · 1.8 jam',
    publishedYear: '2026',
    featured: true,
    trending: true,
    editorsPick: true,
    sweetAndSlow: true,
    schoolDays: true,
    rating: 4.98,
    ratingCount: 2150,
    featuredQuote:
      'A crescendo is not just playing louder. It is having the courage to let the other person hear what you have been keeping secret.',
    featuredQuoteId:
      'Kresendo bukan sekadar memainkan nada lebih lantang. Melainkan keberanian untuk membiarkan orang di sebelahmu mendengar apa yang selama ini kau sembunyikan.',
    chapters: story6Chapters,
    reviews: [
      {
        id: 'rev-9',
        userName: 'Siti R.',
        userHandle: '@siti_novel',
        rating: 5,
        date: '1 day ago',
        chapterReferenced: 'Chapter 2: Discordant Notes and First Harmonies',
        content:
          '«Perpaduan nada selo dan tuts piano di sore musim gugur... Kisah romansa konservatori yang begitu elegan dan bikin baper!»',
        likes: 195,
      },
    ],
  },
  {
    id: 'midnight-library-starlit-map',
    title: 'Midnight Library and the Starlit Map',
    titleId: 'Perpustakaan Tengah Malam dan Peta Berbintang',
    subtitle: 'A L’ÉCRIN ORIGINAL',
    author: 'Maya Lin',
    authorId: 'maya-lin',
    authorBio: 'Menulis romansa hangat tentang klub astronomi malam hari, kaset pita pinjaman, dan perasaan jujur sebelum kelulusan.',
    genre: 'Coming of Age · Romance · Slice of Life',
    primaryCategory: 'Coming of Age',
    moods: ['Cozy', 'Hopeful', 'Romantic', 'Comforting'],
    description:
      'Two student astronomers sneak into the antique brass rooftop observatory on Friday nights, mapping constellations while learning that the darkest nights reveal the brightest truths.',
    descriptionId:
      'Dua mahasiswa astronomi menyelinap ke observatorium kubah kuningan di atas atap setiap Jumat malam, memetakan rasi bintang sembari menemukan kejujuran paling terang tentang satu sama lain.',
    coverImage: coverStarlitRooftop,
    spineColor: '#1C2333',
    accentColor: '#C5A880',
    readTime: '12 Bab · 1.7 jam',
    publishedYear: '2026',
    featured: true,
    trending: true,
    editorsPick: true,
    sweetAndSlow: true,
    lateNight: true,
    rating: 4.97,
    ratingCount: 1840,
    featuredQuote:
      'The stars do not ask for permission to shine across billions of miles, and neither should we when we love someone.',
    featuredQuoteId:
      'Bintang-bintang tak pernah meminta izin untuk bersinar menembus jutaan mil, begitu pula kita saat mencintai seseorang.',
    chapters: story7Chapters,
    reviews: [
      {
        id: 'rev-10',
        userName: 'Fajar B.',
        userHandle: '@fajar_bintang',
        rating: 5,
        date: '2 days ago',
        chapterReferenced: 'Chapter 1: The Brass Key and the Rooftop Observatory',
        content:
          '«Kubah teleskop kuningan dan teh peppermint tengah malam. Romansa astronomi yang sangat puitis, hangat, dan bikin tenang!»',
        likes: 210,
      },
    ],
  },
  {
    id: 'umbrella-left-by-the-lockers',
    title: 'The Umbrella We Left by the Lockers',
    titleId: 'Payung yang Tertinggal di Loker',
    subtitle: 'A L’ÉCRIN ORIGINAL',
    author: 'Julian Vance',
    authorId: 'julian-vance',
    authorBio: 'Menulis romansa hangat berbalut perjalanan kereta malam, jalanan kota yang basah oleh hujan, dan percakapan di bawah payung yang sama.',
    genre: 'Romance · School Life · Cozy',
    primaryCategory: 'School Life',
    moods: ['Cozy', 'Romantic', 'Comforting', 'Bittersweet'],
    description:
      'A yellow folding umbrella left against locker eighteen on a rainy afternoon sparks an unforgettable bond between Nora and Felix, who navigate puddles, sweet jealousy, and the courage to confess.',
    descriptionId:
      'Sebuah payung lipat kuning yang disandarkan di loker nomor delapan belas saat hujan sore memicu ikatan manis antara Nora dan Felix, melintasi genangan air, cemburu manis, hingga pengakuan cinta yang tulus.',
    coverImage: coverRainyLockers,
    spineColor: '#2F3E46',
    accentColor: '#D4A373',
    readTime: '12 Bab · 1.8 jam',
    publishedYear: '2026',
    featured: true,
    trending: true,
    editorsPick: true,
    sweetAndSlow: true,
    schoolDays: true,
    rating: 4.95,
    ratingCount: 1620,
    featuredQuote:
      'A shared umbrella is not about avoiding the rain. It is about choosing whose warmth you want to feel while the world gets drenched around you.',
    featuredQuoteId:
      'Berbagi satu payung bukan tentang menghindari air hujan. Melainkan tentang memilih kehangatan siapa yang ingin kau rasakan saat dunia basah kuyup di sekelilingmu.',
    chapters: story8Chapters,
    reviews: [
      {
        id: 'rev-11',
        userName: 'Dian K.',
        userHandle: '@dian_reads',
        rating: 5,
        date: '3 days ago',
        chapterReferenced: 'Chapter 1: The Yellow Umbrella by Shoe Locker 18',
        content:
          '«Payung kuning di loker 18 dan aroma roti kayu manis Moreau... Kisah romansa SMA yang sangat manis, hangat, dan nyata seperti novel favoritku!»',
        likes: 178,
      },
      {
        id: 'rev-12',
        userName: 'Budi S.',
        userHandle: '@budi_buku',
        rating: 5,
        date: 'Yesterday',
        chapterReferenced: 'Chapter 10: Confession Under the Yellow Umbrella',
        content:
          '«Bab pengakuan cinta di bawah payung kuning saat senja bikin merinding haru. Felix dan Nora adalah pasangan novel remaja terbaik!»',
        likes: 245,
      },
    ],
  },
];

export const GENRES = [
  {
    id: 'romance',
    name: 'Romance',
    nameId: 'Romansa',
    description: 'Wholesome connections, gentle tension, and first loves.',
    descriptionId: 'Hubungan yang murni, ketegangan manis, dan cinta pertama.',
    count: 12,
  },
  {
    id: 'coming-of-age',
    name: 'Coming of Age',
    nameId: 'Pencarian Jati Diri',
    description: 'The tender geography of growing up and finding your voice.',
    descriptionId: 'Masa peralihan manis untuk tumbuh dan menemukan suaramu.',
    count: 12,
  },
  {
    id: 'school-life',
    name: 'School Life',
    nameId: 'Kehidupan Sekolah',
    description: 'Afternoon lockers, quiet courtyards, and shared desks.',
    descriptionId: 'Loker sore hari, halaman sekolah yang teduh, dan bangku bersama.',
    count: 12,
  },
  {
    id: 'friendship',
    name: 'Friendship',
    nameId: 'Persahabatan',
    description: 'Unspoken understandings and promises kept across years.',
    descriptionId: 'Pengertian tanpa kata dan janji-janji yang terjaga melewati waktu.',
    count: 12,
  },
  {
    id: 'slice-of-life',
    name: 'Slice of Life',
    nameId: 'Keseharian',
    description: 'The poetry hidden within the most ordinary afternoons.',
    descriptionId: 'Puisi indah yang tersembunyi di balik sore yang paling bersahaja.',
    count: 12,
  },
  {
    id: 'drama',
    name: 'Drama',
    nameId: 'Drama Emosional',
    description: 'Emotional crosscurrents and the courage to tell the truth.',
    descriptionId: 'Gejolak emosi dan keberanian untuk mengatakan kejujuran.',
    count: 12,
  },
];

export const MOODS = [
  {
    id: 'romantic',
    label: 'Romantic',
    labelId: 'Romantis',
    color: '#8C3B45',
    tagline: 'When two pairs of footsteps fall into the exact same rhythm.',
    taglineId: 'Ketika derap langkah dua pasang kaki jatuh dalam irama yang persis sama.',
  },
  {
    id: 'cozy',
    label: 'Cozy',
    labelId: 'Hangat',
    color: '#B38E5A',
    tagline: 'Hot tea, rain drumming on the skylight, and nowhere else to be.',
    taglineId: 'Teh hangat, rintik hujan di kaca jendela, dan ketenangan tanpa beban.',
  },
  {
    id: 'emotional',
    label: 'Emotional',
    labelId: 'Menyentuh Hati',
    color: '#685D57',
    tagline: 'Words spoken at the edge of graduation that change everything.',
    taglineId: 'Kata-kata yang diucapkan menjelang kelulusan yang mengubah segalanya.',
  },
  {
    id: 'hopeful',
    label: 'Hopeful',
    labelId: 'Penuh Harapan',
    color: '#4B6B58',
    tagline: 'A clean notebook, morning light, and second chances.',
    taglineId: 'Buku catatan baru, cahaya fajar pagi, dan kesempatan kedua.',
  },
  {
    id: 'bittersweet',
    label: 'Bittersweet',
    labelId: 'Manis-Getir',
    color: '#735264',
    tagline: 'Knowing the year is ending, but holding onto each afternoon.',
    taglineId: 'Menyadari tahun ajaran akan berakhir, namun mendekap erat setiap sore.',
  },
  {
    id: 'comforting',
    label: 'Comforting',
    labelId: 'Menenangkan',
    color: '#5A6E78',
    tagline: 'The quiet reassurance that some people never truly leave.',
    taglineId: 'Kepastian hangat bahwa orang-orang terkasih tak pernah benar-benar pergi.',
  },
];
