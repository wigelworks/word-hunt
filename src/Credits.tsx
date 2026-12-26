/** The Credits sheet: everything in the game that is not our own work. Kept in step with CREDITS.md. */
const link = (href: string, text: string) => <a href={href} target="_blank" rel="noopener">{text}</a>

export function Credits() {
  return (
    <div className="ww-sheet" id="credits" popover="auto" dir="ltr" lang="en">
      <div className="ww-sheet__head">
        <h2>Credits</h2>
        <button className="ww-btn ww-btn--quiet ww-btn--icon" popoverTarget="credits" popoverTargetAction="hide" aria-label="Close">✕</button>
      </div>
      <p>Word hunt is made by WigelWorks. It runs on this device only: nothing is sent anywhere.</p>
      <h3>Recognition</h3>
      <ul>
        <li><b>SigLIP base patch16-224</b>, Google, in the ONNX copy by Xenova: tells what the camera sees. {link('https://www.apache.org/licenses/LICENSE-2.0', 'Apache-2.0')}.</li>
        <li><b>Transformers.js</b> 4.3.2, Hugging Face: runs the model in the browser. {link('https://www.apache.org/licenses/LICENSE-2.0', 'Apache-2.0')}.</li>
        <li><b>ONNX Runtime Web</b> 1.31, Microsoft. {link('https://opensource.org/license/mit', 'MIT')}.</li>
        <li><b>LVIS</b> v1 object list (Gupta, Dollár and Girshick): many of the game’s words were chosen from it. {link('https://creativecommons.org/licenses/by/4.0/', 'CC BY 4.0')}.</li>
      </ul>
      <h3>Voice</h3>
      <ul>
        <li><b>Phonikud TTS, voice “michael”</b>: the computer voice for words without a family recording. Non-commercial licence, for family use only; to be replaced.</li>
        <li>Game sounds are made in the browser, no sound files.</li>
      </ul>
      <h3>Fonts and pictures</h3>
      <ul>
        <li><b>Rubik</b> 5.3.1, Hubert and Fischer, via Fontsource. {link('https://openfontlicense.org', 'SIL Open Font License 1.1')}.</li>
        <li>The object pictures in the album are the device’s own emoji.</li>
      </ul>
      <h3>Code</h3>
      <ul>
        <li><b>React</b> 19.3. {link('https://opensource.org/license/mit', 'MIT')}.</li>
      </ul>
      <p>The WigelWorks wordmark is the company’s own artwork.</p>
    </div>
  )
}
