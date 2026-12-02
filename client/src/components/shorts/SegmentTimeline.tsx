import React, { useEffect, useMemo, useState } from 'react';

/**
 * Timeline under the video player: one block per narration line (width = how long it is spoken), coloured by scene.
 * Click a block to jump there; drag or shift-click to select a stretch; describe what is wrong and send it — the
 * Studio rewrites only those lines (and, if asked, redraws their backgrounds), then renders the video again.
 */
export type TimelineLine = { i: number; scene: string; text: string; start: number; end: number };
export type SegmentFix = { from: number; to: number; note: string; redrawBackground?: boolean; at?: string; status?: string };

const SCENE_COLORS: Record<string, string> = {
  hook: '#38bdf8',
  problem: '#f59e0b',
  layer1: '#a78bfa',
  layer2: '#34d399',
  hardest: '#f87171',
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
  videoEl: HTMLVideoElement | null;
  busy?: boolean;
  onSubmit: (fix: { from: number; to: number; note: string; redrawBackground: boolean }) => Promise<void>;
}> = ({ lines, fixes = [], videoEl, busy, onSubmit }) => {
  const [now, setNow] = useState(0);
  const [sel, setSel] = useState<[number, number] | null>(null);
  const [anchor, setAnchor] = useState<number | null>(null);
  const [dragging, setDragging] = useState(false);
  const [note, setNote] = useState('');
  const [redraw, setRedraw] = useState(false);
  const [sending, setSending] = useState(false);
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
      videoEl.pause();
    }
  };
  const down = (i: number, e: React.MouseEvent) => {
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

  return (
    <div style={{ background: '#0f172a', border: '1px solid #1e293b', borderRadius: '10px', padding: '10px 12px', userSelect: 'none' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: '6px', gap: '8px', flexWrap: 'wrap' }}>
        <span style={{ fontSize: '12px', fontWeight: 700, color: '#e2e8f0' }}>🎬 Dòng thời gian từng câu</span>
        <span style={{ fontSize: '11px', color: '#64748b' }}>Bấm để tua • kéo hoặc Shift+bấm để chọn đoạn lỗi</span>
      </div>

      {/* the strip: one block per line */}
      <div style={{ position: 'relative', display: 'flex', height: '34px', borderRadius: '6px', overflow: 'hidden', background: '#020617' }}>
        {lines.map((l) => {
          const w = Math.max(0.4, ((l.end - l.start + 0.35) / (total + 0.35 * lines.length)) * 100);
          const c = SCENE_COLORS[l.scene] ?? '#64748b';
          const f = fixedAt(l.i);
          return (
            <div
              key={l.i}
              title={`Câu ${l.i + 1} • ${fmt(l.start)}\n${l.text}`}
              onMouseDown={(e) => down(l.i, e)}
              onMouseEnter={() => enter(l.i)}
              style={{
                width: `${w}%`,
                minWidth: '3px',
                borderRight: '1px solid #020617',
                background: inSel(l.i) ? '#fde047' : c,
                opacity: inSel(l.i) ? 1 : playing === l.i ? 1 : 0.55,
                cursor: 'pointer',
                position: 'relative',
                boxShadow: playing === l.i ? 'inset 0 -4px 0 #ffffff' : undefined,
              }}
            >
              {f ? <span style={{ position: 'absolute', top: 1, right: 1, fontSize: '9px' }}>{f.status === 'done' ? '✅' : f.status === 'error' ? '⚠️' : '⏳'}</span> : null}
            </div>
          );
        })}
        {/* playhead */}
        <div style={{ position: 'absolute', top: 0, bottom: 0, width: '2px', background: '#fff', left: `${Math.min(100, (now / total) * 100)}%`, pointerEvents: 'none' }} />
      </div>
      <div style={{ display: 'flex', gap: '10px', marginTop: '5px', flexWrap: 'wrap' }}>
        {Object.entries(SCENE_COLORS)
          .filter(([k]) => lines.some((l) => l.scene === k))
          .map(([k, c]) => (
            <span key={k} style={{ fontSize: '10px', color: '#94a3b8', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
              <span style={{ width: 8, height: 8, borderRadius: 2, background: c, display: 'inline-block' }} />
              {k}
            </span>
          ))}
      </div>

      {/* the line being played */}
      {playing !== undefined && !range && (
        <div style={{ marginTop: '8px', fontSize: '12px', color: '#cbd5e1' }}>
          <b style={{ color: '#38bdf8' }}>Câu {playing + 1}</b> · {lines[playing].text}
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

const btn = (bg: string, fg: string): React.CSSProperties => ({
  background: bg,
  color: fg,
  border: '1px solid #263248',
  borderRadius: '6px',
  padding: '4px 9px',
  fontSize: '11.5px',
  cursor: 'pointer',
});
