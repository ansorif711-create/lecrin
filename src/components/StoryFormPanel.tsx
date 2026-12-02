import React, { useState, useEffect } from 'react';
import { Story, Chapter, BookStatus, User } from '../types';
import {
  Plus,
  Edit3,
  Trash2,
  CheckCircle2,
  Upload,
} from 'lucide-react';

export const COVER_PRESETS = [
  {
    name: 'Young Adult Romance (Cherry Blossom)',
    url: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=600&q=80',
  },
  {
    name: 'Rainy Afternoon & Coffee Shop',
    url: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=600&q=80',
  },
  {
    name: 'Seaside Sunset & Coastal Path',
    url: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=600&q=80',
  },
  {
    name: 'Antique Library & Leather Stacks',
    url: 'https://images.unsplash.com/photo-1507842229451-7f01be7fe7ab?auto=format&fit=crop&w=600&q=80',
  },
  {
    name: 'Midnight Stars & Celestial Map',
    url: 'https://images.unsplash.com/photo-1506703719100-a0f3a48c0f86?auto=format&fit=crop&w=600&q=80',
  },
  {
    name: 'Autumn Music Room & Grand Piano',
    url: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=600&q=80',
  },
];

export const GENRE_OPTIONS: Array<Story['primaryCategory']> = [
  'Romance',
  'Coming of Age',
  'Friendship',
  'School Life',
  'Slice of Life',
  'Drama',
  'Mystery',
  'Fantasy',
];

const DEFAULT_CHAPTER_TEMPLATE: Chapter[] = [
  {
    number: 1,
    title: 'Chapter 01: First Light',
    titleId: 'Bab 1: Cahaya Pertama',
    readTime: '8 min',
    paragraphs: ['The semester began on a brisk Tuesday morning with leaves falling across the courtyard.'],
    paragraphsId: ['Semester baru bermula pada suatu Selasa pagi yang sejuk dengan dedaunan berguguran di halaman sekolah.'],
    status: 'published',
  },
];

interface StoryFormPanelProps {
  editingStory: Story | null;
  currentUser: User | null;
  language: 'en' | 'id';
  onSaveStory: (story: Story, isNew: boolean) => void;
  onCancel: () => void;
  onBanner: (msg: string) => void;
}

export const StoryFormPanel: React.FC<StoryFormPanelProps> = ({
  editingStory,
  currentUser,
  language,
  onSaveStory,
  onCancel,
  onBanner,
}) => {
  const isIndo = language === 'id';
  const isWriterRole = currentUser?.role === 'writer';

  const [formTitle, setFormTitle] = useState('');
  const [formTitleId, setFormTitleId] = useState('');
  const [formAuthor, setFormAuthor] = useState('');
  const [formAuthorBio, setFormAuthorBio] = useState('');
  const [formCoverImage, setFormCoverImage] = useState(COVER_PRESETS[0].url);
  const [formCustomCover, setFormCustomCover] = useState('');
  const [formUploadedCover, setFormUploadedCover] = useState('');
  const [formDescription, setFormDescription] = useState('');
  const [formDescriptionId, setFormDescriptionId] = useState('');
  const [formGenre, setFormGenre] = useState<Story['primaryCategory']>('Romance');
  const [formSecondaryGenre, setFormSecondaryGenre] = useState('Young Adult');
  const [formTags, setFormTags] = useState('school, romance, sweet');
  const [formStatus, setFormStatus] = useState<BookStatus>('published');
  const [formFeatured, setFormFeatured] = useState(true);
  const [formChapters, setFormChapters] = useState<Chapter[]>(DEFAULT_CHAPTER_TEMPLATE);
  const [editingFormChapterIdx, setEditingFormChapterIdx] = useState<number | null>(null);
  const [chapterDraftEn, setChapterDraftEn] = useState('');
  const [chapterDraftId, setChapterDraftId] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  const splitParagraphs = (text: string): string[] =>
    text.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);

  const commitChapterDraftToList = (
    list: Chapter[],
    idx: number,
    draftEn: string,
    draftId: string
  ): Chapter[] => {
    const parasEn = splitParagraphs(draftEn);
    const parasId = splitParagraphs(draftId);
    return list.map((c, i) => {
      if (i !== idx) return c;
      return {
        ...c,
        paragraphs:
          parasEn.length > 0
            ? parasEn
            : parasId.length > 0
            ? parasId
            : c.paragraphs?.length
            ? c.paragraphs
            : ['Write the English paragraphs for this chapter...'],
        paragraphsId:
          parasId.length > 0
            ? parasId
            : parasEn.length > 0
            ? parasEn
            : c.paragraphsId?.length
            ? c.paragraphsId
            : ['Tulis paragraf cerita Bahasa Indonesia untuk bab ini...'],
      };
    });
  };

  const openChapterEditor = (idx: number) => {
    let baseList = formChapters;
    if (editingFormChapterIdx !== null && editingFormChapterIdx !== idx) {
      baseList = commitChapterDraftToList(baseList, editingFormChapterIdx, chapterDraftEn, chapterDraftId);
      setFormChapters(baseList);
    }

    if (editingFormChapterIdx === idx) {
      const committed = commitChapterDraftToList(baseList, idx, chapterDraftEn, chapterDraftId);
      setFormChapters(committed);
      setEditingFormChapterIdx(null);
      return;
    }

    const target = baseList[idx];
    setChapterDraftEn((target?.paragraphs || []).join('\n\n'));
    setChapterDraftId((target?.paragraphsId || []).join('\n\n'));
    setEditingFormChapterIdx(idx);
  };

  useEffect(() => {
    if (editingStory) {
      setFormTitle(editingStory.title);
      setFormTitleId(editingStory.titleId || editingStory.title);
      setFormAuthor(editingStory.author);
      setFormAuthorBio(editingStory.authorBio);
      setFormCoverImage(editingStory.coverImage);
      setFormCustomCover('');
      setFormUploadedCover(editingStory.coverImage.startsWith('data:image') ? editingStory.coverImage : '');
      setFormDescription(editingStory.description);
      setFormDescriptionId(editingStory.descriptionId || editingStory.description);
      setFormGenre(editingStory.primaryCategory);
      setFormSecondaryGenre(editingStory.secondaryGenre || 'Young Adult');
      setFormTags((editingStory.tags || ['romance', 'school']).join(', '));
      setFormStatus(editingStory.status || 'pending_review');
      setFormFeatured(editingStory.featured || false);
      setFormChapters(editingStory.chapters);
      setEditingFormChapterIdx(null);
      setChapterDraftEn('');
      setChapterDraftId('');
    } else {
      setFormTitle('');
      setFormTitleId('');
      setFormAuthor(currentUser?.name || 'Clémence Roy');
      setFormAuthorBio(currentUser?.bio || 'Novelis sastra yang menulis kisah-kisah masa remaja.');
      setFormCoverImage(COVER_PRESETS[0].url);
      setFormCustomCover('');
      setFormUploadedCover('');
      setFormDescription('');
      setFormDescriptionId('');
      setFormGenre('Romance');
      setFormSecondaryGenre('Young Adult');
      setFormTags('school, romance, sweet');
      setFormStatus(isWriterRole ? 'pending_review' : 'published');
      setFormFeatured(!isWriterRole);
      setFormChapters(DEFAULT_CHAPTER_TEMPLATE);
      setEditingFormChapterIdx(null);
      setChapterDraftEn('');
      setChapterDraftId('');
    }
  }, [editingStory, currentUser, isWriterRole]);

  // Upload Cover Image via File Picker (FileReader -> base64)
  const handleCoverFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setFormError(isIndo ? 'Harap pilih file gambar (JPG, PNG, WebP).' : 'Please select an image file (JPG, PNG, WebP).');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setFormError(isIndo ? 'Ukuran file gambar maksimal 5MB.' : 'Image size must be under 5MB.');
      return;
    }

    setFormError(null);
    const reader = new FileReader();
    reader.onload = (event) => {
      const dataUrl = event.target?.result as string;
      if (!dataUrl) return;

      const applyDataUrl = (finalUrl: string) => {
        setFormUploadedCover(finalUrl);
        setFormCustomCover('');
        setFormCoverImage(finalUrl);
        onBanner(isIndo ? 'Foto sampul berhasil diunggah!' : 'Cover image uploaded successfully!');
      };

      if (dataUrl.length <= 220000) {
        applyDataUrl(dataUrl);
        return;
      }

      const img = new Image();
      img.onload = () => {
        const maxWidth = 540;
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          const compressed = canvas.toDataURL('image/jpeg', 0.8);
          applyDataUrl(compressed);
        } else {
          applyDataUrl(dataUrl);
        }
      };
      img.onerror = () => applyDataUrl(dataUrl);
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  };

  // Save Book Form (Create or Update)
  const handleSaveBook = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTitle.trim() || !formAuthor.trim()) return;

    const committedChapters =
      editingFormChapterIdx !== null
        ? commitChapterDraftToList(formChapters, editingFormChapterIdx, chapterDraftEn, chapterDraftId)
        : formChapters;

    const finalCover = formUploadedCover || formCustomCover.trim() || formCoverImage;
    const finalTags = formTags.split(',').map((t) => t.trim()).filter(Boolean);
    const ownerAuthorId = currentUser?.authorId || currentUser?.id || '';

    if (editingStory) {
      if (isWriterRole && editingStory.authorId !== ownerAuthorId) {
        setFormError(isIndo ? 'Akses ditolak: Anda hanya dapat mengedit cerita milik Anda sendiri.' : 'Access denied: You can only edit your own stories.');
        return;
      }

      const safeStatus: BookStatus =
        isWriterRole && formStatus === 'published' && editingStory.status !== 'published'
          ? 'pending_review'
          : formStatus;

      const updated: Story = {
        ...editingStory,
        title: formTitle.trim(),
        titleId: formTitleId.trim() || formTitle.trim(),
        author: isWriterRole ? (currentUser?.name || editingStory.author) : formAuthor.trim(),
        authorId: editingStory.authorId,
        authorBio: formAuthorBio.trim(),
        coverImage: finalCover,
        description: formDescription.trim(),
        descriptionId: formDescriptionId.trim() || formDescription.trim(),
        primaryCategory: formGenre,
        secondaryGenre: formSecondaryGenre.trim(),
        tags: finalTags,
        status: safeStatus,
        reviewNote: safeStatus === 'pending_review' ? undefined : editingStory.reviewNote,
        featured: isWriterRole ? editingStory.featured : formFeatured,
        chapters: committedChapters,
        updatedAt: 'Just now',
      };
      onSaveStory(updated, false);
    } else {
      const bookId =
        `${formTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') || 'book'}-${Date.now().toString(36)}`;
      const safeNewStatus: BookStatus =
        isWriterRole && formStatus !== 'draft' ? 'pending_review' : formStatus;
      const newBook: Story = {
        id: bookId,
        title: formTitle.trim(),
        titleId: formTitleId.trim() || formTitle.trim(),
        subtitle: 'L’ÉCRIN ORIGINAL',
        author: isWriterRole ? (currentUser?.name || formAuthor.trim()) : formAuthor.trim(),
        authorId: isWriterRole ? ownerAuthorId : formAuthor.toLowerCase().replace(/\s+/g, '-'),
        authorBio: formAuthorBio.trim() || currentUser?.bio || 'Penulis original platform L’ÉCRIN.',
        genre: `${formGenre} · ${formSecondaryGenre}`,
        primaryCategory: formGenre,
        secondaryGenre: formSecondaryGenre.trim(),
        tags: finalTags,
        moods: ['Romantic', 'Cozy', 'Hopeful'],
        description: formDescription.trim(),
        descriptionId: formDescriptionId.trim() || formDescription.trim(),
        coverImage: finalCover,
        spineColor: '#2B2625',
        accentColor: '#8C3B45',
        readTime: `${committedChapters.length} Bab · ${(committedChapters.length * 0.15).toFixed(1)} jam`,
        publishedYear: new Date().getFullYear().toString(),
        status: safeNewStatus,
        featured: isWriterRole ? false : formFeatured,
        trending: !isWriterRole,
        editorsPick: !isWriterRole,
        rating: 5.0,
        ratingCount: 1,
        featuredQuote: 'Momen terindah selalu lahir dari halaman pertama.',
        featuredQuoteId: 'Momen terindah selalu lahir dari halaman pertama.',
        publishedAt: 'Today',
        createdAt: 'Today',
        updatedAt: 'Today',
        chapters: committedChapters,
        reviews: [],
      };
      onSaveStory(newBook, true);
    }
  };

  return (
    <div className="bg-white border border-[#E8DFD0] p-8 shadow-xs space-y-8">
      <div className="flex items-center justify-between pb-6 border-b border-[#E8DFD0]">
        <div>
          <span className="text-[10px] uppercase tracking-[0.25em] text-[#8C7E78] block">
            {isWriterRole ? 'WRITER STUDIO CREATION' : 'EDITORIAL CREATION'}
          </span>
          <h2 className="font-serif text-3xl font-light text-[#23201E]">
            {editingStory ? 'EDIT STORY' : 'ADD NEW STORY'}
          </h2>
        </div>
        <button
          type="button"
          onClick={onCancel}
          className="text-xs uppercase tracking-wider text-[#73665F] hover:text-[#23201E] py-1 px-3 border border-[#D5C9B8] cursor-pointer"
        >
          Cancel
        </button>
      </div>

      <form onSubmit={handleSaveBook} className="space-y-8">
        {formError && (
          <div className="p-3 bg-red-50 border border-red-200 text-xs text-red-700 flex items-center justify-between">
            <span>{formError}</span>
            <button type="button" onClick={() => setFormError(null)} className="font-bold ml-3 cursor-pointer">✕</button>
          </div>
        )}
        {/* Story Metadata */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="text-xs uppercase tracking-wider text-[#73665F] block mb-1 font-medium">
              Title *
            </label>
            <input
              type="text"
              required
              value={formTitle}
              onChange={(e) => setFormTitle(e.target.value)}
              placeholder="e.g. The Seat Beside the Window"
              className="w-full border border-[#D5C9B8] px-3.5 py-2 text-sm focus:outline-none focus:border-[#8C3B45]"
            />
          </div>

          <div>
            <label className="text-xs uppercase tracking-wider text-[#73665F] block mb-1 font-medium">
              Indonesian Title
            </label>
            <input
              type="text"
              value={formTitleId}
              onChange={(e) => setFormTitleId(e.target.value)}
              placeholder="e.g. Bangku di Samping Jendela"
              className="w-full border border-[#D5C9B8] px-3.5 py-2 text-sm focus:outline-none focus:border-[#8C3B45]"
            />
          </div>

          <div>
            <label className="text-xs uppercase tracking-wider text-[#73665F] block mb-1 font-medium">
              Author *
            </label>
            <input
              type="text"
              required
              readOnly={isWriterRole}
              value={formAuthor}
              onChange={(e) => setFormAuthor(e.target.value)}
              placeholder="e.g. Kenji Sato"
              className={`w-full border border-[#D5C9B8] px-3.5 py-2 text-sm focus:outline-none focus:border-[#8C3B45] ${
                isWriterRole ? 'bg-[#FAF7F2] text-[#73665F] cursor-not-allowed' : ''
              }`}
            />
          </div>

          <div>
            <label className="text-xs uppercase tracking-wider text-[#73665F] block mb-1 font-medium">
              Primary Genre *
            </label>
            <select
              value={formGenre}
              onChange={(e) => setFormGenre(e.target.value as any)}
              className="w-full border border-[#D5C9B8] px-3.5 py-2 text-sm bg-white focus:outline-none focus:border-[#8C3B45]"
            >
              {GENRE_OPTIONS.map((g) => (
                <option key={g} value={g}>
                  {g}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-xs uppercase tracking-wider text-[#73665F] block mb-1 font-medium">
              Secondary Genre
            </label>
            <input
              type="text"
              value={formSecondaryGenre}
              onChange={(e) => setFormSecondaryGenre(e.target.value)}
              placeholder="e.g. Young Adult · Slice of Life"
              className="w-full border border-[#D5C9B8] px-3.5 py-2 text-sm focus:outline-none focus:border-[#8C3B45]"
            />
          </div>

          <div>
            <label className="text-xs uppercase tracking-wider text-[#73665F] block mb-1 font-medium">
              Tags (comma separated)
            </label>
            <input
              type="text"
              value={formTags}
              onChange={(e) => setFormTags(e.target.value)}
              placeholder="school, romance, autumn, sea"
              className="w-full border border-[#D5C9B8] px-3.5 py-2 text-sm focus:outline-none focus:border-[#8C3B45]"
            />
          </div>
        </div>

        {/* Status & Featured Status */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 p-4 bg-[#FAF7F2] border border-[#E8DFD0]">
          <div>
            <label className="text-xs uppercase tracking-wider text-[#73665F] block mb-1 font-medium">
              Status
            </label>
            <select
              value={formStatus}
              onChange={(e) => setFormStatus(e.target.value as BookStatus)}
              className="w-full border border-[#D5C9B8] px-3.5 py-2 text-sm bg-white focus:outline-none"
            >
              {isWriterRole ? (
                <>
                  <option value="pending_review">
                    {isIndo ? 'Ajukan Tinjauan Admin (Submit for Review)' : 'Submit for Admin Review'}
                  </option>
                  <option value="draft">{isIndo ? 'Draf (Draft)' : 'Draft'}</option>
                  {editingStory?.status === 'published' && (
                    <option value="published">{isIndo ? 'Diterbitkan (Published)' : 'Published'}</option>
                  )}
                  {editingStory?.status === 'revision_requested' && (
                    <option value="revision_requested">
                      {isIndo ? 'Perlu Revisi (Revision Requested)' : 'Revision Requested'}
                    </option>
                  )}
                  {editingStory?.status === 'rejected' && (
                    <option value="rejected">{isIndo ? 'Ditolak (Rejected)' : 'Rejected'}</option>
                  )}
                </>
              ) : (
                <>
                  <option value="published">Published</option>
                  <option value="pending_review">Pending Review</option>
                  <option value="draft">Draft</option>
                  <option value="revision_requested">Revision Requested</option>
                  <option value="rejected">Rejected</option>
                  <option value="unpublished">Unpublished</option>
                </>
              )}
            </select>
          </div>

          {!isWriterRole ? (
            <div className="flex items-center gap-3 pt-6">
              <input
                type="checkbox"
                id="featuredToggle"
                checked={formFeatured}
                onChange={(e) => setFormFeatured(e.target.checked)}
                className="w-4 h-4 accent-[#8C3B45]"
              />
              <label htmlFor="featuredToggle" className="text-xs uppercase tracking-wider text-[#23201E] font-medium cursor-pointer">
                Mark as FEATURED (Display on Homepage & Shelves)
              </label>
            </div>
          ) : (
            <div className="flex items-center pt-5 text-xs text-[#73665F] font-serif italic">
              {isIndo
                ? 'Cerita yang diajukan akan ditinjau oleh Admin sebelum diterbitkan ke pembaca.'
                : 'Submitted stories are reviewed by Admin before going live to readers.'}
            </div>
          )}
        </div>

        {/* Cover Selection: Image Upload, Custom URL, and Presets */}
        <div className="space-y-3 p-4 bg-[#FAF7F2] border border-[#E8DFD0] rounded-xs">
          <div>
            <label className="text-xs uppercase tracking-wider text-[#73665F] block mb-1 font-semibold">
              {isIndo ? 'Foto Sampul Buku (Unggah Gambar / Pilih Preset / URL)' : 'Book Cover Image (Upload Image / Presets / URL)'}
            </label>
            <p className="text-[11px] text-[#8C7E78] mb-3">
              {isIndo
                ? `${isWriterRole ? 'Penulis' : 'Admin'} dapat mengunggah file foto sampul langsung dari komputer/perangkat (JPG, PNG, WebP) atau memasukkan URL gambar.`
                : `${isWriterRole ? 'Writers' : 'Admin'} can upload cover image directly from device (JPG, PNG, WebP) or input an image URL.`}
            </p>
          </div>

          {/* Active Cover Preview & Direct File Upload */}
          <div className="flex flex-col sm:flex-row gap-4 items-start bg-white p-3.5 border border-[#D5C9B8]">
            <div className="relative w-24 h-32 shrink-0 border border-[#D5C9B8] overflow-hidden bg-[#FAF7F2] shadow-xs">
              <img
                src={formUploadedCover || formCustomCover.trim() || formCoverImage}
                alt="Cover Preview"
                className="w-full h-full object-cover"
              />
            </div>

            <div className="flex-1 space-y-2.5">
              <div className="flex flex-wrap items-center gap-2">
                <label
                  htmlFor="formCoverFileInput"
                  className="px-3.5 py-2 bg-[#8C3B45] hover:bg-[#722F37] text-white text-xs uppercase tracking-wider font-semibold inline-flex items-center gap-1.5 cursor-pointer shadow-xs transition-colors"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>{isIndo ? 'Pilih Gambar dari Perangkat' : 'Upload Image from Device'}</span>
                </label>
                <input
                  type="file"
                  id="formCoverFileInput"
                  accept="image/*"
                  onChange={handleCoverFileUpload}
                  className="hidden"
                />

                {formUploadedCover && (
                  <button
                    type="button"
                    onClick={() => {
                      setFormUploadedCover('');
                      setFormCoverImage(COVER_PRESETS[0].url);
                    }}
                    className="px-3 py-2 border border-[#D5C9B8] text-xs text-[#73665F] hover:text-red-600 hover:border-red-300 transition-colors cursor-pointer"
                  >
                    {isIndo ? 'Hapus Unggahan' : 'Remove Upload'}
                  </button>
                )}
              </div>

              <div className="text-[11px] text-[#73665F]">
                {formUploadedCover ? (
                  <span className="text-emerald-700 font-medium flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    {isIndo ? 'Gambar dari perangkat siap digunakan' : 'Image from device ready'}
                  </span>
                ) : (
                  <span>{isIndo ? 'Mendukung format PNG, JPG, JPEG, WebP. Maksimal 5MB.' : 'Supports PNG, JPG, JPEG, WebP up to 5MB.'}</span>
                )}
              </div>

              {/* URL input fallback */}
              <div className="pt-1">
                <label className="text-[10px] uppercase tracking-wider text-[#8C7E78] block mb-1">
                  {isIndo ? 'Atau Masukkan URL Gambar Web:' : 'Or Enter Web Image URL:'}
                </label>
                <input
                  type="url"
                  value={formCustomCover}
                  onChange={(e) => {
                    setFormCustomCover(e.target.value);
                    if (e.target.value) setFormUploadedCover('');
                  }}
                  placeholder="https://..."
                  className="w-full border border-[#D5C9B8] px-3 py-1.5 text-xs focus:outline-none focus:border-[#8C3B45] bg-[#FAF7F2]"
                />
              </div>
            </div>
          </div>

          {/* Presets Grid */}
          <div>
            <span className="text-[10px] uppercase tracking-wider text-[#8C7E78] block mb-1.5 font-medium">
              {isIndo ? 'Atau Pilih dari Preset Ilustrasi Klasik:' : 'Or Select from Classic Presets:'}
            </span>
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5">
              {COVER_PRESETS.map((preset, idx) => {
                const isSelected = !formUploadedCover && !formCustomCover && formCoverImage === preset.url;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      setFormUploadedCover('');
                      setFormCustomCover('');
                      setFormCoverImage(preset.url);
                    }}
                    className={`aspect-2/3 border-2 overflow-hidden transition-all cursor-pointer ${
                      isSelected
                        ? 'border-[#8C3B45] ring-2 ring-[#8C3B45]/20 shadow-xs'
                        : 'border-transparent opacity-75 hover:opacity-100 hover:border-[#D5C9B8]'
                    }`}
                  >
                    <img src={preset.url} alt={preset.name} className="w-full h-full object-cover" />
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Description */}
        <div className="space-y-4">
          <div>
            <label className="text-xs uppercase tracking-wider text-[#73665F] block mb-1 font-medium">
              Description / Synopsis *
            </label>
            <textarea
              rows={3}
              required
              value={formDescription}
              onChange={(e) => setFormDescription(e.target.value)}
              placeholder="A captivating novel of first encounters and unforgettable seasons..."
              className="w-full border border-[#D5C9B8] p-3 text-sm focus:outline-none focus:border-[#8C3B45]"
            />
          </div>
          <div>
            <label className="text-xs uppercase tracking-wider text-[#73665F] block mb-1 font-medium">
              Indonesian Description
            </label>
            <textarea
              rows={2}
              value={formDescriptionId}
              onChange={(e) => setFormDescriptionId(e.target.value)}
              placeholder="Sinopsis kisah dalam Bahasa Indonesia..."
              className="w-full border border-[#D5C9B8] p-3 text-sm focus:outline-none focus:border-[#8C3B45]"
            />
          </div>
        </div>

        {/* Chapters for this book */}
        <div className="border-t border-[#E8DFD0] pt-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="font-serif text-lg font-medium text-[#23201E]">
                Chapters ({formChapters.length})
              </h4>
              <span className="text-xs text-[#73665F]">
                {isIndo ? 'Setiap bab memuat paragraf cerita novel.' : 'Each chapter contains complete story paragraphs.'}
              </span>
            </div>
            <button
              type="button"
              onClick={() => {
                const baseList =
                  editingFormChapterIdx !== null
                    ? commitChapterDraftToList(formChapters, editingFormChapterIdx, chapterDraftEn, chapterDraftId)
                    : formChapters;
                const nextNum = baseList.length + 1;
                const defaultEn = 'Write the English paragraphs for this chapter...';
                const defaultId = 'Tulis paragraf cerita Bahasa Indonesia untuk bab ini...';
                const newIdx = baseList.length;
                setFormChapters([
                  ...baseList,
                  {
                    number: nextNum,
                    title: `Chapter ${nextNum < 10 ? `0${nextNum}` : nextNum}: New Chapter`,
                    titleId: `Bab ${nextNum}: Bab Baru`,
                    readTime: '8 min',
                    paragraphs: [defaultEn],
                    paragraphsId: [defaultId],
                    status: 'published',
                  },
                ]);
                setChapterDraftEn(defaultEn);
                setChapterDraftId(defaultId);
                setEditingFormChapterIdx(newIdx);
              }}
              className="px-3 py-1.5 bg-[#23201E] hover:bg-[#38312D] text-white text-xs uppercase tracking-wider font-semibold flex items-center gap-1 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{isIndo ? 'Tambah Bab' : 'Add Chapter'}</span>
            </button>
          </div>

          <div className="space-y-3 max-h-[34rem] overflow-y-auto pr-1">
            {formChapters.map((ch, idx) => (
              <div
                key={idx}
                className="bg-[#FAF7F2] border border-[#E8DFD0] rounded-xs overflow-hidden"
              >
                <div className="p-3 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-mono uppercase bg-[#EAE2D5] px-1.5 py-0.5 text-[#8C3B45] font-semibold">
                      Chapter {ch.number}
                    </span>
                    <span className="font-serif text-sm text-[#23201E] font-medium">
                      {ch.title}
                    </span>
                    {ch.titleId && (
                      <span className="text-xs text-[#73665F] font-serif italic hidden sm:inline">
                        · {ch.titleId}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => openChapterEditor(idx)}
                      className="text-xs text-[#73665F] hover:text-[#8C3B45] p-1 cursor-pointer"
                      title={isIndo ? 'Ubah Bab' : 'Edit Chapter'}
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    {formChapters.length > 1 && (
                      <button
                        type="button"
                        onClick={() => {
                          const baseList =
                            editingFormChapterIdx !== null && editingFormChapterIdx !== idx
                              ? commitChapterDraftToList(formChapters, editingFormChapterIdx, chapterDraftEn, chapterDraftId)
                              : formChapters;
                          setFormChapters(
                            baseList.filter((_, i) => i !== idx).map((c, i) => ({ ...c, number: i + 1 }))
                          );
                          if (editingFormChapterIdx === idx) {
                            setEditingFormChapterIdx(null);
                          } else if (editingFormChapterIdx !== null && editingFormChapterIdx > idx) {
                            setEditingFormChapterIdx(editingFormChapterIdx - 1);
                          }
                        }}
                        className="text-xs text-red-500 hover:text-red-700 p-1 cursor-pointer"
                        title={isIndo ? 'Hapus Bab' : 'Delete Chapter'}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Inline Form Chapter Editor */}
                {editingFormChapterIdx === idx && (
                  <div className="p-4 border-t border-[#E8DFD0] bg-white space-y-3">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="text-[10px] uppercase tracking-wider text-[#73665F] block mb-1 font-medium">
                          Title (EN)
                        </label>
                        <input
                          type="text"
                          value={ch.title}
                          onChange={(e) => {
                            const updated = [...formChapters];
                            updated[idx] = { ...updated[idx], title: e.target.value };
                            setFormChapters(updated);
                          }}
                          className="w-full border border-[#D5C9B8] px-2.5 py-1 text-xs focus:outline-none focus:border-[#8C3B45]"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] uppercase tracking-wider text-[#73665F] block mb-1 font-medium">
                          Title (ID)
                        </label>
                        <input
                          type="text"
                          value={ch.titleId || ''}
                          onChange={(e) => {
                            const updated = [...formChapters];
                            updated[idx] = { ...updated[idx], titleId: e.target.value };
                            setFormChapters(updated);
                          }}
                          className="w-full border border-[#D5C9B8] px-2.5 py-1 text-xs focus:outline-none focus:border-[#8C3B45]"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="text-[10px] uppercase tracking-wider text-[#73665F] block mb-1 font-medium">
                          Paragraphs (EN · English) — Double Enter
                        </label>
                        <textarea
                          rows={5}
                          value={chapterDraftEn}
                          onChange={(e) => setChapterDraftEn(e.target.value)}
                          placeholder="Write English paragraphs (separate paragraphs with double Enter)..."
                          className="w-full border border-[#D5C9B8] p-2.5 text-xs focus:outline-none focus:border-[#8C3B45] leading-relaxed font-serif"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] uppercase tracking-wider text-[#73665F] block mb-1 font-medium">
                          Paragraphs (ID · Bahasa Indonesia) — Enter 2x
                        </label>
                        <textarea
                          rows={5}
                          value={chapterDraftId}
                          onChange={(e) => setChapterDraftId(e.target.value)}
                          placeholder="Tulis paragraf Bahasa Indonesia (pisahkan antar-paragraf dengan Enter 2x)..."
                          className="w-full border border-[#D5C9B8] p-2.5 text-xs focus:outline-none focus:border-[#8C3B45] leading-relaxed font-serif"
                        />
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-1">
                      <span className="text-[10px] text-[#8C7E78]">
                        {isIndo
                          ? 'Jika salah satu bahasa dikosongkan, isi bahasa lain otomatis dipakai sebagai cadangan.'
                          : 'If one language is left blank, the other language is automatically used as fallback.'}
                      </span>
                      <button
                        type="button"
                        onClick={() => openChapterEditor(idx)}
                        className="px-3 py-1 bg-[#8C3B45] text-white text-[11px] uppercase tracking-wider font-medium cursor-pointer"
                      >
                        OK
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Submit Bar */}
        <div className="pt-6 border-t border-[#E8DFD0] flex items-center justify-between">
          <button
            type="button"
            onClick={onCancel}
            className="px-6 py-2.5 border border-[#D5C9B8] text-xs uppercase tracking-wider font-medium text-[#73665F] hover:text-[#23201E] cursor-pointer"
          >
            Cancel
          </button>

          <button
            type="submit"
            className="px-8 py-3 bg-[#8C3B45] hover:bg-[#722F37] text-white text-xs uppercase tracking-[0.2em] font-semibold shadow-xs cursor-pointer"
          >
            {editingStory ? 'SAVE STORY CHANGES' : 'PUBLISH STORY'}
          </button>
        </div>
      </form>
    </div>
  );
};
