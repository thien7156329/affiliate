import React, { useEffect, useRef, useState } from 'react';

/**
 * "Quét QR thanh toán": scan a VietQR transfer code with the phone camera (or pick a photo / paste the code text),
 * read the bank, account, name, amount and message, check the code, then hand over to MoMo with one tap.
 * Nothing is paid from here: the user always confirms in MoMo (PIN / Face ID). History stays on this device only.
 *
 * QR reading uses the browser's own BarcodeDetector (Chrome on Android, recent desktop Chrome). Browsers without it
 * (Safari on iPhone) can still paste the code text; a QR library would be needed to read images there.
 */

type Parsed = {
  raw: string;
  valid: boolean; // CRC matches
  dynamic: boolean; // one-off code (usually with an amount) vs a reusable one
  bin?: string;
  bank?: string;
  account?: string;
  service?: string;
  amount?: number;
  name?: string;
  message?: string;
};

// Napas BIN → bank short name (the common ones; an unknown BIN is shown as is)
const BANKS: Record<string, string> = {
  '970436': 'Vietcombank', '970415': 'VietinBank', '970418': 'BIDV', '970405': 'Agribank', '970422': 'MB Bank',
  '970407': 'Techcombank', '970416': 'ACB', '970432': 'VPBank', '970423': 'TPBank', '970403': 'Sacombank',
  '970437': 'HDBank', '970441': 'VIB', '970443': 'SHB', '970426': 'MSB', '970431': 'Eximbank', '970448': 'OCB',
  '970454': 'Bản Việt', '970429': 'SCB', '970440': 'SeABank', '970425': 'ABBANK', '970409': 'Bắc Á',
  '970412': 'PVcomBank', '970427': 'VietABank', '970428': 'Nam Á', '970449': 'LPBank', '970438': 'BaoViet Bank',
};

/** EMVCo TLV: two-digit tag, two-digit length, value. */
const tlv = (s: string): Record<string, string> => {
  const out: Record<string, string> = {};
  let i = 0;
  while (i + 4 <= s.length) {
    const tag = s.slice(i, i + 2);
    const len = Number(s.slice(i + 2, i + 4));
    if (!Number.isFinite(len)) break;
    out[tag] = s.slice(i + 4, i + 4 + len);
    i += 4 + len;
  }
  return out;
};
/** CRC-16/CCITT-FALSE over the payload up to and including "6304". */
const crc16 = (s: string) => {
  let crc = 0xffff;
  for (let i = 0; i < s.length; i++) {
    crc ^= s.charCodeAt(i) << 8;
    for (let k = 0; k < 8; k++) crc = crc & 0x8000 ? ((crc << 1) ^ 0x1021) & 0xffff : (crc << 1) & 0xffff;
  }
  return crc.toString(16).toUpperCase().padStart(4, '0');
};

export const parseVietQr = (raw: string): Parsed | null => {
  const s = raw.trim();
  if (!/^0002\d\d/.test(s)) return null;
  const top = tlv(s);
  const crcAt = s.lastIndexOf('6304');
  const valid = crcAt > 0 && crc16(s.slice(0, crcAt + 4)) === s.slice(crcAt + 4, crcAt + 8).toUpperCase();
  const out: Parsed = { raw: s, valid, dynamic: top['01'] === '12' };
  // VietQR (Napas) account info lives in tag 38: 00 = GUID, 01 = beneficiary (00 BIN, 01 account), 02 = service
  const acct = top['38'] ? tlv(top['38']) : null;
  if (acct?.['01']) {
    const ben = tlv(acct['01']);
    out.bin = ben['00'];
    out.bank = ben['00'] ? BANKS[ben['00']] ?? `Ngân hàng BIN ${ben['00']}` : undefined;
    out.account = ben['01'];
    out.service = acct['02'] === 'QRIBFTTC' ? 'thẻ' : 'tài khoản';
  }
  if (top['54']) out.amount = Number(top['54']);
  if (top['59']) out.name = top['59'];
  if (top['62']) {
    const add = tlv(top['62']);
    out.message = add['08'] || add['05'] || undefined;
  }
  return out;
};

type HistoryItem = { at: string; bank?: string; account?: string; name?: string; amount?: number; message?: string };
const HKEY = 'payqr.history';
const loadHistory = (): HistoryItem[] => {
  try {
    return JSON.parse(localStorage.getItem(HKEY) || '[]');
  } catch {
    return [];
  }
};
const saveHistory = (h: HistoryItem[]) => {
  try {
    localStorage.setItem(HKEY, JSON.stringify(h.slice(0, 50)));
  } catch {
    /* private mode */
  }
};
const money = (n?: number) => (n ? `${n.toLocaleString('vi-VN')} đ` : 'Chưa có — tự nhập trong MoMo');
const isAndroid = () => /android/i.test(navigator.userAgent);
const isIOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent);

export const PayQrSection: React.FC = () => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [scanning, setScanning] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<Parsed | null>(null);
  const [paste, setPaste] = useState('');
  const [copied, setCopied] = useState('');
  const [history, setHistory] = useState<HistoryItem[]>(loadHistory);
  const hasDetector = typeof (window as any).BarcodeDetector !== 'undefined';

  const stop = () => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    setScanning(false);
  };
  useEffect(() => stop, []);

  const accept = (text: string) => {
    const p = parseVietQr(text);
    if (!p) {
      setError('Mã này không phải mã chuyển khoản VietQR.');
      return;
    }
    setError('');
    setResult(p);
  };

  const start = async () => {
    setError('');
    setResult(null);
    if (!hasDetector) {
      setError('Trình duyệt này chưa tự đọc được QR. Dùng Chrome trên Android, hoặc dán nội dung mã vào ô bên dưới.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setScanning(true);
      const detector = new (window as any).BarcodeDetector({ formats: ['qr_code'] });
      const loop = async () => {
        if (!streamRef.current || !videoRef.current) return;
        try {
          const codes = await detector.detect(videoRef.current);
          if (codes?.[0]?.rawValue) {
            stop();
            accept(codes[0].rawValue);
            return;
          }
        } catch {
          /* frame not ready */
        }
        requestAnimationFrame(loop);
      };
      requestAnimationFrame(loop);
    } catch (e: any) {
      setError(`Không mở được camera: ${e?.message || e}. Trang cần chạy HTTPS và được cho phép dùng camera.`);
      stop();
    }
  };

  const fromImage = async (file: File) => {
    setError('');
    if (!hasDetector) {
      setError('Trình duyệt này chưa đọc được QR từ ảnh. Dán nội dung mã vào ô bên dưới.');
      return;
    }
    try {
      const bmp = await createImageBitmap(file);
      const codes = await new (window as any).BarcodeDetector({ formats: ['qr_code'] }).detect(bmp);
      if (!codes?.[0]?.rawValue) setError('Không tìm thấy mã QR trong ảnh.');
      else accept(codes[0].rawValue);
    } catch (e: any) {
      setError(`Không đọc được ảnh: ${e?.message || e}`);
    }
  };

  const copy = async (label: string, text?: string | number) => {
    if (text === undefined || text === '') return;
    try {
      await navigator.clipboard.writeText(String(text));
      setCopied(label);
      setTimeout(() => setCopied(''), 1500);
    } catch {
      setCopied('');
    }
  };

  /** Hand over to MoMo: the account number goes to the clipboard first, then the app opens (user tap required). */
  const openMomo = async () => {
    if (!result) return;
    if (result.account) await copy('Số tài khoản', result.account);
    const h = [{ at: new Date().toISOString(), bank: result.bank, account: result.account, name: result.name, amount: result.amount, message: result.message }, ...history];
    setHistory(h);
    saveHistory(h);
    const url = isAndroid()
      ? 'intent://#Intent;scheme=momo;package=com.mservice.momotransfer;S.browser_fallback_url=https%3A%2F%2Fplay.google.com%2Fstore%2Fapps%2Fdetails%3Fid%3Dcom.mservice.momotransfer;end'
      : 'momo://';
    window.location.href = url;
  };

  const warnBig = (result?.amount ?? 0) >= 5_000_000;
  const seenBefore = !!result?.account && history.some((x) => x.account === result.account);

  return (
    <div style={{ maxWidth: 560, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div style={card}>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {!scanning ? (
            <button onClick={start} style={primary}>📷 Mở camera quét QR</button>
          ) : (
            <button onClick={stop} style={secondary}>⏹ Dừng quét</button>
          )}
          <label style={{ ...secondary, display: 'inline-flex', alignItems: 'center' }}>
            🖼 Chọn ảnh QR
            <input type="file" accept="image/*" style={{ display: 'none' }} onChange={(e) => e.target.files?.[0] && fromImage(e.target.files[0])} />
          </label>
        </div>
        <video ref={videoRef} playsInline muted style={{ width: '100%', borderRadius: 10, marginTop: 10, display: scanning ? 'block' : 'none', background: '#000' }} />
        {!hasDetector && (
          <div style={{ fontSize: 12, color: '#fbbf24', marginTop: 8 }}>
            {isIOS() ? 'Safari trên iPhone chưa tự đọc QR được.' : 'Trình duyệt này chưa tự đọc QR được.'} Dán nội dung mã (chuỗi bắt đầu bằng 0002…) vào ô dưới.
          </div>
        )}
        <div style={{ display: 'flex', gap: 6, marginTop: 10 }}>
          <input value={paste} onChange={(e) => setPaste(e.target.value)} placeholder="Hoặc dán nội dung mã QR (0002…)" style={input} />
          <button onClick={() => accept(paste)} disabled={!paste.trim()} style={secondary}>Đọc</button>
        </div>
        {error && <div style={{ color: '#f87171', fontSize: 12.5, marginTop: 8 }}>{error}</div>}
      </div>

      {result && (
        <div style={card}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
            <b style={{ color: '#e2e8f0' }}>Xác nhận chuyển tiền</b>
            <span style={{ fontSize: 11.5, color: result.valid ? '#4ade80' : '#f87171' }}>{result.valid ? '✔ Mã hợp lệ' : '⚠ Mã sai kiểm tra (CRC)'}</span>
          </div>
          <Row label="Ngân hàng" value={result.bank || '—'} />
          <Row label="Số tài khoản" value={result.account || '—'} onCopy={() => copy('Số tài khoản', result.account)} />
          <Row label="Người nhận" value={result.name || '(mã không ghi tên — MoMo sẽ hiện tên khi bạn nhập số TK)'} />
          <Row label="Số tiền" value={money(result.amount)} onCopy={result.amount ? () => copy('Số tiền', result.amount) : undefined} strong />
          <Row label="Nội dung" value={result.message || '—'} onCopy={result.message ? () => copy('Nội dung', result.message) : undefined} />
          {warnBig && <div style={warn}>⚠ Số tiền lớn — kiểm tra kỹ người nhận trước khi chuyển.</div>}
          {!result.valid && <div style={warn}>⚠ Mã có thể đã bị sửa. Chỉ chuyển nếu bạn chắc chắn về người nhận.</div>}
          {result.account && !seenBefore && <div style={{ ...warn, color: '#93c5fd', borderColor: '#1e3a8a', background: '#0b1a33' }}>ℹ Lần đầu chuyển tới tài khoản này.</div>}
          {copied && <div style={{ fontSize: 12, color: '#4ade80', marginTop: 6 }}>Đã sao chép {copied}</div>}
          <button onClick={openMomo} style={{ ...primary, width: '100%', marginTop: 12, background: '#a50064' }}>
            Mở MoMo để chuyển (đã sao chép số TK)
          </button>
          <div style={{ fontSize: 11.5, color: '#64748b', marginTop: 6 }}>
            Trong MoMo: chọn “Chuyển tiền → Tới ngân hàng”, dán số tài khoản, nhập số tiền và nội dung ở trên, rồi xác nhận bằng mật khẩu / Face ID.
            Hoặc dùng “Quét mã” trong MoMo để quét lại mã gốc.
          </div>
        </div>
      )}

      {history.length > 0 && (
        <div style={card}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
            <b style={{ color: '#e2e8f0', fontSize: 13 }}>Lịch sử trên máy này</b>
            <button
              onClick={() => {
                setHistory([]);
                saveHistory([]);
              }}
              style={{ ...secondary, padding: '2px 8px' }}
            >
              Xoá
            </button>
          </div>
          {history.map((h, k) => (
            <div key={k} style={{ fontSize: 12, color: '#cbd5e1', padding: '5px 0', borderBottom: '1px solid #1e293b' }}>
              {new Date(h.at).toLocaleString('vi-VN')} · {h.bank} {h.account} {h.name ? `· ${h.name}` : ''} · <b>{money(h.amount)}</b>
              {h.message ? ` · ${h.message}` : ''}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

const Row: React.FC<{ label: string; value: string; onCopy?: () => void; strong?: boolean }> = ({ label, value, onCopy, strong }) => (
  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, padding: '6px 0', borderBottom: '1px solid #1e293b' }}>
    <span style={{ fontSize: 12, color: '#94a3b8', flexShrink: 0 }}>{label}</span>
    <span style={{ fontSize: strong ? 15 : 13, fontWeight: strong ? 800 : 600, color: '#e2e8f0', textAlign: 'right', wordBreak: 'break-all' }}>
      {value}
      {onCopy && (
        <button onClick={onCopy} style={{ ...secondary, padding: '1px 7px', marginLeft: 6, fontSize: 11 }}>
          Chép
        </button>
      )}
    </span>
  </div>
);

const card: React.CSSProperties = { background: '#0f172a', border: '1px solid #1e293b', borderRadius: 12, padding: 14 };
const primary: React.CSSProperties = { background: '#2563eb', color: '#fff', border: 'none', borderRadius: 8, padding: '9px 14px', fontWeight: 700, cursor: 'pointer', fontSize: 13.5 };
const secondary: React.CSSProperties = { background: '#1e293b', color: '#e2e8f0', border: '1px solid #334155', borderRadius: 8, padding: '8px 12px', cursor: 'pointer', fontSize: 13 };
const input: React.CSSProperties = { flex: 1, background: '#020617', border: '1px solid #334155', borderRadius: 8, color: '#e2e8f0', padding: '8px 10px', fontSize: 13 };
const warn: React.CSSProperties = { marginTop: 8, fontSize: 12.5, color: '#fbbf24', background: '#2a1d05', border: '1px solid #713f12', borderRadius: 8, padding: '6px 9px' };
