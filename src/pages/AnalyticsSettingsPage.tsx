import React, { useRef, useMemo, useState } from 'react';
import { useDaud } from '../context/DaudContext';
import { calculateAnalytics } from '../utils/analyticsEngine';
import { toHijri } from '../utils/hijriUtils';
import { getLocalDateString } from '../utils/dateUtils';
import { Sliders, Download, Upload, ChevronDown, ChevronUp, Trash2, LayoutDashboard } from 'lucide-react';

export const AnalyticsSettingsPage: React.FC = () => {
  const { state, updateSettings, exportDataJson, importDataJson } = useDaud();
  const analytics = calculateAnalytics(state.activeGoal, state.logs, state.settings.hijriOffset);
  const todayIso = getLocalDateString();
  const todayHijri = toHijri(todayIso, state.settings.hijriOffset);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [openAccordion, setOpenAccordion] = useState<string | null>('stats');

  const months = [
    '', 'Muharram', 'Safar', 'Rabiul Awal', 'Rabiul Akhir', 
    'Jumadil Awal', 'Jumadil Akhir', 'Rajab', 'Sya\'ban', 
    'Ramadan', 'Syawal', 'Dzulkaidah', 'Dzulhijjah'
  ];
  const hijriString = `${todayHijri.day} ${months[todayHijri.month] || ''} ${todayHijri.year} H`;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      const success = importDataJson(content);
      if (success) {
        alert('Backup data berhasil diimpor!');
      } else {
        alert('Gagal mengimpor file: Struktur JSON tidak valid.');
      }
    };
    reader.readAsText(file);
  };

  const backupStatus = useMemo(() => {
    if (!state.settings.lastBackupAt) return 'Belum pernah dicadangkan';
    const date = new Date(state.settings.lastBackupAt);
    return `Terakhir: ${date.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}`;
  }, [state.settings.lastBackupAt]);

  const showBackupReminder = useMemo(() => {
    const logCount = Object.keys(state.logs).length;
    if (logCount < 3) return false;
    if (!state.settings.lastBackupAt) return true;
    const lastBackup = new Date(state.settings.lastBackupAt).getTime();
    const now = new Date().getTime();
    return (now - lastBackup) / (1000 * 60 * 60 * 24) >= 14;
  }, [state.logs, state.settings.lastBackupAt]);

  const toggleAccordion = (id: string) => setOpenAccordion(openAccordion === id ? null : id);

  return (
    <div className="flex flex-col space-y-4 h-full pb-4 overflow-y-auto no-scrollbar">
      {showBackupReminder && (
        <div className="bg-earth-terracotta-bg border border-earth-terracotta/20 rounded-2xl p-3 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center space-x-2 min-w-0">
            <Download className="w-4 h-4 text-earth-terracotta shrink-0" />
            <p className="text-[10px] font-bold leading-tight truncate text-earth-text">Backup data segera.</p>
          </div>
          <button onClick={exportDataJson} className="bg-earth-terracotta text-white text-[10px] font-bold px-3 py-1.5 rounded-lg shrink-0 transition-all active:scale-95">Backup</button>
        </div>
      )}

      <div className="grid grid-cols-2 gap-2 shrink-0">
        <div className="bg-earth-surface border border-earth-border p-3 rounded-2xl space-y-0.5">
          <span className="text-[9px] font-bold uppercase tracking-wider text-earth-muted">Keberhasilan</span>
          <p className="text-xl font-bold text-earth-text tabular-nums">{analytics.successRate.toFixed(1)}%</p>
        </div>
        <div className="bg-earth-surface border border-earth-border p-3 rounded-2xl space-y-0.5">
          <span className="text-[9px] font-bold uppercase tracking-wider text-earth-muted">Best Streak</span>
          <p className="text-xl font-bold text-earth-text tabular-nums">{analytics.bestStreak}d</p>
        </div>
      </div>

      <div className="bg-earth-surface backdrop-blur-xs rounded-2xl border border-earth-border shadow-2xs overflow-hidden flex-1 flex flex-col min-h-0">
        <div className="p-3 bg-earth-bg border-b border-earth-border flex items-center space-x-2 shrink-0">
          <LayoutDashboard className="w-4 h-4 text-earth-primary" />
          <h3 className="text-sm font-bold text-earth-text">Pengaturan</h3>
        </div>

        <div className="flex-1 overflow-y-auto divide-y divide-earth-border">
          {/* Stats Accordion */}
          <div className="flex flex-col">
            <button onClick={() => { triggerHaptic(); toggleAccordion('stats'); }} className="p-4 flex items-center justify-between hover:bg-earth-bg transition-colors">
              <span className="text-xs font-bold text-earth-text">Statistik Detail</span>
              {openAccordion === 'stats' ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>
            {openAccordion === 'stats' && (
              <div className="p-4 bg-earth-bg/30 grid grid-cols-2 gap-3 animate-in fade-in slide-in-from-top-1">
                <div className="space-y-0.5"><span className="text-[9px] font-bold text-earth-muted uppercase">Selesai</span><p className="font-bold text-sm text-earth-text">{analytics.completedCount} hari</p></div>
                <div className="space-y-0.5"><span className="text-[9px] font-bold text-earth-muted uppercase">Batal</span><p className="font-bold text-sm text-earth-text">{analytics.missedCount} hari</p></div>
                <div className="space-y-0.5"><span className="text-[9px] font-bold text-earth-muted uppercase">Jeda</span><p className="font-bold text-sm text-earth-text">{analytics.syariahPauseCount} hari</p></div>
                <div className="space-y-0.5"><span className="text-[9px] font-bold text-earth-muted uppercase">Sisa</span><p className="font-bold text-sm text-earth-text">{analytics.remainingScheduledCount} hari</p></div>
              </div>
            )}
          </div>

          {/* Accordion: Konfigurasi Hijriah */}
          <div className="flex flex-col">
            <button onClick={() => toggleAccordion('hijri')} className="p-4 flex items-center justify-between hover:bg-earth-bg transition-colors">
              <span className="text-xs font-bold text-earth-text">Konfigurasi</span>
              {openAccordion === 'hijri' ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>
            {openAccordion === 'hijri' && (
              <div className="p-4 bg-earth-bg/30 space-y-5 animate-in fade-in slide-in-from-top-1">
                <div className="flex items-center justify-between">
                  <div><p className="text-[10px] font-bold text-earth-text uppercase">Tema Aplikasi</p></div>
                  <div className="flex items-center bg-earth-bg rounded-lg border border-earth-border overflow-hidden shrink-0">
                    {(['light', 'dark', 'system'] as const).map(t => (
                      <button 
                        key={t}
                        onClick={() => { triggerHaptic(); updateSettings({ theme: t }); }}
                        className={`px-3 py-1.5 text-[10px] font-bold capitalize transition-colors ${state.settings.theme === t ? 'bg-earth-primary text-white' : 'hover:bg-earth-surface text-earth-muted'}`}
                      >
                        {t === 'system' ? 'Auto' : t === 'light' ? 'Terang' : 'Gelap'}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <div><p className="text-[10px] font-bold text-earth-text uppercase">Koreksi Hijriah</p><p className="text-[9px] text-earth-muted">{hijriString}</p></div>
                  <div className="flex items-center bg-earth-bg rounded-lg border border-earth-border overflow-hidden shrink-0">
                    <button onClick={() => { triggerHaptic(); updateSettings({ hijriOffset: state.settings.hijriOffset - 1 }); }} className="px-3 py-1.5 hover:bg-earth-surface text-sm">-</button>
                    <span className="px-3 py-1.5 font-bold text-xs tabular-nums">{state.settings.hijriOffset}</span>
                    <button onClick={() => { triggerHaptic(); updateSettings({ hijriOffset: state.settings.hijriOffset + 1 }); }} className="px-3 py-1.5 hover:bg-earth-surface text-sm">+</button>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Accordion: Backup & Ekspor */}
          <div className="flex flex-col">
            <button onClick={() => toggleAccordion('backup')} className="p-4 flex items-center justify-between hover:bg-earth-bg transition-colors">
              <span className="text-xs font-bold text-earth-text">Cadangan Data</span>
              {openAccordion === 'backup' ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>
            {openAccordion === 'backup' && (
              <div className="p-4 bg-earth-bg/30 space-y-3 animate-in fade-in slide-in-from-top-1">
                <div className="grid grid-cols-2 gap-2">
                  <button onClick={() => { triggerHaptic(); exportDataJson(); }} className="flex flex-col items-center justify-center space-y-1 bg-earth-surface border border-earth-border p-3 rounded-xl hover:bg-earth-bg transition-all active:scale-95"><Download className="w-4 h-4" /><span className="text-[9px] font-bold">Ekspor</span></button>
                  <button onClick={() => { triggerHaptic(); fileInputRef.current?.click(); }} className="flex flex-col items-center justify-center space-y-1 bg-earth-surface border border-earth-border p-3 rounded-xl hover:bg-earth-bg transition-all active:scale-95"><Upload className="w-4 h-4" /><span className="text-[9px] font-bold">Impor</span></button>
                </div>
                <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" accept=".json" />
                <p className="text-[9px] text-earth-muted text-center italic">{backupStatus}</p>
              </div>
            )}
          </div>

          {/* Reset Danger Accordion */}
          <div className="flex flex-col">
            <button onClick={() => toggleAccordion('danger')} className="p-4 flex items-center justify-between hover:bg-earth-bg transition-colors text-earth-terracotta">
              <span className="text-xs font-bold uppercase tracking-widest">Zona Bahaya</span>
              {openAccordion === 'danger' ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>
            {openAccordion === 'danger' && (
              <div className="p-4 bg-earth-terracotta/5 space-y-3 animate-in fade-in slide-in-from-top-1">
                <button 
                  onClick={() => { triggerHaptic(); if(confirm('Hapus semua data permanen?')) { localStorage.clear(); window.location.reload(); } }}
                  className="w-full flex items-center justify-center space-x-2 bg-earth-terracotta text-white p-3 rounded-xl font-bold transition-all active:scale-95 shadow-sm"
                >
                  <Trash2 className="w-4 h-4" />
                  <span className="text-[10px]">Hapus Seluruh Data</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
