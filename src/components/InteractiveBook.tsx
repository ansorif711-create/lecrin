import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Story } from '../types';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';

interface InteractiveBookProps {
  story: Story;
  onOpenStory?: () => void;
  isOpening?: boolean;
  className?: string;
  size?: 'normal' | 'compact' | 'hero';
  language?: 'en' | 'id';
  onSelectStory?: (storyId: string) => void;
  allStories?: Story[];
}

export const InteractiveBook: React.FC<InteractiveBookProps> = ({
  story,
  onOpenStory,
  isOpening = false,
  className = '',
  size = 'hero',
  language = 'id',
  onSelectStory,
  allStories = [],
}) => {
  const containerRef = useRef<HTMLDivElement>(null);

  // State: whether book is physically opened into two-page spread
  const [isOpen, setIsOpen] = useState(false);

  // Active spread index (0 to 2)
  const [currentSpread, setCurrentSpread] = useState(0);
  const [isPageFlipping, setIsPageFlipping] = useState(false);
  const [flipDirection, setFlipDirection] = useState<'next' | 'prev'>('next');

  // 3D Rotation angles (degrees) - Full 360 continuous rotation
  const [rotY, setRotY] = useState(-22);
  const [rotX, setRotX] = useState(6);
  const [isHovered, setIsHovered] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  // Physics & Inertia references
  const targetRotY = useRef(-22);
  const targetRotX = useRef(6);
  const currentRotY = useRef(-22);
  const currentRotX = useRef(6);
  const dragStart = useRef({ x: 0, y: 0, rotY: -22, rotX: 6, totalMove: 0 });
  const animFrameId = useRef<number | null>(null);

  // Dimensions
  const isCompact = size === 'compact';
  const bookWidth = isCompact ? 220 : 275;
  const bookHeight = isCompact ? 320 : 410;
  const bookThickness = isCompact ? 36 : 46;

  // Localized texts
  const displayTitle = language === 'id' && story.titleId ? story.titleId : story.title;
  const quoteExcerpt = language === 'id' && story.featuredQuoteId ? story.featuredQuoteId : story.featuredQuote;

  // Chapters & paragraphs
  const ch1 = story.chapters[0];
  const ch2 = story.chapters[1];

  const ch1Title = language === 'id' && ch1?.titleId ? ch1.titleId : ch1?.title || 'Chapter I';
  const ch1P = language === 'id' && ch1?.paragraphsId?.length ? ch1.paragraphsId : ch1?.paragraphs || [];

  const ch2Title = language === 'id' && ch2?.titleId ? ch2.titleId : ch2?.title || 'Chapter II';
  const ch2P = language === 'id' && ch2?.paragraphsId?.length ? ch2.paragraphsId : ch2?.paragraphs || [];

  // Multi-page spreads inside the 3D book
  const spreads = [
    // Spread 0: Title Page + Chapter 1 Opening
    {
      pageLNum: 'i',
      pageRNum: '1',
      left: (
        <div className="flex flex-col justify-between h-full overflow-hidden select-none">
          <div className="overflow-hidden">
            <div className="flex items-center justify-between text-[8px] uppercase tracking-[0.25em] text-[#8C7E78] mb-2 font-sans font-medium">
              <span>L’ÉCRIN ÉDITIONS</span>
              <span className="font-mono">NO. 304</span>
            </div>
            <div className="w-6 h-[1.5px] bg-[#B38E5A] mb-3" />
            <h3 className="font-serif text-xl sm:text-2xl font-light text-[#23201E] leading-snug mb-1 line-clamp-2">
              {displayTitle}
            </h3>
            <p className="text-[10px] uppercase tracking-[0.18em] text-[#73665F] mb-3 font-sans truncate">
              {story.author}
            </p>
            <div className="border-l-2 border-[#8C3B45] pl-2.5 py-1 mb-3 bg-[#8C3B45]/5">
              <blockquote className="font-serif italic text-[11px] leading-relaxed text-[#4A3D36] line-clamp-3">
                «{quoteExcerpt}»
              </blockquote>
            </div>
            <p className="text-[10px] text-[#73665F] font-light leading-relaxed line-clamp-3">
              {language === 'id' && story.descriptionId ? story.descriptionId : story.description}
            </p>
          </div>
          <div className="border-t border-[#DFD5C4] pt-1.5 text-[9px] text-[#A6998E] flex justify-between font-sans shrink-0">
            <span>Édition Première</span>
            <span>Paris · Lyon</span>
          </div>
        </div>
      ),
      right: (
        <div className="flex flex-col justify-between h-full overflow-hidden select-none">
          <div className="overflow-hidden">
            <div className="flex items-center justify-between text-[9px] tracking-widest uppercase text-[#8C7E78] border-b border-[#E5DCcc] pb-1.5 mb-2.5 font-sans">
              <span>{language === 'id' ? 'Bab I' : 'Chapter I'}</span>
              <span>{ch1?.readTime || '8 min'}</span>
            </div>
            <h4 className="font-serif text-base font-medium text-[#23201E] tracking-tight mb-2 truncate">
              {ch1Title}
            </h4>
            <p className="font-serif text-[11px] leading-relaxed text-[#362B28]/95 first-letter:text-3xl first-letter:font-serif first-letter:font-bold first-letter:float-left first-letter:mr-2 first-letter:leading-none first-letter:text-[#8C3B45] mb-2 line-clamp-4">
              {ch1P[0] || story.description}
            </p>
            {ch1P[1] && (
              <p className="font-serif text-[11px] leading-relaxed text-[#362B28]/90 line-clamp-4">
                {ch1P[1]}
              </p>
            )}
          </div>
          <div className="border-t border-[#DFD5C4] pt-1.5 text-[9px] text-[#8C7E78] flex items-center justify-between font-sans shrink-0">
            <span>Hal. 1</span>
            <span className="font-medium text-[#8C3B45] flex items-center gap-1">
              <span>{language === 'id' ? 'Balik Halaman' : 'Next Page'}</span>
              <span>→</span>
            </span>
          </div>
        </div>
      ),
    },
    // Spread 1: Chapter 1 Continuation
    {
      pageLNum: '2',
      pageRNum: '3',
      left: (
        <div className="flex flex-col justify-between h-full overflow-hidden select-none">
          <div className="overflow-hidden">
            <div className="flex items-center justify-between text-[9px] tracking-widest uppercase text-[#8C7E78] border-b border-[#E5DCcc] pb-1.5 mb-2.5 font-sans">
              <span className="truncate max-w-[110px]">{displayTitle}</span>
              <span>Hal. 2</span>
            </div>
            <p className="font-serif text-[11px] leading-relaxed text-[#362B28]/95 mb-2 line-clamp-4">
              {ch1P[2] || ch1P[0] || ''}
            </p>
            <p className="font-serif text-[11px] leading-relaxed text-[#362B28]/95 line-clamp-4">
              {ch1P[3] || ch1P[1] || ''}
            </p>
          </div>
          <div className="border-t border-[#DFD5C4] pt-1.5 text-[9px] text-[#A6998E] flex justify-between font-sans shrink-0">
            <span>{language === 'id' ? '← Sebelumnya' : '← Previous'}</span>
            <span>Hal. 2</span>
          </div>
        </div>
      ),
      right: (
        <div className="flex flex-col justify-between h-full overflow-hidden select-none">
          <div className="overflow-hidden">
            <div className="flex items-center justify-between text-[9px] tracking-widest uppercase text-[#8C7E78] border-b border-[#E5DCcc] pb-1.5 mb-2.5 font-sans">
              <span>{language === 'id' ? 'Bab I' : 'Chapter I'}</span>
              <span>Hal. 3</span>
            </div>
            <p className="font-serif text-[11px] leading-relaxed text-[#362B28]/95 mb-2 line-clamp-4">
              {ch1P[4] || ch1P[2] || ''}
            </p>
            <p className="font-serif text-[11px] leading-relaxed text-[#362B28]/95 line-clamp-4">
              {ch1P[5] || ch1P[3] || ''}
            </p>
          </div>
          <div className="border-t border-[#DFD5C4] pt-1.5 text-[9px] text-[#8C7E78] flex items-center justify-between font-sans shrink-0">
            <span>Hal. 3</span>
            <span className="font-medium text-[#8C3B45] flex items-center gap-1">
              <span>{language === 'id' ? 'Balik Halaman' : 'Next Page'}</span>
              <span>→</span>
            </span>
          </div>
        </div>
      ),
    },
    // Spread 2: Chapter 2
    {
      pageLNum: '4',
      pageRNum: '5',
      left: (
        <div className="flex flex-col justify-between h-full overflow-hidden select-none">
          <div className="overflow-hidden">
            <div className="flex items-center justify-between text-[9px] tracking-widest uppercase text-[#8C7E78] border-b border-[#E5DCcc] pb-1.5 mb-2.5 font-sans">
              <span className="truncate max-w-[110px]">{displayTitle}</span>
              <span>Hal. 4</span>
            </div>
            <h4 className="font-serif text-base font-medium text-[#23201E] tracking-tight mb-2 truncate">
              {ch2Title}
            </h4>
            <p className="font-serif text-[11px] leading-relaxed text-[#362B28]/95 first-letter:text-3xl first-letter:font-serif first-letter:font-bold first-letter:float-left first-letter:mr-2 first-letter:leading-none first-letter:text-[#8C3B45] mb-2 line-clamp-4">
              {ch2P[0] || ''}
            </p>
            <p className="font-serif text-[11px] leading-relaxed text-[#362B28]/95 line-clamp-4">
              {ch2P[1] || ''}
            </p>
          </div>
          <div className="border-t border-[#DFD5C4] pt-1.5 text-[9px] text-[#A6998E] flex justify-between font-sans shrink-0">
            <span>{language === 'id' ? '← Sebelumnya' : '← Previous'}</span>
            <span>Hal. 4</span>
          </div>
        </div>
      ),
      right: (
        <div className="flex flex-col justify-between h-full overflow-hidden select-none">
          <div className="overflow-hidden">
            <div className="flex items-center justify-between text-[9px] tracking-widest uppercase text-[#8C7E78] border-b border-[#E5DCcc] pb-1.5 mb-2.5 font-sans">
              <span>{language === 'id' ? 'Bab II' : 'Chapter II'}</span>
              <span>Hal. 5</span>
            </div>
            <p className="font-serif text-[11px] leading-relaxed text-[#362B28]/95 mb-2 line-clamp-4">
              {ch2P[2] || ''}
            </p>
            <p className="font-serif text-[11px] leading-relaxed text-[#362B28]/95 mb-2 line-clamp-3 italic text-[#4A3D36]">
              {ch2P[3] || ''}
            </p>
          </div>
          <div className="border-t border-[#DFD5C4] pt-1.5 text-[9px] text-[#8C7E78] flex items-center justify-between font-sans shrink-0">
            <span>Hal. 5</span>
            <span className="font-medium text-[#8C3B45]">
              {language === 'id' ? 'Tamat Bab' : 'End Chapter'}
            </span>
          </div>
        </div>
      ),
    },
  ];

  // Physics animation loop (Smooth 60 FPS)
  useEffect(() => {
    let lastRenderY = currentRotY.current;
    let lastRenderX = currentRotX.current;

    const updatePhysics = () => {
      const lerp = isDragging ? 0.28 : 0.09;
      const diffY = targetRotY.current - currentRotY.current;
      const diffX = targetRotX.current - currentRotX.current;

      currentRotY.current += diffY * lerp;
      currentRotX.current += diffX * lerp;

      if (
        Math.abs(currentRotY.current - lastRenderY) > 0.02 ||
        Math.abs(currentRotX.current - lastRenderX) > 0.02 ||
        isDragging
      ) {
        lastRenderY = currentRotY.current;
        lastRenderX = currentRotX.current;
        setRotY(currentRotY.current);
        setRotX(currentRotX.current);
      }

      animFrameId.current = requestAnimationFrame(updatePhysics);
    };

    animFrameId.current = requestAnimationFrame(updatePhysics);
    return () => {
      if (animFrameId.current) cancelAnimationFrame(animFrameId.current);
    };
  }, [isDragging]);

  // Sync opening state
  useEffect(() => {
    if (isOpening) {
      setIsOpen(true);
      targetRotY.current = 0;
      targetRotX.current = 0;
    }
  }, [isOpening]);

  // Adjust default angles based on isOpen
  useEffect(() => {
    if (isOpen) {
      targetRotY.current = 0;
      targetRotX.current = 2;
    } else {
      targetRotY.current = -22;
      targetRotX.current = 6;
      setCurrentSpread(0);
    }
  }, [isOpen]);

  // Mouse move subtle parallax
  const handleMouseMove = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      if (isDragging || isOpening) return;
      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;

      if (!isOpen) {
        targetRotX.current = 6 - y * 12;
      } else {
        targetRotY.current = x * 8;
        targetRotX.current = 2 - y * 5;
      }
    },
    [isDragging, isOpening, isOpen]
  );

  const handleMouseDown = (e: React.MouseEvent) => {
    if (isOpening) return;
    setIsDragging(true);
    dragStart.current = {
      x: e.clientX,
      y: e.clientY,
      rotY: targetRotY.current,
      rotX: targetRotX.current,
      totalMove: 0,
    };
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    if (isOpening) return;
    if (e.touches.length === 1) {
      setIsDragging(true);
      dragStart.current = {
        x: e.touches[0].clientX,
        y: e.touches[0].clientY,
        rotY: targetRotY.current,
        rotX: targetRotX.current,
        totalMove: 0,
      };
    }
  };

  // Dragging event listeners on window - FULL 360 DEGREE HORIZONTAL ROTATION!
  useEffect(() => {
    const handleGlobalMouseMove = (e: MouseEvent) => {
      if (!isDragging) return;
      const dx = e.clientX - dragStart.current.x;
      const dy = e.clientY - dragStart.current.y;
      dragStart.current.totalMove = Math.hypot(dx, dy);

      if (!isOpen) {
        // FULL 360 HORIZONTAL ROTATION! Seamless inspection of front, spine, back, and gilded edges
        targetRotY.current = dragStart.current.rotY + dx * 0.55;
        targetRotX.current = Math.max(-48, Math.min(48, dragStart.current.rotX - dy * 0.35));
      } else {
        targetRotY.current = Math.max(-14, Math.min(14, dragStart.current.rotY + dx * 0.14));
        targetRotX.current = Math.max(-8, Math.min(8, dragStart.current.rotX - dy * 0.1));
      }
    };

    const handleGlobalTouchMove = (e: TouchEvent) => {
      if (!isDragging || e.touches.length !== 1) return;
      const dx = e.touches[0].clientX - dragStart.current.x;
      const dy = e.touches[0].clientY - dragStart.current.y;
      dragStart.current.totalMove = Math.hypot(dx, dy);

      if (!isOpen) {
        targetRotY.current = dragStart.current.rotY + dx * 0.55;
        targetRotX.current = Math.max(-48, Math.min(48, dragStart.current.rotX - dy * 0.35));
      } else {
        targetRotY.current = Math.max(-14, Math.min(14, dragStart.current.rotY + dx * 0.14));
        targetRotX.current = Math.max(-8, Math.min(8, dragStart.current.rotX - dy * 0.1));
      }
    };

    const handleStopDrag = () => {
      if (isDragging) {
        setIsDragging(false);
      }
    };

    window.addEventListener('mousemove', handleGlobalMouseMove);
    window.addEventListener('mouseup', handleStopDrag);
    window.addEventListener('touchmove', handleGlobalTouchMove, { passive: true });
    window.addEventListener('touchend', handleStopDrag);

    return () => {
      window.removeEventListener('mousemove', handleGlobalMouseMove);
      window.removeEventListener('mouseup', handleStopDrag);
      window.removeEventListener('touchmove', handleGlobalTouchMove);
      window.removeEventListener('touchend', handleStopDrag);
    };
  }, [isDragging, isOpen]);

  const handleMouseLeave = () => {
    setIsHovered(false);
  };

  // Flip page handlers for open book
  const handleTurnNext = (e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    if (dragStart.current.totalMove > 8) return;
    if (currentSpread < spreads.length - 1 && !isPageFlipping) {
      setIsPageFlipping(true);
      setFlipDirection('next');
      setTimeout(() => {
        setCurrentSpread((s) => s + 1);
        setIsPageFlipping(false);
      }, 350);
    }
  };

  const handleTurnPrev = (e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    if (dragStart.current.totalMove > 8) return;
    if (currentSpread > 0 && !isPageFlipping) {
      setIsPageFlipping(true);
      setFlipDirection('prev');
      setTimeout(() => {
        setCurrentSpread((s) => s - 1);
        setIsPageFlipping(false);
      }, 350);
    }
  };

  // Click closed book to open only if user just clicked (not dragged)
  const handleBookClick = () => {
    if (dragStart.current.totalMove > 8) return;
    if (!isOpen) {
      setIsOpen(true);
    }
  };

  // Story switching arrows
  const currentStoryIdx = allStories.findIndex((s) => s.id === story.id);
  const hasMultipleStories = allStories.length > 1;

  const handlePrevStory = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!hasMultipleStories || !onSelectStory) return;
    const prevIdx = (currentStoryIdx - 1 + allStories.length) % allStories.length;
    onSelectStory(allStories[prevIdx].id);
    setCurrentSpread(0);
  };

  const handleNextStory = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!hasMultipleStories || !onSelectStory) return;
    const nextIdx = (currentStoryIdx + 1) % allStories.length;
    onSelectStory(allStories[nextIdx].id);
    setCurrentSpread(0);
  };

  const activeSpread = spreads[currentSpread] || spreads[0];

  return (
    <div className={`relative flex flex-col items-center justify-center select-none w-full max-w-[700px] mx-auto ${className}`}>
      {/* Sleek Floating Arrow Buttons for Switching 3D Books */}
      {hasMultipleStories && (
        <>
          <button
            onClick={handlePrevStory}
            aria-label="Previous 3D Story"
            className="absolute -left-2 sm:-left-6 top-1/2 -translate-y-1/2 z-40 w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-[#FAF7F2]/95 hover:bg-white text-[#362B28] border border-[#DCD3C5] hover:border-[#8C7E78] shadow-md flex items-center justify-center transition-all hover:scale-105 active:scale-95 cursor-pointer backdrop-blur-xs"
            title={language === 'id' ? 'Buku Sebelumnya' : 'Previous Story'}
          >
            <ChevronLeft className="w-5 h-5 text-[#4A3D36]" />
          </button>

          <button
            onClick={handleNextStory}
            aria-label="Next 3D Story"
            className="absolute -right-2 sm:-right-6 top-1/2 -translate-y-1/2 z-40 w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-[#FAF7F2]/95 hover:bg-white text-[#362B28] border border-[#DCD3C5] hover:border-[#8C7E78] shadow-md flex items-center justify-center transition-all hover:scale-105 active:scale-95 cursor-pointer backdrop-blur-xs"
            title={language === 'id' ? 'Buku Selanjutnya' : 'Next Story'}
          >
            <ChevronRight className="w-5 h-5 text-[#4A3D36]" />
          </button>
        </>
      )}

      {/* 3D Stage Container */}
      <div
        ref={containerRef}
        onMouseMove={handleMouseMove}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={handleMouseLeave}
        className="relative flex items-center justify-center w-full min-h-[460px]"
        style={{
          perspective: '1600px',
          cursor: isDragging ? 'grabbing' : isOpen ? 'default' : 'grab',
        }}
      >
        {/* Soft Ambient Ground Shadow (Dynamically skews with rotY) */}
        <div
          className="absolute -bottom-6 rounded-full pointer-events-none transition-all duration-300"
          style={{
            width: isOpen ? '92%' : `${bookWidth + 40}px`,
            maxWidth: isOpen ? '620px' : '320px',
            height: '42px',
            background:
              'radial-gradient(ellipse at center, rgba(30, 24, 20, 0.48) 0%, rgba(30, 24, 20, 0.16) 55%, transparent 75%)',
            transform: `translateZ(-${bookThickness + 15}px) rotateX(86deg) rotateZ(${
              rotY * 0.35
            }deg) scaleX(${isOpen ? 1.4 : 1.15})`,
            filter: 'blur(10px)',
          }}
        />

        {/* ============================================================== */}
        {/* STATE A: THE 3D BOOK IS OPEN (2-PAGE FLIPPABLE SPREAD)         */}
        {/* ============================================================== */}
        {isOpen ? (
          <div
            className="relative transform-style-3d transition-transform duration-300 ease-out"
            style={{
              width: `${Math.min(bookWidth * 2, 600)}px`,
              maxWidth: '92vw',
              height: `${bookHeight}px`,
              transform: `scale(${isHovered ? 1.01 : 1}) rotateX(${rotX}deg) rotateY(${rotY}deg)`,
              transformOrigin: 'center center',
            }}
            onMouseDown={handleMouseDown}
            onTouchStart={handleTouchStart}
          >
            {/* Hardcover Base Board */}
            <div
              className="absolute inset-0 rounded-[3px] bg-[#1E1917] border border-[#3E322C] shadow-2xl transform-style-3d pointer-events-none overflow-hidden"
              style={{
                transform: `translateZ(-${bookThickness / 2}px)`,
                boxShadow: '0 30px 60px -12px rgba(0,0,0,0.5)',
              }}
            />

            {/* Close Button */}
            <button
              onClick={(e) => {
                e.stopPropagation();
                setIsOpen(false);
              }}
              className="absolute -top-3.5 -right-3.5 z-40 w-8 h-8 rounded-full bg-[#FAF7F2] text-[#362B28] border border-[#DCD3C5] hover:border-[#8C7E78] shadow-md flex items-center justify-center transition-colors hover:bg-white cursor-pointer"
              title={language === 'id' ? 'Tutup buku' : 'Close book'}
            >
              <X className="w-4 h-4" />
            </button>

            {/* Left Page */}
            <div
              onClick={handleTurnPrev}
              className={`absolute top-2.5 bottom-2.5 left-2.5 antique-paper rounded-l-[2px] p-5 flex flex-col justify-between border-r border-[#E0D5C5] transform-style-3d transition-all overflow-hidden ${
                currentSpread > 0 ? 'cursor-pointer hover:bg-[#F2ECE1]' : ''
              } ${isPageFlipping && flipDirection === 'prev' ? 'opacity-85 translate-x-0.5' : 'opacity-100'}`}
              style={{
                width: 'calc(50% - 5px)',
                boxShadow: 'inset -18px 0 24px -8px rgba(45,38,33,0.14)',
              }}
              title={currentSpread > 0 ? (language === 'id' ? 'Halaman sebelumnya' : 'Previous page') : undefined}
            >
              {activeSpread.left}
            </div>

            {/* Centerfold Spine Shadow */}
            <div
              className="absolute top-2.5 bottom-2.5 left-1/2 -translate-x-1/2 w-6 pointer-events-none z-20"
              style={{
                background:
                  'linear-gradient(90deg, rgba(35,32,30,0.28) 0%, rgba(35,32,30,0.02) 50%, rgba(35,32,30,0.28) 100%)',
              }}
            />

            {/* Right Page */}
            <div
              onClick={handleTurnNext}
              className={`absolute top-2.5 bottom-2.5 right-2.5 antique-paper rounded-r-[2px] p-5 flex flex-col justify-between border-l border-[#E0D5C5] transform-style-3d transition-all cursor-pointer hover:bg-[#F2ECE1] overflow-hidden ${
                isPageFlipping && flipDirection === 'next' ? 'opacity-85 -translate-x-0.5' : 'opacity-100'
              }`}
              style={{
                width: 'calc(50% - 5px)',
                boxShadow: 'inset 18px 0 24px -8px rgba(45,38,33,0.14)',
              }}
              title={language === 'id' ? 'Membalik halaman berikutnya' : 'Turn next page'}
            >
              {activeSpread.right}
            </div>

            {/* Flipping Page Sheet Animation */}
            {isPageFlipping && (
              <div
                className="absolute top-2.5 bottom-2.5 w-1/2 antique-paper border border-[#E0D5C5] rounded-[1px] pointer-events-none z-30 transition-transform duration-350 ease-in-out overflow-hidden"
                style={{
                  left: flipDirection === 'next' ? '50%' : '0%',
                  transformOrigin: flipDirection === 'next' ? 'left center' : 'right center',
                  transform:
                    flipDirection === 'next'
                      ? 'rotateY(-140deg)'
                      : 'rotateY(140deg)',
                  boxShadow: '0 16px 32px rgba(0,0,0,0.22)',
                  opacity: 0.95,
                }}
              />
            )}
          </div>
        ) : (
          /* ============================================================== */
          /* STATE B: CLOSED 3D SOLID HARDCOVER BOOK (SOLID, NO GAPS)       */
          /* ============================================================== */
          <div
            onClick={handleBookClick}
            className="relative transform-style-3d transition-transform duration-200 ease-out cursor-pointer group"
            style={{
              width: `${bookWidth}px`,
              height: `${bookHeight}px`,
              transform: `scale(${isHovered ? 1.025 : 1}) rotateX(${rotX}deg) rotateY(${rotY}deg)`,
              transformOrigin: `center center -${bookThickness / 2}px`, // TRUE CENTER OF MASS PIVOT!
            }}
            onMouseDown={handleMouseDown}
            onTouchStart={handleTouchStart}
            title={
              language === 'id'
                ? 'Klik untuk membuka buku · Tarik untuk memutar 360°'
                : 'Click to open book · Drag to rotate 360°'
            }
          >
            {/* ============================================================== */}
            {/* 0. SOLID OPAQUE 3D INNER CORE (ELIMINATES ANY HOLLOW GAPS)     */}
            {/* ============================================================== */}
            <div
              className="absolute inset-0 bg-[#161210] pointer-events-none transform-style-3d border border-[#2B231F]"
              style={{
                transform: `translateZ(-${bookThickness / 2}px)`,
                boxShadow: 'inset 0 0 50px rgba(0,0,0,0.98)',
              }}
            />

            {/* ============================================================== */}
            {/* 1. FRONT HARDCOVER (Z = 0px)                                   */}
            {/* ============================================================== */}
            <div
              className="absolute inset-0 rounded-r-[3px] rounded-l-[1px] transform-style-3d overflow-hidden backface-hidden"
              style={{
                transform: 'translateZ(0px)',
                boxShadow:
                  '16px 24px 50px -10px rgba(28, 22, 19, 0.45), 0 0 0 1px rgba(255, 255, 255, 0.1) inset',
              }}
            >
              <div className="relative w-full h-full rounded-r-[3px] rounded-l-[1px] overflow-hidden bg-[#1E1917] border border-[#3E322C]">
                {/* Debossed French Hinge Channel */}
                <div
                  className="absolute top-0 bottom-0 left-[16px] w-[3px] z-30 pointer-events-none"
                  style={{
                    background:
                      'linear-gradient(90deg, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0.1) 40%, rgba(255,255,255,0.18) 70%, rgba(0,0,0,0.4) 100%)',
                    boxShadow: 'inset 0 0 1.5px rgba(0,0,0,0.6)',
                  }}
                />

                {/* Dynamic Specular Sheen (Moves realistically with angle) */}
                <div
                  className="absolute inset-0 z-20 pointer-events-none transition-opacity duration-300"
                  style={{
                    background: `linear-gradient(${115 + (rotY % 180) * 0.8}deg, rgba(255, 255, 255, 0.28) 0%, rgba(255, 255, 255, 0.03) 40%, rgba(0, 0, 0, 0.35) 100%)`,
                    mixBlendMode: 'overlay',
                  }}
                />

                {/* Cover Artwork Image */}
                <div className="absolute inset-0 z-0 overflow-hidden">
                  <img
                    src={story.coverImage}
                    alt={story.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-center filter contrast-[1.04] brightness-[0.97]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#1A1412]/95 via-[#1A1412]/50 to-[#1A1412]/30" />
                </div>

                {/* Editorial Cover Typography */}
                <div className="relative z-10 p-5 sm:p-6 h-full flex flex-col justify-between text-white overflow-hidden">
                  <div className="pl-3 overflow-hidden">
                    <span className="text-[8px] uppercase tracking-[0.28em] font-medium text-[#D8B4AF] block font-sans">
                      A L’ÉCRIN ORIGINAL
                    </span>
                    <span className="text-[9px] tracking-widest text-[#FAF7F2]/75 mt-0.5 block font-sans truncate">
                      {story.genre.split('·')[0]}
                    </span>
                  </div>

                  <div className="pl-3 pb-1 overflow-hidden">
                    <div className="w-7 h-[1.5px] bg-[#C5A880] mb-2.5 opacity-90" />

                    <h2
                      className="font-serif text-xl sm:text-2xl font-medium tracking-tight text-[#FAF7F2] leading-tight mb-1.5 line-clamp-2"
                      style={{
                        textShadow: '0 2px 10px rgba(0,0,0,0.85)',
                      }}
                    >
                      {displayTitle}
                    </h2>

                    <p className="text-[11px] uppercase tracking-[0.2em] text-[#FAF7F2]/90 font-sans font-light truncate">
                      {story.author}
                    </p>

                    <div className="mt-4 flex items-center justify-between border-t border-white/15 pt-2 text-[8px] tracking-[0.18em] text-[#FAF7F2]/60 uppercase font-sans">
                      <span>{language === 'id' ? 'Edisi Pertama' : 'First Edition'}</span>
                      <span className="text-[#C5A880] font-medium">L’ÉCRIN</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* ============================================================== */}
            {/* 2. BACK COVER (Z = -bookThickness, ROTATED 180° TO FACE BACK)  */}
            {/* ============================================================== */}
            <div
              className="absolute inset-0 rounded-l-[3px] rounded-r-[1px] bg-[#1E1917] border border-[#3E322C] transform-style-3d backface-hidden overflow-hidden"
              style={{
                transform: `translateZ(-${bookThickness}px) rotateY(180deg)`, // Solid back cover, perfectly aligned
                boxShadow: 'inset 0 0 50px rgba(0,0,0,0.8)',
              }}
            >
              {/* Luxury Cloth / Leather Background Texture */}
              <div
                className="absolute inset-0 opacity-15 pointer-events-none"
                style={{
                  backgroundImage:
                    'radial-gradient(rgba(197, 168, 128, 0.4) 1px, transparent 1px), radial-gradient(rgba(255, 255, 255, 0.2) 1px, transparent 1px)',
                  backgroundSize: '16px 16px',
                  backgroundPosition: '0 0, 8px 8px',
                }}
              />

              {/* Gold Framing Margin */}
              <div className="absolute inset-3 border border-[#C5A880]/30 rounded-xs pointer-events-none" />

              {/* Back Cover Content */}
              <div className="relative p-6 h-full flex flex-col justify-between text-[#DFD7CC] z-10">
                {/* Header */}
                <div className="text-center pt-2">
                  <span className="text-[9px] tracking-[0.3em] uppercase text-[#C5A880] font-serif font-bold block">
                    L’ÉCRIN ÉDITIONS
                  </span>
                  <span className="text-[8px] tracking-[0.2em] uppercase text-[#8C7E78] font-sans">
                    COLLECTION ROYALE · N° 304
                  </span>
                  <div className="w-10 h-[1px] bg-[#C5A880]/50 mx-auto mt-2" />
                </div>

                {/* Synopsis & Review Quote */}
                <div className="my-auto px-1 space-y-3">
                  <div className="border-l-2 border-[#8C3B45] pl-3 py-0.5">
                    <p className="font-serif italic text-xs leading-relaxed text-[#FAF7F2] line-clamp-3">
                      «{quoteExcerpt}»
                    </p>
                  </div>

                  <p className="text-[10px] text-[#C2B7AA] font-light leading-relaxed line-clamp-5">
                    {language === 'id' && story.descriptionId ? story.descriptionId : story.description}
                  </p>

                  <div className="text-center pt-1 text-[9px] text-[#C5A880] font-serif tracking-widest">
                    ★ ★ ★ ★ ★
                    <span className="text-[8px] text-[#8C7E78] block tracking-wider mt-0.5 font-sans">
                      {language === 'id' ? 'Pilihan Utama Kurator Sastra' : 'Featured Literary Selection'}
                    </span>
                  </div>
                </div>

                {/* Bottom Publisher Barcode, ISBN & Price */}
                <div className="border-t border-[#3E322C] pt-3 flex items-end justify-between text-[8px] text-[#A6998E] font-sans">
                  <div>
                    <span className="block text-[#C5A880] font-mono tracking-wider text-[9px]">
                      ISBN 978-2-90184-402
                    </span>
                    <span className="text-[7.5px] uppercase tracking-wider text-[#73665F]">
                      PARIS · LYON · JAKARTA
                    </span>
                  </div>

                  {/* Realistic Barcode Graphic */}
                  <div className="flex flex-col items-center bg-[#FAF7F2] px-2 py-1 rounded-[1px]">
                    <div className="flex items-center gap-[1.5px] h-5">
                      <div className="w-[1.5px] h-full bg-black" />
                      <div className="w-[1px] h-full bg-black" />
                      <div className="w-[2.5px] h-full bg-black" />
                      <div className="w-[1px] h-full bg-black" />
                      <div className="w-[3px] h-full bg-black" />
                      <div className="w-[1px] h-full bg-black" />
                      <div className="w-[2px] h-full bg-black" />
                      <div className="w-[1.5px] h-full bg-black" />
                      <div className="w-[3px] h-full bg-black" />
                      <div className="w-[1px] h-full bg-black" />
                      <div className="w-[2px] h-full bg-black" />
                    </div>
                    <span className="text-[6.5px] font-mono text-black font-semibold tracking-widest mt-0.5">
                      9 782901 844021
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* ============================================================== */}
            {/* 3. VISIBLE SPINE (LEFT VERTICAL EDGE, FULL THICKNESS)          */}
            {/* ============================================================== */}
            <div
              className="absolute top-0 bottom-0 left-0 transform-style-3d flex flex-col justify-between items-center py-7 text-[#FAF7F2] pointer-events-none overflow-hidden"
              style={{
                width: `${bookThickness}px`,
                transformOrigin: 'center center',
                transform: `translateX(-50%) translateZ(-${bookThickness / 2}px) rotateY(-90deg)`,
                backgroundColor: story.spineColor || '#201B19',
                backgroundImage:
                  'linear-gradient(90deg, rgba(0,0,0,0.6) 0%, rgba(255,255,255,0.18) 30%, rgba(0,0,0,0.2) 75%, rgba(0,0,0,0.7) 100%)',
                boxShadow: 'inset 0 0 16px rgba(0,0,0,0.85)',
              }}
            >
              {/* Raised Rib 1 */}
              <div className="w-full h-[3px] bg-black/60 border-t border-white/20 shadow-xs" />

              {/* Gold Publisher Seal */}
              <div
                className="text-[9px] uppercase tracking-[0.28em] text-[#C5A880] font-serif font-bold rotate-180"
                style={{
                  writingMode: 'vertical-rl',
                  textShadow: '0 1px 2px rgba(0,0,0,0.8)',
                }}
              >
                L’ÉCRIN
              </div>

              {/* Raised Rib 2 */}
              <div className="w-full h-[3px] bg-black/60 border-t border-white/20 shadow-xs" />

              {/* Gold Title Stamped on Spine */}
              <div
                className="font-serif tracking-widest text-[11px] uppercase text-[#F3E5C8] font-medium max-h-[180px] overflow-hidden truncate"
                style={{
                  writingMode: 'vertical-rl',
                  transform: 'rotate(180deg)',
                  letterSpacing: '0.18em',
                  textShadow: '0 1px 4px rgba(0,0,0,0.9), 0 0 8px rgba(197, 168, 128, 0.35)',
                }}
              >
                {displayTitle}
              </div>

              {/* Raised Rib 3 */}
              <div className="w-full h-[3px] bg-black/60 border-t border-white/20 shadow-xs" />

              {/* Author */}
              <div
                className="text-[8px] uppercase tracking-wider text-[#DFD7CC]/90 font-sans"
                style={{
                  writingMode: 'vertical-rl',
                  transform: 'rotate(180deg)',
                }}
              >
                {story.author}
              </div>

              {/* Raised Rib 4 */}
              <div className="w-full h-[3px] bg-black/60 border-t border-white/20 shadow-xs" />
            </div>

            {/* ============================================================== */}
            {/* 4. FORE-EDGE PAGE BLOCK (RIGHT EDGE, FULL THICKNESS)           */}
            {/* ============================================================== */}
            <div
              className="absolute top-0 bottom-0 transform-style-3d pointer-events-none"
              style={{
                left: `${bookWidth}px`,
                width: `${bookThickness}px`,
                height: `${bookHeight}px`,
                transformOrigin: 'center center',
                transform: `translateX(-50%) translateZ(-${bookThickness / 2}px) rotateY(90deg)`,
                background:
                  'repeating-linear-gradient(90deg, #F5EFE6 0px, #E5DCcc 1.5px, #D5C8B2 2.5px, #FDFBF7 4px)',
                boxShadow:
                  'inset -10px 0 20px rgba(45, 38, 33, 0.32), inset 6px 0 10px rgba(0,0,0,0.15)',
                borderRight: '1px solid #D5C8B2',
                borderLeft: '1px solid #C5B8A2',
              }}
            />

            {/* ============================================================== */}
            {/* 5. TOP PAGE BLOCK (TOP EDGE, FULL WIDTH & THICKNESS)           */}
            {/* ============================================================== */}
            <div
              className="absolute transform-style-3d pointer-events-none"
              style={{
                left: 0,
                top: 0,
                width: `${bookWidth}px`,
                height: `${bookThickness}px`,
                transformOrigin: 'center center',
                transform: `translateY(-50%) translateZ(-${bookThickness / 2}px) rotateX(90deg)`,
                background:
                  'repeating-linear-gradient(0deg, #F5EFE6 0px, #E5DCcc 1.5px, #D5C8B2 2.5px, #FDFBF7 3.5px)',
                boxShadow: 'inset 0 10px 20px rgba(45, 38, 33, 0.25)',
                borderTop: '1px solid #DFD5C4',
                borderBottom: '1px solid #C5B8A2',
              }}
            />

            {/* ============================================================== */}
            {/* 6. BOTTOM PAGE BLOCK & SILK RIBBON (BOTTOM EDGE, FULL SPAN)    */}
            {/* ============================================================== */}
            <div
              className="absolute transform-style-3d pointer-events-none"
              style={{
                left: 0,
                top: `${bookHeight}px`,
                width: `${bookWidth}px`,
                height: `${bookThickness}px`,
                transformOrigin: 'center center',
                transform: `translateY(-50%) translateZ(-${bookThickness / 2}px) rotateX(-90deg)`,
                background:
                  'repeating-linear-gradient(0deg, #F5EFE6 0px, #E5DCcc 1.5px, #D5C8B2 2.5px, #FDFBF7 3.5px)',
                boxShadow: 'inset 0 -10px 20px rgba(45, 38, 33, 0.32)',
                borderBottom: '1px solid #D8CEBE',
                borderTop: '1px solid #C5B8A2',
              }}
            >
              {/* Dangling Silk Bookmark Ribbon */}
              <div
                className="absolute left-1/3 w-3.5 h-12 shadow-md pointer-events-none"
                style={{
                  bottom: '-30px',
                  background: 'linear-gradient(135deg, #8C3B45 0%, #631B24 100%)',
                  clipPath: 'polygon(0 0, 100% 0, 100% 100%, 50% 82%, 0 100%)',
                  transform: 'rotate(4deg)',
                  boxShadow: '0 4px 10px rgba(0,0,0,0.3)',
                }}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
