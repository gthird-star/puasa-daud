import React, { useState } from 'react';
import type { AppStorageState, MissedReason } from '../types/daud';
import { getDayStatus } from '../utils/scheduleEngine';
import { toHijri } from '../utils/hijriUtils';
import { Sun, Moon, CheckCircle2, XCircle, AlertTriangle, BookOpen, ChevronDown, ChevronUp, PlusCircle } from 'lucide-react';

interface TodayPageProps {
  store: AppStorageState;
  onLogDay: (date: string, status: 'COMPLETED' | 'MISSED', reason?: MissedReason, note?: string) => void;
  onRemoveLog: (date: string) => void;
  onNavigateToCalendar: () => void;
}

export const TodayPage: React.FC<TodayPageProps> = ({ store, onLogDay, onRemoveLog, onNavigateToCalendar }) => {
  const todayIso = new Date().toISOString().split('T')[0];
  const hijri = toHijri(todayIso, store.settings.hijriOffset);

  const [activeGoal] = useState(store.activeGoal);
  const dayStatus = activeGoal ? getDayStatus(todayIso, activeGoal, store.settings.hijriOffset) : 'SCHEDULED_REST';
  const todayLog = store.logs[todayIso];

  // Modal / Form state for missed reason
  const [showMissedModal, setShowMissedModal] = useState(false);
  const [selectedReason, setSelectedReason] = useState<MissedReason>('Sakit');
  const [noteInput, setNoteInput] = useState('');

  // Niat tab state
  const [activeNiatTab, setActiveNiatTab] = useState<'night' | 'day' | 'iftar'>('night');
  const [niatOpen, setNiatOpen] = useState(true);

  // Tomorrow calculation
  const tomorrowDate = new Date();
  tomorrowDate.setDate(tomorrowDate.getDate() + 1);
  const tomorrowIso = tomorrowDate.toISOString().split('T')[0];
  const tomorrowStatus = activeGoal ? getDayStatus(tomorrowIso, activeGoal, store.settings.hijriOffset) : 'SCHEDULED_REST';

  const formatHijriString = (h: { day: number; month: number; year: number }) => {
    const months = [
      '', 'Muharram', 'Safar', 'Rabiul Awal', 'Rabiul Akhir', 
      'Jumadil Awal', 'Jumadil Akhir', 'Rajab', 'Sya\'ban', 
      'Ramadan', 'Syawal', 'Dzulkaidah', 'Dzulhijjah'
    ];
    return `${h.day} ${months[h.month] || ''} ${h.year} H`;
  };

  const formatGregorianString = (iso: string) => {
    const d = new Date(iso);
    return d.toLocaleDateString('id-ID', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
  };

  return (
    <div className="space-y-6">
      {/* Header Info */}
      <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-emerald-600 bg-emerald-50 px-3 py-1 rounded-full">
              {formatHijriString(hijri)}
            </span>
            <h2 className="text-2xl font-bold text-slate-900 mt-2">{formatGregorianString(todayIso)}</h2>
          </div>
          
          {/* Status Badge */}
          <div>
            {dayStatus === 'SCHEDULED_FAST' && (
              <div className="flex items-center space-x-2 bg-emerald-600 text-white px-4 py-2 rounded-xl shadow-md shadow-emerald-600/20">
                <Sun className="w-5 h-5" />
                <span className="font-semibold">Jadwal Puasa Daud</span>
              </div>
            )}
            {dayStatus === 'SCHEDULED_REST' && (
              <div className="flex items-center space-x-2 bg-amber-500 text-white px-4 py-2 rounded-xl shadow-md shadow-amber-500/20">
                <Moon className="w-5 h-5" />
                <span className="font-semibold">Jadwal Berbuka (Istirahat)</span>
              </div>
            )}
            {(dayStatus === 'FORBIDDEN_SYARIAH' || dayStatus === 'RAMADAN_OBLIGATORY' || dayStatus === 'MANUAL_FORBIDDEN') && (
              <div className="flex items-center space-x-2 bg-rose-500 text-white px-4 py-2 rounded-xl shadow-md shadow-rose-500/20">
                <AlertTriangle className="w-5 h-5" />
                <span className="font-semibold">
                  {dayStatus === 'RAMADAN_OBLIGATORY' ? 'Ramadan (Wajib)' : 'Jeda Syariat / Manual'}
                </span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Action / Log Card */}
      {activeGoal ? (
        <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm space-y-4">
          <h3 className="text-lg font-bold text-slate-900">Aksi & Pencatatan Hari Ini</h3>
          
          {dayStatus === 'SCHEDULED_FAST' && (
            <div className="space-y-4">
              {todayLog ? (
                <div className={`p-4 rounded-xl border flex items-center justify-between ${
                  todayLog.status === 'COMPLETED' ? 'bg-emerald-50 border-emerald-200 text-emerald-900' : 'bg-rose-50 border-rose-200 text-rose-900'
                }`}>
                  <div className="flex items-center space-x-3">
                    {todayLog.status === 'COMPLETED' ? <CheckCircle2 className="w-6 h-6 text-emerald-600" /> : <XCircle className="w-6 h-6 text-rose-600" />}
                    <div>
                      <p className="font-semibold">
                        {todayLog.status === 'COMPLETED' ? 'Puasa Hari Ini Selesai' : `Berhalangan: ${todayLog.reason}`}
                      </p>
                      {todayLog.note && <p className="text-sm opacity-80">{todayLog.note}</p>}
                    </div>
                  </div>
                  <button
                    onClick={() => onRemoveLog(todayIso)}
                    className="text-xs underline font-medium opacity-75 hover:opacity-100"
                  >
                    Ubah Status
                  </button>
                </div>
              ) : (
                <div className="flex flex-col sm:flex-row gap-3">
                  <button
                    onClick={() => onLogDay(todayIso, 'COMPLETED')}
                    className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-medium py-3 px-4 rounded-xl flex items-center justify-center space-x-2 transition-colors shadow-sm"
                  >
                    <CheckCircle2 className="w-5 h-5" />
                    <span>Tandai Puasa Selesai</span>
                  </button>
                  <button
                    onClick={() => setShowMissedModal(true)}
                    className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium py-3 px-4 rounded-xl flex items-center justify-center space-x-2 transition-colors"
                  >
                    <XCircle className="w-5 h-5 text-slate-500" />
                    <span>Batal / Terlewat</span>
                  </button>
                </div>
              )}
            </div>
          )}

          {dayStatus === 'SCHEDULED_REST' && (
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-amber-900 space-y-2">
              <p className="font-semibold">Hari Ini Waktunya Berbuka (Istirahat)</p>
              <p className="text-sm opacity-90">
                Manfaatkan hari ini untuk memulihkan energi sebelum melanjutkan puasa sunnah esok hari.
              </p>
              <div className="pt-2 border-t border-amber-200/60 text-xs flex justify-between items-center">
                <span>Pratinjau Besok:</span>
                <span className="font-bold">
                  {tomorrowStatus === 'SCHEDULED_FAST' ? 'Jadwal Puasa ☀️' : 'Jadwal Istirahat 🌙'}
                </span>
              </div>
            </div>
          )}

          {(dayStatus === 'FORBIDDEN_SYARIAH' || dayStatus === 'RAMADAN_OBLIGATORY' || dayStatus === 'MANUAL_FORBIDDEN') && (
            <div className="bg-slate-100 rounded-xl p-4 text-slate-700 text-sm">
              <p className="font-semibold">Hari Jeda Syariat / Terlarang Berpuasa</p>
              <p className="mt-1">
                {dayStatus === 'RAMADAN_OBLIGATORY' 
                  ? 'Bulan Suci Ramadan, diwajibkan puasa wajib sebulan penuh.' 
                  : 'Hari Idulfitri / Tasyrik / Jeda Manual, diharamkan/dilarang berpuasa sunnah.'}
              </p>
            </div>
          )}
        </div>
      ) : (
        <div className="bg-white rounded-2xl p-8 border border-slate-100 shadow-sm text-center space-y-4">
          <p className="text-slate-600 font-medium">Belum ada Goal Puasa Daud yang aktif.</p>
          <button
            onClick={onNavigateToCalendar}
            className="inline-flex items-center space-x-2 bg-emerald-600 hover:bg-emerald-700 text-white font-medium px-5 py-3 rounded-xl transition-colors shadow-sm"
          >
            <PlusCircle className="w-5 h-5" />
            <span>Buat Goal Baru Sekarang</span>
          </button>
        </div>
      )}

      {/* Panduan Niat & Doa (Collapsible) */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <div
          onClick={() => setNiatOpen(!niatOpen)}
          className="p-4 bg-slate-50 border-b border-slate-100 flex items-center justify-between cursor-pointer"
        >
          <div className="flex items-center space-x-2 text-slate-900 font-bold">
            <BookOpen className="w-5 h-5 text-emerald-600" />
            <span>Panduan Niat & Doa Puasa Daud</span>
          </div>
          {niatOpen ? <ChevronUp className="w-5 h-5 text-slate-500" /> : <ChevronDown className="w-5 h-5 text-slate-500" />}
        </div>

        {niatOpen && (
          <div className="p-6 space-y-6">
            {/* Tab buttons */}
            <div className="flex space-x-2 border-b border-slate-100 pb-3">
              <button
                onClick={() => setActiveNiatTab('night')}
                className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors ${
                  activeNiatTab === 'night' ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                Niat Malam Hari
              </button>
              <button
                onClick={() => setActiveNiatTab('day')}
                className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors ${
                  activeNiatTab === 'day' ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                Niat Siang Hari
              </button>
              <button
                onClick={() => setActiveNiatTab('iftar')}
                className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors ${
                  activeNiatTab === 'iftar' ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                Doa Berbuka
              </button>
            </div>

            {activeNiatTab === 'night' && (
              <div className="space-y-3">
                <h4 className="font-bold text-slate-900 text-sm">Niat Puasa Sunnah Daud (Malam Hari)</h4>
                <p className="text-right font-arabic text-2xl leading-loose text-slate-900">
                  نَوَيْتُ صَوْمَ دَاوُدَ سُنَّةً لِلّٰهِ تَعَالَى
                </p>
                <p className="italic text-slate-600 text-sm">
                  "Nawaitu shauma Dāwuda sunnatal lillāhi ta'ālā."
                </p>
                <p className="text-slate-700 text-sm">
                  Artinya: "Saya niat puasa Daud, sunnah karena Allah Ta'ala."
                </p>
              </div>
            )}

            {activeNiatTab === 'day' && (
              <div className="space-y-3">
                <h4 className="font-bold text-slate-900 text-sm">Niat Puasa Sunnah Mutlak / Siang Hari</h4>
                <p className="text-right font-arabic text-2xl leading-loose text-slate-900">
                  نَوَيْتُ صَوْمَ هَذَا اليَوْمِ عَنْ أَدَاءِ سُنَّةِ دَاوُدَ لِلّٰهِ تَعَالَى
                </p>
                <p className="italic text-slate-600 text-sm">
                  "Nawaitu shauma hādzal yaumi 'an adā'i sunnati Dāwuda lillāhi ta'ālā."
                </p>
                <p className="text-slate-700 text-sm">
                  Artinya: "Saya niat puasa hari ini menunaikan sunnah Nabi Daud karena Allah Ta'ala."
                </p>
                <div className="bg-amber-50 border border-amber-200 p-3 rounded-xl text-xs text-amber-900 space-y-1">
                  <p className="font-semibold">Syarat Fikih Niat Siang Hari:</p>
                  <p>Sah dilakukan sebelum tergelincir matahari (Zuhur) dengan syarat belum makan, minum, atau melakukan hal yang membatalkan puasa sejak terbit fajar.</p>
                </div>
              </div>
            )}

            {activeNiatTab === 'iftar' && (
              <div className="space-y-3">
                <h4 className="font-bold text-slate-900 text-sm">Doa Berbuka Puasa (Shahih Abu Daud)</h4>
                <p className="text-right font-arabic text-2xl leading-loose text-slate-900">
                  ذَهَبَ الظَّمَأُ وَابتَلَّتِ العُرُوقُ وَثَبَتَ الأَجْرُ إِنْ شَاءَ اللَّهُ
                </p>
                <p className="italic text-slate-600 text-sm">
                  "Dzahabad zhama'u wabtallatil 'urūqu wa tsabatal ajru insyā'allāh."
                </p>
                <p className="text-slate-700 text-sm">
                  Artinya: "Telah hilang rasa haus, urat-urat telah basah, dan pahala telah tetap insya Allah."
                </p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Missed Reason Modal */}
      {showMissedModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-md:w-full max-w-md p-6 space-y-4 shadow-xl">
            <h3 className="text-lg font-bold text-slate-900">Catat Alasan Berhalangan</h3>
            <p className="text-sm text-slate-600">Pilih alasan tidak dapat menunaikan puasa hari ini:</p>

            <div className="space-y-2">
              {(['Sakit', 'Safar', 'Haid / Halangan', 'Lupa / Udzur Lain'] as MissedReason[]).map(reason => (
                <label key={reason} className="flex items-center space-x-3 p-3 border border-slate-200 rounded-xl cursor-pointer hover:bg-slate-50">
                  <input
                    type="radio"
                    name="missedReason"
                    checked={selectedReason === reason}
                    onChange={() => setSelectedReason(reason)}
                    className="text-emerald-600 focus:ring-emerald-500"
                  />
                  <span className="font-medium text-slate-800 text-sm">{reason}</span>
                </label>
              ))}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Catatan Tambahan (Opsional)</label>
              <textarea
                value={noteInput}
                onChange={e => setNoteInput(e.target.value)}
                placeholder="Contoh: Demam sejak subuh..."
                className="w-full border border-slate-200 rounded-xl p-3 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                rows={2}
              />
            </div>

            <div className="flex space-x-3 pt-2">
              <button
                onClick={() => setShowMissedModal(false)}
                className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium py-2.5 rounded-xl text-sm transition-colors"
              >
                Batal
              </button>
              <button
                onClick={() => {
                  onLogDay(todayIso, 'MISSED', selectedReason, noteInput);
                  setShowMissedModal(false);
                  setNoteInput('');
                }}
                className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-medium py-2.5 rounded-xl text-sm transition-colors shadow-sm"
              >
                Simpan
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
