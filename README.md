# Nederlands leren – A1 tot C2

Een eenvoudige app om Nederlands te leren, van beginner (A1) tot universitair niveau (C2), volgens het Europees Referentiekader (ERK / CEFR). De uitleg is te lezen in 11 talen.

**Interfacetalen:** Nederlands, Engels, Arabisch, Perzisch (Farsi/Dari), Koerdisch (Kurmancî en Soranî), Somalisch, Russisch, Oekraïens, Armeens en Turks.

**Wat zit erin**
- 29 lessen (0–28), ongeveer 790 woorden met een voorbeeldzin, 84 grammaticaonderwerpen en bijna 200 werkwoorden met vervoegingstabellen.
- Woordkaarten met herhaling op het juiste moment en een voorbeeldzin bij elk woord.
- Oefeningen: grammatica, werkwoorden, de/het, meervoud, dictee, getallen, klok, alfabet, zinnen en een mix per les.
- Uitspraak: elk Nederlands woord en elke zin kan worden beluisterd, ook in de tab Grammatica. De app heeft eigen opnames van een Nederlandse stem; een Nederlandse stem op het toestel is niet nodig.
- Tikken om te vertalen: tik op een Nederlands woord in een tekst en je ziet de vertaling in je eigen taal.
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
De app heeft **eigen opnames** van een Nederlandse stem (ruim 12.000: alle woorden, voorbeeldzinnen, teksten, werkwoordsvormen, getallen en tijden). Er hoeft dus geen Nederlandse stem op het toestel te staan.
- Een opname wordt geladen zodra je hem voor het eerst afspeelt. Daarna staat hij op het toestel en werkt hij ook zonder internet.
- Zinnen die de app zelf maakt (bijvoorbeeld een groot getal) worden woord voor woord afgespeeld. Heeft het toestel wel een Nederlandse stem, dan gebruikt de app voor die zinnen die stem.
- Bij **Instellingen → Geluid** kan de gebruiker ook kiezen voor de stem van het toestel. Zo installeer je een Nederlandse stem op het toestel:
  - **Android:** Instellingen → Systeem → Talen → Tekst-naar-spraak → Google spraakservices → stemgegevens installeren → Nederlands.
  - **iPhone/iPad:** Instellingen → Toegankelijkheid → Gesproken materiaal → Stemmen → Nederlands.
  - **Windows:** Instellingen → Tijd en taal → Spraak → Stemmen toevoegen → Nederlands.

De opnames zijn gemaakt met [Piper](https://github.com/OHF-Voice/piper1-gpl), een spraakprogramma dat op je eigen computer werkt, met de Nederlandse stem *pim* (`nl_NL-pim-medium`) van de Open Home Foundation. De opnames waarmee die stem gemaakt is, zijn vrijgegeven als CC0 (vrij te gebruiken).

---

## 2. De lessen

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

## 3. Vertalingen

De vertalingen zijn gecontroleerd door moedertaalsprekers. Zie je toch iets dat beter kan, pas het dan aan in de bestanden hieronder.
- **Arabisch** is standaard-Arabisch; **Armeens** is standaard-Oost-Armeens.
- **Uitdrukkingen en spreekwoorden** (les 26): de vertaling geeft de betekenis, of een bekende uitdrukking in die taal.

Waar staan de teksten?
- interface (knoppen, menu's): `js/i18n.js`
- woorden, grammatica, teksten en oefeningen: `data/lesson00.js` … `data/lesson28.js`
- kleine woorden die je kunt aantikken: `data/glossary.js`

---

## 4. Een les of woord aanpassen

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

## 5. Een taal toevoegen

Bijvoorbeeld Pools, Spaans of Frans:
1. `js/core.js`: voeg de taalcode toe aan de lijst `TR` (bijvoorbeeld `"fr"`). De volgorde van deze lijst is de volgorde van de kolommen in de lesbestanden.
2. `js/i18n.js`: voeg de taal toe aan `langs` (naam, Nederlandse naam, `dir: "rtl"` voor talen die van rechts naar links gaan). Voeg ook een blok `add("fr", \` … \`)` toe met de vertaalde knoppen en menu's. Je kunt het Engelse blok als voorbeeld kopiëren.
3. Voeg in de lesbestanden en in `data/glossary.js` een kolom **achteraan** toe. Dat kan geleidelijk: zolang een vertaling ontbreekt, toont de app het Engels.

---

## 6. Opnames maken (voor wie teksten toevoegt of verandert)

Nieuwe of veranderde teksten hebben een nieuwe opname nodig. Daarvoor is **Python 3.10 – 3.13** nodig, met Piper:
```
pip install piper-tts lameenc
python tools/make_audio.py
python tools/build_sw.py
```
`make_audio.py` vraagt de app welke teksten er zijn (`APP.audioTexts()` in `js/app.js`) en neemt alleen de nieuwe op. Opnames die niet meer nodig zijn, worden verwijderd. Daarna staat de lijst in `audio/list.js`. De eerste keer wordt de stem gedownload (63 MB, in `tools/voices/`; die map gaat niet mee naar GitHub).
- Andere stem: `python tools/make_audio.py --voice ronnie --all` (ook mogelijk: `alex`). `--all` maakt alle opnames opnieuw.
- Langzamer of sneller: `--speed 1.15` (hoger is langzamer; standaard 1.05).

Ontbreekt een opname, dan werkt de app gewoon: ze gebruikt dan de stem van het toestel of speelt de woorden één voor één af.

---

## 7. Testen (voor wie de app aanpast)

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
