import React, { useState, useMemo } from 'react';
import { useDaud } from '../context/DaudContext';
import { getDayStatus } from '../utils/scheduleEngine';
import { toHijri } from '../utils/hijriUtils';
import { getLocalDateString, triggerHaptic } from '../utils/dateUtils';
import { Sun, Moon, CheckCircle2, XCircle, AlertTriangle, BookOpen, ChevronDown, ChevronUp, PlusCircle } from 'lucide-react';
import type { MissedReason } from '../types/daud';

interface TodayPageProps {
  onNavigateToCalendar: () => void;
}

export const TodayPage: React.FC<TodayPageProps> = ({ onNavigateToCalendar }) => {
  const { state, logDayStatus, removeDayLog } = useDaud();

  const handleLog = (date: string, status: any, reason?: any, note?: any) => {
    triggerHaptic();
    logDayStatus(date, status, reason, note);
  };

  const handleRemove = (date: string) => {
    triggerHaptic();
    removeDayLog(date);
  };

  const todayIso = getLocalDateString();
  const hijri = toHijri(todayIso, state.settings.hijriOffset);

  const activeGoal = state.activeGoal;
  const dayStatus = activeGoal ? getDayStatus(todayIso, activeGoal, state.settings.hijriOffset) : 'SCHEDULED_REST';
  const todayLog = state.logs[todayIso];

  const [showMissedModal, setShowMissedModal] = useState(false);
  const [selectedReason, setSelectedReason] = useState<MissedReason>('Sakit');
  const [noteInput, setNoteInput] = useState('');
  const [activeNiatTab, setActiveNiatTab] = useState<'night' | 'day' | 'iftar'>('night');
  const [niatOpen, setNiatOpen] = useState(true);

  const hour = new Date().getHours();
  const greeting = useMemo(() => {
    if (hour >= 3 && hour < 5) {
      return dayStatus === 'SCHEDULED_FAST' 
        ? "Waktunya sahur & niat untuk Puasa Daud hari ini." 
        : "Selamat menunaikan ibadah di waktu Subuh.";
    }
    if (hour >= 17 && hour <= 18) {
      if (dayStatus === 'SCHEDULED_FAST' && !todayLog) return "Sebentar lagi waktu berbuka, tetap semangat!";
      return "Selamat sore, semoga harimu berkah.";
    }
    if (hour >= 19) {
      return tomorrowStatus === 'SCHEDULED_FAST' 
        ? "Besok jadwal Puasa Daud, siapkan energi." 
        : "Besok jadwal istirahat, selamat beristirahat.";
    }
    if (hour >= 5 && hour < 11) return "Semangat pagi! Jalani hari dengan penuh syukur.";
    return "Tetap konsisten dalam ibadah sunnah.";
  }, [hour, dayStatus, todayLog, tomorrowStatus]);

  const tomorrowDate = new Date();
  tomorrowDate.setDate(tomorrowDate.getDate() + 1);
  const tomorrowIso = getLocalDateString(tomorrowDate);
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
    <div className="flex flex-col space-y-4 h-full pb-4 md:pb-0 overflow-y-auto no-scrollbar">
      <div className="bg-earth-surface backdrop-blur-xs rounded-2xl p-4 border border-earth-border shadow-2xs shrink-0">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <span className="text-[10px] font-bold uppercase tracking-wider text-earth-primary bg-earth-primary/10 px-2 py-0.5 rounded-md tabular-nums">{formatHijriString(hijri)}</span>
            <h2 className="text-lg font-bold text-earth-text mt-1 truncate">{formatGregorianString(todayIso)}</h2>
            <p className="text-[10px] text-earth-muted font-medium mt-0.5 animate-in fade-in slide-in-from-left-1 duration-500">{greeting}</p>
          </div>
          <div className="shrink-0">
            {dayStatus === 'SCHEDULED_FAST' && <div className="flex items-center space-x-1.5 bg-earth-primary text-white px-3 py-1.5 rounded-lg shadow-2xs text-xs font-bold"><Sun className="w-3.5 h-3.5" /><span>Puasa</span></div>}
            {dayStatus === 'SCHEDULED_REST' && <div className="flex items-center space-x-1.5 bg-amber-600 text-white px-3 py-1.5 rounded-lg shadow-2xs text-xs font-bold"><Moon className="w-3.5 h-3.5" /><span>Libur</span></div>}
            {(dayStatus === 'FORBIDDEN_SYARIAH' || dayStatus === 'RAMADAN_OBLIGATORY' || dayStatus === 'MANUAL_FORBIDDEN') && <div className="flex items-center space-x-1.5 bg-earth-terracotta text-white px-3 py-1.5 rounded-lg shadow-2xs text-xs font-bold"><AlertTriangle className="w-3.5 h-3.5" /><span>Jeda</span></div>}
          </div>
        </div>
      </div>

      {activeGoal ? (
        <div className="bg-earth-surface backdrop-blur-xs rounded-2xl p-4 border border-earth-border shadow-2xs space-y-3 shrink-0">
          <div className="flex items-center justify-between border-b border-earth-border pb-2">
            <h3 className="text-sm font-bold text-earth-text">Check-in</h3>
            <span className="text-[10px] text-earth-muted font-medium">Ketuk status</span>
          </div>

          <div>
            {todayLog ? (
              <div className={`p-3 rounded-xl border flex items-center justify-between transition-colors ${todayLog.status === 'COMPLETED' ? 'bg-earth-primary/10 border-earth-primary/30 text-earth-text' : 'bg-earth-terracotta-bg border-earth-terracotta/30 text-earth-text'}`}>
                <div className="flex items-center space-x-2">
                  {todayLog.status === 'COMPLETED' ? <CheckCircle2 className="w-5 h-5 text-earth-primary" /> : <XCircle className="w-5 h-5 text-earth-terracotta" />}
                  <div className="min-w-0">
                    <p className="font-bold text-xs truncate">{todayLog.status === 'COMPLETED' ? 'Selesai' : todayLog.reason}</p>
                    {todayLog.note && <p className="text-[10px] opacity-80 truncate">{todayLog.note}</p>}
                  </div>
                </div>
                <button onClick={() => handleRemove(todayIso)} className="text-[10px] underline font-bold opacity-75 hover:opacity-100 shrink-0">Ubah</button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                {dayStatus === 'SCHEDULED_FAST' ? (
                  <>
                    <button 
                      onClick={() => handleLog(todayIso, 'COMPLETED')} 
                      className="bg-earth-primary hover:bg-earth-primary-hover text-white font-bold py-3 rounded-xl flex items-center justify-center space-x-1.5 shadow-2xs transition-all active:scale-[0.98] text-xs"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Selesai</span>
                    </button>
                    <button 
                      onClick={() => { triggerHaptic(); setShowMissedModal(true); }} 
                      className="bg-earth-bg hover:bg-earth-surface border border-earth-border text-earth-text font-bold py-3 rounded-xl flex items-center justify-center space-x-1.5 transition-all active:scale-[0.98] text-xs"
                    >
                      <XCircle className="w-4 h-4 text-earth-terracotta" />
                      <span>Batal</span>
                    </button>
                  </>
                ) : dayStatus === 'SCHEDULED_REST' ? (
                  <>
                    <button 
                      onClick={() => handleLog(todayIso, 'MISSED', 'Lupa / Udzur Lain', 'Dicatat manual berpuasa di hari libur')} 
                      className="bg-earth-bg hover:bg-earth-surface border border-earth-border text-earth-text font-bold py-3 rounded-xl flex items-center justify-center space-x-1.5 transition-all active:scale-[0.98] text-xs"
                    >
                      <Sun className="w-4 h-4 text-earth-primary" />
                      <span>Catat Puasa</span>
                    </button>
                    <div className="bg-earth-bg/50 border border-earth-border border-dashed rounded-xl flex items-center justify-center text-center p-2">
                      <span className="text-[10px] text-earth-muted leading-tight">Jadwal istirahat.</span>
                    </div>
                  </>
                ) : (
                  <div className="col-span-full bg-earth-terracotta-bg/50 border border-earth-terracotta/20 rounded-xl p-3 text-earth-text text-center text-[11px] font-medium leading-tight">
                    Jeda syariat. Tidak dijadwalkan puasa.
                  </div>
                )}
              </div>
            )}
          </div>

          {dayStatus === 'SCHEDULED_REST' && !todayLog && (
            <div className="pt-2 text-[10px] flex justify-between items-center text-earth-muted border-t border-earth-border">
              <span>Besok:</span>
              <span className="font-bold text-earth-text">{tomorrowStatus === 'SCHEDULED_FAST' ? 'Puasa ☀️' : 'Istirahat 🌙'}</span>
            </div>
          )}
        </div>
      ) : (
        <div className="bg-earth-surface backdrop-blur-xs rounded-2xl p-6 border border-earth-border shadow-2xs text-center space-y-3 shrink-0"><p className="text-earth-muted text-xs font-medium">Belum ada Goal aktif.</p><button onClick={onNavigateToCalendar} className="inline-flex items-center space-x-2 bg-earth-primary text-white font-bold px-4 py-2.5 rounded-xl text-xs shadow-2xs"><PlusCircle className="w-4 h-4" /><span>Buat Goal</span></button></div>
      )}

      <div className="bg-earth-surface backdrop-blur-xs rounded-2xl border border-earth-border shadow-2xs overflow-hidden flex-1 flex flex-col min-h-0">
        <div onClick={() => { triggerHaptic(); setNiatOpen(!niatOpen); }} className="p-3 bg-earth-bg border-b border-earth-border flex items-center justify-between cursor-pointer shrink-0"><div className="flex items-center space-x-2 text-earth-text font-bold text-sm"><BookOpen className="w-4 h-4 text-earth-primary" /><span>Niat & Doa</span></div>{niatOpen ? <ChevronUp className="w-4 h-4 text-earth-muted" /> : <ChevronDown className="w-4 h-4 text-earth-muted" />}</div>
        {niatOpen && (
          <div className="p-4 space-y-4 overflow-y-auto flex-1">
            <div className="flex space-x-1.5 border-b border-earth-border pb-2 overflow-x-auto no-scrollbar shrink-0">
              {(['night', 'day', 'iftar'] as const).map(tab => <button key={tab} onClick={() => { triggerHaptic(); setActiveNiatTab(tab); }} className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition-all ${activeNiatTab === tab ? 'bg-earth-primary text-white' : 'bg-earth-bg text-earth-muted'}`}>{tab === 'night' ? 'Malam' : tab === 'day' ? 'Siang' : 'Berbuka'}</button>)}
            </div>
            {activeNiatTab === 'night' && <div className="space-y-2 animate-in fade-in slide-in-from-bottom-1 duration-300"><h4 className="font-bold text-earth-text text-xs">Puasa Daud (Malam Hari)</h4><p className="text-right font-arabic text-xl leading-relaxed text-earth-text">نَوَيْتُ صَوْمَ دَاوُدَ سُنَّةً لِلّٰهِ تَعَالَى</p><p className="italic text-earth-muted text-[10px]">"Nawaitu shauma Dāwuda sunnatal lillāhi ta'ālā."</p></div>}
            {activeNiatTab === 'day' && <div className="space-y-2 animate-in fade-in slide-in-from-bottom-1 duration-300"><h4 className="font-bold text-earth-text text-xs">Siang Hari (Mutlak)</h4><p className="text-right font-arabic text-xl leading-relaxed text-earth-text">نَوَيْتُ صَوْمَ هَذَا اليَوْمِ عَنْ أَدَاءِ سُنَّةِ دَاوُدَ لِلّٰهِ تَعَالَى</p><p className="italic text-earth-muted text-[10px]">"Nawaitu shauma hādzal yaumi 'an adā'i sunnati Dāwuda lillāhi ta'ālā."</p></div>}
            {activeNiatTab === 'iftar' && <div className="space-y-2 animate-in fade-in slide-in-from-bottom-1 duration-300"><h4 className="font-bold text-earth-text text-xs">Doa Berbuka</h4><p className="text-right font-arabic text-xl leading-relaxed text-earth-text">ذَهَبَ الظَّمَأُ وَابتَلَّتِ العُرُوقُ وَثَبَتَ الأَجْرُ إِنْ شَاءَ اللَّهُ</p><p className="italic text-earth-muted text-[10px]">"Dzahabad zhama'u wabtallatil 'urūqu wa tsabatal ajru insyā'allāh."</p></div>}
          </div>
        )}
      </div>

      {showMissedModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs z-50 flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-earth-surface rounded-2xl max-md:w-full max-w-md p-6 space-y-4 shadow-2xl border border-earth-border animate-in zoom-in-95 duration-200">
            <h3 className="text-lg font-bold text-earth-text">Catat Alasan Berhalangan</h3>
            <div className="space-y-2">{(['Sakit', 'Safar', 'Haid / Halangan', 'Lupa / Udzur Lain'] as MissedReason[]).map(reason => <label key={reason} className="flex items-center space-x-3 p-3 border border-earth-border rounded-xl cursor-pointer hover:bg-earth-bg transition-colors"><input type="radio" name="missedReason" checked={selectedReason === reason} onChange={() => setSelectedReason(reason)} className="text-earth-primary focus:ring-earth-primary bg-transparent" /><span className="font-medium text-earth-text text-sm">{reason}</span></label>)}</div>
            <textarea value={noteInput} onChange={e => setNoteInput(e.target.value)} placeholder="Catatan tambahan (opsional)..." className="w-full border border-earth-border bg-earth-bg rounded-xl p-3 text-sm focus:ring-2 focus:ring-earth-primary outline-none transition-all text-earth-text" rows={2} />
            <div className="flex space-x-3 pt-2"><button onClick={() => setShowMissedModal(false)} className="flex-1 bg-earth-bg hover:bg-earth-surface border border-earth-border text-earth-text font-medium py-2.5 rounded-xl text-sm transition-all duration-200 active:scale-[0.98]">Batal</button><button onClick={() => { logDayStatus(todayIso, 'MISSED', selectedReason, noteInput); setShowMissedModal(false); setNoteInput(''); }} className="flex-1 bg-earth-primary hover:bg-earth-primary-hover text-white font-medium py-2.5 rounded-xl text-sm shadow-2xs transition-all duration-200 active:scale-[0.98]">Simpan</button></div>
          </div>
        </div>
      )}
    </div>
  );
};
