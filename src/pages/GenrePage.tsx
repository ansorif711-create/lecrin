import React, { useState } from 'react';
import { Story } from '../types';
import { GENRES } from '../data/stories';
import { StoryCard } from '../components/StoryCard';
import { Bookmark } from 'lucide-react';

interface GenrePageProps {
  stories: Story[];
  onRead: (story: Story) => void;
  onOpenBookDetail?: (story: Story) => void;
  onToggleSave: (story: Story) => void;
  savedStoryIds: Set<string>;
  onAuthorClick?: (authorId: string) => void;
  language?: 'en' | 'id';
}

interface GenreDetail {
  tagline: string;
  taglineId: string;
  essay: string;
  essayId: string;
}

const GENRE_INTRODUCTIONS: Record<string, GenreDetail> = {
  Romance: {
    tagline: 'Quiet hearts, shared umbrellas, and unspoken tenderness.',
    taglineId: 'Getar hati yang sunyi, berbagi satu payung, dan kelembutan yang tak terucap.',
    essay:
      'We curate love stories that linger in the spaces between words. No artificial melodrama—just the tender, hesitant vulnerability of two young people discovering each other amid the ordinary days of youth.',
    essayId:
      'Kami mengkurasi kisah cinta yang bernapas di sela-sela kata. Tanpa kepalsuan drama berlebihan—hanya ketulusan dan kerentanan manis dua anak muda yang saling menemukan di tengah hari-hari biasa.',
  },
  'Coming of Age': {
    tagline: 'The uncertain bridge between childhood and who we are becoming.',
    taglineId: 'Jembatan rapuh antara masa kanak-kanak dan siapa diri kita kelak.',
    essay:
      'Stories about the specific weight of senior year, the quiet fear of graduation, the vows made to childhood friends, and the sudden realization that time is moving forward.',
    essayId:
      'Kisah-kisah tentang bobot emosi tahun terakhir sekolah, kecemasan manis menjelang kelulusan, janji kepada sahabat masa kecil, dan kesadaran bahwa waktu terus melangkah maju.',
  },
  Friendship: {
    tagline: 'The people who know our silence before we speak.',
    taglineId: 'Mereka yang memahami keheninganmu bahkan sebelum kau sempat bicara.',
    essay:
      'Friendship is the anchor of adolescence. These works celebrate bicycle rides at dusk, shared secrets on fire escapes, and companionships that need no explanation.',
    essayId:
      'Persahabatan adalah jangkar utama masa muda. Karya-karya ini merayakan kayuhan sepeda saat senja, tawa di atap sekolah, dan ikatan tulus yang tak membutuhkan penjelasan rumit.',
  },
  'School Life': {
    tagline: 'Desks by the window, chalk dust, and bells echoing across courtyards.',
    taglineId: 'Bangku di samping jendela, debu kapur tulis, dan gema dentang bel sekolah.',
    essay:
      'The classroom is an entire universe. Here are the chronicles of student council meetings, library stacks, locker notes, and the slow turn of the academic seasons.',
    essayId:
      'Ruang kelas adalah sebuah semesta kecil. Inilah babad tentang pertemuan ruang osis, rak perpustakaan tua, catatan rahasia di loker, dan pergantian musim sekolah yang syahdu.',
  },
  'Slice of Life': {
    tagline: 'The poetry hidden within the most ordinary afternoons.',
    taglineId: 'Puisi indah yang tersembunyi di balik sore yang paling bersahaja.',
    essay:
      'Warm bakery bread at midnight, catching the morning tram, rain on copper gutters. In our slice-of-life catalog, nothing dramatic happens, yet everything matters.',
    essayId:
      'Aroma roti hangat tengah malam, mengejar trem pagi, dan rintik hujan di talang tembaga. Dalam kisah keseharian kami, tak ada hal dramatis berlebih, namun setiap detiknya terasa berarti.',
  },
  Drama: {
    tagline: 'High emotions, family secrets, and the courage to tell the truth.',
    taglineId: 'Gejolak perasaan, rahasia keluarga, dan keberanian berkata jujur.',
    essay:
      'Honest drama exploring family expectations, artistic pursuits, unmailed letters, and the delicate repairs made after misunderstandings.',
    essayId:
      'Kisah drama jujur yang mengeksplorasi harapan keluarga, pergulatan cita-cita seni, surat yang tak terkirim, dan rekonsiliasi yang menghangatkan hati.',
  },
  Mystery: {
    tagline: 'Forgotten archives, missing yearbooks, and silent corridors.',
    taglineId: 'Arsip sekolah yang terlupakan, buku tahunan lama, dan lorong hening.',
    essay:
      'Atmospheric school mysteries where the greatest discovery is often the human story buried behind the secret.',
    essayId:
      'Misteri sekolah berbalut atmosfer syahdu di mana penemuan terbesar sering kali adalah kisah kemanusiaan dan cinta di balik rahasia tersebut.',
  },
  Fantasy: {
    tagline: 'A gentle touch of wonder woven into real teenage longings.',
    taglineId: 'Sentuhan keajaiban lembut yang berakar pada kerinduan nyata masa remaja.',
    essay:
      'Magical realism rooted in heartfelt teenage emotion: clocks that stop during confessions, notebooks that share thoughts, and train lines that run beyond the stars.',
    essayId:
      'Realisme magis berbalut emosi tulus: jam dinding yang terhenti saat menyatakan rasa suka, dan lintasan kereta yang melaju menembus bintang.',
  },
};

export const GenrePage: React.FC<GenrePageProps> = ({
  stories,
  onRead,
  onOpenBookDetail,
  onToggleSave,
  savedStoryIds,
  onAuthorClick,
  language = 'en',
}) => {
  const [selectedGenre, setSelectedGenre] = useState<string>('Romance');
  const isIndo = language === 'id';

  const filteredStories = stories.filter(
    (s) =>
      s.primaryCategory.toLowerCase() === selectedGenre.toLowerCase() ||
      s.genre.toLowerCase().includes(selectedGenre.toLowerCase())
  );

  const intro = GENRE_INTRODUCTIONS[selectedGenre] || GENRE_INTRODUCTIONS['Romance'];
  const featuredInGenre = filteredStories[0];

  const featuredTitle = featuredInGenre
    ? isIndo
      ? featuredInGenre.titleId || featuredInGenre.title
      : featuredInGenre.title
    : '';
  const featuredDesc = featuredInGenre
    ? isIndo
      ? featuredInGenre.descriptionId || featuredInGenre.description
      : featuredInGenre.description
    : '';

  // Helper for genre display name
  const getGenreDisplay = (genreObj: { name: string; nameId?: string }) => {
    return isIndo ? (genreObj.nameId || genreObj.name) : genreObj.name;
  };

  const currentGenreObj = GENRES.find(
    (g) => g.name.toLowerCase() === selectedGenre.toLowerCase()
  );
  const currentGenreDisplay = currentGenreObj ? getGenreDisplay(currentGenreObj) : selectedGenre;

  return (
    <div className="pb-24">
      {/* Genre Header */}
      <section className="pt-16 pb-12 px-6 border-b border-[#E8DFD0] bg-[#FAF7F2]">
        <div className="max-w-7xl mx-auto">
          <span className="text-[10px] tracking-[0.28em] uppercase text-[#8C7E78] block mb-2">
            {isIndo ? 'Departemen Tematik' : 'Thematic Departments'}
          </span>
          <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-light text-[#23201E] tracking-tight mb-8">
            {isIndo ? 'Katalog Berdasarkan Genre' : 'Literature by Genre'}
          </h1>

          {/* Interactive Genre Selector Navigation */}
          <div className="flex flex-wrap gap-2 pb-4">
            {GENRES.map((genre) => {
              const genreName = typeof genre === 'string' ? genre : genre.name;
              const genreKey = typeof genre === 'string' ? genre : genre.id;
              const displayName = typeof genre === 'string' ? genre : getGenreDisplay(genre);
              const isActive = selectedGenre.toLowerCase() === genreName.toLowerCase();
              return (
                <button
                  key={genreKey}
                  onClick={() => setSelectedGenre(genreName)}
                  className={`px-5 py-2.5 text-xs uppercase tracking-[0.18em] font-medium transition-all border cursor-pointer ${
                    isActive
                      ? 'bg-[#23201E] text-[#FAF7F2] border-[#23201E] shadow-xs'
                      : 'bg-[#FAF7F2] hover:bg-[#F2ECE1] text-[#685D57] border-[#DCD3C5]'
                  }`}
                >
                  {displayName}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Genre Introduction & Essay */}
      <section className="py-12 px-6 border-b border-[#E8DFD0] bg-[#F7F2EB]">
        <div className="max-w-4xl mx-auto text-center">
          <span className="text-[10px] tracking-[0.24em] uppercase text-[#8C7E78] block mb-2">
            {isIndo ? `Departemen ${currentGenreDisplay}` : `Department of ${selectedGenre}`}
          </span>
          <h2 className="font-serif text-2xl sm:text-3xl text-[#23201E] font-normal mb-4">
            «{isIndo ? intro.taglineId : intro.tagline}»
          </h2>
          <p className="font-serif text-base sm:text-lg leading-relaxed text-[#584D47] italic">
            {isIndo ? intro.essayId : intro.essay}
          </p>
        </div>
      </section>

      {/* Featured in this Genre */}
      {featuredInGenre && (
        <section className="py-16 px-6 border-b border-[#E8DFD0] bg-[#FAF7F2]">
          <div className="max-w-7xl mx-auto">
            <span className="text-[10px] tracking-[0.24em] uppercase text-[#8C7E78] block mb-6">
              {isIndo ? 'Karya Pilihan Departemen Ini' : 'Department Focal Work'}
            </span>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center bg-[#F4EFE6] p-8 lg:p-10 border border-[#E0D5C5]">
              <div
                onClick={() => onRead(featuredInGenre)}
                className="md:col-span-4 aspect-[3/4] max-w-[280px] mx-auto rounded-[2px] overflow-hidden bg-[#2A2220] shadow-lg cursor-pointer"
              >
                <img
                  src={featuredInGenre.coverImage}
                  alt={featuredTitle}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover hover:scale-103 transition-transform duration-500"
                />
              </div>

              <div className="md:col-span-8 flex flex-col justify-center">
                <div className="flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-[#8C7E78] mb-2">
                  <span>{featuredInGenre.genre}</span>
                  <span aria-hidden="true">·</span>
                  <span>{featuredInGenre.readTime}</span>
                </div>

                <h3
                  onClick={() => onRead(featuredInGenre)}
                  className="font-serif text-3xl font-light text-[#23201E] hover:text-[#8C3B45] cursor-pointer transition-colors mb-2"
                >
                  {featuredTitle}
                </h3>

                <p className="text-xs uppercase tracking-[0.16em] text-[#8C7E78] mb-4">
                  {isIndo ? 'Oleh ' : 'By '}
                  <button
                    onClick={() => onAuthorClick?.(featuredInGenre.authorId)}
                    className="text-[#23201E] font-medium hover:underline"
                  >
                    {featuredInGenre.author}
                  </button>
                </p>

                <p className="text-[#584D47] text-sm leading-relaxed font-light mb-6">
                  {featuredDesc}
                </p>

                <div className="flex items-center gap-3">
                  <button
                    onClick={() => onRead(featuredInGenre)}
                    className="px-6 py-2.5 bg-[#23201E] hover:bg-[#362B28] text-[#FAF7F2] text-xs uppercase tracking-[0.2em] font-medium transition-colors"
                  >
                    {isIndo ? 'Mulai Membaca' : 'Read Story'}
                  </button>
                  <button
                    onClick={() => onToggleSave(featuredInGenre)}
                    className="p-2.5 border border-[#DCD3C5] hover:border-[#8C7E78] text-[#362B28]"
                    title={isIndo ? 'Simpan ke Koleksi' : 'Save Story'}
                  >
                    <Bookmark
                      className={`w-4 h-4 ${savedStoryIds.has(featuredInGenre.id) ? 'fill-[#8C3B45] text-[#8C3B45]' : ''}`}
                    />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Catalog Grid for Genre */}
      <section className="py-16 px-6 max-w-7xl mx-auto">
        <div className="mb-10 pb-3 border-b border-[#E8DFD0] flex justify-between items-end">
          <h3 className="font-serif text-2xl font-light text-[#23201E]">
            {isIndo
              ? `Semua Cerita ${currentGenreDisplay} (${filteredStories.length})`
              : `All ${selectedGenre} Stories (${filteredStories.length})`}
          </h3>
          <span className="text-xs uppercase tracking-[0.18em] text-[#8C7E78]">
            {isIndo ? 'Kurasi Eksklusif L’ÉCRIN' : 'Curated by L’ÉCRIN'}
          </span>
        </div>

        {filteredStories.length === 0 ? (
          <div className="text-center py-20 font-serif italic text-lg text-[#8C7E78]">
            {isIndo
              ? 'Koleksi edisi baru dalam kategori ini sedang dipersiapkan untuk diterbitkan.'
              : 'More editions in this category are presently being prepared for publication.'}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {filteredStories.map((story) => (
              <StoryCard
                key={story.id}
                story={story}
                onRead={onRead}
                onOpenBookDetail={onOpenBookDetail}
                onToggleSave={onToggleSave}
                isSaved={savedStoryIds.has(story.id)}
                onAuthorClick={onAuthorClick}
                language={language}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
