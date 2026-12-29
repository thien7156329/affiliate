import React, { useCallback, useEffect, useRef, useState } from 'react';
import { FastForward, Gauge, Maximize2, Minimize2, Pause, Play, Rewind, RotateCcw, RotateCw } from 'lucide-react';

const PLAYBACK_RATES = [1, 1.25, 1.5, 2, 0.75] as const;

export interface VideoSeekControlsProps {
  videoEl: HTMLMediaElement | null;
  /** Enable keyboard shortcuts (ArrowLeft / ArrowRight / Space / F) while modal is visible */
  active?: boolean;
  /** Set false on secondary overlay instances so keyboard events are never handled twice */
  enableKeyboard?: boolean;
  /** Container element to zoom fullscreen (keeps seek UI + HUD visible in fullscreen) */
  fullscreenTargetRef?: React.RefObject<HTMLElement | null>;
  /** Compact floating pill bar style for fullscreen overlay */
  variant?: 'bar' | 'overlay';
  /** Small jump in seconds (default 5s) */
  smallStep?: number;
  /** Big jump in seconds (auto: 30s when duration >= 180s, else 10s) */
  largeStep?: number;
  /** Optional callback to flash a HUD pill over the video */
  onSeekFeedback?: (label: string) => void;
}

const isEditableTarget = (target: EventTarget | null): boolean => {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return true;
  if (target.isContentEditable) return true;
  return Boolean(target.closest('[contenteditable="true"]'));
};

export const useIsElementFullscreen = (targetRef?: React.RefObject<HTMLElement | null>) => {
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    const sync = () => {
      const el = targetRef?.current ?? null;
      setIsFullscreen(Boolean(el && document.fullscreenElement === el));
    };
    sync();
    document.addEventListener('fullscreenchange', sync);
    return () => document.removeEventListener('fullscreenchange', sync);
  }, [targetRef]);

  const toggleFullscreen = useCallback(async () => {
    const el = targetRef?.current;
    if (!el) return;
    try {
      if (document.fullscreenElement === el) {
        await document.exitFullscreen();
      } else {
        if (document.fullscreenElement) await document.exitFullscreen();
        await el.requestFullscreen();
      }
    } catch {
      /* ignore browser fullscreen rejection */
    }
  }, [targetRef]);

  return { isFullscreen, toggleFullscreen };
};

export const useVideoSeekHud = () => {
  const [hud, setHud] = useState<string | null>(null);
  const timerRef = useRef<number | null>(null);

  const flashHud = useCallback((label: string) => {
    setHud(label);
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => {
      setHud(null);
      timerRef.current = null;
    }, 650);
  }, []);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  return { hud, flashHud };
};

export const VideoSeekHud: React.FC<{ label: string | null; isFullscreen?: boolean }> = ({ label, isFullscreen = false }) => {
  if (!label) return null;
  return (
    <div
      style={{
        position: 'absolute',
        top: isFullscreen ? '72px' : '14px',
        left: '50%',
        transform: 'translateX(-50%)',
        padding: isFullscreen ? '8px 18px' : '6px 14px',
        borderRadius: '999px',
        background: 'rgba(2, 6, 23, 0.85)',
        border: '1px solid rgba(56, 189, 248, 0.5)',
        color: '#f8fafc',
        fontSize: isFullscreen ? '15px' : '13px',
        fontWeight: 700,
        letterSpacing: '0.01em',
        boxShadow: '0 8px 24px rgba(0, 0, 0, 0.55)',
        pointerEvents: 'none',
        zIndex: 30,
        backdropFilter: 'blur(6px)',
        whiteSpace: 'nowrap',
      }}
    >
      {label}
    </div>
  );
};

export const VideoSeekControls: React.FC<VideoSeekControlsProps> = ({
  videoEl,
  active = true,
  enableKeyboard = true,
  fullscreenTargetRef,
  variant = 'bar',
  smallStep = 5,
  largeStep,
  onSeekFeedback,
}) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [duration, setDuration] = useState(0);
  const [rate, setRate] = useState(1);
  const { isFullscreen, toggleFullscreen } = useIsElementFullscreen(fullscreenTargetRef);

  useEffect(() => {
    if (!videoEl) {
      setIsPlaying(false);
      setDuration(0);
      setRate(1);
      return;
    }

    const sync = () => {
      setIsPlaying(!videoEl.paused && !videoEl.ended);
      if (Number.isFinite(videoEl.duration) && videoEl.duration > 0) {
        setDuration(videoEl.duration);
      }
      setRate(videoEl.playbackRate || 1);
    };

    sync();
    videoEl.addEventListener('play', sync);
    videoEl.addEventListener('pause', sync);
    videoEl.addEventListener('ended', sync);
    videoEl.addEventListener('loadedmetadata', sync);
    videoEl.addEventListener('durationchange', sync);
    videoEl.addEventListener('ratechange', sync);

    return () => {
      videoEl.removeEventListener('play', sync);
      videoEl.removeEventListener('pause', sync);
      videoEl.removeEventListener('ended', sync);
      videoEl.removeEventListener('loadedmetadata', sync);
      videoEl.removeEventListener('durationchange', sync);
      videoEl.removeEventListener('ratechange', sync);
    };
  }, [videoEl]);

  const effectiveLargeStep = largeStep ?? (duration >= 180 ? 30 : 10);

  const seekBy = useCallback(
    (delta: number) => {
      if (!videoEl) return;
      const maxDur = Number.isFinite(videoEl.duration) && videoEl.duration > 0 ? videoEl.duration : Infinity;
      const next = Math.max(0, Math.min(maxDur, (videoEl.currentTime || 0) + delta));
      videoEl.currentTime = next;
      const sign = delta > 0 ? '+' : '';
      onSeekFeedback?.(`${delta < 0 ? '⏪' : '⏩'} ${sign}${delta}s`);
    },
    [videoEl, onSeekFeedback],
  );

  const togglePlay = useCallback(() => {
    if (!videoEl) return;
    if (videoEl.paused || videoEl.ended) {
      videoEl.play().catch(() => {});
      onSeekFeedback?.('▶ Phát');
    } else {
      videoEl.pause();
      onSeekFeedback?.('⏸ Tạm dừng');
    }
  }, [videoEl, onSeekFeedback]);

  const cycleRate = useCallback(() => {
    if (!videoEl) return;
    const idx = PLAYBACK_RATES.indexOf(rate as (typeof PLAYBACK_RATES)[number]);
    const nextRate = PLAYBACK_RATES[(idx + 1) % PLAYBACK_RATES.length];
    videoEl.playbackRate = nextRate;
    setRate(nextRate);
    onSeekFeedback?.(`⚡ Tốc độ ${nextRate}x`);
  }, [videoEl, rate, onSeekFeedback]);

  useEffect(() => {
    if (!active || !enableKeyboard || !videoEl) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (isEditableTarget(e.target) || isEditableTarget(document.activeElement)) return;

      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        e.stopPropagation();
        seekBy(-(e.shiftKey ? effectiveLargeStep : smallStep));
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        e.stopPropagation();
        seekBy(e.shiftKey ? effectiveLargeStep : smallStep);
      } else if (e.key === ' ' || e.key === 'k' || e.key === 'K') {
        const tag = (e.target as HTMLElement | null)?.tagName;
        if (e.key === ' ' && (tag === 'BUTTON' || tag === 'A')) return;
        e.preventDefault();
        e.stopPropagation();
        togglePlay();
      } else if ((e.key === 'f' || e.key === 'F') && fullscreenTargetRef?.current) {
        e.preventDefault();
        e.stopPropagation();
        toggleFullscreen();
      }
    };

    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [active, enableKeyboard, videoEl, smallStep, effectiveLargeStep, seekBy, togglePlay, fullscreenTargetRef, toggleFullscreen]);

  if (!videoEl) return null;

  const isOverlay = variant === 'overlay';
  const btnStyle: React.CSSProperties = {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '4px',
    padding: isOverlay ? '7px 11px' : '6px 10px',
    borderRadius: '8px',
    border: isOverlay ? '1px solid rgba(148, 163, 184, 0.35)' : '1px solid #334155',
    background: isOverlay ? 'rgba(15, 23, 42, 0.85)' : '#1e293b',
    color: '#f1f5f9',
    fontSize: isOverlay ? '12px' : '11.5px',
    fontWeight: 700,
    cursor: 'pointer',
    lineHeight: 1,
    transition: 'background 0.15s, border-color 0.15s, transform 0.1s',
  };

  const primaryPlayStyle: React.CSSProperties = {
    ...btnStyle,
    padding: isOverlay ? '7px 14px' : '6px 12px',
    background: 'rgba(56, 189, 248, 0.22)',
    border: '1px solid rgba(56, 189, 248, 0.55)',
    color: '#7dd3fc',
  };

  const speedStyle: React.CSSProperties = {
    ...btnStyle,
    marginLeft: isOverlay ? undefined : 'auto',
    background: rate !== 1 ? 'rgba(250, 204, 21, 0.2)' : isOverlay ? 'rgba(15, 23, 42, 0.85)' : '#0f172a',
    border: rate !== 1 ? '1px solid rgba(250, 204, 21, 0.5)' : btnStyle.border,
    color: rate !== 1 ? '#fde047' : '#cbd5e1',
  };

  const fsStyle: React.CSSProperties = {
    ...btnStyle,
    background: isFullscreen ? 'rgba(239, 68, 68, 0.22)' : 'rgba(15, 23, 42, 0.9)',
    border: isFullscreen ? '1px solid rgba(248, 113, 113, 0.5)' : btnStyle.border,
    color: isFullscreen ? '#fecaca' : '#e2e8f0',
  };

  if (isOverlay) {
    return (
      <div
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '6px',
          flexWrap: 'wrap',
          justifyContent: 'center',
          padding: '8px 12px',
          borderRadius: '999px',
          background: 'rgba(2, 6, 23, 0.78)',
          border: '1px solid rgba(56, 189, 248, 0.35)',
          boxShadow: '0 10px 30px rgba(0, 0, 0, 0.6)',
          backdropFilter: 'blur(8px)',
          userSelect: 'none',
        }}
      >
        <button type="button" style={btnStyle} onClick={() => seekBy(-effectiveLargeStep)} title={`Tua lùi ${effectiveLargeStep}s (Shift + ←)`}>
          <Rewind size={14} />
          <span>-{effectiveLargeStep}s</span>
        </button>
        <button type="button" style={btnStyle} onClick={() => seekBy(-smallStep)} title={`Tua lùi ${smallStep}s (←)`}>
          <RotateCcw size={14} />
          <span>-{smallStep}s</span>
        </button>
        <button type="button" style={primaryPlayStyle} onClick={togglePlay} title={isPlaying ? 'Tạm dừng (Space)' : 'Phát (Space)'}>
          {isPlaying ? <Pause size={15} /> : <Play size={15} />}
        </button>
        <button type="button" style={btnStyle} onClick={() => seekBy(smallStep)} title={`Tua tới ${smallStep}s (→)`}>
          <span>+{smallStep}s</span>
          <RotateCw size={14} />
        </button>
        <button type="button" style={btnStyle} onClick={() => seekBy(effectiveLargeStep)} title={`Tua tới ${effectiveLargeStep}s (Shift + →)`}>
          <span>+{effectiveLargeStep}s</span>
          <FastForward size={14} />
        </button>
        <button type="button" style={speedStyle} onClick={cycleRate} title="Đổi tốc độ phát">
          <Gauge size={13} />
          <span>{rate}x</span>
        </button>
        {fullscreenTargetRef && (
          <button type="button" style={fsStyle} onClick={toggleFullscreen} title="Thoát toàn màn hình (F / Esc)">
            <Minimize2 size={14} />
            <span>Thoát</span>
          </button>
        )}
      </div>
    );
  }

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '6px',
        padding: '8px 10px',
        borderRadius: '10px',
        background: 'rgba(15, 23, 42, 0.85)',
        border: '1px solid #1e293b',
        userSelect: 'none',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
        <button
          type="button"
          style={btnStyle}
          onClick={() => seekBy(-effectiveLargeStep)}
          title={`Tua lùi ${effectiveLargeStep} giây (Shift + ←)`}
        >
          <Rewind size={14} />
          <span>-{effectiveLargeStep}s</span>
        </button>

        <button
          type="button"
          style={btnStyle}
          onClick={() => seekBy(-smallStep)}
          title={`Tua lùi ${smallStep} giây (←)`}
        >
          <RotateCcw size={14} />
          <span>-{smallStep}s</span>
        </button>

        <button
          type="button"
          style={primaryPlayStyle}
          onClick={togglePlay}
          title={isPlaying ? 'Tạm dừng (Space)' : 'Phát video (Space)'}
        >
          {isPlaying ? <Pause size={14} /> : <Play size={14} />}
        </button>

        <button
          type="button"
          style={btnStyle}
          onClick={() => seekBy(smallStep)}
          title={`Tua tới ${smallStep} giây (→)`}
        >
          <span>+{smallStep}s</span>
          <RotateCw size={14} />
        </button>

        <button
          type="button"
          style={btnStyle}
          onClick={() => seekBy(effectiveLargeStep)}
          title={`Tua tới ${effectiveLargeStep} giây (Shift + →)`}
        >
          <span>+{effectiveLargeStep}s</span>
          <FastForward size={14} />
        </button>

        <button
          type="button"
          style={speedStyle}
          onClick={cycleRate}
          title="Đổi tốc độ phát (1x → 1.25x → 1.5x → 2x → 0.75x)"
        >
          <Gauge size={13} />
          <span>{rate}x</span>
        </button>

        {fullscreenTargetRef && (
          <button
            type="button"
            style={fsStyle}
            onClick={toggleFullscreen}
            title={isFullscreen ? 'Thoát toàn màn hình (F)' : 'Phóng to toàn màn hình kèm thanh tua nhanh (F)'}
          >
            {isFullscreen ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
          </button>
        )}
      </div>

      <div style={{ fontSize: '10.5px', color: '#64748b', display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '6px' }}>
        <span>
          ⌨️ ← / → tua ±{smallStep}s · Shift+←/→ tua ±{effectiveLargeStep}s · Space phát/dừng
          {fullscreenTargetRef ? ' · F phóng to' : ''}
        </span>
      </div>
    </div>
  );
};

/**
 * Place inside the `fullscreenTargetRef` video container:
 * - Always renders the seek HUD pill (both normal & fullscreen)
 * - Renders a quick ⛶ zoom-full icon in normal mode (keeps custom controls alive inside fullscreen)
 * - In fullscreen, reveals a floating top seek icon bar on mouse move / seek and auto-hides after 2.5s idle
 */
export const FullscreenVideoOverlay: React.FC<{
  videoEl: HTMLMediaElement | null;
  containerRef: React.RefObject<HTMLElement | null>;
  hudLabel: string | null;
  onSeekFeedback: (label: string) => void;
  showCornerFullscreenBtn?: boolean;
}> = ({ videoEl, containerRef, hudLabel, onSeekFeedback, showCornerFullscreenBtn = true }) => {
  const { isFullscreen, toggleFullscreen } = useIsElementFullscreen(containerRef);
  const [showControls, setShowControls] = useState(true);
  const hoveringRef = useRef(false);
  const hideTimerRef = useRef<number | null>(null);

  const revealBriefly = useCallback(() => {
    setShowControls(true);
    if (hideTimerRef.current !== null) window.clearTimeout(hideTimerRef.current);
    hideTimerRef.current = window.setTimeout(() => {
      if (!hoveringRef.current) setShowControls(false);
    }, 2500);
  }, []);

  useEffect(() => {
    if (!isFullscreen) {
      setShowControls(true);
      if (hideTimerRef.current !== null) window.clearTimeout(hideTimerRef.current);
      return;
    }
    const el = containerRef.current;
    if (!el) return;
    revealBriefly();
    const onMove = () => revealBriefly();
    el.addEventListener('mousemove', onMove);
    el.addEventListener('touchstart', onMove, { passive: true });
    return () => {
      el.removeEventListener('mousemove', onMove);
      el.removeEventListener('touchstart', onMove);
      if (hideTimerRef.current !== null) window.clearTimeout(hideTimerRef.current);
    };
  }, [isFullscreen, containerRef, revealBriefly]);

  useEffect(() => {
    if (isFullscreen && hudLabel) revealBriefly();
  }, [isFullscreen, hudLabel, revealBriefly]);

  return (
    <>
      <VideoSeekHud label={hudLabel} isFullscreen={isFullscreen} />

      {!isFullscreen && showCornerFullscreenBtn && videoEl && (
        <button
          type="button"
          onClick={toggleFullscreen}
          title="Phóng to toàn màn hình (kèm tua nhanh ←/→ & nút tua) [Phím F]"
          style={{
            position: 'absolute',
            top: '10px',
            right: '10px',
            zIndex: 15,
            display: 'inline-flex',
            alignItems: 'center',
            gap: '4px',
            padding: '6px 9px',
            borderRadius: '8px',
            border: '1px solid rgba(148, 163, 184, 0.35)',
            background: 'rgba(2, 6, 23, 0.72)',
            color: '#f8fafc',
            fontSize: '11px',
            fontWeight: 700,
            cursor: 'pointer',
            backdropFilter: 'blur(4px)',
          }}
        >
          <Maximize2 size={13} />
          <span>Full</span>
        </button>
      )}

      {isFullscreen && videoEl && (
        <div
          onMouseEnter={() => {
            hoveringRef.current = true;
            setShowControls(true);
            if (hideTimerRef.current !== null) window.clearTimeout(hideTimerRef.current);
          }}
          onMouseLeave={() => {
            hoveringRef.current = false;
            revealBriefly();
          }}
          style={{
            position: 'absolute',
            top: '16px',
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 25,
            opacity: showControls ? 1 : 0,
            pointerEvents: showControls ? 'auto' : 'none',
            transition: 'opacity 0.2s ease',
            maxWidth: '94vw',
          }}
        >
          <VideoSeekControls
            videoEl={videoEl}
            active={false}
            enableKeyboard={false}
            fullscreenTargetRef={containerRef}
            variant="overlay"
            onSeekFeedback={onSeekFeedback}
          />
        </div>
      )}
    </>
  );
};
