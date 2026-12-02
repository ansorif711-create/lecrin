import React, { useState, useEffect } from 'react';
import { Story, Chapter } from '../types';
import {
  Plus,
  Eye,
  Edit3,
  Trash2,
  CheckCircle2,
  ArrowUp,
  ArrowDown,
  Upload,
  BookOpen,
  RotateCcw,
  XCircle,
} from 'lucide-react';

interface ChapterManagementPanelProps {
  stories: Story[];
  selectedBookId?: string;
  onSelectBookId?: (bookId: string) => void;
  onUpdateStory: (updatedStory: Story) => void;
  onPreviewStory: (story: Story) => void;
  onBanner: (msg: string) => void;
  language: 'en' | 'id';
  onCreateStoryClick?: () => void;
  mode?: 'writer' | 'admin_review';
  onReviewChapter?: (
    storyId: string,
    chapterIdx: number,
    decision: 'approved' | 'revision_requested' | 'rejected',
    note?: string
  ) => void;
}

export const ChapterManagementPanel: React.FC<ChapterManagementPanelProps> = ({
  stories,
  selectedBookId,
  onSelectBookId,
  onUpdateStory,
  onPreviewStory,
  onBanner,
  language,
  onCreateStoryClick,
  mode = 'writer',
  onReviewChapter,
}) => {
  const isIndo = language === 'id';
  const isAdminReview = mode === 'admin_review';

  const [activeBookId, setActiveBookId] = useState<string>(() => selectedBookId || stories[0]?.id || '');
  const [newChapterTitle, setNewChapterTitle] = useState('');
  const [newChapterTitleId, setNewChapterTitleId] = useState('');
  const [newChapterContent, setNewChapterContent] = useState('');
  const [newChapterContentId, setNewChapterContentId] = useState('');

  const [editingChapter, setEditingChapter] = useState<{
    index: number;
    title: string;
    titleId: string;
    readTime: string;
    content: string;
    contentId: string;
    status: 'published' | 'draft';
  } | null>(null);

  // Admin chapter review inspection / feedback state
  const [inspectingChapterIdx, setInspectingChapterIdx] = useState<number | null>(null);
  const [reviewActionTarget, setReviewActionTarget] = useState<{
    idx: number;
    decision: 'revision_requested' | 'rejected';
  } | null>(null);
  const [reviewFeedbackNote, setReviewFeedbackNote] = useState('');
  const [panelError, setPanelError] = useState<string | null>(null);
  const [deleteConfirmIdx, setDeleteConfirmIdx] = useState<number | null>(null);

  useEffect(() => {
    if (selectedBookId && stories.some((s) => s.id === selectedBookId)) {
      setActiveBookId(selectedBookId);
      setEditingChapter(null);
    }
  }, [selectedBookId, stories]);

  useEffect(() => {
    if (stories.length > 0 && !stories.some((s) => s.id === activeBookId)) {
      setActiveBookId(stories[0].id);
      setEditingChapter(null);
    }
  }, [stories, activeBookId]);

  const selectedBookForChapters = stories.find((s) => s.id === activeBookId) || stories[0];

  if (!selectedBookForChapters) {
    return (
      <div className="space-y-8">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-[#E8DFD0] pb-6">
          <div>
            <span className="text-[10px] uppercase tracking-[0.28em] text-[#8C7E78] block mb-1">
              EPISODIC NOVEL MANAGEMENT
            </span>
            <h1 className="font-serif text-3xl text-[#23201E] font-light">
              CHAPTERS
            </h1>
          </div>
        </div>

        <div className="bg-white border border-[#E8DFD0] p-12 text-center space-y-4">
          <BookOpen className="w-8 h-8 text-[#8C7E78] mx-auto" />
          <h3 className="font-serif text-xl text-[#23201E]">
            {isIndo ? 'Belum Ada Cerita untuk Dikelola' : 'No Stories Available Yet'}
          </h3>
          <p className="text-xs text-[#73665F] max-w-md mx-auto">
            {isIndo
              ? 'Buat cerita pertama Anda terlebih dahulu untuk mulai menambahkan dan mengelola bab.'
              : 'Create your first story to start adding and managing chapters.'}
          </p>
          {onCreateStoryClick && (
            <button
              type="button"
              onClick={onCreateStoryClick}
              className="px-5 py-2.5 bg-[#8C3B45] hover:bg-[#722F37] text-white text-xs uppercase tracking-[0.18em] font-semibold inline-flex items-center gap-2 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>{isIndo ? 'Buat Cerita Baru' : 'Create New Story'}</span>
            </button>
          )}
        </div>
      </div>
    );
  }

  // Quick Cover Upload for Selected Book in Chapters view
  const handleQuickCoverUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setPanelError(isIndo ? 'Harap pilih file gambar.' : 'Please select an image file.');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setPanelError(isIndo ? 'Ukuran file gambar maksimal 5MB.' : 'Image size must be under 5MB.');
      return;
    }
    setPanelError(null);

    const reader = new FileReader();
    reader.onload = (event) => {
      const dataUrl = event.target?.result as string;
      if (dataUrl) {
        const updatedStory: Story = {
          ...selectedBookForChapters,
          coverImage: dataUrl,
          updatedAt: 'Just now',
        };
        onUpdateStory(updatedStory);
        onBanner(isIndo ? 'Foto sampul buku berhasil diperbarui!' : 'Book cover updated successfully!');
      }
    };
    reader.readAsDataURL(file);
  };

  // Chapter Management Handlers (100% preserved from AdminDashboard)
  const handleAddChapterToSelectedBook = () => {
    if (!newChapterTitle.trim() && !newChapterTitleId.trim()) {
      setPanelError(isIndo ? 'Judul bab tidak boleh kosong.' : 'Chapter title cannot be empty.');
      return;
    }
    setPanelError(null);

    const nextNum = selectedBookForChapters.chapters.length + 1;
    const parasEn = newChapterContent.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
    const parasId = newChapterContentId.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
    const newCh: Chapter = {
      number: nextNum,
      title: newChapterTitle.trim() || newChapterTitleId.trim() || `Chapter ${nextNum}`,
      titleId: newChapterTitleId.trim() || newChapterTitle.trim() || `Bab ${nextNum}`,
      readTime: '8 min',
      paragraphs: parasEn.length > 0 ? parasEn : parasId.length > 0 ? parasId : ['New chapter story paragraph.'],
      paragraphsId: parasId.length > 0 ? parasId : parasEn.length > 0 ? parasEn : ['Paragraf cerita novel baru.'],
      status: 'published',
      reviewStatus: 'pending',
    };

    const updatedStory: Story = {
      ...selectedBookForChapters,
      chapters: [...selectedBookForChapters.chapters, newCh],
      updatedAt: 'Just now',
    };

    onUpdateStory(updatedStory);
    setNewChapterTitle('');
    setNewChapterTitleId('');
    setNewChapterContent('');
    setNewChapterContentId('');
    onBanner(isIndo ? `Bab ${nextNum} berhasil ditambahkan.` : `Chapter ${nextNum} added.`);
  };

  // Start editing a chapter in activeSection === 'chapters'
  const handleStartEditChapter = (chIdx: number) => {
    const ch = selectedBookForChapters.chapters[chIdx];
    if (!ch) return;
    setEditingChapter({
      index: chIdx,
      title: ch.title,
      titleId: ch.titleId || ch.title,
      readTime: ch.readTime || '8 min',
      content: (ch.paragraphs || []).join('\n\n'),
      contentId: (ch.paragraphsId || []).join('\n\n'),
      status: ch.status || 'published',
    });
  };

  // Save edited chapter in activeSection === 'chapters'
  const handleSaveEditedChapter = () => {
    if (!editingChapter) return;
    const { index, title, titleId, readTime, content, contentId, status } = editingChapter;

    if (!title.trim() && !titleId.trim()) {
      setPanelError(isIndo ? 'Judul bab tidak boleh kosong.' : 'Chapter title cannot be empty.');
      return;
    }
    setPanelError(null);

    const paras = content.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
    const parasId = contentId.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);

    const updatedChapters = selectedBookForChapters.chapters.map((ch, i) => {
      if (i !== index) return ch;
      return {
        ...ch,
        title: title.trim() || titleId.trim() || `Chapter ${index + 1}`,
        titleId: titleId.trim() || title.trim() || `Bab ${index + 1}`,
        readTime: readTime.trim() || '8 min',
        paragraphs:
          paras.length > 0
            ? paras
            : parasId.length > 0
            ? parasId
            : ch.paragraphs?.length
            ? ch.paragraphs
            : ['New chapter story paragraph.'],
        paragraphsId:
          parasId.length > 0
            ? parasId
            : paras.length > 0
            ? paras
            : ch.paragraphsId?.length
            ? ch.paragraphsId
            : ['Paragraf cerita bab baru.'],
        status,
      };
    });

    const updatedStory: Story = {
      ...selectedBookForChapters,
      chapters: updatedChapters,
      updatedAt: 'Just now',
    };

    onUpdateStory(updatedStory);
    setEditingChapter(null);
    onBanner(isIndo ? `Perubahan pada Bab ${index + 1} berhasil disimpan.` : `Chapter ${index + 1} updated successfully.`);
  };

  const handleDeleteChapter = (chIdx: number) => {
    if (selectedBookForChapters.chapters.length <= 1) {
      setPanelError(isIndo ? 'Novel harus memiliki setidaknya satu bab.' : 'A story must have at least one chapter.');
      return;
    }
    setPanelError(null);
    setDeleteConfirmIdx(chIdx);
  };

  const confirmDeleteChapter = () => {
    if (deleteConfirmIdx === null) return;
    const chIdx = deleteConfirmIdx;
    const filtered = selectedBookForChapters.chapters
      .filter((_, i) => i !== chIdx)
      .map((ch, idx) => ({ ...ch, number: idx + 1 }));

    const updatedStory: Story = {
      ...selectedBookForChapters,
      chapters: filtered,
      updatedAt: 'Just now',
    };

    onUpdateStory(updatedStory);
    if (editingChapter?.index === chIdx) {
      setEditingChapter(null);
    }
    setDeleteConfirmIdx(null);
    onBanner(isIndo ? 'Bab berhasil dihapus.' : 'Chapter deleted successfully.');
  };

  const handleMoveChapter = (fromIdx: number, toIdx: number) => {
    if (toIdx < 0 || toIdx >= selectedBookForChapters.chapters.length) return;

    const list = [...selectedBookForChapters.chapters];
    const item = list.splice(fromIdx, 1)[0];
    list.splice(toIdx, 0, item);

    // Re-number
    const renumbered = list.map((ch, idx) => ({ ...ch, number: idx + 1 }));

    const updatedStory: Story = {
      ...selectedBookForChapters,
      chapters: renumbered,
      updatedAt: 'Just now',
    };

    onUpdateStory(updatedStory);
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-[#E8DFD0] pb-6">
        <div>
          <span className="text-[10px] uppercase tracking-[0.28em] text-[#8C7E78] block mb-1">
            EPISODIC NOVEL MANAGEMENT
          </span>
          <h1 className="font-serif text-3xl text-[#23201E] font-light">
            CHAPTERS
          </h1>
        </div>

        {/* Book Selector */}
        <div className="flex items-center gap-2">
          <span className="text-xs uppercase tracking-wider text-[#73665F]">Story:</span>
          <select
            value={selectedBookForChapters.id}
            onChange={(e) => {
              setActiveBookId(e.target.value);
              setEditingChapter(null);
              onSelectBookId?.(e.target.value);
            }}
            className="border border-[#D5C9B8] bg-white px-3 py-1.5 text-xs font-serif font-medium focus:outline-none"
          >
            {stories.map((s) => (
              <option key={s.id} value={s.id}>
                {s.title} ({s.chapters.length} chapters)
              </option>
            ))}
          </select>
        </div>
      </div>

      {panelError && (
        <div className="p-3 bg-red-50 border border-red-200 text-xs text-red-700 flex items-center justify-between">
          <span>{panelError}</span>
          <button type="button" onClick={() => setPanelError(null)} className="font-bold ml-3 cursor-pointer">✕</button>
        </div>
      )}

      {/* Book Info Card with Quick Cover Image Upload */}
      <div className="bg-white p-5 border border-[#E8DFD0] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="relative group shrink-0">
            <img
              src={selectedBookForChapters.coverImage}
              alt={selectedBookForChapters.title}
              className="w-14 h-20 object-cover border border-[#D5C9B8] shadow-xs"
            />
            {!isAdminReview && (
              <>
                <label
                  htmlFor="quickBookCoverUpload"
                  className="absolute inset-0 bg-black/60 text-white opacity-0 group-hover:opacity-100 flex flex-col items-center justify-center text-[10px] cursor-pointer transition-opacity"
                  title={isIndo ? 'Ganti Foto Sampul' : 'Change Cover Image'}
                >
                  <Upload className="w-4 h-4 mb-0.5" />
                  <span>{isIndo ? 'Ganti' : 'Change'}</span>
                </label>
                <input
                  type="file"
                  id="quickBookCoverUpload"
                  accept="image/*"
                  onChange={handleQuickCoverUpload}
                  className="hidden"
                />
              </>
            )}
          </div>
          <div>
            <h3 className="font-serif text-lg font-medium text-[#23201E]">
              {selectedBookForChapters.title}
            </h3>
            <p className="text-xs text-[#73665F]">
              By {selectedBookForChapters.author} · {selectedBookForChapters.chapters.length} {isIndo ? 'bab' : 'chapters'}
            </p>
            {!isAdminReview && (
              <div className="mt-2 flex items-center gap-3">
                <label
                  htmlFor="quickBookCoverUpload"
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs border border-[#D5C9B8] hover:border-[#8C3B45] text-[#23201E] hover:text-[#8C3B45] cursor-pointer font-medium bg-[#FAF7F2] transition-colors"
                >
                  <Upload className="w-3.5 h-3.5 text-[#8C3B45]" />
                  <span>{isIndo ? 'Unggah Foto Sampul' : 'Upload Cover Image'}</span>
                </label>
              </div>
            )}
          </div>
        </div>

        <button
          onClick={() => onPreviewStory(selectedBookForChapters)}
          className="px-3.5 py-2 border border-[#D5C9B8] hover:border-[#8C3B45] text-[#23201E] hover:text-[#8C3B45] text-xs uppercase tracking-wider font-semibold flex items-center gap-1.5 cursor-pointer bg-white"
        >
          <Eye className="w-3.5 h-3.5" />
          <span>{isIndo ? 'Pratinjau Cerita' : 'Preview Story'}</span>
        </button>
      </div>

      {/* Chapters List Table with Reordering, Editing, and Deletion */}
      <div className="bg-white border border-[#E8DFD0] shadow-xs">
        <div className="p-4 border-b border-[#E8DFD0] flex items-center justify-between">
          <div>
            <h4 className="font-serif text-base font-medium text-[#23201E]">
              {isIndo ? 'Daftar Bab Cerita' : 'Table of Chapters'}
            </h4>
            <span className="text-xs text-[#8C7E78]">
              {isAdminReview
                ? isIndo
                  ? 'Tinjau isi bab, lalu setujui, minta revisi, atau tolak bab yang diajukan'
                  : 'Inspect chapter content, then approve, request revisions, or reject submitted chapters'
                : isIndo
                ? 'Klik ikon Ubah untuk mengedit konten bab, atau ikon Sampah untuk menghapus bab'
                : 'Click Edit to update chapter details, or Trash to delete chapter'}
            </span>
          </div>
          <span className="text-xs text-[#8C7E78] font-mono">
            {selectedBookForChapters.chapters.length} {isIndo ? 'Bab' : 'Chapters'}
          </span>
        </div>

        <div className="divide-y divide-[#E8DFD0]">
          {selectedBookForChapters.chapters.map((ch, idx) => (
            <div key={idx} className="divide-y divide-[#E8DFD0]">
              <div
                className={`p-4 flex items-center justify-between gap-4 transition-colors ${
                  editingChapter?.index === idx || inspectingChapterIdx === idx ? 'bg-[#FAF7F2]' : 'hover:bg-[#FAF7F2]'
                }`}
              >
                <div className="flex items-center gap-3">
                  {/* Order buttons (Writer only) */}
                  {!isAdminReview && (
                    <div className="flex flex-col gap-1">
                      <button
                        disabled={idx === 0}
                        onClick={() => handleMoveChapter(idx, idx - 1)}
                        className="p-0.5 text-[#8C7E78] hover:text-[#23201E] disabled:opacity-20 cursor-pointer"
                        title="Move up"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        disabled={idx === selectedBookForChapters.chapters.length - 1}
                        onClick={() => handleMoveChapter(idx, idx + 1)}
                        className="p-0.5 text-[#8C7E78] hover:text-[#23201E] disabled:opacity-20 cursor-pointer"
                        title="Move down"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}

                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[10px] font-mono uppercase bg-[#F2ECE1] px-2 py-0.5 text-[#8C3B45] font-semibold">
                        Chapter {ch.number < 10 ? `0${ch.number}` : ch.number}
                      </span>
                      <span className="font-serif text-sm font-medium text-[#23201E]">
                        {ch.title}
                      </span>
                      {ch.reviewStatus && (
                        <span
                          className={`text-[9px] uppercase font-mono px-2 py-0.5 rounded-full font-semibold ${
                            ch.reviewStatus === 'approved'
                              ? 'bg-[#E0F3EA] text-[#1E3A2F]'
                              : ch.reviewStatus === 'revision_requested'
                              ? 'bg-[#FEF3C7] text-[#92400E]'
                              : ch.reviewStatus === 'rejected'
                              ? 'bg-red-100 text-red-700'
                              : 'bg-[#F2ECE1] text-[#73665F]'
                          }`}
                        >
                          {ch.reviewStatus === 'revision_requested' ? 'Revision Requested' : ch.reviewStatus}
                        </span>
                      )}
                    </div>
                    {ch.titleId && (
                      <span className="text-xs text-[#73665F] font-serif italic mt-0.5 block">
                        {ch.titleId}
                      </span>
                    )}
                    <p className="text-xs text-[#8C7E78] line-clamp-1 mt-1 font-light italic">
                      «{ch.paragraphs?.[0]}»
                    </p>
                    {ch.reviewNote && (
                      <p className="text-[11px] text-[#8C3B45] mt-1 font-medium">
                        {isIndo ? 'Catatan Admin:' : 'Admin Note:'} {ch.reviewNote}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-[11px] text-[#8C7E78] font-mono mr-1 hidden sm:inline">
                    {ch.readTime || '8 min'}
                  </span>
                  {isAdminReview ? (
                    <>
                      <button
                        type="button"
                        onClick={() => setInspectingChapterIdx(inspectingChapterIdx === idx ? null : idx)}
                        className={`p-1.5 transition-colors cursor-pointer rounded-xs border ${
                          inspectingChapterIdx === idx
                            ? 'bg-[#23201E] text-white border-[#23201E]'
                            : 'text-[#73665F] hover:text-[#23201E] border-[#D5C9B8]'
                        }`}
                        title={isIndo ? 'Baca Isi Bab' : 'Inspect Chapter'}
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onReviewChapter?.(selectedBookForChapters.id, idx, 'approved');
                          setReviewActionTarget(null);
                        }}
                        className="p-1.5 text-[#2C6E49] hover:bg-[#E0F3EA] transition-colors cursor-pointer rounded-xs border border-[#D5C9B8]"
                        title={isIndo ? 'Setujui Bab' : 'Approve Chapter'}
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setReviewActionTarget({ idx, decision: 'revision_requested' });
                          setReviewFeedbackNote(ch.reviewNote || '');
                        }}
                        className="p-1.5 text-[#92400E] hover:bg-[#FEF3C7] transition-colors cursor-pointer rounded-xs border border-[#D5C9B8]"
                        title={isIndo ? 'Minta Revisi Bab' : 'Request Chapter Revision'}
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setReviewActionTarget({ idx, decision: 'rejected' });
                          setReviewFeedbackNote(ch.reviewNote || '');
                        }}
                        className="p-1.5 text-red-600 hover:bg-red-50 transition-colors cursor-pointer rounded-xs border border-[#D5C9B8]"
                        title={isIndo ? 'Tolak Bab' : 'Reject Chapter'}
                      >
                        <XCircle className="w-3.5 h-3.5" />
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        onClick={() => {
                          if (editingChapter?.index === idx) {
                            setEditingChapter(null);
                          } else {
                            handleStartEditChapter(idx);
                          }
                        }}
                        className={`p-1.5 transition-colors cursor-pointer rounded-xs border ${
                          editingChapter?.index === idx
                            ? 'bg-[#8C3B45] text-white border-[#8C3B45]'
                            : 'text-[#73665F] hover:text-[#8C3B45] hover:bg-[#F2ECE1] border-[#D5C9B8]'
                        }`}
                        title={isIndo ? 'Ubah Bab' : 'Edit Chapter'}
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDeleteChapter(idx)}
                        className="p-1.5 text-[#73665F] hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer rounded-xs border border-[#D5C9B8]"
                        title={isIndo ? 'Hapus Bab' : 'Delete Chapter'}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </>
                  )}
                </div>
              </div>

              {/* Admin Chapter Content Inspector */}
              {isAdminReview && inspectingChapterIdx === idx && (
                <div className="p-5 bg-[#FAF7F2] border-t border-[#E8DFD0] space-y-3">
                  <div className="flex items-center justify-between border-b border-[#E8DFD0] pb-2">
                    <span className="text-xs uppercase tracking-wider font-semibold text-[#23201E]">
                      {ch.titleId || ch.title}
                    </span>
                    <button
                      type="button"
                      onClick={() => setInspectingChapterIdx(null)}
                      className="text-xs text-[#73665F] hover:text-[#23201E] cursor-pointer"
                    >
                      ✕ {isIndo ? 'Tutup' : 'Close'}
                    </button>
                  </div>
                  <div className="space-y-2.5 text-xs font-serif text-[#23201E] leading-relaxed max-h-64 overflow-y-auto bg-white p-4 border border-[#E8DFD0]">
                    {(isIndo && ch.paragraphsId?.length ? ch.paragraphsId : ch.paragraphs).map((p, pIdx) => (
                      <p key={pIdx}>{p}</p>
                    ))}
                  </div>
                </div>
              )}

              {/* Admin Chapter Revision / Rejection Feedback Form */}
              {isAdminReview && reviewActionTarget?.idx === idx && (
                <div className="p-4 bg-[#FAF7F2] border-t border-[#E8DFD0] space-y-3">
                  <label className="text-[10px] uppercase tracking-wider text-[#73665F] block font-semibold">
                    {reviewActionTarget.decision === 'revision_requested'
                      ? isIndo
                        ? 'Catatan Revisi untuk Penulis:'
                        : 'Revision Feedback for Writer:'
                      : isIndo
                      ? 'Alasan Penolakan:'
                      : 'Rejection Reason:'}
                  </label>
                  <textarea
                    rows={2}
                    value={reviewFeedbackNote}
                    onChange={(e) => setReviewFeedbackNote(e.target.value)}
                    placeholder={isIndo ? 'Tulis catatan tinjauan untuk penulis...' : 'Enter review feedback for writer...'}
                    className="w-full border border-[#D5C9B8] p-2.5 text-xs bg-white focus:outline-none focus:border-[#8C3B45]"
                  />
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setReviewActionTarget(null);
                        setReviewFeedbackNote('');
                      }}
                      className="px-3 py-1.5 border border-[#D5C9B8] text-xs text-[#73665F] cursor-pointer"
                    >
                      {isIndo ? 'Batal' : 'Cancel'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onReviewChapter?.(
                          selectedBookForChapters.id,
                          idx,
                          reviewActionTarget.decision,
                          reviewFeedbackNote.trim() || undefined
                        );
                        setReviewActionTarget(null);
                        setReviewFeedbackNote('');
                      }}
                      className={`px-4 py-1.5 text-white text-xs uppercase tracking-wider font-semibold cursor-pointer ${
                        reviewActionTarget.decision === 'rejected'
                          ? 'bg-red-600 hover:bg-red-700'
                          : 'bg-[#8C3B45] hover:bg-[#722F37]'
                      }`}
                    >
                      {reviewActionTarget.decision === 'rejected'
                        ? isIndo
                          ? 'Konfirmasi Penolakan'
                          : 'Confirm Rejection'
                        : isIndo
                        ? 'Kirim Permintaan Revisi'
                        : 'Send Revision Request'}
                    </button>
                  </div>
                </div>
              )}

              {/* Inline Chapter Editor (Writer mode) */}
              {!isAdminReview && editingChapter?.index === idx && (
                <div className="p-5 bg-[#FAF7F2] border-t border-[#E8DFD0] space-y-4 animate-in fade-in duration-200">
                  <div className="flex items-center justify-between border-b border-[#E8DFD0] pb-2">
                    <span className="text-xs uppercase tracking-wider font-semibold text-[#8C3B45] flex items-center gap-1.5">
                      <Edit3 className="w-3.5 h-3.5" />
                      {isIndo ? `Ubah Rincian Bab ${idx + 1}` : `Edit Details for Chapter ${idx + 1}`}
                    </span>
                    <button
                      type="button"
                      onClick={() => setEditingChapter(null)}
                      className="text-xs text-[#73665F] hover:text-[#23201E] cursor-pointer"
                    >
                      ✕ {isIndo ? 'Tutup' : 'Close'}
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="text-[10px] uppercase tracking-wider text-[#73665F] block mb-1 font-medium">
                        {isIndo ? 'Judul Bab (Inggris)' : 'Chapter Title (EN)'} *
                      </label>
                      <input
                        type="text"
                        value={editingChapter.title}
                        onChange={(e) => setEditingChapter({ ...editingChapter, title: e.target.value })}
                        className="w-full border border-[#D5C9B8] px-3 py-1.5 text-xs bg-white focus:outline-none focus:border-[#8C3B45]"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] uppercase tracking-wider text-[#73665F] block mb-1 font-medium">
                        {isIndo ? 'Judul Bab (Indonesia)' : 'Chapter Title (ID)'}
                      </label>
                      <input
                        type="text"
                        value={editingChapter.titleId}
                        onChange={(e) => setEditingChapter({ ...editingChapter, titleId: e.target.value })}
                        className="w-full border border-[#D5C9B8] px-3 py-1.5 text-xs bg-white focus:outline-none focus:border-[#8C3B45]"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] uppercase tracking-wider text-[#73665F] block mb-1 font-medium">
                        {isIndo ? 'Estimasi Waktu Baca' : 'Read Time'}
                      </label>
                      <input
                        type="text"
                        value={editingChapter.readTime}
                        onChange={(e) => setEditingChapter({ ...editingChapter, readTime: e.target.value })}
                        placeholder="cth. 8 min"
                        className="w-full border border-[#D5C9B8] px-3 py-1.5 text-xs bg-white focus:outline-none focus:border-[#8C3B45]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="text-[10px] uppercase tracking-wider text-[#73665F] block mb-1 font-medium">
                        {isIndo
                          ? 'Paragraf Bab (Inggris / EN) · Enter 2x'
                          : 'Chapter Paragraphs (English / EN) · Double Enter'}
                      </label>
                      <textarea
                        rows={5}
                        value={editingChapter.content}
                        onChange={(e) => setEditingChapter({ ...editingChapter, content: e.target.value })}
                        placeholder="Write English paragraphs (separate with double Enter)..."
                        className="w-full border border-[#D5C9B8] p-3 text-xs bg-white focus:outline-none focus:border-[#8C3B45] leading-relaxed font-serif"
                      />
                    </div>

                    <div>
                      <label className="text-[10px] uppercase tracking-wider text-[#73665F] block mb-1 font-medium">
                        {isIndo
                          ? 'Paragraf Bab (Indonesia / ID) · Enter 2x'
                          : 'Chapter Paragraphs (Indonesian / ID) · Double Enter'}
                      </label>
                      <textarea
                        rows={5}
                        value={editingChapter.contentId}
                        onChange={(e) => setEditingChapter({ ...editingChapter, contentId: e.target.value })}
                        placeholder="Tulis paragraf Bahasa Indonesia (pisahkan dengan Enter 2x)..."
                        className="w-full border border-[#D5C9B8] p-3 text-xs bg-white focus:outline-none focus:border-[#8C3B45] leading-relaxed font-serif"
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#E8DFD0]">
                    <button
                      type="button"
                      onClick={() => setEditingChapter(null)}
                      className="px-4 py-1.5 border border-[#D5C9B8] text-xs uppercase tracking-wider text-[#73665F] hover:text-[#23201E] cursor-pointer"
                    >
                      {isIndo ? 'Batal' : 'Cancel'}
                    </button>
                    <button
                      type="button"
                      onClick={handleSaveEditedChapter}
                      className="px-5 py-1.5 bg-[#8C3B45] hover:bg-[#722F37] text-white text-xs uppercase tracking-wider font-semibold flex items-center gap-1.5 cursor-pointer shadow-xs"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>{isIndo ? 'Simpan Perubahan Bab' : 'Save Chapter Changes'}</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Add Chapter Box (Writer mode) */}
      {!isAdminReview && (
        <div className="bg-white border border-[#E8DFD0] p-6 space-y-4">
          <h4 className="font-serif text-lg font-medium text-[#23201E]">
            Add Chapter {selectedBookForChapters.chapters.length + 1}
          </h4>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs uppercase tracking-wider text-[#73665F] block mb-1 font-medium">
                Chapter Title (English) *
              </label>
              <input
                type="text"
                value={newChapterTitle}
                onChange={(e) => setNewChapterTitle(e.target.value)}
                placeholder="e.g. Under the Acacia Blossoms"
                className="w-full border border-[#D5C9B8] px-3 py-2 text-xs focus:outline-none"
              />
            </div>
            <div>
              <label className="text-xs uppercase tracking-wider text-[#73665F] block mb-1 font-medium">
                Chapter Title (Indonesian)
              </label>
              <input
                type="text"
                value={newChapterTitleId}
                onChange={(e) => setNewChapterTitleId(e.target.value)}
                placeholder="cth. Di Bawah Bunga Akasia"
                className="w-full border border-[#D5C9B8] px-3 py-2 text-xs focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs uppercase tracking-wider text-[#73665F] block mb-1 font-medium">
                Paragraphs (English / EN) — Double Enter
              </label>
              <textarea
                rows={5}
                value={newChapterContent}
                onChange={(e) => setNewChapterContent(e.target.value)}
                placeholder="Write the English text for this chapter (separate paragraphs with double Enter)..."
                className="w-full border border-[#D5C9B8] p-3 text-xs focus:outline-none focus:border-[#8C3B45] leading-relaxed font-serif"
              />
            </div>
            <div>
              <label className="text-xs uppercase tracking-wider text-[#73665F] block mb-1 font-medium">
                Paragraphs (Indonesian / ID) — Enter 2x
              </label>
              <textarea
                rows={5}
                value={newChapterContentId}
                onChange={(e) => setNewChapterContentId(e.target.value)}
                placeholder="Tulis isi cerita Bahasa Indonesia untuk bab ini (pisahkan paragraf dengan Enter 2x)..."
                className="w-full border border-[#D5C9B8] p-3 text-xs focus:outline-none focus:border-[#8C3B45] leading-relaxed font-serif"
              />
            </div>
          </div>

          <div className="flex justify-end">
            <button
              onClick={handleAddChapterToSelectedBook}
              className="px-6 py-2.5 bg-[#23201E] hover:bg-[#38312D] text-white text-xs uppercase tracking-wider font-semibold flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Save Chapter to Book</span>
            </button>
          </div>
        </div>
      )}

      {deleteConfirmIdx !== null && selectedBookForChapters.chapters[deleteConfirmIdx] && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-red-200 w-full max-w-md shadow-2xl p-6 relative">
            <h3 className="font-serif text-xl font-medium text-[#8C3B45] mb-2">
              {isIndo ? 'Hapus Bab Cerita' : 'Delete Chapter'}
            </h3>
            <p className="text-xs text-[#73665F] leading-relaxed mb-6">
              {isIndo
                ? `Apakah Anda yakin ingin menghapus bab "${selectedBookForChapters.chapters[deleteConfirmIdx].titleId || selectedBookForChapters.chapters[deleteConfirmIdx].title}"?`
                : `Are you sure you want to delete chapter "${selectedBookForChapters.chapters[deleteConfirmIdx].title}"?`}
            </p>
            <div className="flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setDeleteConfirmIdx(null)}
                className="px-4 py-1.5 border border-[#D5C9B8] text-xs text-[#73665F] cursor-pointer"
              >
                {isIndo ? 'Batal' : 'Cancel'}
              </button>
              <button
                type="button"
                onClick={confirmDeleteChapter}
                className="px-4 py-1.5 bg-red-600 hover:bg-red-700 text-white text-xs uppercase tracking-wider font-semibold cursor-pointer"
              >
                {isIndo ? 'Hapus Bab' : 'Delete Chapter'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
