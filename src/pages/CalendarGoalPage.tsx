import React, { useState } from 'react';
import { useDaud } from '../context/DaudContext';
import { getDayStatus } from '../utils/scheduleEngine';
import { toHijri } from '../utils/hijriUtils';
import { GoalFormModal } from '../components/GoalFormModal';
import { DayEditModal } from '../components/DayEditModal';
import { Calendar as CalendarIcon, PlusCircle, ChevronLeft, ChevronRight, Archive } from 'lucide-react';

import { getLocalDateString } from '../utils/dateUtils';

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

  const todayIso = getLocalDateString();
  const goal = state.activeGoal;

  if (!goal) {
    return (
      <div className="space-y-6">
        <div className="bg-earth-surface backdrop-blur-xs rounded-2xl p-12 border border-earth-border shadow-2xs text-center space-y-4 max-w-xl mx-auto mt-12">
          <div className="w-16 h-16 bg-earth-primary/10 text-earth-primary rounded-2xl flex items-center justify-center mx-auto shadow-inner">
            <CalendarIcon className="w-8 h-8" />
          </div>
          <h2 className="text-2xl font-bold text-earth-text">Belum Ada Goal Puasa Daud</h2>
          <p className="text-earth-muted text-sm max-w-md mx-auto">
            Mulai perjalanan konsistensi ibadah puasa sunnah Nabi Daud a.s. dengan membuat goal baru sekarang.
          </p>
          <button
            onClick={() => {
              setEditingGoal(null);
              setShowGoalModal(true);
            }}
            className="inline-flex items-center space-x-2 bg-earth-primary hover:bg-earth-primary-hover text-white font-medium px-6 py-3 rounded-xl transition-all duration-200 active:scale-[0.98] shadow-2xs"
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
      <div className="bg-earth-surface backdrop-blur-xs rounded-2xl p-6 border border-earth-border shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-semibold text-earth-primary bg-earth-primary/10 px-3 py-1 rounded-full tabular-nums">Goal Aktif</span>
          <h2 className="text-2xl font-bold text-earth-text mt-2">{goal.title}</h2>
          <p className="text-xs text-earth-muted mt-1 tabular-nums">Mulai: {goal.startDate} {goal.endDate ? `s/d ${goal.endDate}` : '(Tanpa batas akhir)'}</p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => { setEditingGoal(goal); setShowGoalModal(true); }} className="bg-earth-bg hover:bg-earth-surface border border-earth-border text-earth-text font-medium px-4 py-2 rounded-xl text-xs transition-all duration-200 active:scale-[0.98]">Edit Goal</button>
          <button onClick={() => { if (confirm('Arsipkan goal ini?')) archiveActiveGoal(); }} className="bg-earth-terracotta-bg hover:bg-earth-terracotta/20 text-earth-terracotta font-medium px-4 py-2 rounded-xl text-xs transition-all duration-200 active:scale-[0.98] flex items-center space-x-1 border border-earth-terracotta/20"><Archive className="w-3.5 h-3.5" /><span>Arsipkan</span></button>
        </div>
      </div>

      <div className="bg-earth-surface backdrop-blur-xs rounded-2xl p-6 border border-earth-border shadow-2xs space-y-6">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold text-earth-text tabular-nums">{monthNames[month]} {year}</h3>
          <div className="flex space-x-2">
            <button onClick={() => setCurrentDatePointer(new Date(year, month - 1, 1))} className="p-2 border border-earth-border rounded-xl hover:bg-earth-bg text-earth-text transition-all duration-200 active:scale-[0.95]"><ChevronLeft className="w-5 h-5" /></button>
            <button onClick={() => setCurrentDatePointer(new Date(year, month + 1, 1))} className="p-2 border border-earth-border rounded-xl hover:bg-earth-bg text-earth-text transition-all duration-200 active:scale-[0.95]"><ChevronRight className="w-5 h-5" /></button>
          </div>
        </div>

        {/* Legend Bar */}
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 pt-1 pb-3 border-b border-earth-border text-[10px] md:text-[11px] text-earth-muted font-medium">
          <div className="flex items-center space-x-1.5">
            <div className="w-2.5 h-2.5 rounded-full bg-earth-primary" />
            <span>Selesai</span>
          </div>
          <div className="flex items-center space-x-1.5">
            <div className="w-2.5 h-2.5 rounded-full border border-dashed border-earth-primary bg-earth-primary/10" />
            <span>Jadwal</span>
          </div>
          <div className="flex items-center space-x-1.5">
            <div className="w-2.5 h-2.5 rounded-full bg-earth-terracotta-bg border border-earth-terracotta/40" />
            <span>Haram</span>
          </div>
          <div className="flex items-center space-x-1.5">
            <div className="w-2.5 h-2.5 rounded-full bg-earth-bg border border-earth-border" />
            <span>Libur</span>
          </div>
        </div>

        <div className="grid grid-cols-7 gap-1 md:gap-2 text-center text-[10px] md:text-xs font-semibold text-earth-muted">
          <div>Min</div><div>Sen</div><div>Sel</div><div>Rabu</div><div>Kam</div><div>Jum</div><div>Sab</div>
        </div>

        <div className="grid grid-cols-7 gap-1.5 md:gap-2">
          {Array.from({ length: startingDayOfWeek }).map((_, i) => <div key={`empty-${i}`} className="min-h-[44px] h-16 md:h-24 bg-earth-bg/50 rounded-lg md:rounded-xl border border-transparent" />)}
          {Array.from({ length: daysInMonth }).map((_, i) => {
            const dayNum = i + 1;
            const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(dayNum).padStart(2, '0')}`;
            const status = getDayStatus(dateStr, goal, state.settings.hijriOffset);
            const log = state.logs[dateStr];
            const hijri = toHijri(dateStr, state.settings.hijriOffset);
            const hasOverride = !!goal.cycleAnchorOverrides[dateStr];
            const isToday = dateStr === todayIso;
            
            let bgStyle = 'bg-earth-bg border-earth-border text-earth-text hover:border-earth-primary';
            let statusLabel = '';
            let shapeClass = '';

            if (log) {
              if (log.status === 'COMPLETED') { 
                bgStyle = 'bg-earth-primary border-earth-primary text-white shadow-2xs'; 
                statusLabel = 'Selesai'; 
                shapeClass = 'ring-1 ring-emerald-800/20';
              } else if (log.status === 'MISSED') { 
                bgStyle = 'bg-earth-terracotta-bg border-earth-terracotta/30 text-earth-text'; 
                statusLabel = 'Batal'; 
              }
            } else {
              if (status === 'SCHEDULED_FAST') { 
                bgStyle = 'bg-earth-primary/10 border-earth-primary/40 border-dashed text-earth-text'; 
                statusLabel = 'Puasa'; 
              } else if (status === 'SCHEDULED_REST') { 
                bgStyle = 'bg-earth-bg border-earth-border text-earth-muted'; 
                statusLabel = 'Libur'; 
              } else { 
                bgStyle = 'bg-earth-terracotta-bg border-earth-terracotta/30 text-earth-text'; 
                statusLabel = status === 'RAMADAN_OBLIGATORY' ? 'Ramadan' : 'Haram'; 
              }
            }

            if (isToday) {
              shapeClass = `${shapeClass} ring-2 ring-emerald-700 ring-offset-1 z-10`;
            }

            return (
              <div key={dateStr} onClick={() => setSelectedDateForModal(dateStr)} className={`min-h-[48px] h-20 md:h-24 p-1.5 md:p-2.5 rounded-lg md:rounded-xl border flex flex-col justify-between cursor-pointer transition-all duration-200 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 relative overflow-hidden ${bgStyle} ${shapeClass}`}>
                <div className="flex justify-between items-start">
                  <span className={`font-bold text-xs md:text-sm tabular-nums ${isToday ? 'bg-emerald-700 text-white rounded-full w-5 h-5 md:w-6 md:h-6 flex items-center justify-center -ml-0.5 -mt-0.5 md:-ml-1 md:-mt-1 shadow-sm' : ''}`}>{dayNum}</span>
                  <div className="flex items-center space-x-1">
                    {log?.note && <div className="w-1 h-1 md:w-1.5 md:h-1.5 rounded-full bg-amber-500 shadow-xs" title="Ada catatan" />}
                    <span className={`text-[8px] md:text-[10px] tabular-nums font-semibold ${log?.status === 'COMPLETED' ? 'text-white/80' : 'text-earth-muted/80'}`}>{hijri.day}</span>
                  </div>
                </div>
                <div className="mt-auto"><span className="text-[7px] md:text-[10px] block font-bold uppercase tracking-wider truncate leading-tight opacity-90">{statusLabel}</span>{hasOverride && <span className="absolute bottom-1 right-1 w-1 h-1 md:w-2 md:h-2 rounded-full bg-amber-500" />}</div>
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
