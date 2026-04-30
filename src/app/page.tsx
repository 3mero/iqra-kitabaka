'use client';
// app/page.tsx — Main Quran Gallery Page
// Flow: Select Sura → See aya count & page estimate → Select page → Select aya range → Choose frame → Preview + Download

import React, { useState, useEffect, useCallback } from 'react';
import { parseQuranXml, getAyatRange, estimatePages, type SuraData } from '@/utils/parseQuran';
import { savePrefs, loadPrefs } from '@/utils/db';
import QuranFrame, { type FrameConfig } from '@/components/QuranFrame';
import { quranSimpleData, quranTashkeelData } from '@/data/quranData';

// ——— Frame definitions ———
const FRAMES: FrameConfig[] = [
  {
    src: '/frames/frame1.png',
    name: 'الإطار الزمردي',
    overlay: { top: '15%', left: '14%', right: '14%', bottom: '16%' },
  },
  {
    src: '/frames/frame2.png',
    name: 'الإطار الأزرق الزهري',
    overlay: { top: '15%', left: '15%', right: '15%', bottom: '15%' },
  },
  {
    src: '/frames/frame3.png',
    name: 'الإطار الأحمر الأنيق',
    overlay: { top: '16%', left: '16%', right: '16%', bottom: '16%' },
  },
  {
    src: '/frames/frame4.png',
    name: 'الإطار الذهبي الكلاسيكي',
    overlay: { top: '17%', left: '18%', right: '18%', bottom: '17%' },
  },
];

const FONT_OPTIONS = [
  { label: 'Scheherazade New', value: "'Scheherazade New', serif" },
  { label: 'Amiri', value: "'Amiri', serif" },
  { label: 'Traditional Arabic', value: "'Traditional Arabic', serif" },
  { label: 'Arabic Typesetting', value: "'Arabic Typesetting', serif" },
];

const AYA_PER_PAGE = 15;

export default function HomePage() {
  const [suras, setSuras] = useState<SuraData[]>([]);
  const [selectedSura, setSelectedSura] = useState<SuraData | null>(null);
  const [fromAya, setFromAya] = useState(1);
  const [toAya, setToAya] = useState(5);
  const [selectedFrame, setSelectedFrame] = useState(0);
  const [fontSize, setFontSize] = useState(22);
  const [lineHeight, setLineHeight] = useState(22); // × 10
  const [fontFamily, setFontFamily] = useState(FONT_OPTIONS[0].value);
  const [textType, setTextType] = useState<'simple' | 'tashkeel'>('tashkeel');
  const [showPreview, setShowPreview] = useState(false);

  // ——— Parse Quran data on mount or type change ———
  useEffect(() => {
    const rawData = textType === 'tashkeel' ? quranTashkeelData : quranSimpleData;
    const parsed = parseQuranXml(rawData);
    setSuras(parsed);

    // Restore saved prefs
    loadPrefs().then((prefs) => {
      if (prefs) {
        const sura = parsed.find((s) => s.index === prefs.lastSuraIndex);
        if (sura) {
          setSelectedSura(sura);
          setFromAya(prefs.lastFromAya);
          setToAya(prefs.lastToAya);
          setSelectedFrame(prefs.selectedFrame);
          setFontSize(prefs.fontSize);
          setLineHeight(prefs.lineHeight);
          setFontFamily(prefs.fontFamily);
          return;
        }
      }
      
      // Default to Al-Anfal if no prefs
      const anfal = parsed.find(s => s.index === 8);
      if (anfal) {
        setSelectedSura(anfal);
        setFromAya(1);
        setToAya(5);
        setShowPreview(true);
      }
    });
  }, [textType]);

  // ——— Persist prefs on change ———
  useEffect(() => {
    if (!selectedSura) return;
    savePrefs({
      lastSuraIndex: selectedSura.index,
      lastFromAya: fromAya,
      lastToAya: toAya,
      selectedFrame,
      fontSize,
      lineHeight,
      fontFamily,
    });
  }, [selectedSura, fromAya, toAya, selectedFrame, fontSize, lineHeight, fontFamily]);

  const ayaCount = selectedSura?.ayat.length ?? 0;
  const pageCount = estimatePages(ayaCount, AYA_PER_PAGE);

  // Page → aya range helper
  function selectPage(pageNum: number) {
    const f = (pageNum - 1) * AYA_PER_PAGE + 1;
    const t = Math.min(pageNum * AYA_PER_PAGE, ayaCount);
    setFromAya(f);
    setToAya(t);
    setShowPreview(false);
  }

  function handlePreview() {
    setShowPreview(true);
  }

  const currentAyat = selectedSura
    ? getAyatRange(selectedSura, fromAya, toAya)
    : [];

  return (
    <div className="min-h-screen bg-stone-950 text-stone-100 flex flex-col" dir="rtl">
      {/* ——— Header ——— */}
      <header className="bg-gradient-to-b from-amber-950 to-stone-950 border-b border-amber-900/40 py-3 md:py-4 px-4 text-center shrink-0">
        <h1 className="text-2xl md:text-3xl text-amber-400 font-bold" style={{ fontFamily: "'Amiri', serif" }}>
          ✦ مَعرض الآيات القرآنية ✦
        </h1>
      </header>

      <div className="flex flex-col lg:flex-row flex-1 overflow-hidden">
        {/* ══════════════ SIDEBAR ══════════════ */}
        <aside className="w-full lg:w-80 bg-stone-900 border-b lg:border-b-0 lg:border-l border-amber-900/30 p-4 overflow-y-auto">

          {/* Step 1: Sura selection */}
          <section>
            <h2 className="text-amber-500 font-bold mb-2 text-sm uppercase tracking-wider pb-1 border-b border-amber-900/30">
              ① اختيار السورة
            </h2>
            <div className="flex gap-2 mt-1">
              <button
                onClick={() => { setTextType('tashkeel'); setShowPreview(false); }}
                className={`flex-1 py-1.5 text-xs rounded border transition-all ${
                  textType === 'tashkeel'
                    ? 'bg-amber-700 text-white border-amber-600'
                    : 'bg-stone-800 text-amber-900 border-amber-900/20 hover:border-amber-900/40'
                }`}
              >
                بالتشكيل
              </button>
              <button
                onClick={() => { setTextType('simple'); setShowPreview(false); }}
                className={`flex-1 py-1.5 text-xs rounded border transition-all ${
                  textType === 'simple'
                    ? 'bg-amber-700 text-white border-amber-600'
                    : 'bg-stone-800 text-amber-900 border-amber-900/20 hover:border-amber-900/40'
                }`}
              >
                بدون تشكيل
              </button>
            </div>

            <label htmlFor="sura-select" className="text-amber-700 text-xs block mt-3 mb-1">اسم السورة</label>
            <select
              id="sura-select"
              title="اختر السورة"
              className="w-full bg-stone-800 text-stone-100 border border-amber-900/40 rounded p-1.5 text-sm focus:outline-none focus:border-amber-600"
              style={{ fontFamily: "'Amiri', serif" }}
              value={selectedSura?.index ?? ''}
              onChange={(e) => {
                const s = suras.find((x) => x.index === Number(e.target.value));
                setSelectedSura(s || null);
                setFromAya(1);
                setToAya(10);
                setShowPreview(false);
              }}
            >
              <option value="">— اختر سورة —</option>
              {suras.map((s) => (
                <option key={s.index} value={s.index}>
                  {s.index}. {s.name} ({s.ayat.length} آية)
                </option>
              ))}
            </select>

            {selectedSura && (
              <div className="mt-2 bg-stone-800/60 rounded-lg p-3 text-sm text-amber-700 leading-relaxed">
                <p><span className="text-amber-500">السورة:</span> {selectedSura.name}</p>
                <p><span className="text-amber-500">عدد الآيات:</span> {ayaCount}</p>
                <p><span className="text-amber-500">الصفحات التقريبية:</span> {pageCount} صفحة</p>
              </div>
            )}
          </section>

          {/* Step 2: Page selection */}
          {selectedSura && pageCount > 1 && (
            <section className="mt-4">
              <h2 className="text-amber-500 font-bold mb-2 text-sm uppercase tracking-wider pb-1 border-b border-amber-900/30">
                ② اختيار الصفحة
              </h2>
              <div className="grid grid-cols-4 gap-1.5 mt-2">
                {Array.from({ length: pageCount }, (_, i) => i + 1).map((pg) => {
                  const f = (pg - 1) * AYA_PER_PAGE + 1;
                  const t = Math.min(pg * AYA_PER_PAGE, ayaCount);
                  return (
                    <button
                      key={pg}
                      onClick={() => selectPage(pg)}
                      title={`الآية ${f} - ${t}`}
                      className="bg-stone-800 hover:bg-amber-900/50 text-amber-400 rounded text-xs py-1.5 transition-colors border border-amber-900/20 hover:border-amber-700"
                    >
                      {pg}
                    </button>
                  );
                })}
              </div>
            </section>
          )}

          {/* Step 3: Aya range */}
          {selectedSura && (
            <section className="mt-4">
              <h2 className="text-amber-500 font-bold mb-2 text-sm uppercase tracking-wider pb-1 border-b border-amber-900/30">
                ③ تحديد نطاق الآيات
              </h2>
              <div className="flex items-center gap-2 mt-1">
              <select
                id="from-aya-select"
                title="من الآية"
                className="flex-1 bg-stone-800 text-stone-100 border border-amber-900/40 rounded p-1.5 text-sm focus:outline-none focus:border-amber-600"
                style={{ fontFamily: "'Amiri', serif" }}
                value={fromAya}
                onChange={(e) => { setFromAya(Number(e.target.value)); setShowPreview(false); }}
              >
                  {selectedSura.ayat.map((a) => (
                    <option key={a.ayaIndex} value={a.ayaIndex}>الآية {a.ayaIndex}</option>
                  ))}
                </select>
                <span className="text-amber-700 text-xs">إلى</span>
                <select
                  id="to-aya-select"
                  title="إلى الآية"
                  className="flex-1 bg-stone-800 text-stone-100 border border-amber-900/40 rounded p-1.5 text-sm focus:outline-none focus:border-amber-600"
                  style={{ fontFamily: "'Amiri', serif" }}
                  value={toAya}
                  onChange={(e) => { setToAya(Number(e.target.value)); setShowPreview(false); }}
                >
                  {selectedSura.ayat
                    .filter((a) => a.ayaIndex >= fromAya)
                    .map((a) => (
                      <option key={a.ayaIndex} value={a.ayaIndex}>الآية {a.ayaIndex}</option>
                    ))}
                </select>
              </div>
              <p className="text-amber-800 text-xs mt-1">
                {toAya - fromAya + 1} آية محددة
              </p>
            </section>
          )}

          {/* Step 4: Frame picker */}
          <section className="mt-4">
            <h2 className="text-amber-500 font-bold mb-2 text-sm uppercase tracking-wider pb-1 border-b border-amber-900/30">
              ④ الإطار الزخرفي
            </h2>
            <div className="grid grid-cols-2 gap-2 mt-1">
              {FRAMES.map((f, idx) => (
                <button
                  key={idx}
                  onClick={() => { setSelectedFrame(idx); setShowPreview(false); }}
                  className={`relative rounded overflow-hidden border-2 transition-all aspect-square ${
                    selectedFrame === idx
                      ? 'border-amber-500 shadow-lg shadow-amber-900/50'
                      : 'border-stone-700 hover:border-amber-700'
                  }`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={f.src} alt={f.name} className="w-full h-full object-cover" />
                  <span className="absolute bottom-0 inset-x-0 bg-black/70 text-amber-400 text-xs text-center py-0.5">
                    {f.name}
                  </span>
                </button>
              ))}
            </div>
          </section>

          {/* Step 5: Font controls */}
          <section className="mt-4">
            <h2 className="text-amber-500 font-bold mb-2 text-sm uppercase tracking-wider pb-1 border-b border-amber-900/30">
              ⑤ إعدادات الخط
            </h2>

            <label htmlFor="font-size-range" className="text-amber-700 text-xs block mt-2 mb-1">حجم الخط ({fontSize}px)</label>
            <input
              id="font-size-range"
              type="range"
              min="14"
              max="40"
              value={fontSize}
              title="تعديل حجم الخط"
              onChange={(e) => setFontSize(Number(e.target.value))}
              className="w-full accent-amber-500"
            />

            <label htmlFor="line-height-range" className="text-amber-700 text-xs block mt-2 mb-1">
              تباعد الأسطر ({(lineHeight / 10).toFixed(1)})
            </label>
            <input
              id="line-height-range"
              type="range"
              min="15"
              max="35"
              value={lineHeight}
              title="تعديل تباعد الأسطر"
              onChange={(e) => setLineHeight(Number(e.target.value))}
              className="w-full accent-amber-500"
            />

            <label htmlFor="font-select" className="text-amber-700 text-xs block mt-2 mb-1">نوع الخط</label>
            <select
              id="font-select"
              title="اختر نوع الخط"
              className="w-full bg-stone-800 text-stone-100 border border-amber-900/40 rounded p-1.5 text-sm focus:outline-none"
              value={fontFamily}
              onChange={(e) => setFontFamily(e.target.value)}
            >
              {FONT_OPTIONS.map((f) => (
                <option key={f.value} value={f.value}>{f.label}</option>
              ))}
            </select>
          </section>

          {/* Preview button */}
          <button
            disabled={!selectedSura}
            onClick={handlePreview}
            className="mt-5 w-full py-2.5 bg-amber-700 hover:bg-amber-600 disabled:opacity-40
                       text-white font-bold rounded-lg transition-colors text-base"
            style={{ fontFamily: "'Amiri', serif" }}
          >
            ⬥ عرض الآيات في الإطار
          </button>
        </aside>

        {/* ══════════════ PREVIEW ══════════════ */}
        <main className="flex-1 bg-stone-950 flex items-center justify-center p-4 md:p-8 overflow-y-auto">
          {showPreview && selectedSura ? (
            <div className="w-full max-w-2xl animate-in fade-in zoom-in duration-500">
              <QuranFrame
                suraName={selectedSura.name}
                suraIndex={selectedSura.index}
                fromAya={fromAya}
                toAya={toAya}
                ayat={currentAyat}
                frame={FRAMES[selectedFrame]}
                fontSize={fontSize}
                lineHeight={lineHeight}
                fontFamily={fontFamily}
              />
            </div>
          ) : (
            <div className="text-center text-amber-900/40 py-20">
              <p className="text-7xl mb-6">☾</p>
              <p className="text-xl md:text-2xl" style={{ fontFamily: "'Amiri', serif" }}>
                اختر السورة والآيات ثم اضغط "عرض"
              </p>
              <p className="text-sm mt-4 opacity-60">سيظهر التصميم هنا بجودة عالية</p>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
