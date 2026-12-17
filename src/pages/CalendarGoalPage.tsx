import React, { useState } from 'react';
import { useDaud } from '../context/DaudContext';
import { getDayStatus } from '../utils/scheduleEngine';
import { toHijri } from '../utils/hijriUtils';
import { GoalFormModal } from '../components/GoalFormModal';
import { DayEditModal } from '../components/DayEditModal';
import { Calendar as CalendarIcon, PlusCircle, ChevronLeft, ChevronRight, Archive } from 'lucide-react';

export const CalendarGoalPage: React.FC = () => {
  const { 
    state, createGoal, updateGoal, archiveActiveGoal, 
    logDayStatus, removeDayLog, setCycleAnchorOverride, 
    removeCycleAnchorOverride, toggleManualForbiddenDate 
  } = useDaud();

  const [showGoalModal, setShowGoalModal] = useState(false);
  const [editingGoal, setEditingGoal] = useState<any>(null);

  const [currentDatePointer, setCurrentDatePointer] = useState(() => new Date());
  const [selectedDateForModal, setSelectedDateForModal] = useState<string | null>(null);

  const goal = state.activeGoal;

  if (!goal) {
    return (
      <div className="space-y-6">
        <div className="bg-white/90 dark:bg-slate-900/90 backdrop-blur-xs rounded-2xl p-12 border border-slate-200/60 dark:border-slate-800/60 shadow-sm text-center space-y-4 max-w-xl mx-auto mt-12">
          <div className="w-16 h-16 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 rounded-2xl flex items-center justify-center mx-auto shadow-inner">
            <CalendarIcon className="w-8 h-8" />
          </div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Belum Ada Goal Puasa Daud</h2>
          <p className="text-slate-600 dark:text-slate-400 text-sm max-w-md mx-auto">
            Mulai perjalanan konsistensi ibadah puasa sunnah Nabi Daud a.s. dengan membuat goal baru sekarang.
          </p>
          <button
            onClick={() => {
              setEditingGoal(null);
              setShowGoalModal(true);
            }}
            className="inline-flex items-center space-x-2 bg-emerald-600 hover:bg-emerald-700 text-white font-medium px-6 py-3 rounded-xl transition-all duration-200 active:scale-[0.98] shadow-sm"
          >
            <PlusCircle className="w-5 h-5" />
            <span>Buat Goal Puasa Daud</span>
          </button>
        </div>

        <GoalFormModal
          isOpen={showGoalModal}
          initialGoal={editingGoal}
          onClose={() => setShowGoalModal(false)}
          onSave={(data) => {
            if (editingGoal) updateGoal(data);
            else createGoal(data);
          }}
          hijriOffset={state.settings.hijriOffset}
        />
      </div>
    );
  }

  const year = currentDatePointer.getFullYear();
  const month = currentDatePointer.getMonth();
  const firstDayOfMonth = new Date(year, month, 1);
  const lastDayOfMonth = new Date(year, month + 1, 0);
  const daysInMonth = lastDayOfMonth.getDate();
  const startingDayOfWeek = firstDayOfMonth.getDay();

  const monthNames = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];

  return (
    <div className="space-y-6">
      <div className="bg-white/90 dark:bg-slate-900/90 backdrop-blur-xs rounded-2xl p-6 border border-slate-200/60 dark:border-slate-800/60 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/50 px-3 py-1 rounded-full">Goal Aktif</span>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100 mt-2">{goal.title}</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 tabular-nums">Mulai: {goal.startDate} {goal.endDate ? `s/d ${goal.endDate}` : '(Tanpa batas akhir)'}</p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => { setEditingGoal(goal); setShowGoalModal(true); }} className="bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-medium px-4 py-2 rounded-xl text-xs transition-all duration-200 active:scale-[0.98]">Edit Goal</button>
          <button onClick={() => { if (confirm('Arsipkan goal ini?')) archiveActiveGoal(); }} className="bg-rose-50 dark:bg-rose-950/50 hover:bg-rose-100 dark:hover:bg-rose-900/50 text-rose-700 dark:text-rose-300 font-medium px-4 py-2 rounded-xl text-xs transition-all duration-200 active:scale-[0.98] flex items-center space-x-1"><Archive className="w-3.5 h-3.5" /><span>Arsipkan</span></button>
        </div>
      </div>

      <div className="bg-white/90 dark:bg-slate-900/90 backdrop-blur-xs rounded-2xl p-6 border border-slate-200/60 dark:border-slate-800/60 shadow-sm space-y-6">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">{monthNames[month]} {year}</h3>
          <div className="flex space-x-2">
            <button onClick={() => setCurrentDatePointer(new Date(year, month - 1, 1))} className="p-2 border border-slate-200 dark:border-slate-700 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 transition-all duration-200 active:scale-[0.95]"><ChevronLeft className="w-5 h-5" /></button>
            <button onClick={() => setCurrentDatePointer(new Date(year, month + 1, 1))} className="p-2 border border-slate-200 dark:border-slate-700 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 transition-all duration-200 active:scale-[0.95]"><ChevronRight className="w-5 h-5" /></button>
          </div>
        </div>

        <div className="grid grid-cols-7 gap-1 md:gap-2 text-center text-[10px] md:text-xs font-semibold text-slate-400">
          <div>Min</div><div>Sen</div><div>Sel</div><div>Rabu</div><div>Kam</div><div>Jum</div><div>Sab</div>
        </div>

        <div className="grid grid-cols-7 gap-1.5 md:gap-2">
          {Array.from({ length: startingDayOfWeek }).map((_, i) => <div key={`empty-${i}`} className="min-h-[44px] h-16 md:h-24 bg-slate-50/50 dark:bg-slate-800/30 rounded-lg md:rounded-xl border border-transparent" />)}
          {Array.from({ length: daysInMonth }).map((_, i) => {
            const dayNum = i + 1;
            const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(dayNum).padStart(2, '0')}`;
            const status = getDayStatus(dateStr, goal, state.settings.hijriOffset);
            const log = state.logs[dateStr];
            const hijri = toHijri(dateStr, state.settings.hijriOffset);
            const hasOverride = !!goal.cycleAnchorOverrides[dateStr];
            
            let bgStyle = 'bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-emerald-400';
            let statusLabel = '';
            if (log) {
              if (log.status === 'COMPLETED') { bgStyle = 'bg-emerald-600 border-emerald-600 text-white shadow-sm shadow-emerald-600/20'; statusLabel = 'Selesai'; }
              else if (log.status === 'MISSED') { bgStyle = 'bg-rose-100 dark:bg-rose-950/60 border-rose-300 dark:border-rose-800 text-rose-900 dark:text-rose-200'; statusLabel = 'Batal'; }
            } else {
              if (status === 'SCHEDULED_FAST') { bgStyle = 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-300 dark:border-emerald-700 border-dashed text-emerald-900 dark:text-emerald-200'; statusLabel = 'Puasa'; }
              else if (status === 'SCHEDULED_REST') { bgStyle = 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'; statusLabel = 'Libur'; }
              else { bgStyle = 'bg-amber-100 dark:bg-amber-950/40 border-amber-300 dark:border-amber-700 text-amber-900 dark:text-amber-200'; statusLabel = 'Jeda'; }
            }

            return (
              <div key={dateStr} onClick={() => setSelectedDateForModal(dateStr)} className={`min-h-[44px] h-16 md:h-24 p-1 md:p-2 rounded-lg md:rounded-xl border flex flex-col justify-between cursor-pointer transition-all duration-200 active:scale-[0.98] relative overflow-hidden ${bgStyle}`}>
                <div className="flex justify-between items-start"><span className="font-bold text-xs md:text-sm tabular-nums">{dayNum}</span><span className="text-[8px] md:text-[10px] opacity-75 font-medium tabular-nums">{hijri.day}</span></div>
                <div className="space-y-0.5"><span className="text-[7px] md:text-[10px] block font-semibold truncate leading-tight">{statusLabel}</span>{hasOverride && <span className="absolute bottom-1 right-1 w-1 h-1 md:w-2 md:h-2 rounded-full bg-amber-500" />}</div>
              </div>
            );
          })}
        </div>
      </div>

      <GoalFormModal isOpen={showGoalModal} initialGoal={editingGoal} onClose={() => setShowGoalModal(false)} onSave={(data) => { if (editingGoal) updateGoal(data); else createGoal(data); }} hijriOffset={state.settings.hijriOffset} />
      {selectedDateForModal && <DayEditModal date={selectedDateForModal} store={state} isOpen={!!selectedDateForModal} onClose={() => setSelectedDateForModal(null)} onLogDay={logDayStatus} onRemoveLog={removeDayLog} onSetAnchorOverride={setCycleAnchorOverride} onRemoveAnchorOverride={removeCycleAnchorOverride} onToggleManualForbidden={toggleManualForbiddenDate} />}
    </div>
  );
};
