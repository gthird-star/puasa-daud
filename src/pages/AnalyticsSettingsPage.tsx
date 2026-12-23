import React, { useRef, useMemo } from 'react';
import { useDaud } from '../context/DaudContext';
import { calculateAnalytics } from '../utils/analyticsEngine';
import { toHijri } from '../utils/hijriUtils';
import { getLocalDateString } from '../utils/dateUtils';
import { TrendingUp, Download, Upload, Sliders } from 'lucide-react';

export const AnalyticsSettingsPage: React.FC = () => {
  const { state, updateSettings, exportDataJson, importDataJson } = useDaud();
  const analytics = calculateAnalytics(state.activeGoal, state.logs, state.settings.hijriOffset);
  const todayIso = getLocalDateString();
  const todayHijri = toHijri(todayIso, state.settings.hijriOffset);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const months = [
    '', 'Muharram', 'Safar', 'Rabiul Awal', 'Rabiul Akhir', 
    'Jumadil Awal', 'Jumadil Akhir', 'Rajab', 'Sya\'ban', 
    'Ramadan', 'Syawal', 'Dzulkaidah', 'Dzulhijjah'
  ];
  const hijriString = `${todayHijri.day} ${months[todayHijri.month] || ''} ${todayHijri.year} H`;

  // Stacked progress bar calculation
  const totalTracked = analytics.completedCount + analytics.missedCount + analytics.restCount + analytics.syariahPauseCount + analytics.remainingScheduledCount;
  const compPct = totalTracked > 0 ? (analytics.completedCount / totalTracked) * 100 : 0;
  const missPct = totalTracked > 0 ? (analytics.missedCount / totalTracked) * 100 : 0;
  const restPct = totalTracked > 0 ? (analytics.restCount / totalTracked) * 100 : 0;
  const syariahPct = totalTracked > 0 ? (analytics.syariahPauseCount / totalTracked) * 100 : 0;
  const remainPct = totalTracked > 0 ? (analytics.remainingScheduledCount / totalTracked) * 100 : 0;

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
    return `Terakhir dicadangkan: ${date.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}`;
  }, [state.settings.lastBackupAt]);

  const showBackupReminder = useMemo(() => {
    const logCount = Object.keys(state.logs).length;
    if (logCount < 3) return false;
    if (!state.settings.lastBackupAt) return true;
    
    const lastBackup = new Date(state.settings.lastBackupAt).getTime();
    const now = new Date().getTime();
    const daysSinceLastBackup = (now - lastBackup) / (1000 * 60 * 60 * 24);
    
    return daysSinceLastBackup >= 14;
  }, [state.logs, state.settings.lastBackupAt]);

  return (
    <div className="space-y-6">
      {showBackupReminder && (
        <div className="bg-earth-terracotta-bg border border-earth-terracotta/30 rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4 animate-in fade-in slide-in-from-top-2 duration-300">
          <div className="flex items-center space-x-3 text-earth-text">
            <Download className="w-5 h-5 text-earth-terracotta shrink-0" />
            <p className="text-xs font-medium leading-relaxed">
              Data Anda berharga. Sudah cukup lama sejak cadangan terakhir Anda dibuat. Amankan riwayat ibadah Anda sekarang.
            </p>
          </div>
          <button 
            onClick={exportDataJson}
            className="whitespace-nowrap bg-earth-terracotta text-white text-xs font-bold px-4 py-2 rounded-xl shadow-2xs hover:bg-earth-terracotta/90 transition-all active:scale-[0.98]"
          >
            Backup Sekarang
          </button>
        </div>
      )}

      {/* Analytics Section */}
      <div className="bg-earth-surface backdrop-blur-xs rounded-2xl p-6 border border-earth-border shadow-2xs space-y-6">
        <div className="flex items-center space-x-2 border-b border-earth-border pb-4">
          <TrendingUp className="w-5 h-5 text-earth-primary" />
          <h3 className="text-lg font-bold text-earth-text">Analisis & Statistik Goal Aktif</h3>
        </div>

        {state.activeGoal ? (
          <div className="space-y-6">
            {/* 4 Core Metrics Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-earth-primary/10 border border-earth-primary/20 p-4 rounded-2xl space-y-1 relative group">
                <span className="text-xs font-semibold text-earth-primary">Tingkat Keberhasilan</span>
                <p className="text-2xl font-bold text-earth-text tabular-nums">{analytics.successRate.toFixed(1)}%</p>
                <span className="text-[10px] text-earth-muted">Dari hari yang tercatat</span>
              </div>

              <div className="bg-earth-bg border border-earth-border p-4 rounded-2xl space-y-1">
                <span className="text-xs font-semibold text-earth-muted">Progres Selesai</span>
                <p className="text-2xl font-bold text-earth-text tabular-nums">{analytics.completedCount} <span className="text-sm font-normal text-earth-muted">hari</span></p>
                <span className="text-[10px] text-earth-muted">Puasa Daud ditunaikan</span>
              </div>

              <div className="bg-amber-500/10 border border-amber-500/20 p-4 rounded-2xl space-y-1 relative group">
                <span className="text-xs font-semibold text-amber-700 dark:text-amber-400">Best Streak</span>
                <p className="text-2xl font-bold text-earth-text tabular-nums">{analytics.bestStreak} <span className="text-sm font-normal text-amber-600 dark:text-amber-500">hari</span></p>
                <span className="text-[10px] text-amber-600 dark:text-amber-500">Rangkaian tanpa putus</span>
                <div className="absolute -top-2 left-1/2 -translate-x-1/2 bg-earth-text text-white text-[9px] px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
                  Ramadan & Tasyrik tidak memutus streak
                </div>
              </div>

              <div className="bg-earth-terracotta-bg border border-earth-terracotta/20 p-4 rounded-2xl space-y-1">
                <span className="text-xs font-semibold text-earth-terracotta">Total Batal/Terlewat</span>
                <p className="text-2xl font-bold text-earth-text tabular-nums">{analytics.missedCount}</p>
                <span className="text-[10px] text-earth-terracotta opacity-85">Udzur / Terlewat</span>
              </div>
            </div>

            {/* Visual Stacked Progress Bar */}
            <div className="bg-earth-bg border border-earth-border p-4 rounded-2xl space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-earth-muted">Distribusi Proporsi Hari</h4>
              <div className="h-4 w-full bg-earth-surface rounded-full overflow-hidden flex shadow-inner border border-earth-border">
                {compPct > 0 && <div style={{ width: `${compPct}%` }} className="bg-earth-primary h-full" title={`Selesai: ${analytics.completedCount} hari`} />}
                {missPct > 0 && <div style={{ width: `${missPct}%` }} className="bg-earth-terracotta h-full" title={`Batal: ${analytics.missedCount} hari`} />}
                {restPct > 0 && <div style={{ width: `${restPct}%` }} className="bg-amber-500 h-full" title={`Libur: ${analytics.restCount} hari`} />}
                {syariahPct > 0 && <div style={{ width: `${syariahPct}%` }} className="bg-purple-500 h-full" title={`Jeda Syariat/Ramadan: ${analytics.syariahPauseCount} hari`} />}
                {remainPct > 0 && <div style={{ width: `${remainPct}%` }} className="bg-earth-border h-full" title={`Sisa Jadwal: ${analytics.remainingScheduledCount} hari`} />}
              </div>
              <div className="flex flex-wrap gap-4 text-xs text-earth-muted pt-1">
                <span className="flex items-center space-x-1.5"><span className="w-3 h-3 rounded-full bg-earth-primary inline-block" /><span>Selesai ({analytics.completedCount})</span></span>
                <span className="flex items-center space-x-1.5"><span className="w-3 h-3 rounded-full bg-earth-terracotta inline-block" /><span>Batal ({analytics.missedCount})</span></span>
                <span className="flex items-center space-x-1.5"><span className="w-3 h-3 rounded-full bg-amber-500 inline-block" /><span>Libur ({analytics.restCount})</span></span>
                <span className="flex items-center space-x-1.5"><span className="w-3 h-3 rounded-full bg-purple-500 inline-block" /><span>Jeda Syariat ({analytics.syariahPauseCount})</span></span>
                <span className="flex items-center space-x-1.5"><span className="w-3 h-3 rounded-full bg-earth-border inline-block" /><span>Sisa ({analytics.remainingScheduledCount})</span></span>
              </div>
            </div>

            {/* Insights Card */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-earth-bg border border-earth-border p-4 rounded-2xl space-y-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-earth-muted">Rincian Alasan Batal</h4>
                {Object.keys(analytics.missedByReason).length > 0 ? (
                  <div className="space-y-1.5 text-xs">
                    {Object.entries(analytics.missedByReason).map(([reason, count]) => (
                      <div key={reason} className="flex justify-between items-center bg-earth-surface p-2 rounded-xl border border-earth-border">
                        <span className="font-medium text-earth-text">{reason}</span>
                        <span className="font-bold text-earth-terracotta tabular-nums">{count}x</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-earth-muted italic">Belum ada hari yang tercatat batal/terlewat.</p>
                )}
              </div>

              <div className="bg-earth-bg border border-earth-border p-4 rounded-2xl space-y-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-earth-muted">Insight Jadwal & Kebiasaan</h4>
                <div className="space-y-2 text-xs text-earth-text">
                  <div className="bg-earth-surface p-2.5 rounded-xl border border-earth-border flex justify-between">
                    <span>Hari Terbanyak Terlewat:</span>
                    <span className="font-bold text-earth-text">{analytics.mostMissedDayOfWeek || 'Belum ada data'}</span>
                  </div>
                  <div className="bg-earth-surface p-2.5 rounded-xl border border-earth-border flex justify-between">
                    <span>Sisa Jadwal Puasa Mendatang:</span>
                    <span className="font-bold text-earth-primary tabular-nums">{analytics.remainingScheduledCount} hari</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <p className="text-sm text-earth-muted italic">Tidak ada goal aktif untuk dianalisis.</p>
        )}
      </div>

      {/* Settings & Backup Section */}
      <div className="bg-earth-surface backdrop-blur-xs rounded-2xl p-6 border border-earth-border shadow-2xs space-y-6">
        <div className="flex items-center space-x-2 border-b border-earth-border pb-4">
          <Sliders className="w-5 h-5 text-earth-primary" />
          <h3 className="text-lg font-bold text-earth-text">Pengaturan & Cadangan Data</h3>
        </div>

        <div className="space-y-6">
          {/* Hijri Offset Stepper */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-4 bg-earth-bg rounded-2xl border border-earth-border">
            <div>
              <h4 className="text-sm font-bold text-earth-text">Koreksi Kalender Hijriah (Offset)</h4>
              <p className="text-xs text-earth-muted mt-0.5 tabular-nums">
                Pratinjau Hijriah hari ini: <span className="font-bold text-earth-primary">{hijriString}</span>
              </p>
            </div>

            <div className="flex items-center space-x-3">
              <button
                onClick={() => updateSettings({ hijriOffset: Math.max(-2, state.settings.hijriOffset - 1) })}
                className="w-10 h-10 rounded-xl bg-earth-surface border border-earth-border font-bold text-earth-text shadow-2xs hover:bg-earth-bg transition-all duration-200 active:scale-[0.9]"
              >
                -
              </button>
              <span className="font-bold text-sm w-12 text-center text-earth-text tabular-nums">
                {state.settings.hijriOffset > 0 ? `+${state.settings.hijriOffset}` : state.settings.hijriOffset} hari
              </span>
              <button
                onClick={() => updateSettings({ hijriOffset: Math.min(2, state.settings.hijriOffset + 1) })}
                className="w-10 h-10 rounded-xl bg-earth-surface border border-earth-border font-bold text-earth-text shadow-2xs hover:bg-earth-bg transition-all duration-200 active:scale-[0.9]"
              >
                +
              </button>
            </div>
          </div>

          {/* Theme Settings */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-4 bg-earth-bg rounded-2xl border border-earth-border">
            <div>
              <h4 className="text-sm font-bold text-earth-text">Mode Tampilan Tema</h4>
              <p className="text-xs text-earth-muted mt-0.5">Pilih preferensi tampilan antarmuka aplikasi.</p>
            </div>

            <div className="flex gap-2">
              {(['light', 'dark', 'system'] as const).map(t => (
                <button
                  key={t}
                  onClick={() => updateSettings({ theme: t })}
                  className={`px-4 py-2 rounded-xl text-xs font-medium capitalize transition-all duration-200 active:scale-[0.95] ${
                    state.settings.theme === t
                      ? 'bg-earth-primary text-white shadow-2xs'
                      : 'bg-earth-surface border border-earth-border text-earth-text hover:bg-earth-bg'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          {/* Export / Import Backup */}
          <div className="p-4 bg-earth-bg rounded-2xl border border-earth-border space-y-4">
            <div>
              <h4 className="text-sm font-bold text-earth-text">Cadangan & Pemulihan Data (JSON)</h4>
              <div className="flex items-center justify-between mt-0.5">
                <p className="text-xs text-earth-muted">Ekspor seluruh riwayat log dan goal Anda atau pulihkan dari file cadangan.</p>
                <span className="text-[10px] font-medium text-earth-primary bg-earth-primary/10 px-2 py-0.5 rounded-full tabular-nums whitespace-nowrap ml-2">
                  {backupStatus}
                </span>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <button
                onClick={exportDataJson}
                className="flex-1 bg-earth-primary hover:bg-earth-primary-hover text-white font-medium py-2.5 px-4 rounded-xl text-xs flex items-center justify-center space-x-2 transition-all duration-200 active:scale-[0.98] shadow-2xs"
              >
                <Download className="w-4 h-4" />
                <span>Export Backup (.json)</span>
              </button>
              <button
                onClick={() => fileInputRef.current?.click()}
                className="flex-1 bg-earth-surface hover:bg-earth-bg border border-earth-border text-earth-text font-medium py-2.5 px-4 rounded-xl text-xs flex items-center justify-center space-x-2 transition-all duration-200 active:scale-[0.98] shadow-2xs"
              >
                <Upload className="w-4 h-4" />
                <span>Import Backup (.json)</span>
              </button>
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                accept=".json"
                className="hidden"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
