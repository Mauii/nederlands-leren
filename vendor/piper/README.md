# vendor/piper: de eigen stem van de app

Deze map wordt gemaakt door `tools/build_tts.py`. Niet met de hand aanpassen: draai het script opnieuw.

De app gebruikt deze stem alleen als de telefoon zelf geen werkende Nederlandse stem heeft
(of als iemand in Instellingen "Stem van de app" kiest). Alles draait op het apparaat zelf:
er gaat geen tekst of geluid naar een server.

| Bestand | Wat | Licentie |
| --- | --- | --- |
| `ort.wasm.min.js`, `ort-wasm-simd.wasm` | onnxruntime-web 1.18.0 (rekent de stem uit) | MIT, © Microsoft Corporation, https://github.com/microsoft/onnxruntime |
| `piper_phonemize.js`, `.wasm`, `.data` | @diffusionstudio/piper-wasm 1.0.0 (tekst → klanken) | MIT, https://github.com/diffusionstudio/piper-wasm |
| (in `piper_phonemize.wasm` / `.data`) | espeak-ng en piper-phonemize | GPL-3.0, broncode: https://github.com/espeak-ng/espeak-ng en https://github.com/rhasspy/piper-phonemize |
| `voices/nl_BE-nathalie-medium.onnx(.json)` | Piper-stem "nathalie" (vrouw) | CC0, https://huggingface.co/rhasspy/piper-voices/tree/main/nl/nl_BE/nathalie/medium |
| `voices/nl_BE-rdh-medium.onnx(.json)` | Piper-stem "rdh" (man) | CC0 1.0, https://huggingface.co/rhasspy/piper-voices/tree/main/nl/nl_BE/rdh/medium |

`piper_phonemize.data` is ingekort: alleen de Nederlandse uitspraakgegevens van espeak-ng zitten erin
(zie `slim_phonemizer` in `tools/build_tts.py`).

Uitspraakfouten verbeter je in `data/tts-fixes.js` (een woord → hoe het geschreven moet worden om goed te klinken).
Foute woorden vind je met de pagina `#/stemcheck`.
