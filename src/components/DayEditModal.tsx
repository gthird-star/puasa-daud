import React, { useState } from 'react';
import type { AppStorageState, GoalPlan, MissedReason, LogStatus } from '../types/daud';
import { getDayStatus } from '../utils/scheduleEngine';
import { toHijri, getSyariahStatus } from '../utils/hijriUtils';
import { X, CheckCircle2, XCircle, RotateCcw } from 'lucide-react';

interface DayEditModalProps {
  date: string;
  store: AppStorageState;
  isOpen: boolean;
  onClose: () => void;
  onLogDay: (date: string, status: LogStatus, reason?: MissedReason, note?: string) => void;
  onRemoveLog: (date: string) => void;
  onSetAnchorOverride: (date: string, type: 'FAST' | 'REST') => void;
  onRemoveAnchorOverride: (date: string) => void;
  onToggleManualForbidden: (date: string) => void;
}

export const DayEditModal: React.FC<DayEditModalProps> = ({
  date,
  store,
  isOpen,
  onClose,
  onLogDay,
  onRemoveLog,
  onSetAnchorOverride,
  onRemoveAnchorOverride,
  onToggleManualForbidden,
}) => {
  if (!isOpen || !store.activeGoal) return null;

  const goal = store.activeGoal;
  const hijriOffset = store.settings.hijriOffset;
  const syariah = getSyariahStatus(date, hijriOffset);
  const isManualForbidden = goal.manualForbiddenDates.includes(date);
  const currentStatus = getDayStatus(date, goal, hijriOffset);
  const log = store.logs[date];
  const hasOverride = !!goal.cycleAnchorOverrides[date];

  const hijri = toHijri(date, hijriOffset);
  const formattedDate = new Date(date).toLocaleDateString('id-ID', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

  const [missedReason, setMissedReason] = useState<MissedReason>(log?.reason || 'Sakit');
  const [noteInput, setNoteInput] = useState(log?.note || '');
  const [showMissedForm, setShowMissedForm] = useState(false);

  const months = [
    '', 'Muharram', 'Safar', 'Rabiul Awal', 'Rabiul Akhir', 
    'Jumadil Awal', 'Jumadil Akhir', 'Rajab', 'Sya\'ban', 
    'Ramadan', 'Syawal', 'Dzulkaidah', 'Dzulhijjah'
  ];
  const hijriString = `${hijri.day} ${months[hijri.month] || ''} ${hijri.year} H`;

  return (
    <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-6 shadow-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <div>
            <h3 className="text-lg font-bold text-slate-900">{formattedDate}</h3>
            <p className="text-xs text-emerald-600 font-semibold">{hijriString}</p>
          </div>
          <button onClick={onClose} className="p-2 text-slate-400 hover:text-slate-600 rounded-xl">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Status Badge */}
        <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-between">
          <span className="text-xs font-semibold text-slate-600">Status Saat Ini:</span>
          <span className="text-xs font-bold px-3 py-1 rounded-full bg-emerald-100 text-emerald-800">
            {currentStatus}
          </span>
        </div>

        {/* Syariah Lock Check */}
        {(syariah === 'FORBIDDEN_SYARIAH' || syariah === 'RAMADAN_OBLIGATORY') ? (
          <div className="bg-rose-50 border border-rose-200 rounded-xl p-4 text-rose-900 text-xs space-y-2">
            <p className="font-bold">Hari Terkunci Syariat / Ramadan</p>
            <p>
              {syariah === 'RAMADAN_OBLIGATORY' 
                ? 'Jatuh pada bulan suci Ramadan. Wajib berpuasa wajib sebulan penuh, tidak dapat diubah menjadi puasa sunnah Daud.' 
                : 'Jatuh pada hari Idulfitri atau Hari Tasyrik (10-13 Dzulhijjah). Diharamkan berpuasa sunnah pada hari ini.'}
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {/* 1. Realisasi Pencatatan */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">1. Catat Realisasi Harian</h4>
              
              {log ? (
                <div className="p-3 bg-slate-50 rounded-xl border flex items-center justify-between text-sm">
                  <div>
                    <p className="font-semibold text-slate-800">
                      {log.status === 'COMPLETED' ? '✅ Selesai Puasa' : `❌ Berhalangan (${log.reason})`}
                    </p>
                    {log.note && <p className="text-xs text-slate-500">{log.note}</p>}
                  </div>
                  <button
                    onClick={() => onRemoveLog(date)}
                    className="text-xs text-rose-600 font-medium underline"
                  >
                    Hapus Log
                  </button>
                </div>
              ) : (
                <div className="flex gap-2">
                  <button
                    onClick={() => onLogDay(date, 'COMPLETED')}
                    className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-medium py-2.5 px-3 rounded-xl text-xs flex items-center justify-center space-x-1 transition-colors"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Puasa Selesai</span>
                  </button>
                  <button
                    onClick={() => setShowMissedForm(true)}
                    className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium py-2.5 px-3 rounded-xl text-xs flex items-center justify-center space-x-1 transition-colors"
                  >
                    <XCircle className="w-4 h-4 text-slate-500" />
                    <span>Berhalangan</span>
                  </button>
                </div>
              )}

              {showMissedForm && (
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3">
                  <p className="text-xs font-bold text-slate-700">Pilih Alasan Berhalangan:</p>
                  <div className="space-y-2">
                    {(['Sakit', 'Safar', 'Haid / Halangan', 'Lupa / Udzur Lain'] as MissedReason[]).map(r => (
                      <label key={r} className="flex items-center space-x-2 text-xs">
                        <input
                          type="radio"
                          name="modalMissedReason"
                          checked={missedReason === r}
                          onChange={() => setMissedReason(r)}
                        />
                        <span className="text-slate-700">{r}</span>
                      </label>
                    ))}
                  </div>
                  <input
                    type="text"
                    placeholder="Catatan tambahan (opsional)..."
                    value={noteInput}
                    onChange={e => setNoteInput(e.target.value)}
                    className="w-full border border-slate-200 rounded-lg p-2 text-xs focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  />
                  <div className="flex space-x-2">
                    <button
                      onClick={() => setShowMissedForm(false)}
                      className="flex-1 bg-slate-200 text-slate-700 py-1.5 rounded-lg text-xs font-medium"
                    >
                      Batal
                    </button>
                    <button
                      onClick={() => {
                        onLogDay(date, 'MISSED', missedReason, noteInput);
                        setShowMissedForm(false);
                      }}
                      className="flex-1 bg-emerald-600 text-white py-1.5 rounded-lg text-xs font-medium"
                    >
                      Simpan
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* 2. Geser Siklus (Skenario B) */}
            <div className="space-y-3 pt-2 border-t border-slate-100">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">2. Geser Siklus / Override Jadwal</h4>
              <p className="text-xs text-slate-500">
                Membalikkan status hari ini (Puasa ↔ Libur) dan menggeser seluruh pola selang-seling hari setelahnya.
              </p>
              
              <div className="flex gap-2">
                <button
                  onClick={() => onSetAnchorOverride(date, currentStatus === 'SCHEDULED_FAST' ? 'REST' : 'FAST')}
                  className="flex-1 bg-amber-500 hover:bg-amber-600 text-white font-medium py-2.5 px-3 rounded-xl text-xs transition-colors shadow-sm"
                >
                  Balikkan ke {currentStatus === 'SCHEDULED_FAST' ? 'Libur 🌙' : 'Puasa ☀️'}
                </button>
                {hasOverride && (
                  <button
                    onClick={() => onRemoveAnchorOverride(date)}
                    className="bg-slate-100 hover:bg-slate-200 text-slate-700 px-3 rounded-xl text-xs font-medium flex items-center space-x-1"
                    title="Reset Pergeseran"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Reset</span>
                  </button>
                )}
              </div>
            </div>

            {/* 3. Tandai Jeda Syariat Manual */}
            <div className="space-y-3 pt-2 border-t border-slate-100">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">3. Jeda / Libur Manual</h4>
              <label className="flex items-center space-x-3 p-3 bg-slate-50 rounded-xl border border-slate-200 cursor-pointer hover:bg-slate-100">
                <input
                  type="checkbox"
                  checked={isManualForbidden}
                  onChange={() => onToggleManualForbidden(date)}
                  className="rounded text-emerald-600 focus:ring-emerald-500 w-4 h-4"
                />
                <div className="text-xs">
                  <span className="font-semibold text-slate-800 block">Jadikan Jeda / Libur Manual</span>
                  <span className="text-slate-500">Mengeluarkan tanggal ini dari siklus puasa Daud tanpa menggeser urutan berikutnya.</span>
                </div>
              </label>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
