import React, { useEffect, useMemo, useState } from 'react';

/**
 * Timeline under the video player: one block per narration line (width = how long it is spoken), coloured by scene.
 * Click a block to jump there; drag or shift-click to select a stretch; describe what is wrong and send it — the
 * Studio rewrites only those lines (and, if asked, redraws their backgrounds), then renders the video again.
 */
export type TimelineLine = { i: number; scene: string; text: string; start: number; end: number };
export type SegmentFix = { from: number; to: number; note: string; redrawBackground?: boolean; at?: string; status?: string };

const SCENE_COLORS: Record<string, string> = {
  hook: '#60a5fa',
  problem: '#818cf8',
  layer1: '#a78bfa',
  layer2: '#c084fc',
  hardest: '#e879f9',
  payoff: '#f472b6',
  share: '#94a3b8',
};
const QUICK = [
  'Sai nhân vật / thiếu người',
  'Hành động không khớp câu',
  'Tay chân, tư thế lỗi',
  'Trang phục, tóc sai',
  'Bối cảnh không đúng',
  'Đồ vật thừa / trùng (giường, bàn…)',
];
const fmt = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

export const SegmentTimeline: React.FC<{
  lines: TimelineLine[];
  fixes?: SegmentFix[];
  videoEl: HTMLMediaElement | null;
  busy?: boolean;
  /** Audio-only preview mode (before MP4 render): click a sentence to jump & play; hide video-fix form */
  voiceOnly?: boolean;
  onSubmit: (fix: { from: number; to: number; note: string; redrawBackground: boolean }) => Promise<void>;
}> = ({ lines, fixes = [], videoEl, busy, voiceOnly = false, onSubmit }) => {
  const [now, setNow] = useState(0);
  const [sel, setSel] = useState<[number, number] | null>(null);
  const [anchor, setAnchor] = useState<number | null>(null);
  const [dragging, setDragging] = useState(false);
  const [note, setNote] = useState('');
  const [redraw, setRedraw] = useState(false);
  const [sending, setSending] = useState(false);
  const [hover, setHover] = useState<number | null>(null);
  const total = useMemo(() => Math.max(1, ...lines.map((l) => l.end)), [lines]);

  useEffect(() => {
    if (!videoEl) return;
    const tick = () => setNow(videoEl.currentTime);
    videoEl.addEventListener('timeupdate', tick);
    return () => videoEl.removeEventListener('timeupdate', tick);
  }, [videoEl]);
  useEffect(() => {
    const up = () => setDragging(false);
    window.addEventListener('mouseup', up);
    return () => window.removeEventListener('mouseup', up);
  }, []);

  if (!lines.length) return null;
  const playing = lines.find((l) => now >= l.start && now < l.end + 0.4)?.i;
  const range = sel ? [Math.min(sel[0], sel[1]), Math.max(sel[0], sel[1])] : null;
  const inSel = (i: number) => !!range && i >= range[0] && i <= range[1];
  const fixedAt = (i: number) => fixes.find((f) => i >= Math.min(f.from, f.to) && i <= Math.max(f.from, f.to));

  const seek = (t: number) => {
    if (videoEl) {
      videoEl.currentTime = t;
      if (voiceOnly) {
        videoEl.play().catch(() => {});
      } else {
        videoEl.pause();
      }
    }
  };
  const down = (i: number, e: React.MouseEvent) => {
    if (voiceOnly) {
      seek(lines[i].start);
      return;
    }
    if (e.shiftKey && anchor !== null) {
      setSel([anchor, i]);
    } else {
      setAnchor(i);
      setSel([i, i]);
      setDragging(true);
    }
    seek(lines[i].start);
  };
  const enter = (i: number) => {
    if (dragging && anchor !== null) setSel([anchor, i]);
  };
  const playSel = () => {
    if (!videoEl || !range) return;
    const end = lines[range[1]].end;
    videoEl.currentTime = lines[range[0]].start;
    videoEl.play();
    const stop = () => {
      if (videoEl.currentTime >= end) {
        videoEl.pause();
        videoEl.removeEventListener('timeupdate', stop);
      }
    };
    videoEl.addEventListener('timeupdate', stop);
  };
  const send = async () => {
    if (!range || !note.trim()) return;
    setSending(true);
    try {
      await onSubmit({ from: range[0], to: range[1], note: note.trim(), redrawBackground: redraw });
      setNote('');
      setSel(null);
      setRedraw(false);
    } finally {
      setSending(false);
    }
  };

  // positions by time: every line sits where it is spoken, with a small gap between lines
  const pos = (t: number) => (t / total) * 100;
  const sceneBands = (() => {
    const out: { scene: string; from: number; to: number; n: number }[] = [];
    for (const l of lines) {
      const last = out[out.length - 1];
      if (last && last.scene === l.scene) last.to = l.end;
      else out.push({ scene: l.scene, from: l.start, to: l.end, n: out.length + 1 });
    }
    return out;
  })();
  const ticks = Array.from({ length: 6 }, (_, k) => (total * k) / 5);

  return (
    <div style={{ background: 'linear-gradient(180deg,#0f172a,#0b1220)', border: '1px solid #1e293b', borderRadius: '12px', padding: '12px 14px 10px', userSelect: 'none' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: '10px', gap: '8px', flexWrap: 'wrap' }}>
        <span style={{ fontSize: '12.5px', fontWeight: 700, color: '#e2e8f0' }}>Dòng thời gian từng câu</span>
        <span style={{ fontSize: '11px', color: '#64748b' }}>
          {voiceOnly ? 'Bấm vào bất kỳ câu nào để nhảy tới đúng giây đó và nghe thử' : 'Bấm để tua · kéo hoặc Shift+bấm để chọn đoạn lỗi'}
        </span>
      </div>

      {/* chapter bands */}
      <div style={{ position: 'relative', height: '16px', marginBottom: '4px' }}>
        {sceneBands.map((b) => (
          <div
            key={`${b.scene}-${b.from}`}
            style={{ position: 'absolute', left: `${pos(b.from)}%`, width: `${Math.max(0.5, pos(b.to) - pos(b.from))}%`, fontSize: '10px', color: '#64748b', overflow: 'hidden', whiteSpace: 'nowrap', borderLeft: '1px solid #1e293b', paddingLeft: '4px' }}
          >
            Phần {b.n}
          </div>
        ))}
      </div>

      {/* the track */}
      <div style={{ position: 'relative', height: '26px' }} onMouseLeave={() => setHover(null)}>
        <div style={{ position: 'absolute', inset: '5px 0', borderRadius: '8px', background: '#020617', boxShadow: 'inset 0 1px 2px rgba(0,0,0,.6)' }} />
        {lines.map((l) => {
          const c = SCENE_COLORS[l.scene] ?? '#64748b';
          const done = l.end <= now;
          const cur = playing === l.i;
          const f = fixedAt(l.i);
          return (
            <div
              key={l.i}
              onMouseDown={(e) => down(l.i, e)}
              onMouseEnter={() => {
                enter(l.i);
                setHover(l.i);
              }}
              style={{
                position: 'absolute',
                top: cur || hover === l.i ? '3px' : '7px',
                bottom: cur || hover === l.i ? '3px' : '7px',
                left: `calc(${pos(l.start)}% + 1px)`,
                width: `calc(${Math.max(0.3, pos(l.end) - pos(l.start))}% - 2px)`,
                minWidth: '3px',
                borderRadius: '4px',
                background: c,
                opacity: cur ? 1 : done ? 0.75 : 0.32,
                cursor: 'pointer',
                transition: 'top .15s, bottom .15s, opacity .2s',
                boxShadow: cur ? `0 0 10px ${c}` : undefined,
              }}
            >
              {f ? <span style={{ position: 'absolute', top: '-7px', left: '50%', width: 6, height: 6, marginLeft: -3, borderRadius: 3, background: f.status === 'done' ? '#22c55e' : f.status === 'error' ? '#ef4444' : '#f59e0b' }} /> : null}
            </div>
          );
        })}
        {/* chosen stretch */}
        {range && (
          <div
            style={{
              position: 'absolute',
              top: 0,
              bottom: 0,
              left: `${pos(lines[range[0]].start)}%`,
              width: `${Math.max(0.6, pos(lines[range[1]].end) - pos(lines[range[0]].start))}%`,
              border: '2px solid #fde047',
              borderRadius: '8px',
              background: 'rgba(253,224,71,.14)',
              pointerEvents: 'none',
            }}
          />
        )}
        {/* playhead */}
        <div style={{ position: 'absolute', top: '-2px', bottom: '-2px', width: '2px', marginLeft: '-1px', borderRadius: 1, background: '#f8fafc', left: `${Math.min(100, pos(now))}%`, pointerEvents: 'none', boxShadow: '0 0 6px rgba(255,255,255,.6)' }}>
          <div style={{ position: 'absolute', top: '-4px', left: '-4px', width: 10, height: 10, borderRadius: 5, background: '#f8fafc' }} />
        </div>
        {/* hover card */}
        {hover !== null && !dragging && (
          <div
            style={{
              position: 'absolute',
              bottom: '32px',
              left: `clamp(0px, calc(${pos(lines[hover].start)}% - 110px), calc(100% - 240px))`,
              width: '240px',
              background: '#111827',
              border: '1px solid #334155',
              borderRadius: '8px',
              padding: '7px 9px',
              fontSize: '11.5px',
              color: '#e2e8f0',
              boxShadow: '0 8px 24px rgba(0,0,0,.45)',
              pointerEvents: 'none',
              zIndex: 5,
            }}
          >
            <div style={{ color: '#94a3b8', fontSize: '10.5px', marginBottom: 2 }}>
              Câu {hover + 1} · {fmt(lines[hover].start)}
            </div>
            {lines[hover].text}
          </div>
        )}
      </div>
      {/* time ticks */}
      <div style={{ position: 'relative', height: '14px', marginTop: '2px' }}>
        {ticks.map((t, k) => (
          <span key={k} style={{ position: 'absolute', left: `${pos(t)}%`, transform: k === 0 ? 'none' : k === ticks.length - 1 ? 'translateX(-100%)' : 'translateX(-50%)', fontSize: '10px', color: '#475569' }}>
            {fmt(t)}
          </span>
        ))}
      </div>

      {/* pick A → B: mark while watching, or type the line numbers (hidden during voice-only preview) */}
      {!voiceOnly && (
      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '8px', flexWrap: 'wrap' }}>
        <button
          onClick={() => {
            const i = playing ?? lines.findIndex((l) => l.start >= now) ?? 0;
            const a2 = Math.max(0, i);
            setAnchor(a2);
            setSel(range ? [a2, Math.max(a2, range[1])] : [a2, a2]);
          }}
          style={btn('#1e293b', '#e2e8f0')}
          title="Đánh dấu câu đang phát là điểm bắt đầu"
        >
          ⤓ Đặt A tại đây
        </button>
        <button
          onClick={() => {
            const i = Math.max(0, playing ?? lines.findIndex((l) => l.start >= now));
            setSel(range ? [Math.min(range[0], i), Math.max(range[0], i)] : [i, i]);
          }}
          style={btn('#1e293b', '#e2e8f0')}
          title="Đánh dấu câu đang phát là điểm kết thúc"
        >
          ⤒ Đặt B tại đây
        </button>
        <span style={{ fontSize: '11.5px', color: '#64748b', marginLeft: '6px' }}>hoặc từ câu</span>
        <input
          type="number"
          min={1}
          max={lines.length}
          value={range ? range[0] + 1 : ''}
          onChange={(e) => {
            const v = Math.min(lines.length, Math.max(1, Number(e.target.value) || 1)) - 1;
            setSel([v, range ? Math.max(v, range[1]) : v]);
            seek(lines[v].start);
          }}
          style={numBox}
        />
        <span style={{ fontSize: '11.5px', color: '#64748b' }}>đến câu</span>
        <input
          type="number"
          min={1}
          max={lines.length}
          value={range ? range[1] + 1 : ''}
          onChange={(e) => {
            const v = Math.min(lines.length, Math.max(1, Number(e.target.value) || 1)) - 1;
            setSel([range ? Math.min(range[0], v) : v, v]);
          }}
          style={numBox}
        />
      </div>
      )}

      {/* the line being played */}
      {playing !== undefined && !range && (
        <div style={{ marginTop: '8px', fontSize: '12px', color: '#cbd5e1', background: '#020617', borderRadius: '8px', padding: '7px 10px', borderLeft: `3px solid ${SCENE_COLORS[lines[playing].scene] ?? '#64748b'}` }}>
          <span style={{ color: '#94a3b8' }}>Câu {playing + 1}</span> · {lines[playing].text}
        </div>
      )}

      {/* the chosen stretch + what to fix */}
      {range && (
        <div style={{ marginTop: '10px', borderTop: '1px solid #1e293b', paddingTop: '10px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
            <span style={{ fontSize: '12px', fontWeight: 700, color: '#fde047' }}>
              Đoạn lỗi: câu {range[0] + 1}{range[1] > range[0] ? `–${range[1] + 1}` : ''} ({fmt(lines[range[0]].start)} – {fmt(lines[range[1]].end)})
            </span>
            <span style={{ display: 'flex', gap: '6px' }}>
              <button onClick={playSel} style={btn('#1e293b', '#e2e8f0')}>▶ Xem lại đoạn</button>
              <button onClick={() => setSel(null)} style={btn('#1e293b', '#94a3b8')}>Bỏ chọn</button>
            </span>
          </div>
          <div style={{ maxHeight: '110px', overflowY: 'auto', fontSize: '12px', color: '#cbd5e1', background: '#020617', borderRadius: '6px', padding: '6px 8px' }}>
            {lines.slice(range[0], range[1] + 1).map((l) => (
              <div key={l.i} style={{ padding: '2px 0' }}>
                <b style={{ color: SCENE_COLORS[l.scene] ?? '#94a3b8' }}>{l.i + 1}.</b> {l.text}
              </div>
            ))}
          </div>
          <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
            {QUICK.map((q) => (
              <button key={q} onClick={() => setNote((n) => (n ? `${n}; ${q}` : q))} style={btn('#111827', '#a5b4fc')}>
                + {q}
              </button>
            ))}
          </div>
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Mô tả chỗ sai và muốn sửa thế nào, ví dụ: câu 12 bà phải đang ngồi ăn cơm dưới chiếu với cháu, không đứng"
            rows={3}
            style={{ width: '100%', background: '#020617', border: '1px solid #263248', borderRadius: '6px', color: '#e2e8f0', fontSize: '12.5px', padding: '8px', resize: 'vertical' }}
          />
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
            <label style={{ fontSize: '12px', color: '#cbd5e1', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
              <input type="checkbox" checked={redraw} onChange={(e) => setRedraw(e.target.checked)} />
              Vẽ lại ảnh nền cho đoạn này
            </label>
            <button
              onClick={send}
              disabled={!note.trim() || sending || busy}
              title={busy ? 'Video đang chạy, đợi xong rồi sửa' : undefined}
              style={{ ...btn('#16a34a', '#fff'), opacity: !note.trim() || sending || busy ? 0.5 : 1, fontWeight: 700 }}
            >
              {sending ? 'Đang gửi…' : '🛠 AI sửa đoạn này & render lại'}
            </button>
          </div>
        </div>
      )}

      {/* earlier requests */}
      {fixes.length > 0 && (
        <details style={{ marginTop: '8px' }}>
          <summary style={{ fontSize: '11.5px', color: '#94a3b8', cursor: 'pointer' }}>Lịch sử sửa ({fixes.length})</summary>
          {[...fixes].reverse().map((f, k) => (
            <div key={k} style={{ fontSize: '11.5px', color: '#cbd5e1', padding: '4px 0', borderBottom: '1px solid #1e293b' }}>
              {f.status === 'done' ? '✅' : f.status === 'error' ? '⚠️' : '⏳'} Câu {Math.min(f.from, f.to) + 1}–{Math.max(f.from, f.to) + 1}
              {f.redrawBackground ? ' (vẽ lại nền)' : ''}: {f.note}
            </div>
          ))}
        </details>
      )}
    </div>
  );
};

const numBox: React.CSSProperties = {
  width: '56px',
  background: '#020617',
  border: '1px solid #263248',
  borderRadius: '6px',
  color: '#e2e8f0',
  fontSize: '12px',
  padding: '3px 6px',
};

const btn = (bg: string, fg: string): React.CSSProperties => ({
  background: bg,
  color: fg,
  border: '1px solid #263248',
  borderRadius: '6px',
  padding: '4px 9px',
  fontSize: '11.5px',
  cursor: 'pointer',
});
