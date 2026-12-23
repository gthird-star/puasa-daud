import React, { useState } from 'react';
import { useDaud } from '../context/DaudContext';
import { getDayStatus } from '../utils/scheduleEngine';
import { toHijri } from '../utils/hijriUtils';
import { GoalFormModal } from '../components/GoalFormModal';
import { DayEditModal } from '../components/DayEditModal';
import { Calendar as CalendarIcon, PlusCircle, ChevronLeft, ChevronRight, Archive } from 'lucide-react';

import { getLocalDateString, triggerHaptic } from '../utils/dateUtils';

export const CalendarGoalPage: React.FC = () => {
  const { 
    state, createGoal, updateGoal, archiveActiveGoal, 
    logDayStatus, removeDayLog, setCycleAnchorOverride, 
    removeCycleAnchorOverride, toggleManualForbiddenDate 
  } = useDaud();

  const handleLog = (date: string, status: any, reason?: any, note?: any) => {
    triggerHaptic();
    logDayStatus(date, status, reason, note);
  };

  const handleRemove = (date: string) => {
    triggerHaptic();
    removeDayLog(date);
  };

  const handleSetAnchor = (date: string, type: any) => {
    triggerHaptic();
    setCycleAnchorOverride(date, type);
  };

  const handleRemoveAnchor = (date: string) => {
    triggerHaptic();
    removeCycleAnchorOverride(date);
  };

  const handleToggleForbidden = (date: string) => {
    triggerHaptic();
    toggleManualForbiddenDate(date);
  };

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
              triggerHaptic();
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
            triggerHaptic();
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
    <div className="flex flex-col h-full space-y-3">
      <div className="bg-earth-surface backdrop-blur-xs rounded-2xl p-4 border border-earth-border shadow-2xs flex items-center justify-between gap-4 shrink-0">
        <div className="min-w-0">
          <h2 className="text-lg font-bold text-earth-text truncate">{goal.title}</h2>
          <p className="text-[10px] text-earth-muted truncate tabular-nums">Mulai: {goal.startDate} {goal.endDate ? `s/d ${goal.endDate}` : '(Tanpa batas)'}</p>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <button onClick={() => { setEditingGoal(goal); setShowGoalModal(true); triggerHaptic(); }} className="bg-earth-bg hover:bg-earth-surface border border-earth-border text-earth-text font-medium px-3 py-1.5 rounded-lg text-[10px] transition-all duration-200">Edit</button>
          <button onClick={() => { if (confirm('Arsipkan goal ini?')) { triggerHaptic(); archiveActiveGoal(); } }} className="bg-earth-terracotta-bg border border-earth-terracotta/20 text-earth-terracotta font-medium px-3 py-1.5 rounded-lg text-[10px] transition-all duration-200"><Archive className="w-3 h-3" /></button>
        </div>
      </div>

      <div className="bg-earth-surface backdrop-blur-xs rounded-2xl p-3 md:p-6 border border-earth-border shadow-2xs flex-1 flex flex-col min-h-0">
        <div className="flex items-center justify-between mb-3 shrink-0">
          <h3 className="text-sm md:text-lg font-bold text-earth-text tabular-nums">{monthNames[month]} {year}</h3>
          <div className="flex space-x-1.5">
            <button onClick={() => { triggerHaptic(); setCurrentDatePointer(new Date(year, month - 1, 1)); }} className="p-1.5 border border-earth-border rounded-lg hover:bg-earth-bg text-earth-text transition-all duration-200"><ChevronLeft className="w-4 h-4" /></button>
            <button onClick={() => { triggerHaptic(); setCurrentDatePointer(new Date(year, month + 1, 1)); }} className="p-1.5 border border-earth-border rounded-lg hover:bg-earth-bg text-earth-text transition-all duration-200"><ChevronRight className="w-4 h-4" /></button>
          </div>
        </div>

        {/* Legend Bar */}
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 mb-3 pb-2 border-b border-earth-border text-[9px] md:text-[11px] text-earth-muted font-medium shrink-0">
          <div className="flex items-center space-x-1">
            <div className="w-2 h-2 rounded-full bg-earth-primary" />
            <span>Selesai</span>
          </div>
          <div className="flex items-center space-x-1">
            <div className="w-2 h-2 rounded-full border border-dashed border-earth-primary bg-earth-primary/10" />
            <span>Jadwal</span>
          </div>
          <div className="flex items-center space-x-1">
            <div className="w-2 h-2 rounded-full bg-earth-terracotta-bg border border-earth-terracotta/40" />
            <span>Haram</span>
          </div>
          <div className="flex items-center space-x-1">
            <div className="w-2 h-2 rounded-full bg-earth-bg border border-earth-border" />
            <span>Libur</span>
          </div>
        </div>

        <div className="grid grid-cols-7 gap-1 md:gap-2 text-center text-[8px] md:text-xs font-bold uppercase tracking-tighter text-earth-muted mb-1 shrink-0">
          <div>Min</div><div>Sen</div><div>Sel</div><div>Rab</div><div>Kam</div><div>Jum</div><div>Sab</div>
        </div>

        <div className="flex-1 grid grid-cols-7 grid-rows-[repeat(6,minmax(0,1fr))] gap-1 md:gap-2 min-h-0">
          {Array.from({ length: startingDayOfWeek }).map((_, i) => <div key={`empty-${i}`} className="bg-earth-bg/30 rounded-lg border border-transparent" />)}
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
              <div key={dateStr} onClick={() => { triggerHaptic(); setSelectedDateForModal(dateStr); }} className={`p-1 md:p-2 rounded-lg md:rounded-xl border flex flex-col justify-between cursor-pointer transition-all duration-200 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 relative overflow-hidden ${bgStyle} ${shapeClass}`}>
                <div className="flex justify-between items-start">
                  <span className={`font-bold text-[9px] md:text-sm tabular-nums ${isToday ? 'bg-emerald-700 text-white rounded-full w-3.5 h-3.5 md:w-6 md:h-6 flex items-center justify-center -ml-0.5 -mt-0.5 md:-ml-1 md:-mt-1 shadow-sm' : ''}`}>{dayNum}</span>
                  <div className="flex items-center space-x-1">
                    {log?.note && <div className="w-0.5 h-0.5 md:w-1.5 md:h-1.5 rounded-full bg-amber-500 shadow-xs" title="Ada catatan" />}
                    <span className={`text-[6px] md:text-[10px] tabular-nums font-semibold ${log?.status === 'COMPLETED' ? 'text-white/80' : 'text-earth-muted/80'}`}>{hijri.day}</span>
                  </div>
                </div>
                <div className="mt-auto overflow-hidden"><span className="text-[5px] md:text-[10px] block font-bold uppercase tracking-widest truncate leading-none opacity-90">{statusLabel}</span>{hasOverride && <span className="absolute bottom-0.5 right-0.5 w-0.5 h-0.5 md:w-2 md:h-2 rounded-full bg-amber-500" />}</div>
              </div>
            );
          })}
          {Array.from({ length: (startingDayOfWeek + daysInMonth) > 35 ? (42 - (startingDayOfWeek + daysInMonth)) : (35 - (startingDayOfWeek + daysInMonth)) }).map((_, i) => <div key={`next-empty-${i}`} className="bg-earth-bg/10 rounded-lg border border-transparent" />)}
        </div>
      </div>

      <GoalFormModal isOpen={showGoalModal} initialGoal={editingGoal} onClose={() => setShowGoalModal(false)} onSave={(data) => { triggerHaptic(); if (editingGoal) updateGoal(data); else createGoal(data); }} hijriOffset={state.settings.hijriOffset} />
      {selectedDateForModal && <DayEditModal date={selectedDateForModal} store={state} isOpen={!!selectedDateForModal} onClose={() => setSelectedDateForModal(null)} onLogDay={handleLog} onRemoveLog={handleRemove} onSetAnchorOverride={handleSetAnchor} onRemoveAnchorOverride={handleRemoveAnchor} onToggleManualForbidden={handleToggleForbidden} />}
    </div>
  );
};
