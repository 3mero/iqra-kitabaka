'use client';
// components/QuranFrame.tsx
// Core reusable component: overlays Quranic text on a decorative Islamic frame image.
// Supports bismillah display, custom fonts, and PNG download via html-to-image.

import React, { useRef, useState } from 'react';
import { toPng } from 'html-to-image';

export interface FrameConfig {
  src: string;       // e.g. '/frames/frame1.png'
  name: string;      // Arabic display label
  // Percentage-based text area within the frame image
  overlay: {
    top: string;
    left: string;
    right: string;
    bottom: string;
  };
}

interface QuranFrameProps {
  suraName: string;
  suraIndex: number;
  fromAya: number;
  toAya: number;
  ayat: Array<{ ayaIndex: number; text: string; bismillah?: string }>;
  frame: FrameConfig;
  fontSize: number;       // px
  lineHeight: number;     // multiplier × 10 (e.g. 22 → 2.2)
  fontFamily: string;     // CSS font-family string
}

export default function QuranFrame({
  suraName, suraIndex, fromAya, toAya, ayat,
  frame, fontSize, lineHeight, fontFamily,
}: QuranFrameProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [downloading, setDownloading] = useState(false);

  // Show bismillah if: it's the start of the sura, not At-Tawbah (9), and either
  // it's Al-Fatiha (1) [whose aya 1 IS the bismillah] or other suras that have the
  // bismillah attribute on aya 1.
  const firstAya = ayat[0];
  const showBismillah =
    fromAya === 1 &&
    suraIndex !== 9 &&
    (suraIndex === 1 || Boolean(firstAya?.bismillah));
  const bismillahText =
    suraIndex === 1
      ? firstAya?.text  // For Al-Fatiha, the first aya itself is bismillah
      : firstAya?.bismillah;

  // For Al-Fatiha, skip displaying aya 1 separately since it's shown as bismillah
  const displayedAyat = suraIndex === 1 && fromAya === 1
    ? ayat.slice(1)
    : ayat;

  const lhValue = (lineHeight / 10).toFixed(1);

  async function handleDownload() {
    if (!containerRef.current || downloading) return;
    setDownloading(true);
    try {
      const dataUrl = await toPng(containerRef.current, {
        pixelRatio: 2,
        cacheBust: true,
      });
      const link = document.createElement('a');
      link.download = `quran-${suraName}-${fromAya}-${toAya}.png`;
      link.href = dataUrl;
      link.click();
    } catch (err) {
      console.error('Download failed:', err);
      alert('تعذر التحميل. حاول مرة أخرى.');
    } finally {
      setDownloading(false);
    }
  }

  const { top, left, right, bottom } = frame.overlay;

  return (
    <div className="flex flex-col items-center gap-4">
      {/* ——— Frame + text container (this gets captured as PNG) ——— */}
      <div ref={containerRef} className="relative inline-block select-none">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={frame.src}
          alt={frame.name}
          className="block w-full"
          style={{ maxHeight: '78vh', objectFit: 'contain' }}
          crossOrigin="anonymous"
          draggable={false}
        />

        {/* Text overlay — positioned over the blank centre of the frame */}
        <div
          className="absolute flex flex-col items-center overflow-hidden"
          style={{
            top, left, right, bottom,
            direction: 'rtl',
            padding: '4%',
            boxSizing: 'border-box',
          }}
        >
          {/* Bismillah */}
          {showBismillah && bismillahText && (
            <p
              className="font-bold text-center mb-2 shrink-0"
              style={{
                fontFamily,
                fontSize: Math.round(fontSize * 1.15),
                color: '#2d1500',
                lineHeight: lhValue,
                width: '100%',
                wordBreak: 'break-word',
                overflowWrap: 'anywhere',
              }}
            >
              {bismillahText}
            </p>
          )}

          {/* Sura title banner */}
          <p
            className="font-bold text-center mb-3 shrink-0"
            style={{
              fontFamily,
              fontSize: Math.round(fontSize * 0.85),
              color: '#4a2800',
              letterSpacing: '0.06em',
              width: '100%',
            }}
          >
            ﴿ {suraName} ﴾
          </p>

          {/* Ayat text — runs in a continuous paragraph with aya number markers */}
          <div
            style={{
              flex: 1,
              minHeight: 0,
              width: '100%',
              overflow: 'hidden',
            }}
          >
            <p
              style={{
                fontFamily,
                fontSize,
                lineHeight: lhValue,
                color: '#3d2b1f', // Brown color for ayat text
                textAlign: 'justify',
                direction: 'rtl',
                width: '100%',
                wordBreak: 'break-word',
                overflowWrap: 'anywhere',
                hyphens: 'auto',
              }}
            >
              {displayedAyat.map((a) => (
                <React.Fragment key={a.ayaIndex}>
                  {a.text}
                  {' '}
                  <span
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      borderRadius: '50%',
                      border: '1px solid #8b6914',
                      background: 'rgba(139, 105, 20, 0.1)',
                      color: '#5a3e10',
                      fontSize: Math.round(fontSize * 0.55),
                      width: '1.8em',
                      height: '1.8em',
                      margin: '0 0.2em',
                      verticalAlign: 'middle',
                      fontFamily: 'serif',
                      fontWeight: 'bold',
                      flexShrink: 0,
                    }}
                  >
                    {a.ayaIndex}
                  </span>
                  {' '}
                </React.Fragment>
              ))}
            </p>
          </div>
        </div>
      </div>

      {/* Caption below the frame */}
      <p
        className="text-amber-700 text-center text-sm"
        style={{ fontFamily: "'Amiri', serif" }}
      >
        سورة {suraName} ﴿ من الآية {fromAya} إلى الآية {toAya} ﴾
      </p>

      {/* Download button */}
      <button
        onClick={handleDownload}
        disabled={downloading}
        className="px-8 py-2.5 bg-amber-800 hover:bg-amber-700 disabled:opacity-50
                   text-white rounded-lg transition-colors text-base font-bold"
        style={{ fontFamily: "'Amiri', serif" }}
      >
        {downloading ? 'جارٍ التحميل…' : '⬇ تحميل كصورة PNG'}
      </button>
    </div>
  );
}
