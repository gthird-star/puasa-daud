import React, { useRef } from 'react';
import { useDaud } from '../context/DaudContext';
import { calculateAnalytics } from '../utils/analyticsEngine';
import { toHijri } from '../utils/hijriUtils';
import { TrendingUp, Download, Upload, Sliders } from 'lucide-react';

export const AnalyticsSettingsPage: React.FC = () => {
  const { state, updateSettings, exportDataJson, importDataJson } = useDaud();
  const analytics = calculateAnalytics(state.activeGoal, state.logs, state.settings.hijriOffset);
  const todayIso = new Date().toISOString().split('T')[0];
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

  return (
    <div className="space-y-6">
      {/* Analytics Section */}
      <div className="bg-white/95 dark:bg-slate-900/95 backdrop-blur-xs rounded-2xl p-6 border border-slate-100 shadow-sm space-y-6">
        <div className="flex items-center space-x-2 border-b border-slate-100 pb-4">
          <TrendingUp className="w-5 h-5 text-emerald-600" />
          <h3 className="text-lg font-bold text-slate-900">Analisis & Statistik Goal Aktif</h3>
        </div>

        {state.activeGoal ? (
          <div className="space-y-6">
            {/* 4 Core Metrics Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-emerald-50/50 border border-emerald-100 p-4 rounded-2xl space-y-1">
                <span className="text-xs font-semibold text-emerald-700">Tingkat Keberhasilan</span>
                <p className="text-2xl font-bold text-emerald-900">{analytics.successRate.toFixed(1)}%</p>
                <span className="text-[10px] text-emerald-600">Dari hari yang tercatat</span>
              </div>

              <div className="bg-slate-50 border border-slate-200 p-4 rounded-2xl space-y-1">
                <span className="text-xs font-semibold text-slate-600">Progres Selesai</span>
                <p className="text-2xl font-bold text-slate-900">{analytics.completedCount} <span className="text-sm font-normal text-slate-500">hari</span></p>
                <span className="text-[10px] text-slate-500">Puasa Daud ditunaikan</span>
              </div>

              <div className="bg-amber-50/50 border border-amber-100 p-4 rounded-2xl space-y-1">
                <span className="text-xs font-semibold text-amber-700">Best Streak</span>
                <p className="text-2xl font-bold text-amber-900">{analytics.bestStreak} <span className="text-sm font-normal text-amber-600">hari</span></p>
                <span className="text-[10px] text-amber-600">Konsistensi beruntun</span>
              </div>

              <div className="bg-rose-50/50 border border-rose-100 p-4 rounded-2xl space-y-1">
                <span className="text-xs font-semibold text-rose-700">Total Batal/Terlewat</span>
                <p className="text-2xl font-bold text-rose-900">{analytics.missedCount}</p>
                <span className="text-[10px] text-rose-600">Udzur / Terlewat</span>
              </div>
            </div>

            {/* Visual Stacked Progress Bar */}
            <div className="bg-slate-50 border border-slate-200 p-4 rounded-2xl space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">Distribusi Proporsi Hari</h4>
              <div className="h-4 w-full bg-slate-200 rounded-full overflow-hidden flex shadow-inner">
                {compPct > 0 && <div style={{ width: `${compPct}%` }} className="bg-emerald-600 h-full" title={`Selesai: ${analytics.completedCount} hari`} />}
                {missPct > 0 && <div style={{ width: `${missPct}%` }} className="bg-rose-500 h-full" title={`Batal: ${analytics.missedCount} hari`} />}
                {restPct > 0 && <div style={{ width: `${restPct}%` }} className="bg-amber-400 h-full" title={`Libur: ${analytics.restCount} hari`} />}
                {syariahPct > 0 && <div style={{ width: `${syariahPct}%` }} className="bg-purple-500 h-full" title={`Jeda Syariat/Ramadan: ${analytics.syariahPauseCount} hari`} />}
                {remainPct > 0 && <div style={{ width: `${remainPct}%` }} className="bg-slate-300 h-full" title={`Sisa Jadwal: ${analytics.remainingScheduledCount} hari`} />}
              </div>
              <div className="flex flex-wrap gap-4 text-xs text-slate-600 pt-1">
                <span className="flex items-center space-x-1.5"><span className="w-3 h-3 rounded-full bg-emerald-600 inline-block" /><span>Selesai ({analytics.completedCount})</span></span>
                <span className="flex items-center space-x-1.5"><span className="w-3 h-3 rounded-full bg-rose-500 inline-block" /><span>Batal ({analytics.missedCount})</span></span>
                <span className="flex items-center space-x-1.5"><span className="w-3 h-3 rounded-full bg-amber-400 inline-block" /><span>Libur ({analytics.restCount})</span></span>
                <span className="flex items-center space-x-1.5"><span className="w-3 h-3 rounded-full bg-purple-500 inline-block" /><span>Jeda Syariat ({analytics.syariahPauseCount})</span></span>
                <span className="flex items-center space-x-1.5"><span className="w-3 h-3 rounded-full bg-slate-300 inline-block" /><span>Sisa ({analytics.remainingScheduledCount})</span></span>
              </div>
            </div>

            {/* Insights Card */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-slate-50 border border-slate-200 p-4 rounded-2xl space-y-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">Rincian Alasan Batal</h4>
                {Object.keys(analytics.missedByReason).length > 0 ? (
                  <div className="space-y-1.5 text-xs">
                    {Object.entries(analytics.missedByReason).map(([reason, count]) => (
                      <div key={reason} className="flex justify-between items-center bg-white p-2 rounded-xl border border-slate-100">
                        <span className="font-medium text-slate-700">{reason}</span>
                        <span className="font-bold text-rose-600">{count}x</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-slate-500 italic">Belum ada hari yang tercatat batal/terlewat.</p>
                )}
              </div>

              <div className="bg-slate-50 border border-slate-200 p-4 rounded-2xl space-y-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">Insight Jadwal & Kebiasaan</h4>
                <div className="space-y-2 text-xs text-slate-700">
                  <div className="bg-white p-2.5 rounded-xl border border-slate-100 flex justify-between">
                    <span>Hari Terbanyak Terlewat:</span>
                    <span className="font-bold text-slate-900">{analytics.mostMissedDayOfWeek || 'Belum ada data'}</span>
                  </div>
                  <div className="bg-white p-2.5 rounded-xl border border-slate-100 flex justify-between">
                    <span>Sisa Jadwal Puasa Mendatang:</span>
                    <span className="font-bold text-emerald-600">{analytics.remainingScheduledCount} hari</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <p className="text-sm text-slate-500 italic">Tidak ada goal aktif untuk dianalisis.</p>
        )}
      </div>

      {/* Settings & Backup Section */}
      <div className="bg-white/95 dark:bg-slate-900/95 backdrop-blur-xs rounded-2xl p-6 border border-slate-100 shadow-sm space-y-6">
        <div className="flex items-center space-x-2 border-b border-slate-100 pb-4">
          <Sliders className="w-5 h-5 text-emerald-600" />
          <h3 className="text-lg font-bold text-slate-900">Pengaturan & Cadangan Data</h3>
        </div>

        <div className="space-y-6">
          {/* Hijri Offset Stepper */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-4 bg-slate-50 rounded-2xl border border-slate-200">
            <div>
              <h4 className="text-sm font-bold text-slate-900">Koreksi Kalender Hijriah (Offset)</h4>
              <p className="text-xs text-slate-500 mt-0.5">
                Pratinjau Hijriah hari ini: <span className="font-bold text-emerald-700">{hijriString}</span>
              </p>
            </div>

            <div className="flex items-center space-x-3">
              <button
                onClick={() => updateSettings({ hijriOffset: Math.max(-2, state.settings.hijriOffset - 1) })}
                className="w-10 h-10 rounded-xl bg-white border border-slate-200 font-bold text-slate-700 shadow-sm hover:bg-slate-100"
              >
                -
              </button>
              <span className="font-bold text-sm w-12 text-center text-slate-900">
                {state.settings.hijriOffset > 0 ? `+${state.settings.hijriOffset}` : state.settings.hijriOffset} hari
              </span>
              <button
                onClick={() => updateSettings({ hijriOffset: Math.min(2, state.settings.hijriOffset + 1) })}
                className="w-10 h-10 rounded-xl bg-white border border-slate-200 font-bold text-slate-700 shadow-sm hover:bg-slate-100"
              >
                +
              </button>
            </div>
          </div>

          {/* Theme Settings */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-4 bg-slate-50 rounded-2xl border border-slate-200">
            <div>
              <h4 className="text-sm font-bold text-slate-900">Mode Tampilan Tema</h4>
              <p className="text-xs text-slate-500 mt-0.5">Pilih preferensi tampilan antarmuka aplikasi.</p>
            </div>

            <div className="flex gap-2">
              {(['light', 'dark', 'system'] as const).map(t => (
                <button
                  key={t}
                  onClick={() => updateSettings({ theme: t })}
                  className={`px-4 py-2 rounded-xl text-xs font-medium capitalize transition-all ${
                    state.settings.theme === t
                      ? 'bg-emerald-600 text-white shadow-sm'
                      : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          {/* Export / Import Backup */}
          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-4">
            <div>
              <h4 className="text-sm font-bold text-slate-900">Cadangan & Pemulihan Data (JSON)</h4>
              <p className="text-xs text-slate-500 mt-0.5">Ekspor seluruh riwayat log dan goal Anda atau pulihkan dari file cadangan.</p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <button
                onClick={exportDataJson}
                className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-medium py-2.5 px-4 rounded-xl text-xs flex items-center justify-center space-x-2 transition-colors shadow-sm"
              >
                <Download className="w-4 h-4" />
                <span>Export Backup (.json)</span>
              </button>
              <button
                onClick={() => fileInputRef.current?.click()}
                className="flex-1 bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 font-medium py-2.5 px-4 rounded-xl text-xs flex items-center justify-center space-x-2 transition-colors shadow-sm"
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
