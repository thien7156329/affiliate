import React, { useState, useEffect } from 'react';
import { StoryboardCard } from './StoryboardCard';
import { useToast } from '../../context/ToastContext';
import { EpisodeDefinition } from '../../types';
import { ActiveAiModelsState, DEFAULT_AI_MODELS, fetchActiveAiModels } from '../../utils/aiModels';
import { compressImageFile } from '../../utils/imageCompressor';
import { parsePartNumbers } from '../../utils/partSelection';

interface StoryboardGridProps {
  productName: string;
  promptsObj: Record<string, string>;
  sceneImages: string[];
  sceneUrls: string[];
  drawingParts: boolean[];
  renderingParts: boolean[];
  pipelineStatusText: string;
  isPipelineRunning: boolean;
  episodes?: EpisodeDefinition[];
  batchFeedback?: string;
  onChangeBatchFeedback?: (val: string) => void;
  onBlurBatchFeedback?: (val: string) => void;
  isRevisingPrompts?: boolean;
  revisingStage?: 'ai1' | 'ai2' | 'done' | null;
  revisingElapsedSec?: number;
  revisingStatusText?: string;
  revisingTargetParts?: number[];
  onOpenPartEditor: (partNum: number, initialPrompt?: string, initialDialogue?: string) => void;
  onRedrawSingleImage: (partNum: number, refSource: number, notes?: string, promptOverride?: string, dialogueOverride?: string) => Promise<boolean | void>;
  onRenderSingleVideo: (partNum: number, promptOverride?: string, dialogueOverride?: string) => Promise<boolean | void>;
  /** These three answer true only when every chosen part was done */
  onBatchRevisePrompts: (selectedIndices: number[], feedback: string, attachedImg?: string, sharedSetting?: boolean) => Promise<boolean>;
  onBatchRenderImages: (selectedIndices: number[], refSource: number, feedback: string, followFirst?: boolean) => Promise<boolean>;
  onBatchRenderVideos: (selectedIndices: number[]) => Promise<boolean>;
  videoRenderMode?: 'browser' | 'google_flow' | string;
  onChangeVideoRenderMode?: (mode: 'browser' | 'google_flow') => void;
  flowModel?: 'veo-3.1-lite' | 'omni-flash';
  onChangeFlowModel?: (model: 'veo-3.1-lite' | 'omni-flash') => void;
  flowQuota?: {
    month: string;
    used: number;
    limit: number;
    remaining: number;
    percent: number;
    blocked: boolean;
    resetDate: string;
    accountBalance?: number | null;
    renderCount?: number;
  } | null;
  onRefreshFlowQuota?: () => void;
  includePrevFrame?: boolean | string;
  onChangeIncludePrevFrame?: (val: boolean | string) => void;
  autoReviewVideo?: boolean;
  onChangeAutoReviewVideo?: (val: boolean) => void;
  autoFixImage?: boolean;
  onChangeAutoFixImage?: (val: boolean) => void;
  refImagesMode?: string;
  onChangeRefImagesMode?: (mode: string) => void;
  visualStyle?: 'real' | '3d' | 'stickman';
  onChangeVisualStyle?: (mode: 'real' | '3d' | 'stickman') => void;
  onRunAllFlow: (feedback: string, refSource: number) => Promise<void>;
  onStopPipeline: () => void;
  onZoomImage: (partIndex: number) => void;
  onSavePartPrompt?: (partNum: number, prompt: string, dialogue: string) => Promise<boolean | void>;
  onRevisePartPrompt?: (partNum: number, feedback: string) => Promise<void>;
  expectedSceneCount?: number;
  aiModels?: ActiveAiModelsState;
}

export const StoryboardGrid: React.FC<StoryboardGridProps> = ({
  productName,
  promptsObj,
  sceneImages,
  sceneUrls,
  drawingParts,
  renderingParts,
  pipelineStatusText,
  isPipelineRunning,
  episodes = [],
  batchFeedback: batchFeedbackProp,
  onChangeBatchFeedback,
  onBlurBatchFeedback,
  isRevisingPrompts = false,
  revisingStage = null,
  revisingElapsedSec = 0,
  revisingStatusText = '',
  revisingTargetParts = [],
  videoRenderMode = 'browser',
  onChangeVideoRenderMode,
  flowModel = 'veo-3.1-lite',
  onChangeFlowModel,
  flowQuota = null,
  onRefreshFlowQuota,
  includePrevFrame = true,
  onChangeIncludePrevFrame,
  autoReviewVideo = false,
  onChangeAutoReviewVideo,
  autoFixImage = false,
  onChangeAutoFixImage,
  refImagesMode = 'all',
  onChangeRefImagesMode,
  visualStyle = 'real',
  onChangeVisualStyle,
  onOpenPartEditor,
  onRedrawSingleImage,
  onRenderSingleVideo,
  onBatchRevisePrompts,
  onBatchRenderImages,
  onBatchRenderVideos,
  onRunAllFlow,
  onStopPipeline,
  onZoomImage,
  onSavePartPrompt,
  onRevisePartPrompt,
  expectedSceneCount,
  aiModels: propAiModels,
}) => {
  const { showToast } = useToast();

  const promptKeys = Object.keys(promptsObj || {}).map(k => {
    const m = k.match(/^prompt(\d+)$/i);
    return m ? parseInt(m[1], 10) : 0;
  }).filter(n => n > 0);
  const maxPart = expectedSceneCount
    ? expectedSceneCount
    : (promptKeys.length > 0 ? Math.max(...promptKeys) : 8);
  const partNumbers = Array.from({ length: maxPart }, (_, i) => i + 1);

  const [selectedParts, setSelectedParts] = useState<boolean[]>(() => new Array(maxPart).fill(false));
  const [internalAiModels, setInternalAiModels] = useState<ActiveAiModelsState>(DEFAULT_AI_MODELS);
  const aiModels = propAiModels || internalAiModels;

  useEffect(() => {
    fetchActiveAiModels().then(setInternalAiModels);
  }, []);
  const [batchRefSource, setBatchRefSource] = useState<number>(-99);
  const [partNumbersText, setPartNumbersText] = useState('');
  const [sharedSetting, setSharedSetting] = useState(false);
  const [renderAfterRevise, setRenderAfterRevise] = useState(false);
  const [localBatchFeedback, setLocalBatchFeedback] = useState('');
  const [attachedImage, setAttachedImage] = useState<string | null>(null);
  const [flowVoiceRefName, setFlowVoiceRefName] = useState<string | null>(null);

  useEffect(() => {
    if (videoRenderMode !== 'google_flow' || flowModel !== 'omni-flash' || !productName?.trim()) return;
    fetch(`/api/flow/voice-ref?product_name=${encodeURIComponent(productName.trim())}`)
      .then((r) => r.json())
      .then((d) => setFlowVoiceRefName(d?.hasVoiceRef ? d.filename : null))
      .catch(() => {});
  }, [videoRenderMode, flowModel, productName]);

  const handleUploadFlowVoiceRef = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !productName?.trim()) return;
    const reader = new FileReader();
    reader.onload = async (ev) => {
      try {
        const res = await fetch('/api/flow/voice-ref', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            product_name: productName.trim(),
            filename: file.name,
            data_base64: String(ev.target?.result || ''),
          }),
        });
        const d = await res.json();
        if (d?.success) {
          setFlowVoiceRefName(d.filename);
          showToast(`🎙️ Đã lưu giọng mẫu (${file.name}) cho Google Flow Omni Flash!`);
        } else {
          showToast(`❌ Lỗi lưu giọng mẫu: ${d?.error || 'không rõ'}`);
        }
      } catch (err: any) {
        showToast(`❌ Lỗi upload giọng mẫu: ${err?.message || err}`);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleDeleteFlowVoiceRef = async () => {
    if (!productName?.trim()) return;
    try {
      await fetch(`/api/flow/voice-ref?product_name=${encodeURIComponent(productName.trim())}`, {
        method: 'DELETE',
      });
      setFlowVoiceRefName(null);
      showToast('🗑️ Đã gỡ giọng mẫu Google Flow.');
    } catch {}
  };

  useEffect(() => {
    setSelectedParts(prev => {
      if (prev.length !== maxPart) {
        const next = new Array(maxPart).fill(false);
        for (let i = 0; i < Math.min(prev.length, maxPart); i++) {
          next[i] = prev[i];
        }
        return next;
      }
      return prev;
    });
  }, [maxPart]);

  const batchFeedback = batchFeedbackProp !== undefined ? batchFeedbackProp : localBatchFeedback;
  const handleBatchFeedbackChange = (val: string) => {
    if (onChangeBatchFeedback) {
      onChangeBatchFeedback(val);
    } else {
      setLocalBatchFeedback(val);
    }
  };

  useEffect(() => {
    const handlePaste = async (e: ClipboardEvent) => {
      const items = e.clipboardData?.items;
      if (!items) return;
      for (let i = 0; i < items.length; i++) {
        if (items[i].type.indexOf('image') !== -1) {
          const blob = items[i].getAsFile();
          if (blob) {
            try {
              const { dataUrl } = await compressImageFile(blob, { maxWidth: 1280, maxHeight: 1280, quality: 0.8 });
              setAttachedImage(dataUrl);
              showToast('📎 Đã nén & dán ảnh minh họa lỗi từ Clipboard!');
            } catch {
              const reader = new FileReader();
              reader.onload = (event) => {
                const base64 = event.target?.result as string;
                setAttachedImage(base64);
                showToast('📎 Đã dán ảnh minh họa lỗi từ Clipboard!');
              };
              reader.readAsDataURL(blob);
            }
            break;
          }
        }
      }
    };
    window.addEventListener('paste', handlePaste);
    return () => window.removeEventListener('paste', handlePaste);
  }, [showToast]);

  const handleTogglePart = (partNum: number) => {
    const next = Array.from({ length: maxPart }, (_, i) => (i === partNum - 1 ? !selectedParts[i] : !!selectedParts[i]));
    setSelectedParts(next);
    setPartNumbersText(next.map((on, i) => (on ? i + 1 : 0)).filter(Boolean).join(' '));
  };

  const handleSelectAll = (select: boolean) => {
    setSelectedParts(new Array(maxPart).fill(select));
    setPartNumbersText(select ? `1-${maxPart}` : '');
  };

  const handlePartNumbersChange = (text: string) => {
    setPartNumbersText(text);
    const { parts } = parsePartNumbers(text, maxPart);
    setSelectedParts(Array.from({ length: maxPart }, (_, i) => parts.includes(i + 1)));
  };

  const handlePartNumbersBlur = () => {
    const { outOfRange } = parsePartNumbers(partNumbersText, maxPart);
    if (outOfRange.length) showToast(`⚠️ Truyện chỉ có ${maxPart} cảnh, bỏ qua số: ${outOfRange.slice(0, 6).join(', ')}`);
  };

  const getSelectedIndices = () => {
    return selectedParts
      .map((selected, idx) => (selected ? idx : -1))
      .filter((idx) => idx !== -1);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const { dataUrl } = await compressImageFile(file, { maxWidth: 1280, maxHeight: 1280, quality: 0.8 });
      setAttachedImage(dataUrl);
      showToast('📎 Đã nén & đính kèm ảnh minh họa lỗi!');
    } catch {
      const reader = new FileReader();
      reader.onload = (event) => {
        const base64 = event.target?.result as string;
        setAttachedImage(base64);
        showToast('📎 Đã đính kèm ảnh minh họa lỗi!');
      };
      reader.readAsDataURL(file);
    }
  };

  const triggerReviseClick = async () => {
    const indices = getSelectedIndices();
    if (indices.length === 0) {
      showToast('⚠️ Vui lòng tick chọn ít nhất 1 Part cần sửa (VD: Part 3, Part 6)!');
      return;
    }
    if (!batchFeedback.trim() && !attachedImage) {
      showToast('⚠️ Vui lòng nhập nội dung chỉ đạo/góp ý hoặc đính kèm ảnh để AI biết cần sửa những gì!');
      return;
    }
    const merged = sharedSetting && indices.length > 1;
    const revised = await onBatchRevisePrompts(indices, batchFeedback.trim(), attachedImage || undefined, merged);
    if (!revised || !renderAfterRevise) return;
    // A wrong or missing picture would only waste a video turn: stop there
    if (await onBatchRenderImages(indices, batchRefSource, batchFeedback.trim(), merged)) await onBatchRenderVideos(indices);
  };

  const triggerRenderImagesClick = () => {
    const indices = getSelectedIndices();
    if (indices.length === 0) {
      showToast('⚠️ Vui lòng tick chọn ít nhất 1 Part để vẽ lại ảnh!');
      return;
    }
    onBatchRenderImages(indices, batchRefSource, batchFeedback.trim(), sharedSetting && indices.length > 1);
  };

  const triggerRenderVideosClick = () => {
    const indices = getSelectedIndices();
    if (indices.length === 0) {
      showToast('⚠️ Vui lòng tick chọn ít nhất 1 Part để render video!');
      return;
    }
    onBatchRenderVideos(indices);
  };

  const formatTimer = (sec: number = 0) => {
    const m = Math.floor(sec / 60).toString().padStart(2, '0');
    const s = (sec % 60).toString().padStart(2, '0');
    return `${m}:${s}s`;
  };

  return (
    <div id="storyboardGridContainer" style={{ marginTop: '6px' }}>
      <div style={{ background: 'var(--bg2)', border: isRevisingPrompts ? '1px solid rgba(236,72,153,0.5)' : '1px solid rgba(139,92,246,0.35)', borderRadius: '10px', padding: '10px 12px', marginBottom: '10px', display: 'flex', flexDirection: 'column', gap: '8px', boxShadow: isRevisingPrompts ? '0 0 16px rgba(236,72,153,0.2)' : 'none', transition: 'all 0.3s ease' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '6px' }}>
          <div style={{ fontSize: '12px', fontWeight: 700, color: '#c084fc', display: 'flex', alignItems: 'center', gap: '5px' }}><span>🤖 Trợ Lý Sửa Part Theo Yêu Cầu (Chọn Part & Ra Lệnh)</span></div>
          <span id="storyboardStatusBadge" style={{ fontSize: '11px', color: isRevisingPrompts ? '#ec4899' : isPipelineRunning ? '#38bdf8' : '#10b981', background: isRevisingPrompts ? 'rgba(236,72,153,0.18)' : isPipelineRunning ? 'rgba(56,189,248,0.15)' : 'rgba(16,185,129,0.15)', border: isRevisingPrompts ? '1px solid rgba(236,72,153,0.4)' : '1px solid transparent', padding: '2px 8px', borderRadius: '10px', fontWeight: isRevisingPrompts ? 700 : 500, display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
            {isRevisingPrompts ? <><span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#ec4899', animation: 'livePulse 1s infinite', display: 'inline-block' }} /><span>🔄 AI Đang Sửa Kịch Bản • ⏱️ {formatTimer(revisingElapsedSec)}</span></> : (pipelineStatusText || 'Sẵn sàng')}
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap', fontSize: '11px' }}>
          <span style={{ color: 'var(--muted)', fontWeight: 600 }}>Chọn Part ({partNumbers.length} Cảnh):</span>
          {partNumbers.map((num) => <label key={num} style={{ display: 'inline-flex', alignItems: 'center', gap: '3px', cursor: 'pointer', background: 'var(--bg3)', padding: '3px 8px', borderRadius: '6px', border: '1px solid var(--border)' }}><input type="checkbox" className="part-select-chk" checked={selectedParts[num - 1] ?? false} onChange={() => handleTogglePart(num)} style={{ accentColor: '#8b5cf6' }} /><span>Part {num}</span></label>)}
          <button type="button" onClick={() => handleSelectAll(true)} style={{ background: 'transparent', border: '1px solid var(--border)', color: 'var(--muted)', borderRadius: '4px', padding: '2px 6px', fontSize: '10px', cursor: 'pointer' }}>Chọn tất cả</button>
          <button type="button" onClick={() => handleSelectAll(false)} style={{ background: 'transparent', border: '1px solid var(--border)', color: 'var(--muted)', borderRadius: '4px', padding: '2px 6px', fontSize: '10px', cursor: 'pointer' }}>Bỏ chọn</button>
          <input
            id="inputPartNumbers"
            type="text"
            value={partNumbersText}
            onChange={(e) => handlePartNumbersChange(e.target.value)}
            onBlur={handlePartNumbersBlur}
            placeholder="Gõ số cảnh: 1 4 6 hoặc 2-5"
            title="Gõ số cảnh cần sửa, app tự tick các Part tương ứng"
            style={{ width: '180px', background: 'var(--bg3)', border: '1px solid rgba(139,92,246,0.45)', color: 'var(--text)', padding: '4px 8px', borderRadius: '6px', fontSize: '11px', outline: 'none' }}
          />
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '14px', flexWrap: 'wrap', fontSize: '11px' }}>
          <label
            style={{ display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer', color: '#c4b5fd', fontWeight: 700 }}
            title="Bật khi chọn từ 2 Part: AI viết MỘT đoạn bối cảnh và mọi Part được chọn dùng y nguyên đoạn đó. Thoại giữ nguyên, các Part khác không đổi. Khi vẽ lại ảnh, các Part sau lấy ảnh của Part đầu tiên được chọn làm mẫu."
          >
            <input id="checkboxSharedSetting" type="checkbox" checked={sharedSetting} onChange={(e) => setSharedSetting(e.target.checked)} style={{ cursor: 'pointer' }} />
            🏠 Gộp chung 1 bối cảnh cho các Part đã chọn (giữ nguyên thoại)
          </label>
          <label
            style={{ display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer', color: '#f9a8d4', fontWeight: 700 }}
            title="Bật: sửa kịch bản xong thì vẽ lại ảnh rồi render lại video cho đúng các Part đã chọn, lần lượt từng Part. Ảnh lỗi thì dừng, không render video. Tốn lượt tạo ảnh và video."
          >
            <input id="checkboxRenderAfterRevise" type="checkbox" checked={renderAfterRevise} onChange={(e) => setRenderAfterRevise(e.target.checked)} style={{ cursor: 'pointer' }} />
            ▶️ Sửa xong vẽ lại ảnh + render video các Part này luôn
          </label>
        </div>

        <div style={{ display: 'flex', gap: '8px', flexDirection: 'column' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '6px', background: 'var(--bg3)', padding: '6px 10px', borderRadius: '6px', border: '1px solid var(--border)', fontSize: '11px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><span style={{ color: '#f472b6', fontWeight: 700 }}>🎯 Ảnh Mẫu Chuẩn Cho Bot:</span><select id="selectBatchRefSource" value={batchRefSource} onChange={(e) => setBatchRefSource(parseInt(e.target.value, 10))} style={{ background: 'var(--bg2)', border: '1px solid rgba(244,114,182,0.35)', color: 'var(--text)', padding: '3px 8px', borderRadius: '5px', fontSize: '11px', fontWeight: 600, outline: 'none', cursor: 'pointer' }}><option value={-99}>⚡ Tự động (Cảnh liền kề trước đó)</option><option value={-98}>🎯 Cố định Part 1 (Chống đổi mặt)</option><option value={-1}>🖼️ Ảnh Gốc Sản Phẩm</option>{partNumbers.map(n => <option key={n} value={n - 1}>🎬 Part {n} (Cảnh {n})</option>)}</select></div>
            <span style={{ color: 'var(--muted)', fontSize: '10.5px' }}>(Bot sẽ nhân bản 100% nhân vật từ Part mẫu đã chọn)</span>
          </div>
          <textarea id="inputPartReviseFeedback" rows={2} value={batchFeedback} onChange={(e) => handleBatchFeedbackChange(e.target.value)} onBlur={(e) => onBlurBatchFeedback?.(e.target.value)} placeholder="💬 Nhập yêu cầu chỉnh sửa / Note vẽ lại hoặc DÁN ẢNH (Ctrl+V)... (VD: Lấy mẫu nhân vật từ Part 2 để vẽ lại Part 1; cho nhảy múa vui nhộn và quay cận cảnh sản phẩm...)" style={{ width: '100%', padding: '7px 10px', background: 'var(--bg3)', border: '1px solid var(--border)', borderRadius: '6px', color: 'var(--text)', fontSize: '12px', outline: 'none', resize: 'vertical', minHeight: '42px', fontFamily: 'inherit', lineHeight: 1.4, boxSizing: 'border-box' }} />
          {attachedImage && <div style={{ background: 'rgba(124,58,237,0.1)', border: '1px dashed rgba(124,58,237,0.45)', borderRadius: '8px', padding: '6px 10px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}><div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0 }}><img src={attachedImage} alt="Attached preview" style={{ width: '40px', height: '40px', objectFit: 'cover', borderRadius: '6px', border: '1px solid rgba(255,255,255,0.25)', flexShrink: 0 }} /><div style={{ display: 'flex', flexDirection: 'column', minWidth: 0, overflow: 'hidden' }}><span style={{ fontSize: '11px', fontWeight: 700, color: '#c084fc', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>📸 Đã đính kèm ảnh minh họa lỗi cho AI</span><span style={{ fontSize: '10px', color: 'var(--muted)' }}>AI sẽ phân tích trực tiếp ảnh này</span></div></div><button type="button" onClick={() => setAttachedImage(null)} style={{ background: 'rgba(239,68,68,0.2)', border: '1px solid rgba(239,68,68,0.4)', color: '#f87171', padding: '3px 8px', borderRadius: '6px', fontSize: '11px', cursor: 'pointer', fontWeight: 700, flexShrink: 0 }}>&times; Xóa</button></div>}
          <div style={{ display: 'flex', justifyContent: 'flex-start' }}><label style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: '10.5px', color: '#a78bfa', cursor: 'pointer', background: 'rgba(124,58,237,0.12)', padding: '4px 8px', borderRadius: '5px', border: '1px solid rgba(124,58,237,0.3)', fontWeight: 600 }} title="Bấm để chọn file ảnh hoặc nhấn Ctrl+V / Cmd+V vào ô trên"><span>📎 Dán (Ctrl+V) / Chọn Ảnh Minh Họa Lỗi</span><input type="file" accept="image/*" style={{ display: 'none' }} onChange={handleFileUpload} /></label></div>
        </div>

        {/* 🎬 3 Mode Dropdowns: Chế độ Nhân vật (Real vs 3D), Frame từ step trước & Hình gốc tham chiếu */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px', background: 'rgba(59, 130, 246, 0.08)', border: '1px solid rgba(59, 130, 246, 0.3)', padding: '7px 12px', borderRadius: '8px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px', flexWrap: 'wrap' }}>
            {/* Mode 0: Chế độ Render Hình & Video (Người/Động vật thật vs Hoạt hình 3D) */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span style={{ color: '#34d399', fontWeight: 700, fontSize: '11px' }}>🎭 Mode Nhân vật:</span>
              <select
                id="selectVisualStyle"
                value={visualStyle}
                onChange={(e) => onChangeVisualStyle?.(e.target.value as 'real' | '3d')}
                style={{
                  background: visualStyle === 'real' ? 'rgba(16, 185, 129, 0.16)' : 'rgba(139, 92, 246, 0.16)',
                  border: visualStyle === 'real' ? '1px solid rgba(16, 185, 129, 0.55)' : '1px solid rgba(139, 92, 246, 0.55)',
                  color: visualStyle === 'real' ? '#34d399' : '#c4b5fd',
                  padding: '4px 8px',
                  borderRadius: '5px',
                  fontSize: '11px',
                  fontWeight: 700,
                  outline: 'none',
                  cursor: 'pointer',
                }}
                title="Chọn chế độ render hình & video: Người và động vật thật (Real Live-Action - Mặc định) hoặc Hoạt hình 3D"
              >
                <option value="real">🧑🐾 Người & Động vật thật (Real - Mặc định)</option>
                <option value="3d">🎬 Hoạt hình 3D (Cinematic 3D)</option>
              </select>
            </div>

            {/* Mode 1: Frame từ step trước */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span style={{ color: '#60a5fa', fontWeight: 700, fontSize: '11px' }}>🔗 Frame step trước:</span>
              <select
                id="selectIncludePrevFrame"
                value={typeof includePrevFrame === 'string' ? includePrevFrame : (includePrevFrame ? 'yes' : 'no')}
                onChange={(e) => {
                  const v = e.target.value;
                  onChangeIncludePrevFrame?.(v === 'yes' ? true : v === 'no' ? false : v);
                }}
                style={{ background: 'var(--bg2)', border: '1px solid rgba(96, 165, 250, 0.45)', color: 'var(--text)', padding: '4px 8px', borderRadius: '5px', fontSize: '11px', fontWeight: 600, outline: 'none', cursor: 'pointer' }}
                title="Chọn hình/frame trích từ video của các phân cảnh trước để nối chuyển động liền mạch"
              >
                <option value="yes">✓ Tự động: lấy step trước nếu có chung nhân vật</option>
                <option value="no">✕ Không lấy hình từ step trước (Độc lập)</option>
                <option value="all_prev">📚 Lấy hình từ video TẤT CẢ các phân cảnh trước</option>
                <optgroup label="── Chọn hình từ Video của từng phân cảnh ──">
                  {partNumbers.map((n) => (
                    <option key={`grid_vf_${n}`} value={`part_${n}`}>
                      🎬 Lấy hình từ Video Part {n} {sceneUrls[n - 1] ? '✓ (Đã có video)' : ''}
                    </option>
                  ))}
                </optgroup>
              </select>
            </div>

            {/* Mode: AI tự kiểm tra ảnh storyboard / video, sai hoặc lỗi thì tự sửa và gọi lại */}
            <label
              style={{ display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer', color: '#fbbf24', fontWeight: 700, fontSize: '11px' }}
              title="Bật: vẽ xong mỗi ảnh, AI so với prompt và ảnh mẫu nhân vật. Mất nhân vật, sai mặt/áo, dư người, sai kiểu vẽ... hoặc lỗi upload/timeout thì tự sửa và vẽ lại, tối đa 2 lần; vẫn lỗi thì giữ bản ít lỗi nhất. Mỗi lần vẽ lại tốn 1 lượt tạo ảnh Gemini."
            >
              <input
                id="checkboxAutoFixImage"
                type="checkbox"
                checked={!!autoFixImage}
                onChange={(e) => onChangeAutoFixImage?.(e.target.checked)}
                style={{ cursor: 'pointer' }}
              />
              🎨 AI tự kiểm tra ẢNH (sai/lỗi thì tự sửa & vẽ lại)
            </label>
            <label
              style={{ display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer', color: '#34d399', fontWeight: 700, fontSize: '11px' }}
              title="Bật: render xong mỗi Part, AI xem các khung hình và so với prompt. Mất nhân vật, sai áo, đi lùi, quay lưng, sai tỷ lệ, méo hình... thì AI sửa prompt và render lại, tối đa 2 lần. Lỗi kỹ thuật trước khi gửi (upload thiếu ảnh...) thì tự gọi lại 1 lần. Mỗi lần render lại tốn 1 lượt video Gemini hoặc credits Google Flow."
            >
              <input
                id="checkboxAutoReviewVideo"
                type="checkbox"
                checked={!!autoReviewVideo}
                onChange={(e) => onChangeAutoReviewVideo?.(e.target.checked)}
                style={{ cursor: 'pointer' }}
              />
              🔍 AI tự kiểm tra VIDEO (sai/lỗi thì tự sửa & render lại)
            </label>

            {/* Mode 2: Hình gốc tham chiếu */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span style={{ color: '#38bdf8', fontWeight: 700, fontSize: '11px' }}>🖼️ Hình gốc tham chiếu:</span>
              <select
                id="selectRefImagesMode"
                value={refImagesMode}
                onChange={(e) => onChangeRefImagesMode?.(e.target.value)}
                style={{ background: 'var(--bg2)', border: '1px solid rgba(56, 189, 248, 0.45)', color: 'var(--text)', padding: '4px 8px', borderRadius: '5px', fontSize: '11px', fontWeight: 600, outline: 'none', cursor: 'pointer' }}
                title="Chọn mức độ đính kèm hình gốc / ảnh phân cảnh / hình từ video các phân cảnh trước khi gửi prompt vào Veo"
              >
                <option value="all">📦 Tự động: mỗi nhân vật 1 hình đúng (tối đa 4 tấm)</option>
                <option value="current_only">🎯 Chỉ lấy hình gốc / cảnh hiện tại (1 tấm)</option>
                <option value="prev_videos">🎬 Lấy hình từ Video của các phân cảnh trước</option>
                <option value="prev_scenes">🖼️ Lấy ảnh Storyboard của các phân cảnh trước</option>
                <optgroup label="── Chọn hình từ Video của từng phân cảnh ──">
                  {partNumbers.map((n) => (
                    <option key={`grid_ref_vf_${n}`} value={`prev_video_${n}`}>
                      🎬 Lấy hình từ Video của phân cảnh Part {n} {sceneUrls[n - 1] ? '✓' : ''}
                    </option>
                  ))}
                </optgroup>
                <option value="none">🚫 Không lấy hình gốc (Chỉ prompt)</option>
              </select>
            </div>
          </div>

          <span style={{ fontSize: '10.5px', color: '#93c5fd', fontWeight: 500 }}>
            Tùy chọn đính kèm khi gửi prompt tạo Video (Veo)
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px', background: 'var(--bg3)', padding: '8px 12px', borderRadius: '8px', border: videoRenderMode === 'google_flow' && flowQuota?.blocked ? '1px solid rgba(239,68,68,0.65)' : videoRenderMode === 'google_flow' ? '1px solid rgba(16,185,129,0.45)' : '1px solid var(--border)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
            <span style={{ fontSize: '11px', fontWeight: 600, color: '#ec4899', background: 'rgba(236,72,153,0.12)', border: '1px solid rgba(236,72,153,0.3)', padding: '3px 8px', borderRadius: '6px' }}>
              🎨 Vẽ ảnh: <b>Gemini Web</b>
            </span>

            {/* Switcher: Gemini Web <-> Google Flow */}
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', background: 'var(--bg2)', padding: '2px', borderRadius: '7px', border: '1px solid var(--border)' }}>
              <span style={{ fontSize: '11px', fontWeight: 700, color: 'var(--muted)', padding: '0 6px' }}>🎬 Tạo Video:</span>
              <button
                type="button"
                id="btnModeGeminiWeb"
                onClick={() => onChangeVideoRenderMode?.('browser')}
                style={{
                  padding: '4px 10px',
                  borderRadius: '5px',
                  fontSize: '11px',
                  fontWeight: 700,
                  cursor: 'pointer',
                  border: videoRenderMode !== 'google_flow' ? '1px solid rgba(59,130,246,0.65)' : '1px solid transparent',
                  background: videoRenderMode !== 'google_flow' ? 'rgba(59,130,246,0.22)' : 'transparent',
                  color: videoRenderMode !== 'google_flow' ? '#60a5fa' : 'var(--muted)',
                }}
              >
                🌐 Gemini Web (Veo 3)
              </button>
              <button
                type="button"
                id="btnModeGoogleFlow"
                onClick={() => onChangeVideoRenderMode?.('google_flow')}
                style={{
                  padding: '4px 10px',
                  borderRadius: '5px',
                  fontSize: '11px',
                  fontWeight: 700,
                  cursor: 'pointer',
                  border: videoRenderMode === 'google_flow' ? '1px solid rgba(16,185,129,0.65)' : '1px solid transparent',
                  background: videoRenderMode === 'google_flow' ? 'rgba(16,185,129,0.22)' : 'transparent',
                  color: videoRenderMode === 'google_flow' ? '#34d399' : 'var(--muted)',
                }}
              >
                ⚡ Google Flow
              </button>
            </div>

            {videoRenderMode === 'google_flow' && (
              <select
                id="selectGoogleFlowModel"
                value={flowModel}
                onChange={(e) => onChangeFlowModel?.(e.target.value as 'veo-3.1-lite' | 'omni-flash')}
                style={{
                  background: 'var(--bg2)',
                  border: '1px solid rgba(16,185,129,0.45)',
                  color: '#34d399',
                  padding: '4px 8px',
                  borderRadius: '6px',
                  fontSize: '11px',
                  fontWeight: 700,
                  outline: 'none',
                  cursor: 'pointer',
                }}
                title="Chọn model tạo video trên Google Flow"
              >
                <option value="veo-3.1-lite">⚡ Veo 3.1 Lite (8s • ~5 cr Ultra)</option>
                <option value="omni-flash">✨ Gemini Omni Flash (10s • ~30 cr)</option>
              </select>
            )}

            {videoRenderMode === 'google_flow' && flowModel === 'omni-flash' && (
              flowVoiceRefName ? (
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', fontSize: '10.5px', fontWeight: 700, color: '#38bdf8', background: 'rgba(56,189,248,0.14)', border: '1px solid rgba(56,189,248,0.45)', padding: '3px 8px', borderRadius: '6px' }} title="File giọng mẫu sẽ được tự động đính kèm khi render bằng Gemini Omni Flash">
                  🎙️ {flowVoiceRefName}
                  <button type="button" onClick={handleDeleteFlowVoiceRef} style={{ background: 'transparent', border: 'none', color: '#f87171', cursor: 'pointer', fontSize: '11px', fontWeight: 700, padding: '0 2px' }} title="Gỡ giọng mẫu">×</button>
                </span>
              ) : (
                <label style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: '10.5px', fontWeight: 600, color: '#93c5fd', background: 'rgba(59,130,246,0.12)', border: '1px dashed rgba(59,130,246,0.45)', padding: '3px 8px', borderRadius: '6px', cursor: 'pointer' }} title="Tải file audio mẫu (.mp3/.wav) để giữ giọng nhân vật xuyên suốt trên Gemini Omni Flash">
                  🎙️ + Giọng mẫu
                  <input type="file" accept="audio/*,.mp3,.wav,.m4a,.ogg" style={{ display: 'none' }} onChange={handleUploadFlowVoiceRef} />
                </label>
              )
            )}
          </div>

          {/* Monthly Google Flow Credit Meter (Cap 6,000/month, auto-reset next month) */}
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              background: flowQuota?.blocked
                ? 'rgba(239,68,68,0.16)'
                : (flowQuota?.percent || 0) >= 80
                  ? 'rgba(245,158,11,0.15)'
                  : 'rgba(16,185,129,0.12)',
              border: flowQuota?.blocked
                ? '1px solid rgba(239,68,68,0.6)'
                : (flowQuota?.percent || 0) >= 80
                  ? '1px solid rgba(245,158,11,0.5)'
                  : '1px solid rgba(16,185,129,0.35)',
              padding: '4px 10px',
              borderRadius: '7px',
              fontSize: '11px',
            }}
            title={
              flowQuota
                ? `Tháng ${flowQuota.month}: Đã dùng ${flowQuota.used.toLocaleString('vi-VN')} / ${flowQuota.limit.toLocaleString('vi-VN')} credits (${flowQuota.renderCount || 0} lượt). Tự động reset vào ${flowQuota.resetDate}.${flowQuota.accountBalance != null ? ` Số dư tài khoản Flow: ${flowQuota.accountBalance.toLocaleString('vi-VN')}.` : ''}`
                : 'Đang tải hạn mức Google Flow tháng này...'
            }
          >
            <span style={{ fontWeight: 700, color: flowQuota?.blocked ? '#f87171' : (flowQuota?.percent || 0) >= 80 ? '#fbbf24' : '#34d399' }}>
              {flowQuota?.blocked ? '🚫' : '⚡'} Flow tháng {flowQuota?.month || '--'}:{' '}
              <b>{(flowQuota?.used ?? 0).toLocaleString('vi-VN')}</b> / {(flowQuota?.limit ?? 6000).toLocaleString('vi-VN')}
            </span>
            <div style={{ width: '56px', height: '6px', background: 'rgba(255,255,255,0.12)', borderRadius: '4px', overflow: 'hidden' }}>
              <div
                style={{
                  width: `${Math.min(100, flowQuota?.percent ?? 0)}%`,
                  height: '100%',
                  background: flowQuota?.blocked ? '#ef4444' : (flowQuota?.percent || 0) >= 80 ? '#f59e0b' : '#10b981',
                  transition: 'width 0.3s ease',
                }}
              />
            </div>
            <span style={{ fontSize: '10px', color: flowQuota?.blocked ? '#fca5a5' : 'var(--muted)' }}>
              {flowQuota?.blocked
                ? `Hết quota • Reset ${flowQuota.resetDate}`
                : `Reset ${flowQuota?.resetDate || 'đầu tháng'}`}
            </span>
            {onRefreshFlowQuota && (
              <button
                type="button"
                onClick={onRefreshFlowQuota}
                style={{ background: 'transparent', border: 'none', color: 'var(--muted)', cursor: 'pointer', fontSize: '11px', padding: '0 2px' }}
                title="Làm mới hạn mức Google Flow"
              >
                ↻
              </button>
            )}
          </div>
        </div>

        <div style={{ display: 'flex', gap: '7px', flexWrap: 'wrap', alignItems: 'center' }}>
          <button type="button" onClick={triggerReviseClick} disabled={isPipelineRunning || isRevisingPrompts} id="btnBatchRevisePrompt" style={{ background: isRevisingPrompts ? 'linear-gradient(135deg, #7c3aed 0%, #db2777 100%)' : '#6d28d9', color: '#fff', border: isRevisingPrompts ? '1px solid #f472b6' : 'none', padding: isRevisingPrompts ? '6px 13px' : '6px 11px', borderRadius: '6px', fontSize: '11px', fontWeight: 700, cursor: isPipelineRunning || isRevisingPrompts ? 'not-allowed' : 'pointer', display: 'inline-flex', alignItems: 'center', gap: '6px', boxShadow: isRevisingPrompts ? '0 0 12px rgba(236,72,153,0.45)' : 'none', transition: 'all 0.25s ease' }}>{isRevisingPrompts ? <><span style={{ display: 'inline-block', width: '11px', height: '11px', border: '2px solid rgba(255,255,255,0.35)', borderTopColor: '#fff', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} /><span>⏳ AI Đang Sửa Kịch Bản... ({formatTimer(revisingElapsedSec)})</span></> : <>🤖 AI Sửa Kịch Bản</>}</button>
          <button type="button" onClick={triggerRenderImagesClick} disabled={isPipelineRunning} id="btnBatchRenderImages" style={{ background: '#db2777', color: '#fff', border: 'none', padding: '6px 11px', borderRadius: '6px', fontSize: '11px', fontWeight: 600, cursor: isPipelineRunning ? 'not-allowed' : 'pointer', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>🎨 Vẽ lại Ảnh</button>
          <button
            type="button"
            onClick={triggerRenderVideosClick}
            disabled={isPipelineRunning || (videoRenderMode === 'google_flow' && !!flowQuota?.blocked)}
            id="btnBatchRenderVideos"
            style={{
              background: videoRenderMode === 'google_flow' ? (flowQuota?.blocked ? '#6b7280' : '#059669') : '#2563eb',
              color: '#fff',
              border: 'none',
              padding: '6px 11px',
              borderRadius: '6px',
              fontSize: '11px',
              fontWeight: 600,
              cursor: isPipelineRunning || (videoRenderMode === 'google_flow' && !!flowQuota?.blocked) ? 'not-allowed' : 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '4px',
              opacity: videoRenderMode === 'google_flow' && flowQuota?.blocked ? 0.65 : 1,
            }}
            title={videoRenderMode === 'google_flow' && flowQuota?.blocked ? 'Đã đạt giới hạn 6.000 credits Google Flow tháng này — hãy chuyển sang Gemini Web' : undefined}
          >
            {videoRenderMode === 'google_flow'
              ? (flowQuota?.blocked ? '🚫 Flow Hết Quota Tháng (6k)' : '⚡ Render Video (Google Flow)')
              : '🌐 Render lại Video (Gemini Web)'}
          </button>
          <button type="button" onClick={() => onRunAllFlow(batchFeedback, batchRefSource)} disabled={isPipelineRunning} id="btnBatchFullPipeline" style={{ background: 'linear-gradient(135deg, #ec4899 0%, #8b5cf6 50%, #3b82f6 100%)', color: '#fff', border: 'none', padding: '6px 14px', borderRadius: '7px', fontSize: '11.5px', fontWeight: 700, cursor: isPipelineRunning ? 'not-allowed' : 'pointer', display: 'inline-flex', alignItems: 'center', gap: '5px', boxShadow: '0 2px 8px rgba(139,92,246,0.35)' }}>🚀 Run All Flow Tạo Video (Full {partNumbers.length} Part)</button>
          {(isPipelineRunning || isRevisingPrompts || drawingParts.some(Boolean) || renderingParts.some(Boolean)) && <button type="button" onClick={onStopPipeline} id="btnBatchStopPipeline" style={{ background: 'rgba(239,68,68,0.18)', border: '1px solid rgba(239,68,68,0.55)', color: '#f87171', padding: '6px 12px', borderRadius: '7px', fontSize: '11.5px', fontWeight: 700, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '4px' }} title="Dừng / Hủy ngay lập tức tiến trình đang chạy">⛔ Hủy / Dừng Quy Trình</button>}
        </div>

        {(isRevisingPrompts || (revisingStatusText && revisingStage === 'done')) && <div id="liveAiRevisionBanner" style={{ marginTop: '4px', padding: '10px 14px', borderRadius: '8px', background: isRevisingPrompts ? 'linear-gradient(135deg, rgba(124,58,237,0.14) 0%, rgba(236,72,153,0.16) 100%)' : 'rgba(16,185,129,0.12)', border: isRevisingPrompts ? '1px solid rgba(236,72,153,0.45)' : '1px solid rgba(16,185,129,0.35)', display: 'flex', flexDirection: 'column', gap: '8px', animation: isRevisingPrompts ? 'pulseBorder 2.5s infinite ease-in-out' : 'none', boxShadow: isRevisingPrompts ? '0 0 16px rgba(236,72,153,0.18)' : 'none' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '6px' }}><div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><span style={{ width: '9px', height: '9px', borderRadius: '50%', background: isRevisingPrompts ? '#a855f7' : '#10b981', animation: isRevisingPrompts ? 'livePulse 1s infinite' : 'none', display: 'inline-block', flexShrink: 0 }} /><span style={{ fontSize: '12px', fontWeight: 700, color: isRevisingPrompts ? '#f472b6' : '#10b981' }}>{isRevisingPrompts ? `🔥 AI Đang Trực Tiếp Sửa Kịch Bản (Part ${revisingTargetParts.map(p => p + 1).join(', ')})` : '🎉 Đã Hoàn Tất Sửa Kịch Bản!'}</span></div><div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', background: 'var(--bg3)', border: isRevisingPrompts ? '1px solid rgba(236,72,153,0.4)' : '1px solid var(--border)', borderRadius: '20px', padding: '3px 10px', fontSize: '11px', fontWeight: 700, color: isRevisingPrompts ? '#38bdf8' : '#10b981' }}><span>⏱️ Thời gian:</span><span style={{ fontFamily: 'monospace', fontSize: '12.5px', color: isRevisingPrompts ? '#f472b6' : '#10b981' }}>{formatTimer(revisingElapsedSec)}</span></div>{isRevisingPrompts && <button type="button" onClick={onStopPipeline} style={{ background: 'rgba(239,68,68,0.2)', border: '1px solid rgba(239,68,68,0.5)', color: '#f87171', padding: '3px 9px', borderRadius: '6px', fontSize: '11px', fontWeight: 700, cursor: 'pointer' }}>⛔ Hủy</button>}</div></div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}><div style={{ flex: 1, background: 'var(--bg2)', border: isRevisingPrompts ? '1.5px solid #a855f7' : '1px solid #10b981', borderRadius: '7px', padding: '7px 11px', boxShadow: isRevisingPrompts ? '0 0 12px rgba(168,85,247,0.35)' : 'none', transition: 'all 0.3s ease' }}><div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '3px' }}><span style={{ fontSize: '11px', fontWeight: 700, color: '#c084fc' }}>🤖 Biên Kịch: {aiModels.ai1.name}</span>{isRevisingPrompts ? <span style={{ fontSize: '9px', background: '#a855f7', color: '#fff', padding: '1px 6px', borderRadius: '4px', fontWeight: 700 }}>ĐANG SỬA TRỰC TIẾP</span> : <span style={{ fontSize: '11px', color: '#10b981', fontWeight: 700 }}>✓ Hoàn tất</span>}</div><div style={{ fontSize: '10.5px', color: 'var(--muted)' }}>Tái cấu trúc prompt & lời thoại theo chỉ đạo của Đạo diễn</div></div></div>
          <div style={{ fontSize: '11.5px', color: isRevisingPrompts ? 'var(--text)' : '#10b981', background: 'var(--bg3)', padding: '6px 11px', borderRadius: '6px', border: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: '7px' }}><span>💬</span><span style={{ flex: 1, fontWeight: 500 }}>{revisingStatusText || 'AI đang tiếp thu góp ý và viết lại kịch bản...'}</span></div>
        </div>}
      </div>

      <div id="storyboardGrid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 270px), 1fr))', gap: '10px' }}>
        {partNumbers.map((partNum) => {
          const idx = partNum - 1;
          const prompt = promptsObj[`prompt${partNum}`] || (partNum === 1 ? promptsObj.prompt : '') || '';
          const dialogue = promptsObj[`dialogue${partNum}`] || '';
          const imgUrl = sceneImages[idx] || null;
          const vidUrl = sceneUrls[idx] || null;
          const epCut = (episodes || []).find((e) => Number(e.endScene) === partNum && partNum < partNumbers.length);
          return (
            <React.Fragment key={partNum}>
              <StoryboardCard
                partNum={partNum}
                prompt={prompt}
                dialogue={dialogue}
                imageUrl={imgUrl}
                videoUrl={vidUrl}
                isSelected={selectedParts[idx]}
                isDrawing={drawingParts[idx]}
                isRendering={renderingParts[idx]}
                isRevising={isRevisingPrompts && (revisingTargetParts || []).includes(idx)}
                onToggleSelect={handleTogglePart}
                onOpenEditor={() => onOpenPartEditor(partNum)}
                onRedrawImage={() => {
                  const customRef = batchRefSource === -99
                    ? (idx === 0 ? -1 : idx - 1)
                    : (batchRefSource === -98 ? (idx === 0 ? -1 : 0) : batchRefSource);
                  onRedrawSingleImage(partNum, customRef, batchFeedback);
                }}
                onRenderVideo={() => onRenderSingleVideo(partNum)}
                onZoomImage={() => onZoomImage(idx)}
              />
              {epCut && (
                <div
                  style={{
                    gridColumn: '1 / -1',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    margin: '8px 0',
                    padding: '8px 14px',
                    background: 'linear-gradient(90deg, rgba(236,72,153,0.12) 0%, rgba(139,92,246,0.12) 100%)',
                    border: '1.5px dashed rgba(236,72,153,0.45)',
                    borderRadius: '8px',
                  }}
                >
                  <div style={{ flex: 1, height: '1px', background: 'rgba(236,72,153,0.35)' }} />
                  <span style={{ fontSize: '11.5px', fontWeight: 700, color: '#f472b6', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    ✂️ HẾT {epCut.title ? epCut.title.toUpperCase() : `TẬP`} (Scene 1..{epCut.endScene}) • ĐIỂM NGẮT SHORTS
                  </span>
                  <div style={{ flex: 1, height: '1px', background: 'rgba(236,72,153,0.35)' }} />
                </div>
              )}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
};
