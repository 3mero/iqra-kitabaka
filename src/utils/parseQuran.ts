// utils/parseQuran.ts
// Parses the Quran XML template literal into structured data arrays.
// All text is handled as UTF-8 to preserve Arabic diacritics (tashkeel).

export interface AyaData {
  suraIndex: number;
  suraName: string;
  ayaIndex: number;
  text: string;
  bismillah?: string; // present on aya 1 of most suras (except Al-Fatiha & At-Tawbah)
}

export interface SuraData {
  index: number;
  name: string;
  ayat: AyaData[];
}

/**
 * Parses a Quran XML string into a structured SuraData array.
 * Uses regex-based parsing which is reliable with Arabic/UTF-8 text.
 *
 * @param xmlString - The raw XML content (from quranData or quranTashkeelData)
 * @returns Array of SuraData objects with nested AyaData
 *
 * Usage:
 *   import { parseQuranXml } from '@/utils/parseQuran';
 *   import { quranTashkeelData } from '@/data/quranData';
 *   const suras = parseQuranXml(quranTashkeelData);
 *   console.log(suras[1].ayat[0]); // { suraIndex: 2, text: 'الم', bismillah: 'بسم الله...' }
 */
export function parseQuranXml(xmlString: string): SuraData[] {
  const suras: SuraData[] = [];

  // Match each <sura> block
  const suraRegex = /<sura index="(\d+)" name="([^"]+)">([\s\S]*?)<\/sura>/g;
  // Match each <aya> within a sura block
  const ayaRegex = /<aya index="(\d+)" text="([^"]*)"(?:\s+bismillah="([^"]*)")?\s*\/>/g;

  let suraMatch: RegExpExecArray | null;
  while ((suraMatch = suraRegex.exec(xmlString)) !== null) {
    const suraIndex = parseInt(suraMatch[1], 10);
    const suraName = suraMatch[2];
    const suraBody = suraMatch[3];
    const ayat: AyaData[] = [];

    // Reset regex state before each sura body scan
    ayaRegex.lastIndex = 0;
    let ayaMatch: RegExpExecArray | null;
    while ((ayaMatch = ayaRegex.exec(suraBody)) !== null) {
      const aya: AyaData = {
        suraIndex,
        suraName,
        ayaIndex: parseInt(ayaMatch[1], 10),
        text: ayaMatch[2],
      };
      if (ayaMatch[3]) {
        aya.bismillah = ayaMatch[3];
      }
      ayat.push(aya);
    }

    suras.push({ index: suraIndex, name: suraName, ayat });
  }

  return suras;
}

/**
 * Returns a range of ayat from a sura (1-indexed, inclusive).
 */
export function getAyatRange(
  sura: SuraData,
  from: number,
  to: number
): AyaData[] {
  return sura.ayat.slice(from - 1, to);
}

/**
 * Estimates "pages" based on ~15 ayat per page (Mushaf-style approximation).
 */
export function estimatePages(ayaCount: number, ayaPerPage = 15): number {
  return Math.ceil(ayaCount / ayaPerPage);
}
