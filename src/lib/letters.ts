/** Splits a word into the letters a child builds and traces. */

const NAMES: Record<string, string> = {
  א: 'אָלֶף', ב: 'בֵּית', ג: 'גִּימֶל', ד: 'דָּלֶת', ה: 'הֵא', ו: 'וָו', ז: 'זַיִן', ח: 'חֵית', ט: 'טֵית', י: 'יוֹד', כ: 'כַּף', ך: 'כַּף סוֹפִית',
  ל: 'לָמֶד', מ: 'מֵם', ם: 'מֵם סוֹפִית', נ: 'נוּן', ן: 'נוּן סוֹפִית', ס: 'סָמֶךְ', ע: 'עַיִן', פ: 'פֵּא', ף: 'פֵּא סוֹפִית', צ: 'צָדִי', ץ: 'צָדִי סוֹפִית',
  ק: 'קוֹף', ר: 'רֵישׁ', ש: 'שִׁין', ת: 'תָּו',
}

export type Letter = {
  /** The bare letter, as typed on a keyboard. */
  base: string
  /** The letter with its niqqud, as shown. */
  shown: string
}

export function letters(word: string): Letter[] {
  const out: Letter[] = []
  for (const char of word.normalize('NFD')) {
    if (char >= 'א' && char <= 'ת') out.push({ base: char, shown: char })
    else if (out.length > 0 && char !== ' ' && char !== '־') out[out.length - 1].shown += char
  }
  return out
}

export const letterName = (base: string) => NAMES[base] ?? base
