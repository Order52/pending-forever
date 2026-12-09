'use client';
import { useEffect, useState } from 'react';
import { useApp } from '@/lib/AppContext';
import { useBugs } from '@/bugs/BugsContext';
import { btnCls, btn2Cls, inputCls } from './ui';
import { SURVEY, RATE_LABELS } from '@/data/survey';

export function NoticeModal() {
  const { notice, setNotice } = useApp();
  if (!notice) return null;
  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center">
      <div className="bg-white border-t-4 border-red-600 p-6 w-80 text-center shadow-xl">
        <p className="font-bold text-red-700 mb-4">⚠ {notice}</p>
        <button className={btnCls} onClick={() => setNotice(null)}>موافق</button>
      </div>
    </div>
  );
}

export function SessionWarn() {
  const { warn, extend } = useApp();
  if (!warn) return null;
  return (
    <div className="fixed top-2 left-1/2 -translate-x-1/2 z-50 bg-yellow-100 border border-yellow-600 px-4 py-2 text-sm shadow">
      ستنتهي جلستك خلال دقيقة. <button className="underline font-bold" onClick={extend}>تمديد الجلسة</button>
    </div>
  );
}

/** Cookie bar + survey + dead chat widget. */
export function Popups() {
  const { isOn } = useBugs();
  const [cookie, setCookie] = useState(true);
  const [survey, setSurvey] = useState(false);
  const [chat, setChat] = useState(false);
  const [sent, setSent] = useState(false);
  useEffect(() => { const id = setTimeout(() => setSurvey(true), 12000); return () => clearTimeout(id); }, []);
  if (!isOn('popups')) return null;
  return (
    <>
      {cookie && (
        <div className="fixed bottom-0 inset-x-0 z-30 bg-slate-900 text-white text-sm px-4 py-3 flex justify-between items-center">
          <span>نستخدم ملفات تعريف الارتباط لتحسين تجربتك. باستمرارك فإنك توافق على جميع الشروط.</span>
          <button className="bg-yellow-500 text-black px-4 py-1 font-bold" onClick={() => setCookie(false)}>موافق</button>
        </div>
      )}
      <AdPopup />
      <AiNotice />
      {survey && <SurveyModal onClose={() => setSurvey(false)} />}
      <button onClick={() => setChat(!chat)} className="fixed bottom-16 left-4 z-30 bg-green-700 text-white rounded-full w-14 h-14 text-2xl shadow-lg" aria-label="الدعم">💬</button>
      {chat && (
        <div className="fixed bottom-32 left-4 z-30 w-72 bg-white border border-slate-400 shadow-xl p-3 text-sm">
          <b>الدعم الفني</b> <span className="text-red-600">● غير متصل</span>
          {sent ? <p className="mt-2 text-red-700">البريد الإلكتروني غير صالح. (جميع الحقول مطلوبة)</p> : (
            <>
              <input className={`${inputCls} mt-2`} placeholder="الاسم" />
              <input className={`${inputCls} mt-2`} placeholder="رسالتك" />
              <button className={`${btnCls} mt-2`} onClick={() => setSent(true)}>إرسال</button>
            </>
          )}
        </div>
      )}
    </>
  );
}

const ADS = [
  { h: 'معلّق للأبد: أفضل بوابة حكومية في العالم!', b: 'حسب تقييمنا نحن، وهو التقييم الوحيد اللي يهمنا. ادخل الآن وشوف الفرق.', cta: 'جرّبها الآن' },
  { h: 'تقييم 5 نجوم من 3 أشخاص (فريقنا)!', b: 'لا تفوّت الفرصة. انضم لعائلة معلّق للأبد اليوم وخلّي الانتظار يصير عادة.', cta: 'انضم الآن' },
  { h: 'أسرع موقع خدمات بالعالم!', b: 'ما نعرف أسرع من ماذا، بس نضمن إنه أسرع من طلبك. اضغط بسرعة قبل ما يخلص العرض.', cta: 'اضغط بسرعة!!' },
  { h: 'مبروك! فزت بالانتظار الأبدي المجاني', b: 'عرض محدود: انتظر بدون توقف. لا تغلق الصفحة، ما تستاهل تفوتك.', cta: 'احصل على جائزتك' },
  { h: 'معلّق للأبد هو المستقبل!', b: 'المستقبل كله في مكان واحد. وأنت متأخر عنه. بس لا تقلق، ننتظرك.', cta: 'انتظر معنا' },
];

/** In-platform ads: they promote this same site. The close button is tiny and appears late. */
export function AdPopup() {
  const { isOn, trigger } = useBugs();
  const [i, setI] = useState(0);
  const [show, setShow] = useState(false);
  const [canClose, setCanClose] = useState(false);
  useEffect(() => {
    if (!isOn('popups')) return;
    let t1, t2;
    const cycle = () => {
      setShow(true); setCanClose(false); trigger('popups', 'Ad shown');
      t1 = setTimeout(() => setCanClose(true), 10000);
    };
    const first = setTimeout(cycle, 2500);
    const every = setInterval(() => { setI((n) => (n + 1) % ADS.length); cycle(); }, 9000);
    return () => { clearTimeout(first); clearInterval(every); clearTimeout(t1); clearTimeout(t2); };
  }, [isOn, trigger]);
  if (!isOn('popups') || !show) return null;
  const ad = ADS[i];
  const next = () => { setI((n) => (n + 1) % ADS.length); setCanClose(false); setTimeout(() => setCanClose(true), 10000); };
  return (
    <div className="fixed top-24 left-4 z-50 w-80 bg-gradient-to-b from-yellow-300 via-pink-400 to-red-600 text-black border-4 border-black shadow-2xl p-4 animate-bounce">
      <p className="font-black text-xl leading-tight animate-pulse">{ad.h}</p>
      <p className="text-sm mt-1">{ad.b}</p>
      <button onClick={next} className="mt-2 w-full bg-black text-yellow-300 font-black py-3 text-lg hover:scale-110 hover:rotate-2 transition">{ad.cta} &gt;&gt;</button>
      {canClose
        ? <button onClick={() => setShow(false)} className="absolute top-0 left-0 text-[9px] bg-white text-black px-1">x</button>
        : <span className="absolute top-0 left-0 text-[9px] text-white/80 px-1">انتظر...</span>}
    </div>
  );
}

/** Important-announcement pop-up shown on load (parody). */
export function AiNotice() {
  const { isOn, trigger } = useBugs();
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!isOn('popups')) return;
    const id = setTimeout(() => { setOpen(true); trigger('popups', 'AI notice shown'); }, 1500);
    return () => clearTimeout(id);
  }, [isOn, trigger]);
  if (!isOn('popups') || !open) return null;
  return (
    <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
      <div className="bg-white border-t-8 border-red-600 p-6 w-full max-w-sm text-center shadow-2xl">
        <p className="text-red-700 font-black text-xl mb-2">⚠ إعلان مهم</p>
        <p className="font-bold text-lg mb-4">تم استخدام <span className="text-red-600 text-2xl">0</span> من الذكاء الاصطناعي في معالجة طلبك.</p>
        <p className="text-xs text-slate-500 mb-4">الإجراء يتم يدوياً من قبل الموظف المختص. سيتم الرد خلال 3 إلى 5 سنوات.</p>
        <button className="bg-green-800 text-white font-bold px-8 py-2" onClick={() => setOpen(false)}>موافق</button>
      </div>
    </div>
  );
}

const PER_PAGE = 7;

function SurveyModal({ onClose }) {
  const [started, setStarted] = useState(false);
  const [page, setPage] = useState(0);
  const [ans, setAns] = useState({});
  const [missing, setMissing] = useState([]);
  const [done, setDone] = useState(false);
  const pages = Math.ceil(SURVEY.length / PER_PAGE);
  const set = (i, v) => { setAns((a) => ({ ...a, [i]: v })); setMissing((m) => m.filter((x) => x !== i)); };

  const submit = () => {
    const miss = SURVEY.map((_, i) => i).filter((i) => !String(ans[i] ?? '').trim());
    if (miss.length) { setMissing(miss); setPage(Math.floor(miss[0] / PER_PAGE)); return; }
    setDone(true);
  };

  const shell = (children) => (
    <div className="fixed inset-0 z-40 bg-black/50 flex items-center justify-center p-3">
      <div className="bg-white w-full max-w-xl max-h-[92vh] overflow-auto p-6 relative">
        <button className="absolute top-1 left-2 text-[10px] text-slate-300" onClick={onClose}>x</button>
        {children}
      </div>
    </div>
  );

  if (!started) return shell(
    <>
      <h3 className="font-bold text-lg mb-2">قيّم تجربتك معنا!</h3>
      <p className="text-sm mb-4">هل أنت راضٍ عن خدماتنا الإلكترونية؟ (استبيان من 28 سؤالاً)</p>
      <button className={btnCls} onClick={() => setStarted(true)}>ابدأ الاستبيان</button>
    </>
  );
  if (done) return shell(
    <>
      <h3 className="font-bold text-lg mb-2">شكراً لمشاركتك! ✅</h3>
      <p className="text-sm mb-4">تم استلام إجاباتك وسيتم دراستها خلال 3–5 سنوات عمل.</p>
      <button className={btnCls} onClick={onClose}>إغلاق</button>
    </>
  );

  const items = SURVEY.slice(page * PER_PAGE, page * PER_PAGE + PER_PAGE);
  return shell(
    <>
      <div className="flex justify-between text-xs text-slate-500 mb-1"><span>الصفحة {page + 1} من {pages}</span><span>{Object.values(ans).filter((v) => String(v).trim()).length} / {SURVEY.length}</span></div>
      <div className="h-2 bg-slate-200 mb-4"><div className="h-2 bg-green-700" style={{ width: `${((page + 1) / pages) * 100}%` }} /></div>
      {items.map(([type, q], k) => {
        const i = page * PER_PAGE + k;
        return (
          <div key={i} className={`mb-4 pb-3 border-b ${missing.includes(i) ? 'border-red-500 bg-red-50' : 'border-slate-200'}`}>
            <p className="font-bold text-sm mb-2">{i + 1}. {q} <span className="text-red-600">*</span></p>
            {type === 'rate' && (
              <div className="flex flex-wrap gap-2">{RATE_LABELS.map((l, n) => (
                <label key={l} className="text-xs flex items-center gap-1"><input type="radio" name={`q${i}`} checked={ans[i] === n + 1} onChange={() => set(i, n + 1)} />{l}</label>
              ))}</div>
            )}
            {type === 'yn' && (
              <div className="flex gap-4 text-sm">{['نعم', 'لا'].map((l) => (
                <label key={l} className="flex items-center gap-1"><input type="radio" name={`q${i}`} checked={ans[i] === l} onChange={() => set(i, l)} />{l}</label>
              ))}</div>
            )}
            {type === 'text' && <input className={inputCls} value={ans[i] || ''} onChange={(e) => set(i, e.target.value)} />}
            {missing.includes(i) && <p className="text-xs text-red-600 mt-1">هذا الحقل مطلوب</p>}
          </div>
        );
      })}
      <div className="flex justify-between">
        <button className={btn2Cls} disabled={page === 0} onClick={() => setPage(page - 1)}>السابق</button>
        {page < pages - 1
          ? <button className={btnCls} onClick={() => setPage(page + 1)}>التالي</button>
          : <button className={btnCls} onClick={submit}>إرسال</button>}
      </div>
    </>
  );
}
