import React, { useState } from 'react';
import type { GoalPlan } from '../types/daud';
import { getDayStatus } from '../utils/scheduleEngine';
import { getLocalDateString } from '../utils/dateUtils';
import { X, Sparkles } from 'lucide-react';

interface GoalFormModalProps {
  initialGoal?: GoalPlan | null;
  isOpen: boolean;
  onClose: () => void;
  onSave: (goalData: Omit<GoalPlan, 'id' | 'isArchived' | 'cycleAnchorOverrides' | 'manualForbiddenDates'> & { cycleAnchorOverrides?: Record<string, 'FAST' | 'REST'>; manualForbiddenDates?: string[] }) => void;
  hijriOffset: number;
}

export const GoalFormModal: React.FC<GoalFormModalProps> = ({ initialGoal, isOpen, onClose, onSave, hijriOffset }) => {
  const todayIso = getLocalDateString();

  const [title, setTitle] = useState(initialGoal?.title || 'Goal Puasa Daud Utama');
  const [startDate, setStartDate] = useState(initialGoal?.startDate || todayIso);
  const [endDate, setEndDate] = useState(initialGoal?.endDate || '');
  const [startWithFasting, setStartWithFasting] = useState(initialGoal ? initialGoal.startWithFasting : true);

  if (!isOpen) return null;

  const handlePresetMonths = (months: number) => {
    const start = new Date(startDate);
    start.setMonth(start.getMonth() + months);
    setEndDate(getLocalDateString(start));
  };

  // Preview calculation
  let previewTotalDays = 0;
  let previewFastDays = 0;
  let previewRestDays = 0;
  let previewForbiddenDays = 0;

  if (startDate) {
    const end = endDate ? new Date(endDate) : new Date(startDate);
    if (!endDate) {
      end.setMonth(end.getMonth() + 1);
    }
    
    let curr = new Date(startDate);
    const tempGoal: GoalPlan = {
      id: 'preview',
      title,
      startDate,
      endDate,
      startWithFasting,
      isArchived: false,
      cycleAnchorOverrides: initialGoal?.cycleAnchorOverrides || {},
      manualForbiddenDates: initialGoal?.manualForbiddenDates || [],
    };

    while (curr <= end && previewTotalDays < 365) {
      const iso = getLocalDateString(curr);
      const status = getDayStatus(iso, tempGoal, hijriOffset);
      previewTotalDays++;
      if (status === 'SCHEDULED_FAST') previewFastDays++;
      else if (status === 'SCHEDULED_REST') previewRestDays++;
      else previewForbiddenDays++;

      curr.setDate(curr.getDate() + 1);
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      title,
      startDate,
      endDate: endDate || undefined,
      startWithFasting,
      cycleAnchorOverrides: initialGoal?.cycleAnchorOverrides || {},
      manualForbiddenDates: initialGoal?.manualForbiddenDates || [],
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-6 shadow-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <h3 className="text-xl font-bold text-slate-900">
            {initialGoal ? 'Edit Goal Puasa Daud' : 'Buat Goal Puasa Daud Baru'}
          </h3>
          <button onClick={onClose} className="p-2 text-slate-400 hover:text-slate-600 rounded-xl">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Judul Goal</label>
            <input
              type="text"
              required
              value={title}
              onChange={e => setTitle(e.target.value)}
              className="w-full border border-slate-200 rounded-xl p-3 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              placeholder="Contoh: Puasa Daud 2026"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Tanggal Mulai</label>
              <input
                type="date"
                required
                value={startDate}
                onChange={e => setStartDate(e.target.value)}
                className="w-full border border-slate-200 rounded-xl p-3 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Tanggal Selesai (Opsional)</label>
              <input
                type="date"
                value={endDate}
                onChange={e => setEndDate(e.target.value)}
                className="w-full border border-slate-200 rounded-xl p-3 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Preset Durasi dari Tanggal Mulai</label>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => handlePresetMonths(1)}
                className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-medium py-2 rounded-xl transition-colors"
              >
                +1 Bulan
              </button>
              <button
                type="button"
                onClick={() => handlePresetMonths(3)}
                className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-medium py-2 rounded-xl transition-colors"
              >
                +3 Bulan
              </button>
              <button
                type="button"
                onClick={() => handlePresetMonths(6)}
                className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-medium py-2 rounded-xl transition-colors"
              >
                +6 Bulan
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Status Hari Pertama</label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setStartWithFasting(true)}
                className={`py-3 px-4 rounded-xl border text-sm font-medium transition-all ${
                  startWithFasting ? 'bg-emerald-50 border-emerald-500 text-emerald-800' : 'border-slate-200 text-slate-600'
                }`}
              >
                Mulai dengan Puasa ☀️
              </button>
              <button
                type="button"
                onClick={() => setStartWithFasting(false)}
                className={`py-3 px-4 rounded-xl border text-sm font-medium transition-all ${
                  !startWithFasting ? 'bg-amber-50 border-amber-500 text-amber-800' : 'border-slate-200 text-slate-600'
                }`}
              >
                Mulai dengan Berbuka 🌙
              </button>
            </div>
          </div>

          <div className="bg-emerald-50/60 border border-emerald-100 rounded-2xl p-4 space-y-2">
            <div className="flex items-center space-x-2 text-emerald-800 font-bold text-sm">
              <Sparkles className="w-4 h-4" />
              <span>Pratinjau Kalkulasi Otomatis</span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center text-xs">
              <div className="bg-white p-2 rounded-xl border border-emerald-100">
                <span className="text-slate-500 block">Total Hari</span>
                <span className="font-bold text-slate-900 text-sm">{previewTotalDays}</span>
              </div>
              <div className="bg-white p-2 rounded-xl border border-emerald-100">
                <span className="text-slate-500 block">Jadwal Puasa</span>
                <span className="font-bold text-emerald-600 text-sm">{previewFastDays}</span>
              </div>
              <div className="bg-white p-2 rounded-xl border border-emerald-100">
                <span className="text-slate-500 block">Hari Libur/Berbuka</span>
                <span className="font-bold text-amber-600 text-sm">{previewRestDays}</span>
              </div>
              <div className="bg-white p-2 rounded-xl border border-emerald-100">
                <span className="text-slate-500 block">Jeda Syariat</span>
                <span className="font-bold text-rose-600 text-sm">{previewForbiddenDays}</span>
              </div>
            </div>
          </div>

          <div className="flex space-x-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium py-3 rounded-xl text-sm transition-colors"
            >
              Batal
            </button>
            <button
              type="submit"
              className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-medium py-3 rounded-xl text-sm transition-colors shadow-sm"
            >
              Simpan Goal
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
