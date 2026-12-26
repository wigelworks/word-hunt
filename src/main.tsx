import { StrictMode, useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/rubik'
import { HuntArt, Icon, Scout } from './art'
import { Credits } from './Credits'
import { ChestMeter } from './Chest'
import { PRIZES, unlocked } from './lib/progress'
import { Album, Wardrobe } from './screens'
import { isMuted, setMuted, sounds } from './lib/sound'
import { CameraTest } from './games/CameraTest'
import { Hunt } from './games/Hunt'
import { HomeScan } from './HomeScan'
import { adopt, homeItems } from './lib/home'
import { useInstall, useNoHebrewVoice } from './lib/device'
import { Lesson } from './Lesson'
import { Path } from './Path'
import { Recorder } from './Recorder'
import { ParentGate } from './ParentGate'
import { ScreenTime } from './ScreenTime'
import { usePlayClock } from './lib/playtime'
import { PAIRS, STAGES, currentStage, lessonSeen } from './lib/niqqud'
import { loadVoice } from './lib/voice'
import { keepOffline, useOffline } from './lib/offline'
import { WORDS, collection, reset } from './lib/words'
import './brand/ww-ui.css'
import './brand/kids/kids-tokens.css'
import wordmark from './brand/kids/wordmark.svg'
import './styles.css'

type Screen = 'home' | 'lesson' | 'hunt' | 'album' | 'owl' | 'voice' | 'scan' | 'test' | 'time' | 'gate'
// The parents' screens, behind the parents' code: screen time is not counted there, and they stay open when the owl
// is asleep.
const GROWN_UP: Screen[] = ['voice', 'scan', 'test', 'time', 'gate']
// After the code, the parents' screens stay open without it until two minutes after a parent last left one.
const OPEN_FOR = 2 * 60 * 1000
let unlockedUntil = 0
const parentsOpen = () => Date.now() < unlockedUntil

function App() {
  const [screen, setScreen] = useState<Screen>('home')
  const install = useInstall()
  const sleeping = usePlayClock(!GROWN_UP.includes(screen))
  const resting = sleeping && !GROWN_UP.includes(screen)
  const silent = useNoHebrewVoice()
  // Each screen is a history entry, so Android's back button returns home instead of leaving.
  useEffect(() => {
    history.replaceState(null, '')
    const back = () => setScreen((history.state as Screen | null) ?? 'home')
    window.addEventListener('popstate', back)
    return () => window.removeEventListener('popstate', back)
  }, [])
  const open = (next: Screen) => {
    history.pushState(next, '')
    setScreen(next)
  }
  // Moves on without adding a step to go back through.
  const go = (next: Screen) => {
    history.replaceState(next === 'home' ? '' : next, '')
    setScreen(next)
  }
  const [lesson, setLesson] = useState(0)
  const teach = (stage: number) => {
    setLesson(stage)
    open('lesson')
  }
  // A new vowel is taught before the first hunt for its words.
  const hunt = () => {
    const stage = currentStage(collection())
    if (stage < STAGES.length && !lessonSeen(stage)) teach(stage)
    else open('hunt')
  }
  const stageDone = () => {
    const stage = currentStage(collection())
    // The two-word level and the mix have no lesson: home, where the path shows the new level.
    if (stage >= PAIRS) return history.back()
    setLesson(stage)
    go('lesson')
  }
  // A parents' button: through the code first, unless a parent just used it.
  const [after, setAfter] = useState<Screen | 'reset'>('time')
  const parent = (target: Screen | 'reset') => {
    if (parentsOpen()) return target === 'reset' ? startOver() : open(target)
    setAfter(target)
    open('gate')
  }
  const passed = () => {
    unlockedUntil = Date.now() + OPEN_FOR
    if (after !== 'reset') return go(after)
    history.back()
    setTimeout(startOver, 50)
  }
  useEffect(() => {
    if (!GROWN_UP.includes(screen) || screen === 'gate' || !parentsOpen()) return
    unlockedUntil = Date.now() + OPEN_FOR
    return () => void (unlockedUntil = Date.now() + OPEN_FOR)
  }, [screen])
  const words = collection()
  const [quiet, setQuiet] = useState(isMuted)
  const offline = useOffline()
  const [, setResets] = useState(0)
  const startOver = () => {
    if (!window.confirm('לְהַתְחִיל מֵחָדָשׁ? כָּל הַמִּלִּים שֶׁנֶּאֶסְפוּ יִמָּחֲקוּ.')) return
    reset()
    setResets((n) => n + 1)
  }
  const toggle = () => {
    setMuted(!quiet)
    setQuiet(!quiet)
  }

  return (
    <div onPointerDown={(e) => (e.target as Element).closest('button:not(:disabled)') && sounds.tap()}>
      <header className="ww-appbar">
        <div className="ww-appbar__in">
          <a className="ww-brand" href="/" onClick={(e) => { e.preventDefault(); if (screen !== 'home') go('home') }}>
            <img className="ww-brand__wordmark" src={wordmark} alt="WigelWorks" width="148" height="44" />
            <span className="ww-brand__sep" aria-hidden="true" />
            <span className="ww-brand__product">צַיִד מִלִּים</span>
          </a>
          <div className="ww-appbar__actions">
            {screen === 'home' || resting ? (
              <button className="ww-btn ww-btn--icon" aria-label="צְלִיל" aria-pressed={quiet} onClick={toggle}>
                <Icon name={quiet ? 'mute' : 'sound'} />
              </button>
            ) : (
              <button className="ww-btn" aria-label="חֲזָרָה" onClick={() => history.back()}>
                <Icon name="back" />
                חֲזָרָה
              </button>
            )}
          </div>
        </div>
      </header>
      <main key={resting ? 'sleep' : screen} className={`screen-${resting ? 'sleep' : screen}`}>
        {resting ? (
          <div className="page sleep">
            <Scout sleepy />
            <h2 className="ribbon">לַיְלָה טוֹב!</h2>
            <p className="note">הַיַּנְשׁוּף עָיֵף וְהָלַךְ לִישֹׁן. נְשַׂחֵק שׁוּב אַחַר כָּךְ.</p>
            <div className="grown-ups">
              <button className="ww-btn" onClick={() => { if (screen !== 'home') go('home'); setTimeout(() => parent('time')) }}>
                <Icon name="clock" />
                זְמַן מָסָךְ
              </button>
            </div>
          </div>
        ) : screen === 'home' ? (
          <>
            <div className="hud">
              <ChestMeter words={words.length} />
              <span className="coins"><Icon name="star" />{words.length}</span>
            </div>
            <header className="hero">
              <Scout />
              <h1 className="logo">
                <span>צַיִד</span> <span>מִלִּים</span>
              </h1>
            </header>
            <Path onStage={teach} onChange={() => setResets((n) => n + 1)} />
            <nav className="games">
              <button className="game hunt ww-card" onClick={hunt}>
                <HuntArt />
                <strong>מוֹצְאִים</strong>
                <span>מְחַפְּשִׂים חֵפֶץ בַּבַּיִת</span>
              </button>
            </nav>
            <nav className="extras">
              <button className="ww-btn" onClick={() => open('album')}>
                <span><Icon name="album" /></span>
                הָאַלְבּוֹם שֶׁלִּי
                <small>{words.length}/{WORDS.length}</small>
              </button>
              <button className="ww-btn" onClick={() => open('owl')}>
                <span><Icon name="gift" /></span>
                הַיַּנְשׁוּף שֶׁלִּי
                <small>{unlocked(words.length).length}/{PRIZES.length}</small>
              </button>
            </nav>
            <div className="grown-ups">
              <button className="ww-btn" onClick={() => parent('voice')}>
                <Icon name="mic" />
                הַקּוֹל שֶׁלָּנוּ
              </button>
              <button className="ww-btn" onClick={() => parent('scan')}>
                <Icon name="home" />
                הַבַּיִת שֶׁלָּנוּ
                {homeItems().length > 0 && <small>{homeItems().length}</small>}
              </button>
              <button className="ww-btn" onClick={() => parent('time')}>
                <Icon name="clock" />
                זְמַן מָסָךְ
              </button>
              <button className="ww-btn" onClick={() => parent('test')}>
                <Icon name="camera" />
                בְּדִיקַת מַצְלֵמָה
              </button>
              <button className="ww-btn" disabled={words.length === 0} onClick={() => parent('reset')}>
                אִפּוּס הַמִּשְׂחָק
              </button>
              {install && <button className="ww-btn" onClick={install}>הַתְקָנָה</button>}
              {silent && <span className="offline ww-banner ww-banner--warn">אֵין קוֹל עִבְרִי בַּמַּכְשִׁיר: מַתְקִינִים בְּהַגְדָּרוֹת → טֶקְסְט לְדִבּוּר</span>}
              {offline && <span className={`offline ww-banner ${offline === 'ready' ? 'ww-banner--ok' : 'ww-banner--info'}`}>{offline === 'ready' ? 'Ready offline ✓' : offline}</span>}
            </div>
          </>
        ) : (
          <>
            {screen === 'lesson' && <Lesson key={lesson} stage={lesson} onDone={() => go('hunt')} />}
            {screen === 'hunt' && <Hunt onStageDone={stageDone} />}
            {screen === 'voice' && <Recorder />}
            {screen === 'scan' && <HomeScan />}
            {screen === 'album' && <Album />}
            {screen === 'owl' && <Wardrobe />}
            {screen === 'test' && <CameraTest />}
            {screen === 'time' && <ScreenTime />}
            {screen === 'gate' && <div className="page"><ParentGate onOpen={passed} /></div>}
          </>
        )}
      </main>
      {(screen === 'home' || resting) && (
        <footer className="ww-footer" dir="ltr" lang="en">
          <span>Made by WigelWorks</span>
          <button className="ww-link" popoverTarget="credits">Credits</button>
        </footer>
      )}
      <Credits />
    </div>
  )
}

keepOffline()
// Words a parent typed come back with niqqud in an update: they join our home with the views taken then.
adopt(WORDS)
loadVoice().catch((error) => console.warn('Recordings not loaded:', error))

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
