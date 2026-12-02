import React, { useState, useMemo, useEffect, Component, ErrorInfo, ReactNode } from 'react';
import { Story, Author } from '../types';
import { Search as SearchIcon, X, Bookmark, User, Compass, BookOpen, ChevronRight, Star } from 'lucide-react';
import { AUTHORS } from '../data/stories';

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  stories: Story[];
  onRead: (story: Story) => void;
  onOpenBookDetail?: (story: Story) => void;
  onAuthorClick?: (authorId: string) => void;
  onGenreClick?: (genre: string) => void;
  onToggleSave: (story: Story) => void;
  savedStoryIds?: Set<string> | string[] | any;
  language?: 'en' | 'id';
}

// Inner Error Boundary to guarantee SearchModal never crashes the screen
class SearchErrorBoundary extends Component<{ children: ReactNode; onClose: () => void; isIndo: boolean }, { hasError: boolean }> {
  constructor(props: { children: ReactNode; onClose: () => void; isIndo: boolean }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(_: Error) {
    return { hasError: true };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('SearchModal Error caught:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="p-8 text-center bg-[#FAF7F2] text-[#23201E] border border-[#E8DFD0] rounded-xs max-w-md mx-auto my-12 shadow-xl">
          <p className="font-serif text-lg mb-4">
            {this.props.isIndo
              ? 'Terjadi kendala saat memuat pencarian.'
              : 'An error occurred while loading search.'}
          </p>
          <button
            onClick={this.props.onClose}
            className="px-4 py-2 bg-[#23201E] text-white text-xs uppercase tracking-wider rounded-xs cursor-pointer"
          >
            {this.props.isIndo ? 'Tutup' : 'Close'}
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

export const SearchModal: React.FC<SearchModalProps> = ({
  isOpen,
  onClose,
  stories = [],
  onRead,
  onOpenBookDetail,
  onAuthorClick,
  onGenreClick,
  onToggleSave,
  savedStoryIds = new Set(),
  language = 'id',
}) => {
  const [query, setQuery] = useState('');
  const isIndo = language === 'id';

  // Listen for Escape key to close modal
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  // Safe check for saved status
  const checkIsSaved = (storyId: string): boolean => {
    try {
      if (!storyId) return false;
      if (savedStoryIds instanceof Set) {
        return savedStoryIds.has(storyId);
      }
      if (Array.isArray(savedStoryIds)) {
        return savedStoryIds.includes(storyId);
      }
      if (savedStoryIds && typeof savedStoryIds === 'object' && typeof savedStoryIds.has === 'function') {
        return savedStoryIds.has(storyId);
      }
    } catch (e) {}
    return false;
  };

  const safeStories = Array.isArray(stories) ? stories : [];
  const trimmed = (query || '').trim().toLowerCase();

  // Distinct genres from stories (safe from undefined fields)
  const allGenres = useMemo(() => {
    const set = new Set<string>();
    safeStories.forEach((s) => {
      if (!s) return;
      if (typeof s.primaryCategory === 'string' && s.primaryCategory) set.add(s.primaryCategory);
      if (typeof s.secondaryGenre === 'string' && s.secondaryGenre) set.add(s.secondaryGenre);
      if (Array.isArray(s.moods)) {
        s.moods.forEach((m) => {
          if (typeof m === 'string' && m) set.add(m);
        });
      }
      if (Array.isArray(s.tags)) {
        s.tags.forEach((t) => {
          if (typeof t === 'string' && t) set.add(t);
        });
      }
    });
    return Array.from(set);
  }, [safeStories]);

  // Grouped search results with 100% defensive optional chaining
  const matchedStories = useMemo(() => {
    if (!trimmed) return safeStories.slice(0, 8);
    return safeStories.filter((s) => {
      if (!s) return false;
      const titleMatch =
        (typeof s.title === 'string' && s.title.toLowerCase().includes(trimmed)) ||
        (typeof s.titleId === 'string' && s.titleId.toLowerCase().includes(trimmed));
      const authorMatch = typeof s.author === 'string' && s.author.toLowerCase().includes(trimmed);
      const descMatch =
        (typeof s.description === 'string' && s.description.toLowerCase().includes(trimmed)) ||
        (typeof s.descriptionId === 'string' && s.descriptionId.toLowerCase().includes(trimmed));
      const genreMatch =
        (typeof s.genre === 'string' && s.genre.toLowerCase().includes(trimmed)) ||
        (typeof s.primaryCategory === 'string' && s.primaryCategory.toLowerCase().includes(trimmed)) ||
        (typeof s.secondaryGenre === 'string' && s.secondaryGenre.toLowerCase().includes(trimmed));
      const moodMatch =
        Array.isArray(s.moods) &&
        s.moods.some((m) => typeof m === 'string' && m.toLowerCase().includes(trimmed));
      const tagMatch =
        Array.isArray(s.tags) &&
        s.tags.some((t) => typeof t === 'string' && t.toLowerCase().includes(trimmed));
      return Boolean(titleMatch || authorMatch || descMatch || genreMatch || moodMatch || tagMatch);
    });
  }, [safeStories, trimmed]);

  const matchedAuthors = useMemo(() => {
    const authorList = Object.values(AUTHORS || {});
    if (!trimmed) return authorList.slice(0, 3);
    return authorList.filter((a) => {
      if (!a) return false;
      const nameMatch = typeof a.name === 'string' && a.name.toLowerCase().includes(trimmed);
      const bioMatch = typeof a.bio === 'string' && a.bio.toLowerCase().includes(trimmed);
      const locMatch = typeof a.location === 'string' && a.location.toLowerCase().includes(trimmed);
      return Boolean(nameMatch || bioMatch || locMatch);
    });
  }, [trimmed]);

  const matchedGenres = useMemo(() => {
    if (!trimmed) return allGenres.slice(0, 6);
    return allGenres.filter((g) => typeof g === 'string' && g.toLowerCase().includes(trimmed));
  }, [allGenres, trimmed]);

  // Suggested queries when typing
  const suggestions = useMemo(() => {
    if (!trimmed || trimmed.length < 2) return [];
    const list: string[] = [];
    safeStories.forEach((s) => {
      if (!s) return;
      if (typeof s.title === 'string' && s.title.toLowerCase().includes(trimmed) && !list.includes(s.title)) {
        list.push(s.title);
      }
      if (typeof s.author === 'string' && s.author.toLowerCase().includes(trimmed) && !list.includes(s.author)) {
        list.push(s.author);
      }
      if (typeof s.primaryCategory === 'string' && s.primaryCategory.toLowerCase().includes(trimmed) && !list.includes(s.primaryCategory)) {
        list.push(s.primaryCategory);
      }
    });
    return list.slice(0, 5);
  }, [safeStories, trimmed]);

  if (!isOpen) return null;

  return (
    <SearchErrorBoundary onClose={onClose} isIndo={isIndo}>
      {/* Backdrop with click-outside listener */}
      <div
        onClick={onClose}
        className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-start justify-center pt-10 sm:pt-16 px-4 pb-8 overflow-y-auto"
      >
        {/* Modal Window Container */}
        <div
          onClick={(e) => e.stopPropagation()}
          className="bg-[#FAF7F2] text-[#23201E] border border-[#E8DFD0] w-full max-w-3xl shadow-2xl p-6 sm:p-8 relative paper-texture max-h-[88vh] flex flex-col rounded-xs"
        >
          {/* Search Header */}
          <div className="flex items-center justify-between pb-4 border-b border-[#E8DFD0] mb-4">
            <div className="flex items-center gap-3 flex-1">
              <SearchIcon className="w-5 h-5 text-[#8C7E78] shrink-0" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={
                  isIndo
                    ? 'Cari novel, penulis, genre (misal: "romance", "julian", "sekolah")...'
                    : 'Search stories, authors, genres (e.g. "romance", "julian", "school")...'
                }
                className="w-full bg-transparent text-base sm:text-lg font-serif text-[#23201E] placeholder:text-[#A6998E] focus:outline-none"
                autoFocus
              />
            </div>
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                className="text-xs uppercase text-[#8C7E78] hover:text-[#23201E] mr-3 font-mono cursor-pointer"
              >
                Clear
              </button>
            )}
            <button
              onClick={onClose}
              className="p-1.5 text-[#8C7E78] hover:text-[#23201E] transition-colors cursor-pointer rounded-xs"
              aria-label="Close search"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Live Suggestions Chips while typing */}
          {suggestions.length > 0 && (
            <div className="flex items-center gap-2 pb-3 mb-2 border-b border-[#E8DFD0]/60 overflow-x-auto text-xs">
              <span className="text-[#8C7E78] font-mono text-[10px] uppercase tracking-wider shrink-0">
                {isIndo ? 'Saran:' : 'Suggestions:'}
              </span>
              {suggestions.map((sug) => (
                <button
                  key={sug}
                  type="button"
                  onClick={() => setQuery(sug)}
                  className="px-2.5 py-1 bg-white border border-[#D5C9B8] hover:border-[#8C3B45] text-[#23201E] rounded-xs cursor-pointer truncate font-serif"
                >
                  {sug}
                </button>
              ))}
            </div>
          )}

          {/* Results Area */}
          <div className="flex-1 overflow-y-auto space-y-7 pr-1">
            {/* 1. MATCHED GENRES */}
            {matchedGenres.length > 0 && (
              <div>
                <span className="text-[10px] uppercase tracking-[0.25em] text-[#8C7E78] block mb-2.5 font-mono flex items-center gap-1.5">
                  <Compass className="w-3.5 h-3.5" />
                  <span>{isIndo ? 'KATEGORI & GENRE' : 'GENRES'}</span>
                </span>
                <div className="flex flex-wrap gap-2">
                  {matchedGenres.map((genre) => (
                    <button
                      key={genre}
                      type="button"
                      onClick={() => {
                        if (onGenreClick) {
                          onGenreClick(genre);
                          onClose();
                        } else {
                          setQuery(genre);
                        }
                      }}
                      className="px-3 py-1.5 bg-[#F5F0EA] hover:bg-[#23201E] text-[#584D47] hover:text-white border border-[#E8DFD0] text-xs uppercase tracking-wider transition-colors cursor-pointer rounded-xs"
                    >
                      {genre}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* 2. MATCHED AUTHORS */}
            {matchedAuthors.length > 0 && (
              <div>
                <span className="text-[10px] uppercase tracking-[0.25em] text-[#8C7E78] block mb-2.5 font-mono flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5" />
                  <span>{isIndo ? 'PENULIS' : 'AUTHORS'}</span>
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {matchedAuthors.map((author) => (
                    <div
                      key={author.id}
                      onClick={() => {
                        onAuthorClick?.(author.id);
                        onClose();
                      }}
                      className="p-3 bg-white/70 border border-[#E8DFD0] hover:border-[#8C7E78] flex items-center justify-between transition-colors cursor-pointer rounded-xs group"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-[#241E1C] overflow-hidden shrink-0 border border-[#D5C9B8]">
                          <img
                            src={
                              author.avatar ||
                              'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=120&q=80'
                            }
                            alt={author.name}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div>
                          <h4 className="font-serif text-sm font-medium text-[#23201E] group-hover:text-[#8C3B45] transition-colors leading-tight">
                            {author.name}
                          </h4>
                          <span className="text-[10px] text-[#8C7E78] font-sans">
                            {author.location || 'Paris'} · {author.storiesCount || 3}{' '}
                            {isIndo ? 'karya' : 'stories'}
                          </span>
                        </div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-[#A6998E] group-hover:translate-x-0.5 transition-transform" />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 3. MATCHED STORIES */}
            <div>
              <span className="text-[10px] uppercase tracking-[0.25em] text-[#8C7E78] block mb-2.5 font-mono flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5" />
                <span>
                  {isIndo ? 'NOVEL & KARYA SASTRA' : 'STORIES'} ({matchedStories.length})
                </span>
              </span>

              {matchedStories.length === 0 ? (
                <div className="text-center py-10 text-[#8C7E78] font-serif italic text-sm">
                  {isIndo
                    ? 'Tidak ada cerita yang cocok dengan kata kunci tersebut.'
                    : 'No stories found matching your inquiry.'}
                </div>
              ) : (
                <div className="space-y-3">
                  {matchedStories.map((story) => {
                    const sTitle = isIndo && story.titleId ? story.titleId : story.title;
                    const isSaved = checkIsSaved(story.id);
                    const ratingDisplay = (Number(story.rating) || 5.0).toFixed(1);

                    return (
                      <div
                        key={story.id}
                        className="p-3.5 bg-[#F5F0EA] border border-[#E8DFD0] hover:border-[#D5C9B8] transition-all flex items-center justify-between gap-4 rounded-xs"
                      >
                        <div
                          onClick={() => {
                            if (onOpenBookDetail) onOpenBookDetail(story);
                            else onRead(story);
                            onClose();
                          }}
                          className="flex items-center gap-3.5 cursor-pointer flex-1 min-w-0"
                        >
                          <div className="w-11 aspect-[3/4] bg-[#2A2220] rounded-xs overflow-hidden shrink-0 shadow-xs border border-[#D5C9B8]">
                            <img
                              src={story.coverImage}
                              alt={sTitle}
                              className="w-full h-full object-cover"
                            />
                          </div>

                          <div className="min-w-0">
                            <span className="text-[9px] uppercase tracking-[0.18em] text-[#8C7E78] block">
                              {story.primaryCategory || 'Literature'}
                            </span>
                            <h4 className="font-serif text-base font-medium text-[#23201E] hover:text-[#8C3B45] transition-colors truncate">
                              {sTitle}
                            </h4>
                            <p className="text-xs text-[#73665F] font-sans truncate">
                              {story.author} · {story.readTime || '1.8 jam'} · ★ {ratingDisplay}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onToggleSave(story);
                            }}
                            className={`p-1.5 rounded-xs border transition-colors cursor-pointer ${
                              isSaved
                                ? 'bg-[#8C3B45] text-white border-[#8C3B45]'
                                : 'bg-white text-[#73665F] border-[#D5C9B8] hover:border-[#8C7E78]'
                            }`}
                            title={isSaved ? (isIndo ? 'Tersimpan' : 'Saved') : (isIndo ? 'Simpan' : 'Save')}
                          >
                            <Bookmark className={`w-3.5 h-3.5 ${isSaved ? 'fill-current' : ''}`} />
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              onOpenBookDetail?.(story);
                              onClose();
                            }}
                            className="px-3 py-1.5 border border-[#D5C9B8] hover:border-[#8C7E78] text-[11px] uppercase tracking-wider text-[#23201E] bg-white cursor-pointer rounded-xs"
                          >
                            Detail
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              onRead(story);
                              onClose();
                            }}
                            className="px-3.5 py-1.5 bg-[#23201E] hover:bg-[#362B28] text-white text-[11px] uppercase tracking-wider font-semibold cursor-pointer rounded-xs"
                          >
                            {isIndo ? 'Baca' : 'Read'}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </SearchErrorBoundary>
  );
};
