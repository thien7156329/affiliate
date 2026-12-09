import React, { memo, useEffect, useState } from 'react';

interface SidebarProps {
  activeSection: string;
  onSelectSection: (section: string) => void;
  isOpen: boolean;
  onClose: () => void;
  onTriggerDryRun?: () => void;
}

interface DbSyncState {
  enabled: boolean;
  machine?: string;
  inProgress?: boolean;
  lastPushAt?: string | null;
  lastPullAt?: string | null;
  lastError?: string | null;
  remoteIsNewer?: boolean;
  remoteManifest?: {
    updatedAt: string;
    machine: string;
  } | null;
}

export const Sidebar: React.FC<SidebarProps> = memo(({
  activeSection,
  onSelectSection,
  isOpen,
  onClose,
}) => {
  const [syncState, setSyncState] = useState<DbSyncState | null>(null);
  const [syncBusy, setSyncBusy] = useState<'push' | 'pull' | null>(null);
  const [syncNote, setSyncNote] = useState<string>('');

  const fetchSyncStatus = async () => {
    try {
      const res = await fetch('/api/db-sync/status');
      const data = await res.json();
      if (data.success) setSyncState(data);
    } catch {}
  };

  useEffect(() => {
    void fetchSyncStatus();
    const t = setInterval(() => void fetchSyncStatus(), 60_000);
    return () => clearInterval(t);
  }, []);

  const handleSyncPush = async () => {
    setSyncBusy('push');
    setSyncNote('Đang đẩy DB lên S3...');
    try {
      const res = await fetch('/api/db-sync/push', { method: 'POST' });
      const data = await res.json();
      if (data.status) setSyncState(data.status);
      if (data.success) {
        const cnt = Array.isArray(data.uploaded) ? data.uploaded.length : 0;
        setSyncNote(cnt > 0 ? `✅ Đã đẩy ${cnt} file lên S3` : '✅ DB đã khớp S3');
      } else {
        setSyncNote(`❌ ${data.error || 'Đẩy thất bại'}`);
      }
    } catch (e: any) {
      setSyncNote(`❌ ${e?.message || 'Lỗi mạng'}`);
    } finally {
      setSyncBusy(null);
    }
  };

  const handleSyncPull = async () => {
    setSyncBusy('pull');
    setSyncNote('Đang kéo DB từ S3...');
    try {
      const res = await fetch('/api/db-sync/pull', { method: 'POST' });
      const data = await res.json();
      if (data.status) setSyncState(data.status);
      if (data.success) {
        setSyncNote('✅ Đã kéo DB mới nhất! Đang tải lại...');
        setTimeout(() => window.location.reload(), 600);
      } else {
        setSyncNote(`❌ ${data.error || 'Kéo thất bại'}`);
      }
    } catch (e: any) {
      setSyncNote(`❌ ${e?.message || 'Lỗi mạng'}`);
    } finally {
      setSyncBusy(null);
    }
  };

  const handleSelect = (section: string) => {
    onSelectSection(section);
    onClose();
  };

  const remoteTimeLabel = syncState?.remoteManifest?.updatedAt
    ? new Date(syncState.remoteManifest.updatedAt).toLocaleTimeString('vi-VN', {
        hour: '2-digit',
        minute: '2-digit',
      })
    : null;

  return (
    <>
      <aside id="mainSidebar" className={isOpen ? 'open' : ''}>
        <div className="nav-label">Menu</div>
        <a
          className={`nav-item ${activeSection === 'dashboard' ? 'active' : ''}`}
          onClick={() => handleSelect('dashboard')}
        >
          <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/></svg>
          Dashboard
        </a>

        <a
          className={`nav-item ${activeSection === 'shorts-studio' ? 'active' : ''}`}
          onClick={() => handleSelect('shorts-studio')}
        >
          <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z"/></svg>
          Shorts Studio (AI)
        </a>

        <a
          className={`nav-item ${activeSection === 'videos' ? 'active' : ''}`}
          onClick={() => handleSelect('videos')}
        >
          <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><polygon points="23 7 16 12 23 17 23 7"/><rect x="1" y="5" width="15" height="14" rx="2"/></svg>
          Videos
        </a>

        <a
          className={`nav-item ${activeSection === 'products' ? 'active' : ''}`}
          onClick={() => handleSelect('products')}
        >
          <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/></svg>
          Products
        </a>

        <a
          className={`nav-item ${activeSection === 'long-studio' ? 'active' : ''}`}
          onClick={() => handleSelect('long-studio')}
        >
          <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><rect x="2" y="4" width="20" height="13" rx="2"/><polygon points="10 8 15 10.5 10 13 10 8" fill="currentColor" stroke="none"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/></svg>
          Video Dài 16:9 (AI)
        </a>

        {syncState?.enabled && (
          <div
            style={{
              marginTop: 'auto',
              padding: '10px',
              borderRadius: '10px',
              background: syncState.remoteIsNewer
                ? 'rgba(249, 115, 22, 0.14)'
                : 'rgba(15, 23, 42, 0.65)',
              border: syncState.remoteIsNewer
                ? '1px solid rgba(249, 115, 22, 0.55)'
                : '1px solid rgba(148, 163, 184, 0.18)',
              fontSize: '11.5px',
              color: '#cbd5e1',
              display: 'flex',
              flexDirection: 'column',
              gap: '6px',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontWeight: 700 }}>
              <span style={{ color: syncState.remoteIsNewer ? '#fb923c' : '#e2e8f0' }}>
                {syncState.remoteIsNewer ? '☁️ Máy khác mới hơn' : '☁️ Sync DB (S3)'}
              </span>
              {remoteTimeLabel && (
                <span style={{ fontSize: '10px', color: '#94a3b8' }}>{remoteTimeLabel}</span>
              )}
            </div>
            {syncState.remoteManifest?.machine && (
              <div style={{ fontSize: '10.5px', color: '#94a3b8', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                Nguồn: {syncState.remoteManifest.machine}
              </div>
            )}
            <div style={{ display: 'flex', gap: '6px' }}>
              <button
                type="button"
                disabled={Boolean(syncBusy)}
                onClick={handleSyncPush}
                style={{
                  flex: 1,
                  padding: '5px 6px',
                  borderRadius: '6px',
                  border: '1px solid rgba(249, 115, 22, 0.45)',
                  background: 'rgba(249, 115, 22, 0.16)',
                  color: '#fdba74',
                  fontSize: '11px',
                  fontWeight: 700,
                  cursor: syncBusy ? 'wait' : 'pointer',
                }}
              >
                {syncBusy === 'push' ? '...' : '⬆️ Đẩy'}
              </button>
              <button
                type="button"
                disabled={Boolean(syncBusy)}
                onClick={handleSyncPull}
                style={{
                  flex: 1,
                  padding: '5px 6px',
                  borderRadius: '6px',
                  border: '1px solid rgba(56, 189, 248, 0.45)',
                  background: 'rgba(56, 189, 248, 0.16)',
                  color: '#7dd3fc',
                  fontSize: '11px',
                  fontWeight: 700,
                  cursor: syncBusy ? 'wait' : 'pointer',
                }}
              >
                {syncBusy === 'pull' ? '...' : '⬇️ Kéo'}
              </button>
            </div>
            {syncNote && (
              <div style={{ fontSize: '10.5px', color: syncNote.startsWith('❌') ? '#f87171' : '#86efac' }}>
                {syncNote}
              </div>
            )}
          </div>
        )}
      </aside>

      <div
        id="sidebarOverlay"
        className={isOpen ? 'open' : ''}
        onClick={onClose}
      />
    </>
  );
});
