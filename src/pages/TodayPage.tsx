import React, { useState } from 'react';
import { useDaud } from '../context/DaudContext';
import { getDayStatus } from '../utils/scheduleEngine';
import { toHijri } from '../utils/hijriUtils';
import { Sun, Moon, CheckCircle2, XCircle, AlertTriangle, BookOpen, ChevronDown, ChevronUp, PlusCircle } from 'lucide-react';
import type { MissedReason } from '../types/daud';

interface TodayPageProps {
  onNavigateToCalendar: () => void;
}

export const TodayPage: React.FC<TodayPageProps> = ({ onNavigateToCalendar }) => {
  const { state, logDayStatus, removeDayLog } = useDaud();
  const todayIso = new Date().toISOString().split('T')[0];
  const hijri = toHijri(todayIso, state.settings.hijriOffset);

  const activeGoal = state.activeGoal;
  const dayStatus = activeGoal ? getDayStatus(todayIso, activeGoal, state.settings.hijriOffset) : 'SCHEDULED_REST';
  const todayLog = state.logs[todayIso];

  const [showMissedModal, setShowMissedModal] = useState(false);
  const [selectedReason, setSelectedReason] = useState<MissedReason>('Sakit');
  const [noteInput, setNoteInput] = useState('');
  const [activeNiatTab, setActiveNiatTab] = useState<'night' | 'day' | 'iftar'>('night');
  const [niatOpen, setNiatOpen] = useState(true);

  const tomorrowDate = new Date();
  tomorrowDate.setDate(tomorrowDate.getDate() + 1);
  const tomorrowIso = tomorrowDate.toISOString().split('T')[0];
  const tomorrowStatus = activeGoal ? getDayStatus(tomorrowIso, activeGoal, state.settings.hijriOffset) : 'SCHEDULED_REST';

  const formatHijriString = (h: { day: number; month: number; year: number }) => {
    const months = ['', 'Muharram', 'Safar', 'Rabiul Awal', 'Rabiul Akhir', 'Jumadil Awal', 'Jumadil Akhir', 'Rajab', 'Sya\'ban', 'Ramadan', 'Syawal', 'Dzulkaidah', 'Dzulhijjah'];
    return `${h.day} ${months[h.month] || ''} ${h.year} H`;
  };

  const formatGregorianString = (iso: string) => {
    const d = new Date(iso);
    return d.toLocaleDateString('id-ID', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
  };

  return (
    <div className="space-y-6">
      <div className="bg-white/90 dark:bg-slate-900/90 backdrop-blur-xs rounded-2xl p-6 border border-slate-200/60 dark:border-slate-800/60 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/50 px-3 py-1 rounded-full tabular-nums">{formatHijriString(hijri)}</span>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100 mt-2">{formatGregorianString(todayIso)}</h2>
          </div>
          <div>
            {dayStatus === 'SCHEDULED_FAST' && <div className="flex items-center space-x-2 bg-emerald-600 text-white px-4 py-2 rounded-xl shadow-md"><Sun className="w-5 h-5" /><span className="font-semibold">Jadwal Puasa Daud</span></div>}
            {dayStatus === 'SCHEDULED_REST' && <div className="flex items-center space-x-2 bg-amber-500 text-white px-4 py-2 rounded-xl shadow-md"><Moon className="w-5 h-5" /><span className="font-semibold">Jadwal Berbuka (Istirahat)</span></div>}
            {(dayStatus === 'FORBIDDEN_SYARIAH' || dayStatus === 'RAMADAN_OBLIGATORY' || dayStatus === 'MANUAL_FORBIDDEN') && <div className="flex items-center space-x-2 bg-rose-500 text-white px-4 py-2 rounded-xl shadow-md"><AlertTriangle className="w-5 h-5" /><span className="font-semibold">{dayStatus === 'RAMADAN_OBLIGATORY' ? 'Ramadan (Wajib)' : 'Jeda Syariat / Manual'}</span></div>}
          </div>
        </div>
      </div>

      {activeGoal ? (
        <div className="bg-white/90 dark:bg-slate-900/90 backdrop-blur-xs rounded-2xl p-6 border border-slate-200/60 dark:border-slate-800/60 shadow-sm space-y-4">
          <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">Aksi & Pencatatan Hari Ini</h3>
          {dayStatus === 'SCHEDULED_FAST' && (
            <div className="space-y-4">
              {todayLog ? (
                <div className={`p-4 rounded-xl border flex items-center justify-between ${todayLog.status === 'COMPLETED' ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200' : 'bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-800 text-rose-900 dark:text-rose-200'}`}>
                  <div className="flex items-center space-x-3">{todayLog.status === 'COMPLETED' ? <CheckCircle2 className="w-6 h-6 text-emerald-600 dark:text-emerald-400" /> : <XCircle className="w-6 h-6 text-rose-600 dark:text-rose-400" />}<div><p className="font-semibold">{todayLog.status === 'COMPLETED' ? 'Puasa Hari Ini Selesai' : `Berhalangan: ${todayLog.reason}`}</p>{todayLog.note && <p className="text-sm opacity-80">{todayLog.note}</p>}</div></div>
                  <button onClick={() => removeDayLog(todayIso)} className="text-xs underline font-medium opacity-75 hover:opacity-100 transition-opacity">Ubah Status</button>
                </div>
              ) : (
                <div className="flex flex-col sm:flex-row gap-3">
                  <button onClick={() => logDayStatus(todayIso, 'COMPLETED')} className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-medium py-3 px-4 rounded-xl flex items-center justify-center space-x-2 shadow-sm transition-all duration-200 active:scale-[0.98]"><CheckCircle2 className="w-5 h-5" /><span>Tandai Puasa Selesai</span></button>
                  <button onClick={() => setShowMissedModal(true)} className="flex-1 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-medium py-3 px-4 rounded-xl flex items-center justify-center space-x-2 transition-all duration-200 active:scale-[0.98]"><XCircle className="w-5 h-5 text-slate-500 dark:text-slate-400" /><span>Batal / Terlewat</span></button>
                </div>
              )}
            </div>
          )}
          {dayStatus === 'SCHEDULED_REST' && <div className="bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 rounded-xl p-4 text-amber-900 dark:text-amber-200 space-y-2"><p className="font-semibold">Hari Ini Waktunya Berbuka (Istirahat)</p><p className="text-sm opacity-90">Manfaatkan hari ini untuk memulihkan energi sebelum melanjutkan puasa sunnah esok hari.</p><div className="pt-2 border-t border-amber-200/60 dark:border-amber-800/60 text-xs flex justify-between items-center"><span>Pratinjau Besok:</span><span className="font-bold">{tomorrowStatus === 'SCHEDULED_FAST' ? 'Jadwal Puasa ☀️' : 'Jadwal Istirahat 🌙'}</span></div></div>}
          {(dayStatus === 'FORBIDDEN_SYARIAH' || dayStatus === 'RAMADAN_OBLIGATORY' || dayStatus === 'MANUAL_FORBIDDEN') && <div className="bg-slate-100 dark:bg-slate-800 rounded-xl p-4 text-slate-700 dark:text-slate-300 text-sm"><p className="font-semibold">Hari Jeda Syariat / Terlarang Berpuasa</p><p className="mt-1">{dayStatus === 'RAMADAN_OBLIGATORY' ? 'Bulan Suci Ramadan, diwajibkan puasa wajib sebulan penuh.' : 'Hari Idulfitri / Tasyrik / Jeda Manual, diharamkan/dilarang berpuasa sunnah.'}</p></div>}
        </div>
      ) : (
        <div className="bg-white/90 dark:bg-slate-900/90 backdrop-blur-xs rounded-2xl p-8 border border-slate-200/60 dark:border-slate-800/60 shadow-sm text-center space-y-4"><p className="text-slate-600 dark:text-slate-400 font-medium">Belum ada Goal Puasa Daud yang aktif.</p><button onClick={onNavigateToCalendar} className="inline-flex items-center space-x-2 bg-emerald-600 hover:bg-emerald-700 text-white font-medium px-5 py-3 rounded-xl transition-all duration-200 active:scale-[0.98] shadow-sm"><PlusCircle className="w-5 h-5" /><span>Buat Goal Baru Sekarang</span></button></div>
      )}

      <div className="bg-white/90 dark:bg-slate-900/90 backdrop-blur-xs rounded-2xl border border-slate-200/60 dark:border-slate-800/60 shadow-sm overflow-hidden">
        <div onClick={() => setNiatOpen(!niatOpen)} className="p-4 bg-slate-50 dark:bg-slate-800/50 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between cursor-pointer transition-colors hover:bg-slate-100 dark:hover:bg-slate-800"><div className="flex items-center space-x-2 text-slate-900 dark:text-slate-100 font-bold"><BookOpen className="w-5 h-5 text-emerald-600 dark:text-emerald-400" /><span>Panduan Niat & Doa Puasa Daud</span></div>{niatOpen ? <ChevronUp className="w-5 h-5 text-slate-500" /> : <ChevronDown className="w-5 h-5 text-slate-500" />}</div>
        {niatOpen && (
          <div className="p-6 space-y-6">
            <div className="flex space-x-2 border-b border-slate-100 dark:border-slate-800 pb-3 overflow-x-auto">
              {(['night', 'day', 'iftar'] as const).map(tab => <button key={tab} onClick={() => setActiveNiatTab(tab)} className={`px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all duration-200 active:scale-[0.95] ${activeNiatTab === tab ? 'bg-emerald-600 text-white shadow-sm' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'}`}>{tab === 'night' ? 'Niat Malam' : tab === 'day' ? 'Niat Siang' : 'Doa Berbuka'}</button>)}
            </div>
            {activeNiatTab === 'night' && <div className="space-y-3 animate-in fade-in slide-in-from-bottom-2 duration-300"><h4 className="font-bold text-slate-900 dark:text-slate-100 text-sm">Niat Puasa Sunnah Daud (Malam Hari)</h4><p className="text-right font-arabic text-2xl leading-[2.5] text-slate-900 dark:text-slate-100">نَوَيْتُ صَوْمَ دَاوُدَ سُنَّةً لِلّٰهِ تَعَالَى</p><p className="italic text-slate-600 dark:text-slate-400 text-sm">"Nawaitu shauma Dāwuda sunnatal lillāhi ta'ālā."</p><p className="text-slate-700 dark:text-slate-300 text-sm">Artinya: "Saya niat puasa Daud, sunnah karena Allah Ta'ala."</p></div>}
            {activeNiatTab === 'day' && <div className="space-y-3 animate-in fade-in slide-in-from-bottom-2 duration-300"><h4 className="font-bold text-slate-900 dark:text-slate-100 text-sm">Niat Puasa Sunnah Mutlak / Siang Hari</h4><p className="text-right font-arabic text-2xl leading-[2.5] text-slate-900 dark:text-slate-100">نَوَيْتُ صَوْمَ هَذَا اليَوْمِ عَنْ أَدَاءِ سُنَّةِ دَاوُدَ لِلّٰهِ تَعَالَى</p><p className="italic text-slate-600 dark:text-slate-400 text-sm">"Nawaitu shauma hādzal yaumi 'an adā'i sunnati Dāwuda lillāhi ta'ālā."</p><p className="text-slate-700 dark:text-slate-300 text-sm">Artinya: "Saya niat puasa hari ini menunaikan sunnah Nabi Daud karena Allah Ta'ala."</p><div className="bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 p-3 rounded-xl text-xs text-amber-900 dark:text-amber-200"><p className="font-semibold">Syarat Fikih Niat Siang Hari:</p><p>Sah dilakukan sebelum Zuhur dengan syarat belum makan, minum, atau membatalkan puasa sejak fajar.</p></div></div>}
            {activeNiatTab === 'iftar' && <div className="space-y-3 animate-in fade-in slide-in-from-bottom-2 duration-300"><h4 className="font-bold text-slate-900 dark:text-slate-100 text-sm">Doa Berbuka Puasa (Shahih Abu Daud)</h4><p className="text-right font-arabic text-2xl leading-[2.5] text-slate-900 dark:text-slate-100">ذَهَبَ الظَّمَأُ وَابتَلَّتِ العُرُوقُ وَثَبَتَ الأَجْرُ إِنْ شَاءَ اللَّهُ</p><p className="italic text-slate-600 dark:text-slate-400 text-sm">"Dzahabad zhama'u wabtallatil 'urūqu wa tsabatal ajru insyā'allāh."</p><p className="text-slate-700 dark:text-slate-300 text-sm">Artinya: "Telah hilang rasa haus, urat-urat telah basah, dan pahala telah tetap insya Allah."</p></div>}
          </div>
        )}
      </div>

      {showMissedModal && (
        <div className="fixed inset-0 bg-slate-900/50 dark:bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-white/90 dark:bg-slate-900/90 backdrop-blur-xs rounded-2xl max-md:w-full max-w-md p-6 space-y-4 shadow-2xl border border-slate-200 dark:border-slate-800 animate-in zoom-in-95 duration-200">
            <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">Catat Alasan Berhalangan</h3>
            <div className="space-y-2">{(['Sakit', 'Safar', 'Haid / Halangan', 'Lupa / Udzur Lain'] as MissedReason[]).map(reason => <label key={reason} className="flex items-center space-x-3 p-3 border border-slate-200 dark:border-slate-700 rounded-xl cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"><input type="radio" name="missedReason" checked={selectedReason === reason} onChange={() => setSelectedReason(reason)} className="text-emerald-600 focus:ring-emerald-500 bg-transparent" /><span className="font-medium text-slate-800 dark:text-slate-200 text-sm">{reason}</span></label>)}</div>
            <textarea value={noteInput} onChange={e => setNoteInput(e.target.value)} placeholder="Catatan tambahan (opsional)..." className="w-full border border-slate-200 dark:border-slate-700 bg-white/50 dark:bg-slate-800/50 rounded-xl p-3 text-sm focus:ring-2 focus:ring-emerald-500 outline-none transition-all" rows={2} />
            <div className="flex space-x-3 pt-2"><button onClick={() => setShowMissedModal(false)} className="flex-1 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-medium py-2.5 rounded-xl text-sm transition-all duration-200 active:scale-[0.98]">Batal</button><button onClick={() => { logDayStatus(todayIso, 'MISSED', selectedReason, noteInput); setShowMissedModal(false); setNoteInput(''); }} className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-medium py-2.5 rounded-xl text-sm shadow-sm transition-all duration-200 active:scale-[0.98]">Simpan</button></div>
          </div>
        </div>
      )}
    </div>
  );
};
