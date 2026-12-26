# Credits

Everything in Word hunt that is not WigelWorks' own work. The app shows the same list in its Credits sheet
(`src/Credits.tsx`). Checked 2026-12-22 against the licence files in `node_modules` and the model sources.

## Recognition
- **SigLIP base patch16-224**, Google; ONNX copy `Xenova/siglip-base-patch16-224` (revision 4649052): tells what the camera sees. [Apache-2.0](https://www.apache.org/licenses/LICENSE-2.0). Ships (vision model in `public/models/siglip`, word embeddings made from the text model at build time).
- **Transformers.js** 4.3.2 (`@huggingface/transformers`), Hugging Face. [Apache-2.0](https://www.apache.org/licenses/LICENSE-2.0). With `@huggingface/tokenizers` 0.2.0 (Apache-2.0) and `@huggingface/jinja` 0.5.13 (MIT).
- **ONNX Runtime Web** 1.31.0-dev, Microsoft: runs the model (`public/ort`). [MIT](https://opensource.org/license/mit). Fix: the npm package ships no licence file; the MIT claim is from its package.json.
- **LVIS v1** object categories (Gupta, Dollár and Girshick; list taken from detectron2's `lvis_v1_categories.py`): about 250 of the words were picked from it, the Hebrew and niqqud are our own. Annotations [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). No images used or shipped.

## Voice
- **Phonikud TTS, voice "michael"** (`Phonikud/phonikud-tts-checkpoints`, ff64ba3): makes the word clips in `public/voice` on your own computer (`npm run voice`). **Non-commercial (CC-NC).** Neither the voice nor its clips are in this repository; to be replaced by a commercially usable voice.
- Game sounds are synthesised in the browser: no sound files.

## Fonts and pictures
- **Rubik** 5.3.1 (`@fontsource-variable/rubik`), Hubert and Fischer, via Fontsource. [SIL OFL 1.1](https://openfontlicense.org). Self-hosted (bundled).
- Object pictures in the album are the device's own emoji font: nothing shipped.

## Code
- **React** and **React DOM** 19.3.1, **scheduler** 0.28.0, Meta. [MIT](https://opensource.org/license/mit).

## Brand
- WigelWorks wordmark, interface styles (`src/brand/`), the owl, the two characters and the icons: WigelWorks' own, all rights reserved (see NOTICE).
