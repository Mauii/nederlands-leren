# Nederlands leren – A1 tot C2

Een eenvoudige app om Nederlands te leren, van beginner (A1) tot universitair niveau (C2), volgens het Europees Referentiekader (ERK / CEFR). De uitleg is te lezen in 11 talen.

**Interfacetalen:** Nederlands, Engels, Arabisch, Perzisch (Farsi/Dari), Koerdisch (Kurmancî en Soranî), Somalisch, Russisch, Oekraïens, Armeens en Turks.

**Wat zit erin**
- 29 lessen (0–28), ongeveer 790 woorden met een voorbeeldzin, 84 grammaticaonderwerpen en bijna 200 werkwoorden met vervoegingstabellen.
- Woordkaarten met herhaling op het juiste moment en een voorbeeldzin bij elk woord.
- Oefeningen: grammatica, werkwoorden, de/het, meervoud, dictee, getallen, klok, alfabet, zinnen en een mix per les.
- Uitspraak: elk Nederlands woord en elke zin kan worden beluisterd, ook in de tab Grammatica. De app gebruikt de Nederlandse stem van het toestel: een vrouwen- of mannenstem, met zuidelijke (zachte g) of Hollandse uitspraak.
- Tikken om te vertalen: tik op een Nederlands woord in een tekst en je ziet de vertaling in je eigen taal.
- **Toetsen per niveau**: na A1, A2, B1, B2, C1 en C2 is er een toets. Met 70% gaat het volgende niveau open en krijgt de leerder een certificaat.
- **Vier vaardigheden** – luisteren, spreken, schrijven en begrijpen – met een score en een niveau (A1–C2) per vaardigheid, en **verbeterpunten**: de app ziet welke fouten vaak terugkomen (bijvoorbeeld ui/ou verwarren, of d/t aan het eind) en wijst de juiste oefening aan.
- **Klankentrainer**: 14 moeilijke Nederlandse klanken (ui, eu, uu, g, w, p/b, …) stap voor stap, zoals bij een logopedist: een tekening van de mond, uitleg in je eigen taal met een ‘brug’ vanuit je moedertaal, het verschil horen, nazeggen met een opname, en zelf zeggen.
- Rondleiding: na het kiezen van de taal laat de app in 11 korte stappen zien hoe alles werkt. De leerder probeert zelf te luisteren en een woord aan te tikken. De rondleiding is opnieuw te starten via **❓ Uitleg**.
- Werkt als app op telefoon en computer (PWA), ook zonder internet.

---

## 1. De app openen

### Op de eigen computer (zonder internet)
Open de map `Nederlands-leren` en dubbelklik op **`index.html`**. De app opent in de browser (Edge, Chrome, Firefox of Safari) en werkt zonder internet. Installeren als app kan alleen via de online versie.

### Online: https://mauii.github.io/nederlands-leren/
Deel deze link. De app is een **PWA** (progressive web app): een website die je als app op je telefoon of computer kunt zetten.
- **Android (Chrome) en computer (Chrome, Edge):** open de link en tik bij **Instellingen** op **📲 Installeren**. Of kies in het browsermenu (⋮) **"App installeren"** of **"Toevoegen aan startscherm"**.
- **iPhone/iPad:** open de link in **Safari**, tik op **Delen** (□↑) en kies **"Zet op beginscherm"**.

De app krijgt dan een eigen icoon en opent zonder adresbalk. Na het eerste bezoek werkt de app **ook zonder internet**: alle lessen staan dan op het toestel.

**Een nieuwe versie online zetten** (voor wie de app aanpast):
```
python tools/build_sw.py
git add -A
git commit -m "Wat er veranderd is"
git push
```
`build_sw.py` maakt `sw.js` opnieuw. Dat bestand zorgt dat de app zonder internet werkt, en geeft de app een nieuw versienummer. Telefoons halen de nieuwe versie op zodra ze de app openen met internet. Na ongeveer een minuut staat de nieuwe versie online.

De app kan ook op een andere plek staan (Netlify, Cloudflare Pages of de server van je organisatie): zet de hele map online, zonder de map `tools`.

### Voortgang
- De voortgang (kaarten, oefeningen, lessen) wordt **op het toestel zelf** bewaard, in de browser. Er worden geen gegevens naar een server gestuurd.
- Een nieuwe telefoon, of de browsergegevens gewist? Kies dan bij **Instellingen** de knop **Code kopiëren**. Bewaar die code, bijvoorbeeld in een bericht aan jezelf. Plak de code op het nieuwe toestel en kies **Code laden**.

### Uitspraak (luisteren)
De app gebruikt de **Nederlandse stem van het toestel** (tekst-naar-spraak). Er wordt niets opgenomen of naar een server gestuurd.
- Bij **Instellingen → Geluid** kies je **Vrouw** of **Man**, en de **uitspraak**:
  - **Zuidelijk**: zachte g, zoals in Limburg en Vlaanderen. Dit is de standaard; de app gebruikt dan een Vlaamse stem.
  - **Hollands**: harde g.
- Een computerstem zegt niet of hij een man of een vrouw is. De app herkent de bekende Nederlandse stemmen van iPhone, Mac, Windows en Chrome. Ontbreekt de gekozen soort stem, dan maakt de app de stem lager of hoger en legt uit hoe je een echte stem toevoegt.
- Bij luisteroefeningen spreekt de stem iets langzamer. Met **🐢** hoor je het extra langzaam. Na het antwoord kun je een woord met **🔤** laten spellen.
- Afkortingen die stemmen vaak verkeerd zeggen (IND, DUO, cv, tv, azc, 112 …) staan in een lijstje in `js/app.js` (`LEX`). Klinkt een woord vreemd, dan kun je het daar toevoegen.

**Controle van de Nederlandse stem.** Een website kan zelf geen stem installeren. Daarom controleert de app of er een Nederlandse stem is:
- Staat er geen Nederlandse stem op het toestel, of meldt het toestel tijdens het voorlezen dat Nederlands ontbreekt? Dan leest de app niet voor met een stem van een andere taal. Er verschijnt een venster en op de startpagina een melding met de knop **Stem installeren**.
- Is er wel een Nederlandse stem, of laat de browser zijn stemmen niet zien? Dan vraagt de startpagina één keer: "Tik op ▶ en luister. Hoor je goed Nederlands?" Bij **Nee** gaat de app naar de stappen om een stem te installeren. Een nieuwe stem of een ander toestel geeft opnieuw de vraag.
- De pagina **Stem installeren** (`#/stem`, ook via Instellingen → Geluid → Stem controleren en via Uitleg) toont de stappen voor het eigen toestel: Android (met een knop naar "Speech Services by Google" in de Play Store), iPhone/iPad, Windows (met een knop naar de spraakinstellingen) en Mac. Daarna: **Opnieuw controleren**.

**Eigen stem van de app.** Heeft het toestel geen werkende Nederlandse stem (bijvoorbeeld Samsung TTS als standaard, of de leerder tikte bij de controle op **Nee**)? Dan gebruikt de app vanzelf haar eigen Vlaamse stem: **Nathalie** (vrouw) of **RDH** (man). Er hoeft niets ingesteld te worden.
- De stem wordt één keer gedownload (ongeveer 76 MB, met een balkje onderaan) en blijft daarna op het toestel, ook zonder internet. Met mobiele data vraagt de app eerst of het mag.
- De stem draait op het toestel zelf: er gaat geen tekst of geluid naar een server. De bestanden staan in `vendor/piper/` (zie de README daar voor de licenties) en worden gemaakt met `python tools/build_tts.py`.
- Bij **Instellingen → Geluid → Welke stem** kies je **Automatisch** (standaard), **Stem van de app** of **Stem van het toestel**.
- Spreekt de stem een woord verkeerd uit? Open `#/stemcheck` (link onderaan de pagina Stem installeren): luister per les naar alle woorden en voorbeeldzinnen, vink aan wat fout klinkt en kopieer de lijst. De verbetering komt in `data/tts-fixes.js`: het woord en hoe het geschreven moet worden om goed te klinken, bijvoorbeeld `"Scheveningen": "Scheeveningen"`.

Geen geluid, of een andere stem nodig? Installeer een Nederlandse stem (voor de zuidelijke uitspraak: **Nederlands (België)**):
- **Android:** Instellingen → Systeem → Talen → Tekst-naar-spraak → Google spraakservices → stemgegevens installeren → Nederlands.
- **iPhone/iPad:** Instellingen → Toegankelijkheid → Gesproken materiaal → Stemmen → Nederlands.
- **Windows:** Instellingen → Tijd en taal → Spraak → Stemmen toevoegen → Nederlands.

---

### Android-app (test)
Op Android-telefoons staat vaak een spraakengine zonder Nederlands als standaard (bijvoorbeeld Samsung TTS). In de browser kan de app dat niet veranderen. De Android-app (`android/`) lost dat op:
- De app leest voor met de spraakdienst van Google (**Speech Services by Google**), wat de standaard op de telefoon ook is. Instellingen veranderen is niet nodig.
- Met internet leest Google meteen Nederlands voor, ook voordat de Nederlandse stem gedownload is. Google downloadt de stem daarna zelf, zodat ze ook zonder internet werkt.
- Staat de spraakdienst van Google niet op de telefoon, dan toont de app (in de taal van de leerder) één knop naar de Play Store. Daarna werkt alles vanzelf.
- De app laadt de website (https://mauii.github.io/nederlands-leren/), zodat de APK klein blijft en de lessen vanzelf bijgewerkt worden. De website bewaart zichzelf op de telefoon, zodat de app ook zonder internet werkt. `js/native.js` laat het voorlezen via Google lopen; in een gewone browser doet dat bestand niets.

**Bouwen:** `python tools/build_apk.py` (test) of `python tools/build_apk.py --release`. Nodig: Android Studio (met de Android SDK: build-tools 36, platform android-36). Er is geen Gradle nodig.
De sleutel waarmee de app ondertekend is, staat **buiten** deze map, in `../Android-sleutel`. Bewaar een kopie: zonder dezelfde sleutel kan een nieuwe versie niet over de oude heen geïnstalleerd worden. Zet die map nooit online.

**Installeren:** het APK-bestand op de telefoon openen → Android vraagt één keer om installeren uit deze bron toe te staan → **Installeren**. Play Protect kan waarschuwen voor een onbekende ontwikkelaar (de app staat niet in de Play Store): kies **Toch installeren**.

## 2. Niveaus en toetsen

- **A1 is open.** Elk volgend niveau gaat pas open als de **toets** van het niveau ervoor gehaald is (70% of meer). Lessen van een niveau dat nog dicht is, staan met 🔒 in de lijst en zijn niet te kiezen.
- De niveaus op de startpagina laten alleen de voortgang zien (✓ gehaald, het huidige niveau, 🔒 dicht). Kiezen doe je met de lessen.
- **De toets** (Lessen → onder elk niveau, of na de laatste les van een niveau): ongeveer 28 vragen uit de lessen van dat niveau, over woordenschat, grammatica, luisteren, lezen en schrijven. Spreken komt erbij als de spraakherkenning op de telefoon staat. Tijdens de toets is er geen feedback. Aan het eind zie je de score per onderdeel, je fouten met het goede antwoord, oefeningen voor de zwakke onderdelen en, als je slaagt, een certificaat.
- Een toets mag je zo vaak doen als je wilt, ook eerder: wie al Nederlands kan, gaat zo meteen naar een hoger niveau. De vragen worden elke keer opnieuw gekozen.
- Wie de app al gebruikte vóór de toetsen er waren, houdt het niveau open dat hij al had bereikt.
- De toetsen staan in `js/exams.js`. De grens (70%) is `PASS`.

---

## 3. Vaardigheden, spreken en de klankentrainer

**Vaardigheden** (via Oefenen of de startpagina):
- 🎧 **Luisteren**: dictee, woordparen (huis – hoes) en zinnen verstaan.
- 🗣️ **Spreken**: een zin of woord hardop zeggen.
- ✍️ **Schrijven**: woorden en zinnen typen. Bij een fout wijst de app letter voor letter aan wat er anders moet.
- 📖 **Begrijpen**: een tekst uit de les lezen en vragen beantwoorden (`data/questions.js`), en zinnen begrijpen.

De score is het gemiddelde van de laatste 30 antwoorden. Het niveau is het hoogste niveau met minstens 70% goed. Fouten worden per soort geteld en verschijnen als **verbeterpunten**, met een knop naar de juiste oefening.

**Spreken: helemaal privé.** Er gaat nooit geluid naar Google, Apple of een andere server.
- Zonder extra download: de leerder neemt zichzelf op, luistert, vergelijkt met het voorbeeld en zegt zelf hoe het ging.
- Met **spraakherkenning op de telefoon** (één keer 46 MB downloaden, daarna ook zonder internet): de app beoordeelt de uitspraak zelf. Per woord zie je groen (goed verstaan), oranje (bijna) of rood (niet verstaan). Bij woordparen hoort de app of je *huis* of *hoes* zei.
- Techniek: [Vosk](https://alphacephei.com/vosk/) in de browser, met het Nederlandse model `vosk-model-small-nl-0.22` (Apache-2.0). Zie `vendor/vosk/README.md`. De opname blijft in het geheugen van de telefoon en wordt niet bewaard.
- `data/asr-missing.js` bevat de 26 woorden die het model niet kent. Zinnen met die woorden worden bij Spreken niet gebruikt. Na nieuwe teksten: `python tools/asr_vocab.py`.

**Klankentrainer** (`data/sounds.js`, `js/sounds.js`): per klank een uitleg in 11 talen, een brug vanuit de moedertaal, woordparen, oefenstappen en welke moedertalen de klank extra moeilijk vinden. Bij **Mijn moedertaal** kiest de leerder zijn taal; de klanken die voor die taal het moeilijkst zijn, staan dan bovenaan. De **spiegel** gebruikt de camera aan de voorkant; het beeld blijft op de telefoon.

---

## 4. De lessen

| Niveau | Les | Onderwerp |
|---|---|---|
| A1 | 0 | Letters en klanken |
| A1 | 1 | Hallo! Wie ben jij? |
| A1 | 2 | Getallen, dagen en de klok |
| A1 | 3 | Mijn familie |
| A1 | 4 | Eten, drinken en boodschappen |
| A1 | 5 | Mijn huis |
| A1 | 6 | Mijn dag |
| A1 | 7 | In de stad |
| A1 | 8 | Gezondheid |
| A2 | 9 | Vrije tijd |
| A2 | 10 | Kleding en winkelen |
| A2 | 11 | Werk en beroepen |
| A2 | 12 | Afspraken en de gemeente |
| A2 | 13 | School en onderwijs |
| B1 | 14 | Wonen en huren |
| B1 | 15 | Bij de huisarts en in het ziekenhuis |
| B1 | 16 | Werk zoeken en solliciteren |
| B1 | 17 | Nieuws en media |
| B1 | 18 | Mijn mening |
| B2 | 19 | Studeren in het hoger onderwijs |
| B2 | 20 | Op het werk: overleg en vergaderen |
| B2 | 21 | Formele brieven en e-mails |
| B2 | 22 | Discussiëren en argumenteren |
| C1 | 23 | Academisch schrijven |
| C1 | 24 | Recht, beleid en samenleving |
| C1 | 25 | Nuance en toon |
| C2 | 26 | Uitdrukkingen en spreekwoorden |
| C2 | 27 | Taal en variatie (Nederland en Vlaanderen) |
| C2 | 28 | Stijl en literatuur |

**Wat wordt in welke taal vertaald**
- **A1:** alles, in alle 11 talen.
- **A2:** woorden en grammatica-uitleg in alle talen. De voorbeeldzinnen en teksten zijn in het Engels vertaald.
- **B1–C2:** woorden in alle talen. De grammatica-uitleg is in het Nederlands en Engels, de voorbeeldzinnen en teksten in het Engels. Op dit niveau leest de leerder de uitleg steeds vaker in het Nederlands.

Ontbreekt een vertaling, dan toont de app eerst het Engels en anders het Nederlands.

---

## 5. Vertalingen

De vertalingen zijn gecontroleerd door moedertaalsprekers. Zie je toch iets dat beter kan, pas het dan aan in de bestanden hieronder.
- **Arabisch** is standaard-Arabisch; **Armeens** is standaard-Oost-Armeens.
- **Uitdrukkingen en spreekwoorden** (les 26): de vertaling geeft de betekenis, of een bekende uitdrukking in die taal.

Waar staan de teksten?
- interface (knoppen, menu's): `js/i18n.js`
- woorden, grammatica, teksten en oefeningen: `data/lesson00.js` … `data/lesson28.js`
- kleine woorden die je kunt aantikken: `data/glossary.js`

---

## 6. Een les of woord aanpassen

Open een lesbestand in een teksteditor (bijvoorbeeld Kladblok of VS Code). Bewaar het altijd als **UTF-8**.

**Woorden**: één regel per woord, met daaronder de voorbeeldzin:
```
🏠 het huis ~ huizen | house | بيت | خانه | xanî | ماڵ | guri | дом | дім | տուն | ev
> Ons huis is klein. | Our house is small.
```
De volgorde is: emoji, Nederlands (`~` meervoud), dan `en | ar | fa | kmr | ckb | so | ru | uk | hy | tr`.
Bij een werkwoord begint het Engels met **"to "** (`to work`). Zet het werkwoord dan ook onderaan in `NL.addVerbs(...)`.

**Werkwoorden** (onderaan elk lesbestand):
```
6|op+staan|stond/stonden|opgestaan|zijn|sta,staat,staat|
```
De velden zijn: `les | infinitief (scheidbaar met +) | verleden tijd ev/mv | voltooid deelwoord | hulpwerkwoord (zijn/beide) | tegenwoordige tijd | gebiedende wijs`. Bij een regelmatig werkwoord laat je de velden leeg; de app vervoegt dan zelf.

**Oefeningen**:
```
Ik ___ elke dag naar school. [gaan] > ga {ga|gaat|gaan}
```
`[ ]` is een hint, `>` het goede antwoord (meer goede antwoorden met `/`) en `{ }` zijn keuzemogelijkheden.

---

## 7. Een taal toevoegen

Bijvoorbeeld Pools, Spaans of Frans:
1. `js/core.js`: voeg de taalcode toe aan de lijst `TR` (bijvoorbeeld `"fr"`). De volgorde van deze lijst is de volgorde van de kolommen in de lesbestanden.
2. `js/i18n.js`: voeg de taal toe aan `langs` (naam, Nederlandse naam, `dir: "rtl"` voor talen die van rechts naar links gaan). Voeg ook een blok `add("fr", \` … \`)` toe met de vertaalde knoppen en menu's. Je kunt het Engelse blok als voorbeeld kopiëren.
3. Voeg in de lesbestanden en in `data/glossary.js` een kolom **achteraan** toe. Dat kan geleidelijk: zolang een vertaling ontbreekt, toont de app het Engels.

---

## 8. Testen (voor wie de app aanpast)

Er is een automatische test die de app opent in een onzichtbare Microsoft Edge (of Chrome). Daarvoor is **Python 3** nodig.

```
python tools/run_test.py            # alle lessen, interface in het Engels
python tools/run_test.py ar         # interface in het Arabisch
python tools/run_test.py en 21      # werkwoordtabellen van alleen les 21
python tools/run_test.py en "" huis,liep   # wat krijg je als je op deze woorden tikt?
```

Wat je in de uitvoer ziet:
- `L21 B2 words=25 noEx=0 …`: het aantal woorden, grammatica-onderwerpen, teksten en oefeningen per les. `noEx` moet 0 zijn: elk woord heeft dan een voorbeeldzin.
- `V 21 …`: de vervoeging van elk werkwoord. Controleer die bij nieuwe werkwoorden.
- `UNKNOWN`: woorden in voorbeeldzinnen of teksten die niet vertaald kunnen worden. Voeg ze toe aan `data/glossary.js`. Een eigennaam zet je in de lijst `NAMES` in `tools/checks.js`.
- `ERRORS`: JavaScript-fouten. Dit moet leeg zijn.

Op dit moment geven alle 29 lessen in alle 11 interfacetalen `UNKNOWN (0)` en geen fouten.
