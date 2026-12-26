import { RecordControls } from './RecordControls'
import { letterName, letters } from './lib/letters'
import { PAIRS, PAIRS_NAME, STAGES, stageWords } from './lib/niqqud'
import { WORDS } from './lib/words'

/** The names said while a child builds or traces a word, once each. */
const LETTER_NAMES = [...new Set(WORDS.flatMap((w) => letters(w.he).map((l) => letterName(l.base))))].sort((a, b) => a.localeCompare(b, 'he'))

const row = (text: string) => (
  <div key={text} className="clip">
    <b>{text}</b>
    <RecordControls text={text} />
  </div>
)

/** For parents: record the sounds and words in your own voice. */
export function Recorder() {
  return (
    <div className="page">
      <h2 className="ribbon">הַקּוֹל שֶׁלָּנוּ</h2>
      <p className="note ww-banner ww-banner--info">לוֹחֲצִים עַל הַקְלָטָה, אוֹמְרִים, וְלוֹחֲצִים עַל עֲצִירָה. הַהַקְלָטוֹת נִשְׁמָרוֹת רַק בַּמַּכְשִׁיר הַזֶּה.</p>
      {STAGES.map((stage, i) => (
        <details key={stage.vowel} className="shelf ww-card" open={i === 0}>
          <summary>{stage.name}</summary>
          {[stage.name, ...stage.syllables].map(row)}
          <h3>מִלִּים</h3>
          {stageWords(i).map((word) => row(word.he))}
        </details>
      ))}
      <details className="shelf ww-card">
        <summary>{PAIRS_NAME}</summary>
        {stageWords(PAIRS).map((word) => row(word.he))}
      </details>
      <details className="shelf ww-card">
        <summary>שְׁמוֹת הָאוֹתִיּוֹת</summary>
        {LETTER_NAMES.map(row)}
      </details>
    </div>
  )
}
