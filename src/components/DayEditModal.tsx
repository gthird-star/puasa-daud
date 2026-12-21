import React, { useState } from 'react';
import type { AppStorageState, GoalPlan, MissedReason, LogStatus } from '../types/daud';
import { getDayStatus } from '../utils/scheduleEngine';
import { toHijri, getSyariahStatus } from '../utils/hijriUtils';
import { X, CheckCircle2, XCircle, RotateCcw, AlertTriangle } from 'lucide-react';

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
  const [showShiftConfirm, setShowShiftConfirm] = useState(false);
  const [targetShiftType, setTargetShiftType] = useState<'FAST' | 'REST'>('REST');

  const months = [
    '', 'Muharram', 'Safar', 'Rabiul Awal', 'Rabiul Akhir', 
    'Jumadil Awal', 'Jumadil Akhir', 'Rajab', 'Sya\'ban', 
    'Ramadan', 'Syawal', 'Dzulkaidah', 'Dzulhijjah'
  ];
  const hijriString = `${hijri.day} ${months[hijri.month] || ''} ${hijri.year} H`;

  const handleInitiateShift = (type: 'FAST' | 'REST') => {
    setTargetShiftType(type);
    setShowShiftConfirm(true);
  };

  return (
    <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs z-50 flex items-center justify-center p-4">
      <div className="bg-earth-surface rounded-2xl max-w-md w-full p-6 space-y-6 shadow-2xl max-h-[90vh] overflow-y-auto border border-earth-border">
        <div className="flex items-center justify-between border-b border-earth-border pb-4">
          <div>
            <h3 className="text-lg font-bold text-earth-text">{formattedDate}</h3>
            <p className="text-xs text-earth-primary font-semibold tabular-nums">{hijriString}</p>
          </div>
          <button onClick={onClose} className="p-2 text-earth-muted hover:text-earth-text rounded-xl">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Status Badge */}
        <div className="p-3 bg-earth-bg rounded-xl border border-earth-border flex items-center justify-between">
          <span className="text-xs font-semibold text-earth-muted">Status Saat Ini:</span>
          <span className="text-xs font-bold px-3 py-1 rounded-full bg-earth-primary/10 text-earth-primary tabular-nums">
            {currentStatus}
          </span>
        </div>

        {/* Syariah Lock Check */}
        {(syariah === 'FORBIDDEN_SYARIAH' || syariah === 'RAMADAN_OBLIGATORY') ? (
          <div className="bg-earth-terracotta-bg border border-earth-terracotta/30 rounded-xl p-4 text-earth-text text-xs space-y-2">
            <p className="font-bold flex items-center space-x-1.5"><AlertTriangle className="w-4 h-4 text-earth-terracotta" /><span>Hari Terkunci Syariat / Ramadan</span></p>
            <p>
              {syariah === 'RAMADAN_OBLIGATORY' 
                ? 'Jatuh pada bulan suci Ramadan. Wajib berpuasa wajib sebulan penuh, tidak dapat diubah menjadi puasa sunnah Daud.' 
                : 'Jatuh pada hari Idulfitri atau Hari Tasyrik (10-13 Dzulhijjah). Diharamkan berpuasa sunnah pada hari ini.'}
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {/* 1. Realisasi Pencatatan & Refleksi */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-earth-muted">1. Catat Realisasi & Refleksi Harian</h4>
              
              {log ? (
                <div className="p-3 bg-earth-bg rounded-xl border border-earth-border flex items-center justify-between text-sm">
                  <div>
                    <p className="font-semibold text-earth-text">
                      {log.status === 'COMPLETED' ? '✅ Selesai Puasa' : `❌ Berhalangan (${log.reason})`}
                    </p>
                    {log.note && <p className="text-xs text-earth-muted italic mt-0.5">"{log.note}"</p>}
                  </div>
                  <button
                    onClick={() => onRemoveLog(date)}
                    className="text-xs text-earth-terracotta font-medium underline"
                  >
                    Hapus Log
                  </button>
                </div>
              ) : (
                <div className="flex gap-2">
                  <button
                    onClick={() => {
                      const notePrompt = prompt('Catatan / Refleksi singkat (opsional):', noteInput) || undefined;
                      onLogDay(date, 'COMPLETED', undefined, notePrompt);
                    }}
                    className="flex-1 bg-earth-primary hover:bg-earth-primary-hover text-white font-medium py-2.5 px-3 rounded-xl text-xs flex items-center justify-center space-x-1 transition-colors shadow-2xs"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Puasa Selesai</span>
                  </button>
                  <button
                    onClick={() => setShowMissedForm(true)}
                    className="flex-1 bg-earth-bg hover:bg-earth-surface border border-earth-border text-earth-text font-medium py-2.5 px-3 rounded-xl text-xs flex items-center justify-center space-x-1 transition-colors"
                  >
                    <XCircle className="w-4 h-4 text-earth-muted" />
                    <span>Berhalangan</span>
                  </button>
                </div>
              )}

              {showMissedForm && (
                <div className="bg-earth-bg p-4 rounded-xl border border-earth-border space-y-3">
                  <p className="text-xs font-bold text-earth-text">Pilih Alasan Berhalangan:</p>
                  <div className="space-y-2">
                    {(['Sakit', 'Safar', 'Haid / Halangan', 'Lupa / Udzur Lain'] as MissedReason[]).map(r => (
                      <label key={r} className="flex items-center space-x-2 text-xs cursor-pointer">
                        <input
                          type="radio"
                          name="modalMissedReason"
                          checked={missedReason === r}
                          onChange={() => setMissedReason(r)}
                          className="text-earth-primary focus:ring-earth-primary"
                        />
                        <span className="text-earth-text">{r}</span>
                      </label>
                    ))}
                  </div>
                  <input
                    type="text"
                    placeholder="Catatan refleksi / alasan (opsional)..."
                    value={noteInput}
                    onChange={e => setNoteInput(e.target.value)}
                    className="w-full border border-earth-border bg-earth-surface rounded-lg p-2 text-xs focus:outline-none focus:ring-1 focus:ring-earth-primary text-earth-text"
                  />
                  <div className="flex space-x-2">
                    <button
                      onClick={() => setShowMissedForm(false)}
                      className="flex-1 bg-earth-surface border border-earth-border text-earth-text py-1.5 rounded-lg text-xs font-medium"
                    >
                      Batal
                    </button>
                    <button
                      onClick={() => {
                        onLogDay(date, 'MISSED', missedReason, noteInput);
                        setShowMissedForm(false);
                      }}
                      className="flex-1 bg-earth-primary text-white py-1.5 rounded-lg text-xs font-medium shadow-2xs"
                    >
                      Simpan
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* 2. Geser Siklus (Shift Cycle) dengan Modal Konfirmasi */}
            <div className="space-y-3 pt-2 border-t border-earth-border">
              <h4 className="text-xs font-bold uppercase tracking-wider text-earth-muted">2. Geser Siklus (Shift Cycle)</h4>
              <p className="text-xs text-earth-muted">
                Membalikkan status hari ini dan menggeser seluruh pola selang-seling hari setelahnya.
              </p>
              
              <div className="flex gap-2">
                <button
                  onClick={() => handleInitiateShift(currentStatus === 'SCHEDULED_FAST' ? 'REST' : 'FAST')}
                  className="flex-1 bg-amber-600 hover:bg-amber-700 text-white font-medium py-2.5 px-3 rounded-xl text-xs transition-colors shadow-2xs"
                >
                  Balikkan ke {currentStatus === 'SCHEDULED_FAST' ? 'Libur 🌙' : 'Puasa ☀️'}
                </button>
                {hasOverride && (
                  <button
                    onClick={() => onRemoveAnchorOverride(date)}
                    className="bg-earth-bg hover:bg-earth-surface border border-earth-border text-earth-text px-3 rounded-xl text-xs font-medium flex items-center space-x-1"
                    title="Reset Pergeseran"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Reset</span>
                  </button>
                )}
              </div>
            </div>

            {/* 3. Tandai Jeda Syariat Manual */}
            <div className="space-y-3 pt-2 border-t border-earth-border">
              <h4 className="text-xs font-bold uppercase tracking-wider text-earth-muted">3. Jeda / Libur Manual</h4>
              <label className="flex items-center space-x-3 p-3 bg-earth-bg rounded-xl border border-earth-border cursor-pointer hover:bg-earth-surface">
                <input
                  type="checkbox"
                  checked={isManualForbidden}
                  onChange={() => onToggleManualForbidden(date)}
                  className="rounded text-earth-primary focus:ring-earth-primary w-4 h-4 bg-transparent border-earth-border"
                />
                <div className="text-xs">
                  <span className="font-semibold text-earth-text block">Jadikan Jeda / Libur Manual</span>
                  <span className="text-earth-muted">Mengeluarkan tanggal ini dari siklus puasa Daud tanpa menggeser urutan berikutnya.</span>
                </div>
              </label>
            </div>
          </div>
        )}
      </div>

      {/* Confirmation Modal for Shift Cycle */}
      {showShiftConfirm && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-60 flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-earth-surface rounded-2xl max-w-sm w-full p-6 space-y-4 shadow-2xl border border-earth-border animate-in zoom-in-95 duration-200">
            <h4 className="font-bold text-earth-text text-base flex items-center space-x-2">
              <AlertTriangle className="w-5 h-5 text-amber-600" />
              <span>Konfirmasi Pergeseran Siklus</span>
            </h4>
            <div className="text-xs space-y-2 text-earth-muted leading-relaxed">
              <p>
                Jadwal puasa berikutnya akan bergeser menyesuaikan perubahan pada tanggal <strong className="text-earth-text tabular-nums">{formattedDate}</strong> menjadi <strong className="text-earth-text">{targetShiftType === 'FAST' ? 'Puasa ☀️' : 'Libur 🌙'}</strong>.
              </p>
              <div className="bg-earth-bg p-3 rounded-xl border border-earth-border text-earth-text space-y-1">
                <p className="font-semibold">Aturan Syariah:</p>
                <p>Hari haram (1 Syawal & 10–13 Zulhijjah) serta bulan Ramadan tetap otomatis dilewati tanpa merusak urutan.</p>
              </div>
            </div>
            <div className="flex space-x-3 pt-2">
              <button
                onClick={() => setShowShiftConfirm(false)}
                className="flex-1 bg-earth-bg hover:bg-earth-surface border border-earth-border text-earth-text font-medium py-2.5 rounded-xl text-xs transition-all"
              >
                Batal
              </button>
              <button
                onClick={() => {
                  onSetAnchorOverride(date, targetShiftType);
                  setShowShiftConfirm(false);
                  onClose();
                }}
                className="flex-1 bg-earth-primary hover:bg-earth-primary-hover text-white font-medium py-2.5 rounded-xl text-xs shadow-2xs transition-all"
              >
                Terapkan Pergeseran
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
