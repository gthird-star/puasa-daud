export type SyariahStatus = 'FORBIDDEN_SYARIAH' | 'RAMADAN_OBLIGATORY' | 'NORMAL';

export interface HijriDate {
  day: number;
  month: number;
  year: number;
}

export function toHijri(isoDate: string, offset: number = 0): HijriDate {
  const date = new Date(isoDate);
  date.setDate(date.getDate() + offset);
  
  const formatter = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn', {
    day: 'numeric',
    month: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  });

  const parts = formatter.formatToParts(date);
  const find = (type: string) => parseInt(parts.find(p => p.type === type)?.value || '0', 10);

  return {
    day: find('day'),
    month: find('month'),
    year: find('year'),
  };
}

export function getSyariahStatus(isoDate: string, offset: number = 0): SyariahStatus {
  const h = toHijri(isoDate, offset);
  
  // 1 Syawal: Idul Fitri
  if (h.month === 10 && h.day === 1) return 'FORBIDDEN_SYARIAH';
  
  // 10-13 Dzulhijjah: Idul Adha & Tasyrik
  if (h.month === 12 && h.day >= 10 && h.day <= 13) return 'FORBIDDEN_SYARIAH';
  
  // Ramadan
  if (h.month === 9) return 'RAMADAN_OBLIGATORY';
  
  return 'NORMAL';
}
