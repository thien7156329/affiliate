import { useCallback, useEffect, useRef, useState } from 'react';
import { FullscreenVideoOverlay, VideoSeekControls, useIsElementFullscreen, useVideoSeekHud } from '../video/VideoSeekControls';

type Note = { id: string; from: number; to: number; text: string; status: 'new' | 'applied' | 'failed'; reply?: string; segment?: string };
type State = {
  notes: Note[];
  video: string | null;
  duration: number;
  lines: { start: number; end: number; text: string }[];
  running: boolean;
  ok: boolean | null;
  log: string[];
};

const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const COLORS = { new: '#facc15', applied: '#34d399', failed: '#f87171' };
const LABELS = { new: 'Chờ sửa', applied: 'Đã sửa', failed: 'Chưa sửa được' };
const btn = (color: string): React.CSSProperties => ({
  padding: '7px 12px',
  borderRadius: 8,
  border: `1px solid ${color}66`,
  background: `${color}1f`,
  color,
  fontSize: 12,
  fontWeight: 700,
  cursor: 'pointer',
});

/** Watch a long video, mark the ranges that are wrong (as many as needed), then fix only those and splice them back. */
export default function VideoFeedback({ id, title, onClose }: { id: string; title: string; onClose: () => void }) {
  const [data, setData] = useState<State | null>(null);
  const [error, setError] = useState('');
  const [now, setNow] = useState(0);
  const [from, setFrom] = useState<number | null>(null);
  const [to, setTo] = useState<number | null>(null);
  const [text, setText] = useState('');
  const videoRef = useRef<HTMLVideoElement>(null);
  const videoBoxRef = useRef<HTMLDivElement | null>(null);
  const [videoEl, setVideoEl] = useState<HTMLVideoElement | null>(null);
  const { isFullscreen: isFeedbackFullscreen, toggleFullscreen: toggleFeedbackFullscreen } = useIsElementFullscreen(videoBoxRef);
  const { hud: seekHud, flashHud: flashSeekHud } = useVideoSeekHud();
  const api = `/api/shorts-studio/feedback/${id}`;

  const call = useCallback(async (url: string, init?: RequestInit) => {
    const res = await fetch(url, init);
    const j = await res.json();
    if (!j.success) throw new Error(j.error || 'Lỗi máy chủ');
    return j;
  }, []);
  const load = useCallback(() => {
    call(api).then(setData).catch((e) => setError(e.message));
  }, [api, call]);

  useEffect(() => {
    load();
  }, [load]);
  useEffect(() => {
    if (!data?.running) return;
    const t = window.setInterval(load, 3000);
    return () => window.clearInterval(t);
  }, [data?.running, load]);

  const act = async (fn: () => Promise<unknown>) => {
    setError('');
    try {
      await fn();
      load();
    } catch (e) {
      setError((e as Error).message);
    }
  };
  const seek = (t: number) => {
    if (videoRef.current) videoRef.current.currentTime = t;
    setNow(t);
  };

  const start = from ?? now;
  const end = Math.max(start, to ?? start);
  const duration = data?.duration || 1;
  const spoken = data?.lines.filter((l, i) => {
    const next = data.lines[i + 1]?.start ?? duration;
    return next > start && l.start <= end;
  });
  const waiting = data?.notes.filter((n) => n.status !== 'applied').length ?? 0;

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 1000, background: 'rgba(1,4,9,0.85)', display: 'flex', justifyContent: 'center', alignItems: 'flex-start', overflowY: 'auto', padding: 20 }}>
      <div style={{ width: 'min(960px, 100%)', background: '#0d1117', border: '1px solid #30363d', borderRadius: 14, padding: 18, color: '#e6edf3' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, marginBottom: 12 }}>
          <strong style={{ fontSize: 15 }}>💬 Góp ý: {title}</strong>
          <button type="button" onClick={onClose} style={btn('#8b949e')}>Đóng</button>
        </div>
        {error && <div style={{ color: '#f87171', fontSize: 13, marginBottom: 8 }}>{error}</div>}
        {!data ? (
          <div style={{ fontSize: 13 }}>Đang tải…</div>
        ) : (
          <>
            {data.video ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <div
                  ref={videoBoxRef}
                  style={{
                    position: 'relative',
                    background: '#000',
                    borderRadius: isFeedbackFullscreen ? 0 : 10,
                    overflow: 'hidden',
                    width: '100%',
                    height: isFeedbackFullscreen ? '100vh' : undefined,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <FullscreenVideoOverlay
                    videoEl={videoEl}
                    containerRef={videoBoxRef}
                    hudLabel={seekHud}
                    onSeekFeedback={flashSeekHud}
                  />
                  <video
                    ref={(el) => {
                      videoRef.current = el;
                      setVideoEl(el);
                    }}
                    key={data.video}
                    controls
                    controlsList="nofullscreen"
                    onDoubleClick={toggleFeedbackFullscreen}
                    src={`/api/shorts-studio/file/${data.video}`}
                    onTimeUpdate={(e) => setNow(e.currentTarget.currentTime)}
                    style={{
                      width: '100%',
                      height: isFeedbackFullscreen ? '100%' : undefined,
                      maxHeight: isFeedbackFullscreen ? '100vh' : undefined,
                      objectFit: 'contain',
                      borderRadius: isFeedbackFullscreen ? 0 : 10,
                      background: '#000',
                      display: 'block',
                    }}
                  />
                </div>
                <VideoSeekControls
                  videoEl={videoEl}
                  active={Boolean(data.video)}
                  fullscreenTargetRef={videoBoxRef}
                  onSeekFeedback={flashSeekHud}
                />
              </div>
            ) : (
              <div style={{ fontSize: 13, color: '#8b949e' }}>Chưa có video đầy đủ. Vẫn ghi góp ý theo mốc thời gian được, mỗi đoạn sửa sẽ dựng thành file riêng.</div>
            )}

            {/* timeline: one mark per note, click to jump */}
            <div
              onClick={(e) => {
                const box = e.currentTarget.getBoundingClientRect();
                seek(((e.clientX - box.left) / box.width) * duration);
              }}
              style={{ position: 'relative', height: 16, background: '#21262d', borderRadius: 6, margin: '10px 0', cursor: 'pointer' }}
            >
              {data.notes.map((n) => (
                <div key={n.id} title={n.text} style={{ position: 'absolute', top: 0, bottom: 0, left: `${(n.from / duration) * 100}%`, width: `${Math.max(0.5, ((n.to - n.from) / duration) * 100)}%`, background: COLORS[n.status], borderRadius: 3 }} />
              ))}
              <div style={{ position: 'absolute', top: -3, bottom: -3, width: 2, left: `${(now / duration) * 100}%`, background: '#fff' }} />
            </div>

            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center', fontSize: 13 }}>
              <button type="button" style={btn('#38bdf8')} onClick={() => setFrom(now)}>⏮ Bắt đầu lỗi tại {clock(now)}</button>
              <button type="button" style={btn('#38bdf8')} onClick={() => setTo(now)}>⏭ Hết lỗi tại {clock(now)}</button>
              <span>Đoạn chọn: <strong>{clock(start)} → {clock(end)}</strong></span>
              {!data.video && (
                <input type="number" min={0} max={duration} placeholder="giây" onChange={(e) => seek(Number(e.target.value))} style={{ width: 80, background: '#161b22', color: '#e6edf3', border: '1px solid #30363d', borderRadius: 6, padding: 6 }} />
              )}
            </div>
            <div style={{ fontSize: 12, color: '#8b949e', margin: '6px 0', maxHeight: 54, overflowY: 'auto' }}>
              {spoken?.map((l) => l.text).join(' ')}
            </div>
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Sai chỗ nào, muốn thấy gì? VD: dì hét thì cả nhà phải chạy vào"
              rows={2}
              style={{ width: '100%', boxSizing: 'border-box', background: '#161b22', color: '#e6edf3', border: '1px solid #30363d', borderRadius: 8, padding: 8, fontSize: 13 }}
            />
            <div style={{ display: 'flex', gap: 8, margin: '8px 0 14px', flexWrap: 'wrap' }}>
              <button
                type="button"
                style={btn('#facc15')}
                disabled={!text.trim() || data.running}
                onClick={() =>
                  act(async () => {
                    await call(api, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ from: start, to: end, text }) });
                    setText('');
                    setFrom(null);
                    setTo(null);
                  })
                }
              >
                ➕ Thêm góp ý
              </button>
              <button type="button" style={btn('#34d399')} disabled={!waiting || data.running} onClick={() => act(() => call(`${api}/apply`, { method: 'POST' }))}>
                {data.running ? '⏳ Đang sửa…' : `🛠 Sửa ${waiting} đoạn đã góp ý`}
              </button>
            </div>

            {data.notes.map((n) => (
              <div key={n.id} style={{ border: '1px solid #21262d', borderLeft: `3px solid ${COLORS[n.status]}`, borderRadius: 8, padding: '8px 10px', marginBottom: 6, fontSize: 13 }}>
                <div style={{ display: 'flex', gap: 8, alignItems: 'baseline', flexWrap: 'wrap' }}>
                  <button type="button" onClick={() => seek(n.from)} style={btn('#38bdf8')}>{clock(n.from)} → {clock(n.to)}</button>
                  <span style={{ flex: 1 }}>{n.text}</span>
                  <span style={{ color: COLORS[n.status], fontSize: 11 }}>{LABELS[n.status]}</span>
                  {n.segment && <a href={`/api/shorts-studio/file/${n.segment}`} target="_blank" rel="noreferrer" style={{ color: '#38bdf8', fontSize: 12 }}>Xem đoạn mới</a>}
                  <button type="button" disabled={data.running} onClick={() => act(() => call(`${api}/${n.id}`, { method: 'DELETE' }))} style={btn('#f87171')}>Xóa</button>
                </div>
                {n.reply && <div style={{ color: '#8b949e', fontSize: 12, marginTop: 4 }}>{n.reply}</div>}
              </div>
            ))}

            {(data.running || data.log.length > 0) && (
              <pre style={{ background: '#010409', borderRadius: 8, padding: 10, fontSize: 11, whiteSpace: 'pre-wrap', maxHeight: 160, overflowY: 'auto' }}>{data.log.join('\n') || 'Đang bắt đầu…'}</pre>
            )}
            {data.ok === false && !data.running && <div style={{ color: '#f87171', fontSize: 13 }}>Lần sửa vừa rồi bị lỗi, xem dòng cuối ở khung trên.</div>}
          </>
        )}
      </div>
    </div>
  );
}
