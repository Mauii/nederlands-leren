# Spraakherkenning op het toestel

- `vosk.js`: [vosk-browser](https://github.com/ccoreilly/vosk-browser) 0.0.8 (Apache-2.0), een WebAssembly-versie van [Vosk](https://github.com/alphacep/vosk-api) (Apache-2.0).
  Eén aanpassing: het model wordt niet in IndexedDB bewaard (dat mislukte en kost 110 MB); de service worker van de app bewaart het gedownloade bestand.
- `model-nl.tar.gz`: het Nederlandse model `vosk-model-small-nl-0.22` van [Alpha Cephei](https://alphacephei.com/vosk/models) (Apache-2.0), opnieuw verpakt als tar.gz.

Alles draait in de browser. Er wordt geen geluid naar een server gestuurd.
