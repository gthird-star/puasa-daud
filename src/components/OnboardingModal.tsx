import React, { useState } from 'react';
import { useDaud } from '../context/DaudContext';
import { getLocalDateString } from '../utils/dateUtils';
import { Sun, Moon, Calendar as CalendarIcon, ArrowRight } from 'lucide-react';

interface OnboardingModalProps {
  onComplete: (startWithFasting: boolean, startDate: string) => void;
}

export const OnboardingModal: React.FC<OnboardingModalProps> = ({ onComplete }) => {
  const [startWithFasting, setStartWithFasting] = useState(true);
  const [startDate, setStartDate] = useState(() => getLocalDateString());

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
      <div className="bg-earth-surface rounded-3xl max-w-lg w-full p-8 space-y-6 shadow-2xl border border-earth-border animate-in zoom-in-95 duration-300">
        <div className="text-center space-y-3">
          <div className="w-16 h-16 bg-earth-primary/10 text-earth-primary rounded-2xl flex items-center justify-center mx-auto shadow-inner">
            <Sun className="w-8 h-8" />
          </div>
          <h2 className="text-2xl font-bold text-earth-text tracking-tight">Selamat Datang di Puasa Daud</h2>
          <p className="text-earth-muted text-sm max-w-md mx-auto leading-relaxed">
            Ibadah sunnah konsisten selang-seling sehari puasa dan sehari berbuka. Mari atur jadwal pertama Anda dengan mudah dan tenang.
          </p>
        </div>

        <div className="space-y-4 pt-2">
          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-wider text-earth-muted block">Tanggal Mulai Siklus</label>
            <input 
              type="date" 
              value={startDate} 
              onChange={e => setStartDate(e.target.value)} 
              className="w-full bg-earth-bg border border-earth-border rounded-xl p-3 text-sm text-earth-text font-medium focus:ring-2 focus:ring-earth-primary outline-none tabular-nums"
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-wider text-earth-muted block">Pilihan Hari Pertama</label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setStartWithFasting(true)}
                className={`p-4 rounded-2xl border flex flex-col items-center text-center space-y-2 transition-all duration-200 ${
                  startWithFasting 
                    ? 'bg-earth-primary text-white border-earth-primary shadow-2xs' 
                    : 'bg-earth-bg border-earth-border text-earth-text hover:bg-earth-surface'
                }`}
              >
                <Sun className="w-6 h-6" />
                <span className="font-semibold text-xs">Hari ini Mulai Puasa</span>
              </button>

              <button
                type="button"
                onClick={() => setStartWithFasting(false)}
                className={`p-4 rounded-2xl border flex flex-col items-center text-center space-y-2 transition-all duration-200 ${
                  !startWithFasting 
                    ? 'bg-earth-primary text-white border-earth-primary shadow-2xs' 
                    : 'bg-earth-bg border-earth-border text-earth-text hover:bg-earth-surface'
                }`}
              >
                <Moon className="w-6 h-6" />
                <span className="font-semibold text-xs">Hari ini Berbuka (Besok Mulai)</span>
              </button>
            </div>
          </div>
        </div>

        <button
          onClick={() => onComplete(startWithFasting, startDate)}
          className="w-full bg-earth-primary hover:bg-earth-primary-hover text-white font-bold py-4 rounded-2xl flex items-center justify-center space-x-2 shadow-2xs transition-all duration-200 active:scale-[0.98]"
        >
          <span>Mulai Perjalanan Konsistensi</span>
          <ArrowRight className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
};
