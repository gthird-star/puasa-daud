import React, { useState } from 'react';
import type { AppStorageState, GoalPlan, MissedReason, LogStatus } from '../types/daud';
import { getDayStatus } from '../utils/scheduleEngine';
import { toHijri } from '../utils/hijriUtils';
import { GoalFormModal } from '../components/GoalFormModal';
import { DayEditModal } from '../components/DayEditModal';
import { Calendar as CalendarIcon, PlusCircle, Settings as SettingsIcon, ChevronLeft, ChevronRight, Archive, AlertTriangle } from 'lucide-react';

interface CalendarGoalPageProps {
  store: AppStorageState;
  onCreateGoal: (goalData: Omit<GoalPlan, 'id' | 'isArchived'>) => void;
  onUpdateGoal: (updates: Partial<GoalPlan>) => void;
  onArchiveGoal: () => void;
  onLogDay: (date: string, status: LogStatus, reason?: MissedReason, note?: string) => void;
  onRemoveLog: (date: string) => void;
  onSetAnchorOverride: (date: string, type: 'FAST' | 'REST') => void;
  onRemoveAnchorOverride: (date: string) => void;
  onToggleManualForbidden: (date: string) => void;
}

export const CalendarGoalPage: React.FC<CalendarGoalPageProps> = ({
  store,
  onCreateGoal,
  onUpdateGoal,
  onArchiveGoal,
  onLogDay,
  onRemoveLog,
  onSetAnchorOverride,
  onRemoveAnchorOverride,
  onToggleManualForbidden,
}) => {
  const [showGoalModal, setShowGoalModal] = useState(false);
  const [editingGoal, setEditingGoal] = useState<GoalPlan | null>(null);

  // Calendar month navigation
  const [currentDatePointer, setCurrentDatePointer] = useState(() => new Date());
  const [selectedDateForModal, setSelectedDateForModal] = useState<string | null>(null);

  const goal = store.activeGoal;

  if (!goal) {
    return (
      <div className="space-y-6">
        <div className="bg-white rounded-2xl p-12 border border-slate-100 shadow-sm text-center space-y-4 max-w-xl mx-auto mt-12">
          <div className="w-16 h-16 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center mx-auto shadow-inner">
            <CalendarIcon className="w-8 h-8" />
          </div>
          <h2 className="text-2xl font-bold text-slate-900">Belum Ada Goal Puasa Daud</h2>
          <p className="text-slate-600 text-sm max-w-md mx-auto">
            Mulai perjalanan konsistensi ibadah puasa sunnah Nabi Daud a.s. dengan membuat goal baru sekarang.
          </p>
          <button
            onClick={() => {
              setEditingGoal(null);
              setShowGoalModal(true);
            }}
            className="inline-flex items-center space-x-2 bg-emerald-600 hover:bg-emerald-700 text-white font-medium px-6 py-3 rounded-xl transition-colors shadow-sm"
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
            if (editingGoal) {
              onUpdateGoal(data);
            } else {
              onCreateGoal(data);
            }
          }}
          hijriOffset={store.settings.hijriOffset}
        />
      </div>
    );
  }

  // Month grid generator
  const year = currentDatePointer.getFullYear();
  const month = currentDatePointer.getMonth();

  const firstDayOfMonth = new Date(year, month, 1);
  const lastDayOfMonth = new Date(year, month + 1, 0);

  const daysInMonth = lastDayOfMonth.getDate();
  const startingDayOfWeek = firstDayOfMonth.getDay(); // 0 = Sunday

  const monthNames = [
    'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
    'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
  ];

  const prevMonth = () => {
    setCurrentDatePointer(new Date(year, month - 1, 1));
  };

  const nextMonth = () => {
    setCurrentDatePointer(new Date(year, month + 1, 1));
  };

  return (
    <div className="space-y-6">
      {/* Active Goal Info Card */}
      <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-semibold text-emerald-600 bg-emerald-50 px-3 py-1 rounded-full">
            Goal Aktif
          </span>
          <h2 className="text-2xl font-bold text-slate-900 mt-2">{goal.title}</h2>
          <p className="text-xs text-slate-500 mt-1">
            Mulai: {goal.startDate} {goal.endDate ? `s/d ${goal.endDate}` : '(Tanpa batas akhir)'}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              setEditingGoal(goal);
              setShowGoalModal(true);
            }}
            className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium px-4 py-2 rounded-xl text-xs transition-colors"
          >
            Edit Goal
          </button>
          <button
            onClick={() => {
              if (confirm('Arsipkan goal ini? Anda dapat membuat goal baru setelahnya.')) {
                onArchiveGoal();
              }
            }}
            className="bg-rose-50 hover:bg-rose-100 text-rose-700 font-medium px-4 py-2 rounded-xl text-xs transition-colors flex items-center space-x-1"
          >
            <Archive className="w-3.5 h-3.5" />
            <span>Arsipkan</span>
          </button>
        </div>
      </div>

      {/* Interactive Calendar Card */}
      <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm space-y-6">
        {/* Month Header Navigation */}
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold text-slate-900">
            {monthNames[month]} {year}
          </h3>
          <div className="flex space-x-2">
            <button
              onClick={prevMonth}
              className="p-2 border border-slate-200 rounded-xl hover:bg-slate-50 text-slate-600"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              onClick={nextMonth}
              className="p-2 border border-slate-200 rounded-xl hover:bg-slate-50 text-slate-600"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Days of week header */}
        <div className="grid grid-cols-7 gap-2 text-center text-xs font-semibold text-slate-400">
          <div>Min</div>
          <div>Sen</div>
          <div>Sel</div>
          <div>Rabu</div>
          <div>Kam</div>
          <div>Jum</div>
          <div>Sab</div>
        </div>

        {/* Calendar Grid */}
        <div className="grid grid-cols-7 gap-2">
          {/* Blank spaces for previous month offset */}
          {Array.from({ length: startingDayOfWeek }).map((_, i) => (
            <div key={`empty-${i}`} className="h-24 bg-slate-50/50 rounded-xl border border-transparent" />
          ))}

          {/* Days of current month */}
          {Array.from({ length: daysInMonth }).map((_, i) => {
            const dayNum = i + 1;
            const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(dayNum).padStart(2, '0')}`;
            
            const status = getDayStatus(dateStr, goal, store.settings.hijriOffset);
            const log = store.logs[dateStr];
            const hijri = toHijri(dateStr, store.settings.hijriOffset);
            const hasOverride = !!goal.cycleAnchorOverrides[dateStr];
            const isManualForbidden = goal.manualForbiddenDates.includes(dateStr);

            // Determine background & border style based on status & log
            let bgStyle = 'bg-slate-50 border-slate-200 text-slate-700 hover:border-emerald-400';
            let statusLabel = '';

            if (log) {
              if (log.status === 'COMPLETED') {
                bgStyle = 'bg-emerald-600 border-emerald-600 text-white shadow-sm shadow-emerald-600/20';
                statusLabel = 'Selesai';
              } else if (log.status === 'MISSED') {
                bgStyle = 'bg-rose-100 border-rose-300 text-rose-900';
                statusLabel = 'Batal';
              }
            } else {
              if (status === 'SCHEDULED_FAST') {
                bgStyle = 'bg-emerald-50 border-emerald-300 border-dashed text-emerald-900';
                statusLabel = 'Puasa';
              } else if (status === 'SCHEDULED_REST') {
                bgStyle = 'bg-slate-100 border-slate-200 text-slate-600';
                statusLabel = 'Libur';
              } else if (status === 'FORBIDDEN_SYARIAH' || status === 'RAMADAN_OBLIGATORY' || isManualForbidden) {
                bgStyle = 'bg-amber-100 border-amber-300 text-amber-900';
                statusLabel = 'Jeda';
              }
            }

            return (
              <div
                key={dateStr}
                onClick={() => setSelectedDateForModal(dateStr)}
                className={`h-24 p-2 rounded-xl border flex flex-col justify-between cursor-pointer transition-all relative overflow-hidden ${bgStyle}`}
              >
                <div className="flex justify-between items-start">
                  <span className="font-bold text-sm">{dayNum}</span>
                  <span className="text-[10px] opacity-75 font-medium">{hijri.day} H</span>
                </div>

                <div className="space-y-1">
                  <span className="text-[10px] block font-semibold truncate">
                    {statusLabel}
                  </span>
                  {hasOverride && (
                    <span className="absolute bottom-1 right-1 w-2 h-2 rounded-full bg-amber-500" title="Titik Geser Siklus" />
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Goal Form Modal */}
      <GoalFormModal
        isOpen={showGoalModal}
        initialGoal={editingGoal}
        onClose={() => setShowGoalModal(false)}
        onSave={(data) => {
          if (editingGoal) {
            onUpdateGoal(data);
          } else {
            onCreateGoal(data);
          }
        }}
        hijriOffset={store.settings.hijriOffset}
      />

      {/* Day Edit Modal */}
      {selectedDateForModal && (
        <DayEditModal
          date={selectedDateForModal}
          store={store}
          isOpen={!!selectedDateForModal}
          onClose={() => setSelectedDateForModal(null)}
          onLogDay={onLogDay}
          onRemoveLog={onRemoveLog}
          onSetAnchorOverride={onSetAnchorOverride}
          onRemoveAnchorOverride={onRemoveAnchorOverride}
          onToggleManualForbidden={onToggleManualForbidden}
        />
      )}
    </div>
  );
};
