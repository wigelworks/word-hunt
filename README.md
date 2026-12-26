# Word hunt (צַיִד מִלִּים)

A Hebrew reading game for young children on a tablet. The child reads a word, finds the object at home, and the camera
recognises it, in the browser and offline (SigLIP). Then the child builds or traces the word. Vowel by vowel, from
קָמָץ to שׁוּרוּק, with a lesson for each sound.

Made by [WigelWorks](https://github.com/wigelworks) for a 6-year-old who is learning to read. The code is open source under
Apache-2.0; the WigelWorks name, logo, characters and styles are not (see [NOTICE](NOTICE)).

## Run it

```sh
./word-hunt.sh            # play on this computer
./word-hunt.sh ipad       # install or update on an iPad, Android tablet or phone
./word-hunt.sh shortcut   # once: two desktop icons to double-click
```

On this computer the game is at `http://localhost:4173`, with no certificate warning. Needs Node 24 or later. The first run installs packages and downloads the model (about 750 MB). Close the window to stop it.

After editing `src/words.json`, run `node scripts/embed-words.mjs`.

## Install on the iPad, for use with no network

On this computer run `./word-hunt.sh ipad`. It prints the two addresses. On the iPad, on the same Wi-Fi:

1. Open the certificate address in Safari (`http://<computer>:4174`) and allow the download.
2. Settings → General → VPN & Device Management → the "Word hunt home" profile → Install.
3. Settings → General → About → Certificate Trust Settings → turn on "Word hunt home".
4. Open the game address (`https://<computer>:4173`). No warning should appear.
5. Share → Add to Home Screen.
6. Open the game **from the new icon**, allow the camera and wait for "Ready offline". The icon keeps its own storage, so this step is what saves the model.

## Install on an Android tablet or phone

Run `./word-hunt.sh android`, then on the device, on the same Wi-Fi:

1. Open the certificate address in Chrome and download the file.
2. Settings → Security → Encryption & credentials → Install a certificate → CA certificate. The menu names differ between makers; searching Settings for "CA certificate" finds it.
3. Open the game address, using the numbers (`https://<address>:4173`), not the `.local` name.
4. Allow the camera, then tap **הַתְקָנָה** on the home screen, or Chrome menu → Add to Home screen.
5. Open the game from the new icon and wait for "Ready offline".

If the home screen says there is no Hebrew voice, add Hebrew under Settings → Text-to-speech.

These Android steps have not been tried on a real device yet.

## After installing

After that the game needs no network. To update it, run `./word-hunt.sh ipad` again and open the game twice while connected.

The certificate can only vouch for home-network addresses. Its private key stays in `.cache/certs/`, which git ignores. Keep it private. If this computer's address changes, run `npm run certificate`; the iPad needs no new setup.

## What works

- **Hunt:** asks for an object (about 420 household words) and accepts it through the camera. A parent can accept or skip. Parents can also photograph their own home so the hunt asks for what is really there.
- **Writing:** after finding an object, the child builds its name from letters or traces it with a finger, in turns. A parent can skip.
- **Devices:** layouts for tablets and phones, upright or sideways.
- **Vowel stages:** an animated lesson per sound, then words using that sound and earlier ones. The stage's letters are lit up.
- **Our voice:** parents record sounds and words on the device.
- **Rewards:** treasure chests, outfits for the owl and an album by room. A parent can reset.
- **Offline:** the game and model are saved on the device.
- **Camera test:** shows what the model sees and how fast. Offline it has only the model the device uses.

- **Parents:** a 4-digit parents' code guards recording, the home scan, the camera test, reset and screen time.
- **Screen time:** a daily limit; when it runs out the owl goes to sleep until the next day or until a parent wakes it.
- **Two-word names:** a level of their own after the five vowels.

Not built yet: music, and letter sounds while writing (the letter's name is said). Until you record, a computer voice made on this computer is used (`npm run voice`, pronunciations in `src/speech.json`). Recordings stay on the device they were made on.

## Words

Edit `src/words.json`, then run `node scripts/embed-words.mjs`. The niqqud was checked with automatic tools and by hand; corrections are welcome.

## Develop

```sh
npm test
npm run build
npm run check-accuracy -- path/to/photos   # photos named chair.jpg, spoon-2.jpg and so on
```

The model is SigLIP base (patch16-224), Apache-2.0, in the ONNX copy published as `Xenova/siglip-base-patch16-224`.

The computer voice is `michael` from `Phonikud/phonikud-tts-checkpoints`, licensed **non-commercial** (CC-NC). `npm run voice` downloads it and makes the word clips on your computer; neither the voice nor its clips are in this repository, and the clips may not be used commercially. Recording your own voice in the game replaces them.

Third-party licences: [CREDITS.md](CREDITS.md).

## Licence

Code: [Apache-2.0](LICENSE). The WigelWorks brand files in `src/brand/`, the owl, the characters and the icons are all
rights reserved; see [NOTICE](NOTICE) before publishing a changed version.
