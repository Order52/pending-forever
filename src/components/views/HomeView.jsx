'use client';
import { useEffect, useState } from 'react';
import { useApp } from '@/lib/AppContext';
import { useBugs } from '@/bugs/BugsContext';
import { SERVICES } from '@/data/services';
import { inputCls, btnCls } from '../ui';

const SLIDES = [
  ['إطلاق النسخة الجديدة من البوابة', 'تم إطلاق النسخة التجريبية (v0.0.1-beta) بنجاح'],
  ['إعلان مهم', 'يرجى مراجعة الدائرة المختصة لإكمال معاملتكم'],
  ['خدمة جديدة', 'الآن يمكنكم تقديم الطلبات إلكترونياً (أو الحضور شخصياً)'],
];

export default function HomeView() {
  const { t, openService } = useApp();
  const { isOn, trigger } = useBugs();
  const { go: goTo } = useApp();
  const [wait, setWait] = useState(null);
  const [newsOpen, setNewsOpen] = useState(false);
  const [i, setI] = useState(0);
  const pick = (svc) => {
    if (!isOn('forced-wait')) return openService(svc);
    trigger('forced-wait', 'User forced to wait 4s');
    setWait({ svc, pct: 0 });
  };
  useEffect(() => {
    if (!wait) return;
    if (wait.pct >= 100) { const svc = wait.svc; setWait(null); return openService(svc); }
    const id = setTimeout(() => setWait((w) => w && { ...w, pct: Math.min(100, w.pct + 4) }), 160);
    return () => clearTimeout(id);
  }, [wait, openService]);
  const [q, setQ] = useState('');
  const [searched, setSearched] = useState(false);
  useEffect(() => { const id = setInterval(() => setI((n) => (n + 1) % SLIDES.length), 2500); return () => clearInterval(id); }, []);
  return (
    <div>
      {isOn('zero-stats') && (
        <div className="grid grid-cols-3 gap-2 mb-3 text-center text-sm">
          <div className="bg-white border p-2"><b className="text-2xl">0</b><br />المسجلين داخل البوابة</div>
          <div className="bg-white border p-2"><b className="text-2xl">0</b><br />عدد الخدمات الكلي</div>
          <div className="bg-white border p-2"><b className="text-2xl">0</b><br />الخدمات الإلكترونية</div>
        </div>
      )}
      {wait && (
        <div className="fixed inset-0 z-50 bg-white/95 flex items-center justify-center p-6">
          <div className="w-80 text-center">
            <p className="font-bold text-green-900 mb-2">جاري تحميل الخدمة... الرجاء عدم إغلاق الصفحة</p>
            <div className="h-3 bg-slate-200"><div className="h-3 bg-green-700" style={{ width: `${wait.pct}%` }} /></div>
            <p className="text-xs text-slate-400 mt-2">{wait.pct}%</p>
            <button className="text-[9px] text-slate-300 mt-4 underline" onClick={() => setWait(null)}>إلغاء</button>
          </div>
        </div>
      )}
      <div className="bg-gradient-to-l from-green-800 to-green-600 text-white p-8 text-center mb-4 h-36">
        <h2 className="text-2xl font-bold">{SLIDES[i][0]}</h2><p className="mt-2">{SLIDES[i][1]}</p>
      </div>
      <form className="flex gap-2 mb-2" onSubmit={(e) => { e.preventDefault(); setSearched(true); }}>
        <input className={inputCls} placeholder="ابحث عن خدمة..." value={q} onChange={(e) => { setQ(e.target.value); setSearched(false); }} />
        <button className={btnCls}>{t('search')}</button>
      </form>
      {searched && <p className="text-red-700 text-sm mb-2">لا توجد نتائج مطابقة.</p>}
      <h3 className="text-lg font-bold text-green-900 border-r-4 border-yellow-600 pr-2 my-4">{t('services')}</h3>
      <div className="bg-white border p-3 mb-3 text-sm flex justify-between items-center">
        <span>أخر الأخبار: تم إطلاق البوابة الجديدة</span>
        <button className="underline text-green-800" onClick={() => (isOn('dead-news') ? goTo('dead', { kind: 'maintenance', s: { ar: 'الأخبار' } }) : setNewsOpen(!newsOpen))}>قراءة المزيد</button>
      </div>
      {newsOpen && <p className="bg-white border p-3 mb-3 text-sm">تم إطلاق البوابة الجديدة لخدمة المواطنين، وتتوفر الخدمات الآن على مدار الساعة.</p>}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {SERVICES.map((s) => (
          <button key={s.id} onClick={() => pick(s)} className="bg-white border border-slate-300 hover:border-green-700 p-4 text-center">
            <div className="text-3xl mb-1">{s.icon}</div><div className="text-sm font-bold">{s.ar}</div>
          </button>
        ))}
      </div>
    </div>
  );
}
