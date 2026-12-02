import React from 'react';
import { Story, ReadingProgress } from '../types';
import { StoryShelf } from '../components/StoryShelf';
import { Bookmark } from 'lucide-react';

interface DiscoverPageProps {
  stories: Story[];
  onRead: (story: Story) => void;
  onOpenBookDetail?: (story: Story) => void;
  onToggleSave: (story: Story) => void;
  savedStoryIds: Set<string>;
  readingProgress: Record<string, ReadingProgress>;
  onAuthorClick?: (authorId: string) => void;
  language?: 'en' | 'id';
}

export const DiscoverPage: React.FC<DiscoverPageProps> = ({
  stories,
  onRead,
  onOpenBookDetail,
  onToggleSave,
  savedStoryIds,
  onAuthorClick,
  language = 'en',
}) => {
  const isIndo = language === 'id';
  const trendingStories = stories.filter((s) => s.trending);
  const editorsPicks = stories.filter((s) => s.editorsPick);
  const sweetAndSlow = stories.filter((s) => s.sweetAndSlow);
  const schoolDays = stories.filter((s) => s.schoolDays);
  const lateNight = stories.filter((s) => s.lateNight);

  const heroStory = stories[1] || stories[0];
  const heroTitle = heroStory ? (isIndo ? (heroStory.titleId || heroStory.title) : heroStory.title) : '';
  const heroDescription = heroStory ? (isIndo ? (heroStory.descriptionId || heroStory.description) : heroStory.description) : '';
  const heroQuote = heroStory ? (isIndo ? (heroStory.featuredQuoteId || heroStory.featuredQuote) : heroStory.featuredQuote) : '';

  return (
    <div className="pb-24">
      {/* Editorial Page Marquee */}
      <section className="pt-16 pb-12 px-6 border-b border-[#E8DFD0] bg-[#FAF7F2]">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div>
              <span className="text-[10px] tracking-[0.28em] uppercase text-[#8C7E78] block mb-2">
                {isIndo ? 'Jurnal Sastra L’ÉCRIN' : 'The Literary Journal'}
              </span>
              <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-light text-[#23201E] tracking-tight">
                {isIndo ? 'Jelajahi Koleksi Kurasi' : 'Curated Discoveries'}
              </h1>
            </div>
            <p className="text-sm text-[#73665F] font-light max-w-md leading-relaxed">
              {isIndo
                ? 'Karya fiksi orisinal pilihan tentang masa muda, cinta pertama, lorong sekolah yang hening, dan sore hari yang tak terlupakan.'
                : 'Carefully bound original fiction of youth, first loves, quiet corridors, and ordinary afternoons that linger.'}
            </p>
          </div>
        </div>
      </section>

      {/* 1. Asymmetrical Magazine Spread Feature */}
      {heroStory && (
      <section className="py-16 px-6 border-b border-[#E8DFD0] bg-[#F5F0EA]">
        <div className="max-w-7xl mx-auto">
          <span className="text-[10px] tracking-[0.24em] uppercase text-[#8C7E78] block mb-6">
            {isIndo ? 'Sorotan Khusus · Pilihan Redaksi' : 'Focus · Spotlight Selection'}
          </span>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center bg-[#FAF7F2] p-8 lg:p-12 border border-[#E0D5C5] shadow-xs">
            <div className="lg:col-span-5 relative group">
              <div
                onClick={() => onRead(heroStory)}
                className="aspect-[3/4] max-w-[320px] mx-auto overflow-hidden rounded-[2px] bg-[#2A2220] shadow-xl cursor-pointer"
              >
                <img
                  src={heroStory.coverImage}
                  alt={heroTitle}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover group-hover:scale-104 transition-transform duration-700"
                />
              </div>
            </div>

            <div className="lg:col-span-7 flex flex-col justify-center">
              <div className="flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-[#8C7E78] mb-3">
                <span>{heroStory.primaryCategory}</span>
                <span aria-hidden="true">·</span>
                <span>{heroStory.readTime}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono text-[#B38E5A]">★ {heroStory.rating.toFixed(2)}</span>
              </div>

              <h2
                onClick={() => onRead(heroStory)}
                className="font-serif text-3xl sm:text-4xl font-light text-[#23201E] tracking-tight hover:text-[#8C3B45] cursor-pointer transition-colors mb-4"
              >
                {heroTitle}
              </h2>

              <p className="text-xs uppercase tracking-[0.16em] text-[#8C7E78] mb-4">
                {isIndo ? 'Oleh ' : 'By '}
                <button
                  onClick={() => onAuthorClick?.(heroStory.authorId)}
                  className="text-[#23201E] font-medium hover:underline"
                >
                  {heroStory.author}
                </button>
              </p>

              <p className="text-[#584D47] text-base leading-relaxed font-light mb-6">
                {heroDescription}
              </p>

              {heroQuote && (
                <blockquote className="font-serif italic text-base text-[#362B28] border-l-2 border-[#B38E5A] pl-4 mb-8">
                  «{heroQuote}»
                </blockquote>
              )}

              <div className="flex items-center gap-4">
                <button
                  onClick={() => onRead(heroStory)}
                  className="px-6 py-3 bg-[#23201E] hover:bg-[#362B28] text-[#FAF7F2] text-xs uppercase tracking-[0.2em] font-medium transition-colors"
                >
                  {isIndo ? 'Mulai Membaca' : 'Begin Reading'}
                </button>
                <button
                  onClick={() => onToggleSave(heroStory)}
                  className="p-3 border border-[#DCD3C5] hover:border-[#8C7E78] text-[#362B28]"
                  title={isIndo ? 'Simpan Cerita' : 'Save Story'}
                >
                  <Bookmark
                    className={`w-4 h-4 ${savedStoryIds.has(heroStory.id) ? 'fill-[#8C3B45] text-[#8C3B45]' : ''}`}
                  />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>
      )}

      {/* 2. Trending Shelf */}
      <StoryShelf
        title={isIndo ? 'Sedang Tren di Ruang Baca' : 'Trending in the Reading Rooms'}
        kicker={isIndo ? 'Paling Ramai Dibicarakan Minggu Ini' : 'Most Discussed This Week'}
        subtitle={
          isIndo
            ? 'Kisah-kisah yang paling banyak menyentuh hati para pembaca saat ini.'
            : 'Stories touching readers across the community right now.'
        }
        stories={trendingStories}
        onRead={onRead}
        onOpenBookDetail={onOpenBookDetail}
        onToggleSave={onToggleSave}
        savedStoryIds={savedStoryIds}
        onAuthorClick={onAuthorClick}
        language={language}
      />

      {/* 2b. Complete Catalog Shelf (ensures every published book is always visible) */}
      <StoryShelf
        title={isIndo ? 'Semua Koleksi Novel Terbit' : 'All Published Novels'}
        kicker={isIndo ? 'Katalog Lengkap' : 'Complete Catalog'}
        subtitle={
          isIndo
            ? 'Seluruh novel dan karya terbaru yang telah diterbitkan di ruang baca L’ÉCRIN.'
            : 'Every original novel and newly published edition in the L’ÉCRIN library.'
        }
        stories={stories}
        onRead={onRead}
        onOpenBookDetail={onOpenBookDetail}
        onToggleSave={onToggleSave}
        savedStoryIds={savedStoryIds}
        onAuthorClick={onAuthorClick}
        language={language}
      />

      {/* 3. Editor's Picks */}
      <section className="py-20 px-6 border-b border-[#E8DFD0] bg-[#FAF7F2]">
        <div className="max-w-7xl mx-auto">
          <div className="mb-12 pb-3 border-b border-[#E8DFD0] flex items-end justify-between">
            <div>
              <span className="text-[10px] tracking-[0.26em] uppercase text-[#8C7E78] block mb-1">
                {isIndo ? 'Arsip Kurasi' : 'Curated Archive'}
              </span>
              <h3 className="font-serif text-3xl font-light text-[#23201E] tracking-tight">
                {isIndo ? 'Pilihan Redaksi' : 'Editor’s Choices'}
              </h3>
            </div>
            <span className="text-xs uppercase tracking-[0.18em] text-[#8C7E78]">
              {isIndo ? 'Dipilih karena kedalaman rasa dan bahasa' : 'Selected for depth & cadence'}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
            {editorsPicks.map((story) => {
              const itemTitle = isIndo ? (story.titleId || story.title) : story.title;
              const itemDesc = isIndo ? (story.descriptionId || story.description) : story.description;
              return (
                <div
                  key={story.id}
                  className="flex flex-col justify-between p-6 bg-[#F6F1EA] border border-[#E8DFC8]"
                >
                  <div>
                    <div
                      onClick={() => (onOpenBookDetail ? onOpenBookDetail(story) : onRead(story))}
                      className="aspect-[3/4] mb-5 overflow-hidden rounded-[2px] bg-[#2A2220] shadow-sm cursor-pointer"
                    >
                      <img
                        src={story.coverImage}
                        alt={itemTitle}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover hover:scale-103 transition-transform duration-500"
                      />
                    </div>

                    <div className="flex items-center gap-2 text-[10px] uppercase tracking-[0.2em] text-[#8C7E78] mb-2">
                      <span>{story.primaryCategory}</span>
                      <span aria-hidden="true">·</span>
                      <span>{story.readTime}</span>
                    </div>

                    <h4
                      onClick={() => onRead(story)}
                      className="font-serif text-2xl font-normal text-[#23201E] hover:text-[#8C3B45] cursor-pointer transition-colors leading-tight mb-2"
                    >
                      {itemTitle}
                    </h4>

                    <p className="text-xs uppercase tracking-[0.16em] text-[#8C7E78] mb-3">
                      {isIndo ? 'Oleh ' : 'By '}{story.author}
                    </p>

                    <p className="text-[#584D47] text-xs font-light leading-relaxed line-clamp-3 mb-4">
                      {itemDesc}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-[#E8DFC8] flex items-center justify-between">
                    <button
                      onClick={() => onRead(story)}
                      className="text-xs uppercase tracking-[0.18em] font-medium text-[#8C3B45] hover:text-[#68232B] flex items-center gap-1"
                    >
                      <span>{isIndo ? 'Baca Sekarang' : 'Read Now'}</span>
                      <span>→</span>
                    </button>
                    <button
                      onClick={() => onToggleSave(story)}
                      className="p-1.5 text-[#8C7E78] hover:text-[#23201E]"
                      title={isIndo ? 'Simpan ke Koleksi' : 'Save Story'}
                    >
                      <Bookmark
                        className={`w-4 h-4 ${savedStoryIds.has(story.id) ? 'fill-[#8C3B45] text-[#8C3B45]' : ''}`}
                      />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. Sweet & Slow Shelf */}
      <StoryShelf
        title={isIndo ? 'Kisah Manis & Perlahan' : 'Sweet & Slow'}
        kicker={isIndo ? 'Irama Lembut' : 'Gentle Pacing'}
        subtitle={
          isIndo
            ? 'Romansa murni di mana setiap kata, tatapan mata, dan jalan pulang bersama begitu dihargai.'
            : 'Wholesome romances where every word, glance, and walk home is cherished.'
        }
        stories={sweetAndSlow}
        onRead={onRead}
        onOpenBookDetail={onOpenBookDetail}
        onToggleSave={onToggleSave}
        savedStoryIds={savedStoryIds}
        onAuthorClick={onAuthorClick}
        language={language}
      />

      {/* 5. School Days Collection */}
      <StoryShelf
        title={isIndo ? 'Hari-Hari Sekolah & Lorong Kelas' : 'School Days & Hallways'}
        kicker={isIndo ? 'Ruang Kelas & Menara Lonceng' : 'Classrooms & Bell Towers'}
        subtitle={
          isIndo
            ? 'Loker sepatu, sudut perpustakaan, lembaran catatan rahasia, dan manisnya tahun terakhir SMA.'
            : 'Lockers, library corners, shared notes, and the sweet ache of senior year.'
        }
        stories={schoolDays}
        onRead={onRead}
        onOpenBookDetail={onOpenBookDetail}
        onToggleSave={onToggleSave}
        savedStoryIds={savedStoryIds}
        onAuthorClick={onAuthorClick}
        language={language}
      />

      {/* 6. Late Night Reads */}
      <StoryShelf
        title={isIndo ? 'Bacaan Tengah Malam' : 'Late Night Reads'}
        kicker={isIndo ? 'Untuk Jam-Jam Sunyi' : 'For Midnight Hours'}
        subtitle={
          isIndo
            ? 'Kisah yang tercipta untuk dibaca di bawah temaram lampu meja saat seisi kota terlelap.'
            : 'Stories made to be read under desk lamps while the city sleeps.'
        }
        stories={lateNight}
        onRead={onRead}
        onOpenBookDetail={onOpenBookDetail}
        onToggleSave={onToggleSave}
        savedStoryIds={savedStoryIds}
        onAuthorClick={onAuthorClick}
        language={language}
      />
    </div>
  );
};
