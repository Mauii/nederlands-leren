/* Nederlands leren — the sound trainer: Dutch sounds that are hard for many learners.
 * Per sound: how to make it (in every interface language), a bridge from the learner's own language,
 * word pairs that differ in only this sound (to hear and to say), and practice steps from easy to hard.
 * mouth: the drawing — tongue (front-high, front-mid, front-low, back-high, back-low, mid, tip), lips (round, spread, open, closed, teeth), mark (place of the sound), voice (throat vibrates)
 * asr: false = the speech recognition cannot judge this sound reliably (then: record yourself and compare)
 * hard: for speakers of these languages the sound is extra important (shown first) */
NL.sounds = [
  {
    id: "ui", name: "ui", word: "huis", mouth: { tongue: "front-mid", lips: "round" },
    pairs: [["huis", "hoes"], ["buik", "boek"], ["kuil", "koel"]],
    steps: ["ui", "huis", "buik", "fruit", "Ik ga naar huis."],
    hard: ["ar", "fa", "kmr", "ckb", "so", "ru", "uk", "hy", "tr", "en"],
    how: {
      nl: "Begin met de e van ‘bed’ en maak je lippen rond, alsof je gaat fluiten. Glij dan naar een korte j. Je tong blijft voor in je mond.",
      en: "Start with the e of ‘bed’ and round your lips, as if you are going to whistle. Then glide to a short y-sound. Your tongue stays at the front of your mouth.",
      ar: "ابدأ بصوت e كما في ‘bed’ واجعل شفتيك مستديرتين كأنك ستصفّر. ثم انتقل إلى صوت «ي» قصير. يبقى لسانك في مقدّمة فمك.",
      fa: "با صدای e مثل ‘bed’ شروع کن و لب‌هایت را گرد کن، انگار می‌خواهی سوت بزنی. بعد به یک «ی» کوتاه برو. زبانت جلوی دهان می‌ماند.",
      kmr: "Bi e-ya ‘bed’ dest pê bike û lêvên xwe gilover bike, wek ku tu dê bifîkînî. Paşê ber bi y-yeke kurt ve here. Zimanê te li pêşiya devê dimîne.",
      ckb: "بە دەنگی e وەک لە ‘bed’ دەست پێبکە و لێوەکانت خڕ بکە، وەک ئەوەی بتەوێت فیکە لێبدەیت. پاشان بڕۆ بۆ «ی»یەکی کورت. زمانت لە پێشەوەی دەمت دەمێنێتەوە.",
      so: "Ku bilow codka e ee ‘bed’ oo bushimahaaga wareeji, sidii adoo foodhi afuufaya. Kadib u gudub y gaaban. Carrabkaagu wuxuu ku sii jiraa hore afkaaga.",
      ru: "Начни со звука «э», как в ‘bed’, и округли губы, как будто хочешь свистнуть. Потом скользни к короткому «й». Язык остаётся впереди.",
      uk: "Почни зі звука «е», як у ‘bed’, і заокругли губи, ніби хочеш свиснути. Потім ковзни до короткого «й». Язик лишається спереду.",
      hy: "Սկսիր ‘bed’-ի e ձայնով և կլորացրու շուրթերդ, կարծես պատրաստվում ես սուլել։ Հետո սահիր դեպի կարճ «յ»։ Լեզուդ մնում է բերանի առջևում։",
      tr: "‘bed’ kelimesindeki e sesiyle başla ve ıslık çalacakmış gibi dudaklarını yuvarla. Sonra kısa bir y sesine kay. Dilin ağzının önünde kalır."
    },
    bridge: {
      tr: "Türkçedeki ‘öy’ sesine çok yakındır: ‘köy’ kelimesini söyle.",
      ar: "هذا الصوت غير موجود في العربية. قل «أَيْ» وشفتاك مستديرتان.",
      fa: "بگو «اِی» ولی با لب‌های گرد.",
      ru: "Скажи «эй», но с губами, вытянутыми трубочкой.",
      uk: "Скажи «ей», але з губами, витягнутими трубочкою."
    }
  },
  {
    id: "eu", name: "eu", word: "neus", mouth: { tongue: "front-mid", lips: "round" },
    pairs: [["leuk", "look"], ["deur", "door"], ["reus", "roos"]],
    steps: ["neus", "leuk", "deur", "Dat is leuk!"],
    hard: ["ar", "fa", "kmr", "ckb", "so", "ru", "uk", "hy", "en"],
    how: {
      nl: "Zeg een lange ee (zoals in ‘twee’). Houd je tong stil en maak je lippen rond. Zo maak je eu: één klank, niet twee.",
      en: "Say a long ee (as in ‘twee’). Keep your tongue still and round your lips. That is eu: one sound, not two.",
      ar: "قل صوت ee طويلاً (كما في ‘twee’). ثبّت لسانك ودوّر شفتيك. هكذا تنطق eu: صوت واحد، لا صوتان.",
      fa: "یک ee کشیده بگو (مثل ‘twee’). زبانت را ثابت نگه دار و لب‌هایت را گرد کن. این eu است: یک صدا، نه دو صدا.",
      kmr: "ee-yeke dirêj bibêje (wek di ‘twee’ de). Zimanê xwe nelivîne û lêvên xwe gilover bike. Ev eu ye: dengek, ne du deng.",
      ckb: "ee یەکی درێژ بڵێ (وەک لە ‘twee’). زمانت مەجووڵێنە و لێوەکانت خڕ بکە. ئەمە eu یە: یەک دەنگ، نەک دوو.",
      so: "Dheh ee dheer (sida ‘twee’). Carrabka ha dhaqaajin oo bushimaha wareeji. Taasi waa eu: hal cod, ma aha laba.",
      ru: "Скажи долгое «э» (как в ‘twee’). Не двигай языком и округли губы. Это eu: один звук, не два.",
      uk: "Скажи довге «е» (як у ‘twee’). Не рухай язиком і заокругли губи. Це eu: один звук, а не два.",
      hy: "Ասա երկար ee (ինչպես ‘twee’-ում)։ Լեզուդ անշարժ պահիր և կլորացրու շուրթերդ։ Սա eu է՝ մեկ ձայն, ոչ թե երկու։",
      tr: "Uzun bir ee söyle (‘twee’ kelimesindeki gibi). Dilini kıpırdatma ve dudaklarını yuvarla. İşte eu budur: iki değil, tek ses."
    },
    bridge: {
      tr: "Türkçedeki ‘ö’ gibidir, ama biraz uzun: ‘göz’ kelimesindeki ö."
    }
  },
  {
    id: "uu", name: "uu / oe", word: "vuur", mouth: { tongue: "front-high", lips: "round" },
    pairs: [["vuur", "voer"], ["muur", "moer"], ["buur", "boer"]],
    steps: ["nu", "vuur", "muur", "minuut", "Het duurt een minuut."],
    hard: ["ar", "fa", "kmr", "ckb", "so", "ru", "uk", "hy", "en"],
    how: {
      nl: "Zeg ie (zoals in ‘vier’). Houd je tong precies zo en maak je lippen klein en rond, zoals bij oe. Dat is uu. Bij oe ligt je tong juist achter in je mond.",
      en: "Say ie (as in ‘vier’). Keep your tongue exactly there and make your lips small and round, as for oe. That is uu. For oe your tongue is at the back of your mouth.",
      ar: "قل ie (كما في ‘vier’). أبقِ لسانك في المكان نفسه واجعل شفتيك صغيرتين ومستديرتين كما في oe. هذا هو uu. أما في oe فيكون لسانك في مؤخرة الفم.",
      fa: "بگو ie (مثل ‘vier’). زبانت را همان‌جا نگه دار و لب‌هایت را کوچک و گرد کن، مثل oe. این uu است. در oe زبانت عقب دهان است.",
      kmr: "ie bibêje (wek di ‘vier’ de). Zimanê xwe tam li wir bihêle û lêvên xwe biçûk û gilover bike, wek di oe de. Ev uu ye. Di oe de zimanê te li paşiya devê ye.",
      ckb: "ie بڵێ (وەک لە ‘vier’). زمانت هەر لەوێ بهێڵەوە و لێوەکانت بچووک و خڕ بکە، وەک لە oe. ئەمە uu یە. لە oe دا زمانت لە دواوەی دەمتە.",
      so: "Dheh ie (sida ‘vier’). Carrabka halkaas ku hay oo bushimaha yaree oo wareeji, sida oe. Taasi waa uu. Oe-da carrabku wuxuu ku jiraa gadaasha afka.",
      ru: "Скажи «и» (как в ‘vier’). Оставь язык там же и сделай губы маленькими и круглыми, как для «у». Это uu. При oe язык находится сзади.",
      uk: "Скажи «і» (як у ‘vier’). Залиш язик там само і зроби губи маленькими й круглими, як для «у». Це uu. При oe язик позаду.",
      hy: "Ասա ie (ինչպես ‘vier’-ում)։ Լեզուդ պահիր նույն տեղում և շուրթերդ դարձրու փոքր ու կլոր, ինչպես oe-ի դեպքում։ Սա uu է։ oe-ի դեպքում լեզուդ բերանի հետևում է։",
      tr: "ie söyle (‘vier’ kelimesindeki gibi). Dilini tam orada tut ve dudaklarını oe'deki gibi küçük ve yuvarlak yap. İşte uu budur. oe'de ise dilin ağzının arkasındadır."
    },
    bridge: {
      tr: "uu, Türkçedeki ‘ü’ ile aynıdır: ‘üzüm’. oe ise Türkçedeki ‘u’dur: ‘uzun’.",
      ar: "oe مثل الواو الطويلة في ‘نور’. و uu هو oe مع لسان في المقدّمة كما في ie.",
      fa: "oe مثل «او» در ‘دور’ است. uu همان oe است، با زبانی که جلو است مثل ie.",
      kmr: "oe wek ‘û’ ya Kurmancî ye: ‘dûr’. uu wek oe ye, lê ziman li pêş e wek di ie de.",
      ckb: "oe وەک «وو» لە ‘دوور’ە. uu وەک oe یە، بەڵام زمان لە پێشەوەیە وەک لە ie.",
      so: "oe waa sida ‘uu’ ee Soomaaliga: ‘buug’. uu waa oe, laakiin carrabku hore ayuu u jiraa sida ie.",
      ru: "oe — это русское «у». uu — как немецкое ü: губы как для «у», язык как для «и».",
      uk: "oe — це українське «у». uu: губи як для «у», язик як для «і».",
      hy: "oe-ն հայերեն «ու»-ն է՝ ‘դուռ’։ uu-ն՝ շուրթերը ինչպես «ու»-ի, լեզուն՝ ինչպես «ի»-ի։"
    }
  },
  {
    id: "ij", name: "ij / ei", word: "pijn", mouth: { tongue: "front-low", lips: "spread" },
    pairs: [["pijn", "peen"], ["wijs", "wees"], ["lijk", "leek"]],
    steps: ["ijs", "pijn", "mijn", "tijd", "Ik heb geen tijd."],
    hard: ["ru", "uk", "hy", "tr", "en"],
    how: {
      nl: "Begin met de e van ‘bed’, met je mond iets verder open, en glij naar ie. ij en ei klinken precies hetzelfde.",
      en: "Start with the e of ‘bed’, with your mouth a little more open, and glide to ie. ij and ei sound exactly the same.",
      ar: "ابدأ بـ e كما في ‘bed’ مع فتح فمك أكثر قليلاً، ثم انتقل إلى ie. ij و ei لهما النطق نفسه تماماً.",
      fa: "با e در ‘bed’ شروع کن، با دهان کمی بازتر، و به ie برو. ij و ei دقیقاً یکسان تلفظ می‌شوند.",
      kmr: "Bi e-ya ‘bed’ dest pê bike, bi devekî hinekî vekirîtir, û ber bi ie ve here. ij û ei tam wek hev in.",
      ckb: "بە e ی ‘bed’ دەست پێبکە، بە دەمێکی کەمێک کراوەتر، و بڕۆ بۆ ie. ij و ei ڕێک وەک یەک دەبیسترێن.",
      so: "Ku bilow e-da ‘bed’ adoo afka wax yar furaya, kadib u gudub ie. ij iyo ei si isku mid ah ayaa loogu dhawaaqaa.",
      ru: "Начни с «э», как в ‘bed’, рот чуть шире, и скользни к «и». ij и ei звучат одинаково.",
      uk: "Почни з «е», як у ‘bed’, рот трохи ширше, і ковзни до «і». ij та ei звучать однаково.",
      hy: "Սկսիր ‘bed’-ի e-ով, բերանդ մի քիչ ավելի բաց, և սահիր դեպի ie։ ij-ն ու ei-ն հնչում են ճիշտ նույն կերպ։",
      tr: "‘bed’ kelimesindeki e ile, ağzın biraz daha açıkken başla ve ie'ye kay. ij ile ei tamamen aynı okunur."
    },
    bridge: {
      tr: "Türkçedeki ‘ey’ gibidir: ‘hey!’.",
      ar: "مثل «ـَيْ» في ‘بَيْت’ (bayt).",
      fa: "مثل «ِی» در ‘نِی’ (ney).",
      kmr: "Wek ‘ey’ di ‘meydan’ de.",
      ckb: "وەک «ەی» لە ‘مەی’.",
      so: "Sida ‘ey’ ee ‘shey’.",
      ru: "Как «эй» в ‘эй!’.",
      uk: "Як «ей» у ‘гей!’.",
      hy: "Ինչպես «էյ»-ը ‘հեյ’ բառում։",
      en: "Like ‘ay’ in ‘day’, but with the mouth more open."
    }
  },
  {
    id: "ou", name: "ou / au", word: "zout", mouth: { tongue: "back-low", lips: "round" },
    pairs: [["zout", "zoet"], ["goud", "goed"], ["kou", "koe"]],
    steps: ["oud", "zout", "koud", "vrouw", "Het is koud buiten."],
    hard: ["ru", "uk", "hy", "so"],
    how: {
      nl: "Begin met de a van ‘man’ en glij naar oe, terwijl je je lippen rond maakt. ou en au klinken hetzelfde.",
      en: "Start with the a of ‘man’ and glide to oe while you round your lips. ou and au sound the same.",
      ar: "ابدأ بـ a كما في ‘man’ ثم انتقل إلى oe وأنت تدوّر شفتيك. ou و au لهما النطق نفسه.",
      fa: "با a در ‘man’ شروع کن و در حالی که لب‌هایت را گرد می‌کنی به oe برو. ou و au یکسان تلفظ می‌شوند.",
      kmr: "Bi a-ya ‘man’ dest pê bike û dema ku lêvên xwe gilover dikî ber bi oe ve here. ou û au wek hev in.",
      ckb: "بە a ی ‘man’ دەست پێبکە و لە کاتی خڕکردنی لێوەکانتدا بڕۆ بۆ oe. ou و au وەک یەکن.",
      so: "Ku bilow a-da ‘man’ kadib u gudub oe adoo bushimaha wareejinaya. ou iyo au isku cod bay leeyihiin.",
      ru: "Начни с «а», как в ‘man’, и скользни к «у», округляя губы. ou и au звучат одинаково.",
      uk: "Почни з «а», як у ‘man’, і ковзни до «у», заокруглюючи губи. ou та au звучать однаково.",
      hy: "Սկսիր ‘man’-ի a-ով և սահիր դեպի oe՝ կլորացնելով շուրթերդ։ ou-ն ու au-ն հնչում են նույն կերպ։",
      tr: "‘man’ kelimesindeki a ile başla ve dudaklarını yuvarlarken oe'ye kay. ou ile au aynı okunur."
    },
    bridge: {
      tr: "‘a’ ile ‘u’ arasında hızlı bir kayış: ‘a-u’, tek hecede.",
      ar: "مثل «ـَوْ» في ‘لَوْ’ (law).",
      fa: "مثل «اُو» در ‘نو’ (now).",
      ru: "Как «ау» в ‘мяу’, но слитно, в одном слоге.",
      uk: "Як «ав» у ‘мав’, але м'якше.",
      en: "Like ‘ow’ in ‘now’."
    }
  },
  {
    id: "ie", name: "ie / i", word: "vis", mouth: { tongue: "front-high", lips: "spread" },
    pairs: [["vis", "vies"], ["rit", "riet"], ["lid", "lied"]],
    steps: ["vies", "vis", "riet", "rit", "Ik eet vis."],
    hard: ["ar", "fa", "kmr", "ckb", "so", "tr"],
    how: {
      nl: "ie is lang en gespannen: lippen breed, tong hoog voorin, zoals in ‘vier’. i (zoals in ‘vis’) is kort en ontspannen: je mond staat iets meer open, bijna als e.",
      en: "ie is long and tense: lips spread, tongue high at the front, as in ‘vier’. i (as in ‘vis’) is short and relaxed: your mouth is a little more open, almost like e.",
      ar: "ie طويل ومشدود: الشفتان ممدودتان واللسان عالٍ في المقدمة، كما في ‘vier’. أما i (كما في ‘vis’) فقصير ومرتخٍ: فمك مفتوح أكثر قليلاً، تقريباً مثل e.",
      fa: "ie کشیده و سفت است: لب‌ها کشیده و زبان بالا و جلو، مثل ‘vier’. i (مثل ‘vis’) کوتاه و شل است: دهانت کمی بازتر است، تقریباً مثل e.",
      kmr: "ie dirêj û teng e: lêv vekirî, ziman li pêş û bilind, wek di ‘vier’ de. i (wek di ‘vis’ de) kurt û sist e: devê te hinekî vekirîtir e, hema wek e.",
      ckb: "ie درێژ و توندە: لێوەکان کشاو، زمان بەرز لە پێشەوە، وەک لە ‘vier’. i (وەک لە ‘vis’) کورت و خاوە: دەمت کەمێک کراوەترە، نزیک لە e.",
      so: "ie waa dheer oo adag: bushimaha la kala bixiyo, carrabka sare hore, sida ‘vier’. i (sida ‘vis’) waa gaaban oo debecsan: afku wax yar buu ka furan yahay, ku dhawaad e.",
      ru: "ie — долгое и напряжённое: губы растянуты, язык высоко впереди, как в ‘vier’. i (как в ‘vis’) — короткое и расслабленное: рот чуть шире, почти как «э».",
      uk: "ie — довге й напружене: губи розтягнуті, язик високо спереду, як у ‘vier’. i (як у ‘vis’) — коротке й розслаблене: рот трохи ширше, майже як «е».",
      hy: "ie-ն երկար է և լարված՝ շուրթերը ձգված, լեզուն բարձր ու առջևում, ինչպես ‘vier’-ում։ i-ն (ինչպես ‘vis’-ում) կարճ է և թուլացած՝ բերանը մի քիչ ավելի բաց է, գրեթե ինչպես e։",
      tr: "ie uzun ve gergindir: dudaklar yana açık, dil önde ve yukarıda, ‘vier’ kelimesindeki gibi. i (‘vis’ kelimesindeki gibi) kısa ve gevşektir: ağzın biraz daha açıktır, neredeyse e gibi."
    },
    bridge: {
      tr: "ie, Türkçedeki ‘i’ gibidir (biraz uzun). i ise ‘i’ ile ‘e’ arasında bir sestir.",
      ar: "ie مثل الياء الطويلة في ‘كبير’، و i أقصر وأقرب إلى كسرة مفتوحة.",
      fa: "ie مثل «ای» در ‘ایران’؛ i کوتاه‌تر و نزدیک به «اِ».",
      ru: "ie — как русское «и»; i — короче, почти «э»."
    }
  },
  {
    id: "lang", name: "aa / a", word: "maan", mouth: { tongue: "front-low", lips: "open" },
    pairs: [["man", "maan"], ["zon", "zoon"], ["vel", "veel"]],
    steps: ["maan", "man", "zoon", "zon", "De maan en de zon."],
    hard: ["ru", "uk", "hy", "tr", "so"],
    how: {
      nl: "Lange klinkers (aa, ee, oo, uu) duren ongeveer twee keer zo lang als korte (a, e, o, u). De korte a van ‘man’ zit achter in je mond; de lange aa van ‘maan’ is open en helder. Overdrijf eerst: maaaan.",
      en: "Long vowels (aa, ee, oo, uu) last about twice as long as short ones (a, e, o, u). The short a of ‘man’ is at the back of your mouth; the long aa of ‘maan’ is open and clear. Exaggerate first: maaaan.",
      ar: "الحروف الطويلة (aa, ee, oo, uu) تدوم تقريباً ضعف القصيرة (a, e, o, u). الـ a القصيرة في ‘man’ تخرج من مؤخرة الفم، والـ aa الطويلة في ‘maan’ مفتوحة وواضحة. بالغ في البداية: maaaan.",
      fa: "مصوت‌های کشیده (aa, ee, oo, uu) تقریباً دو برابر کوتاه‌ها (a, e, o, u) طول می‌کشند. a کوتاه در ‘man’ عقب دهان است؛ aa کشیده در ‘maan’ باز و روشن است. اول اغراق کن: maaaan.",
      kmr: "Dengdêrên dirêj (aa, ee, oo, uu) qasî du caran ji yên kurt (a, e, o, u) dirêjtir in. a-ya kurt a ‘man’ li paşiya devê ye; aa-ya dirêj a ‘maan’ vekirî û zelal e. Pêşî zêde bike: maaaan.",
      ckb: "بزوێنە درێژەکان (aa, ee, oo, uu) نزیکەی دوو هێندەی کورتەکان (a, e, o, u) درێژن. a ی کورتی ‘man’ لە دواوەی دەمە؛ aa ی درێژی ‘maan’ کراوە و ڕوونە. سەرەتا زیادەڕۆیی بکە: maaaan.",
      so: "Shaqallada dheer (aa, ee, oo, uu) waxay qaataan qiyaastii laba jeer inta kuwa gaaban (a, e, o, u). a-da gaaban ee ‘man’ waxay ka timaaddaa gadaasha afka; aa-da dheer ee ‘maan’ waa furan tahay oo cad. Marka hore xad-dhaaf: maaaan.",
      ru: "Долгие гласные (aa, ee, oo, uu) длятся примерно вдвое дольше кратких (a, e, o, u). Краткое a в ‘man’ — глубоко во рту; долгое aa в ‘maan’ — открытое и светлое. Сначала преувеличивай: maaaan.",
      uk: "Довгі голосні (aa, ee, oo, uu) тривають приблизно вдвічі довше за короткі (a, e, o, u). Коротке a в ‘man’ — глибоко в роті; довге aa в ‘maan’ — відкрите й світле. Спочатку перебільшуй: maaaan.",
      hy: "Երկար ձայնավորները (aa, ee, oo, uu) տևում են մոտ երկու անգամ ավելի, քան կարճերը (a, e, o, u)։ ‘man’-ի կարճ a-ն բերանի հետևում է, ‘maan’-ի երկար aa-ն՝ բաց ու պարզ։ Սկզբում չափազանցրու՝ maaaan։",
      tr: "Uzun ünlüler (aa, ee, oo, uu), kısalardan (a, e, o, u) yaklaşık iki kat uzun sürer. ‘man’ kelimesindeki kısa a ağzın arkasındadır; ‘maan’ kelimesindeki uzun aa açık ve parlaktır. Önce abart: maaaan."
    },
    bridge: {
      ar: "مثل الفرق بين الفتحة والألف: ‘man’ قصيرة، و‘maan’ مثل «ما».",
      fa: "مثل فرق «اَ» و «آ»: ‘man’ با اَ، ‘maan’ نزدیک به آ.",
      tr: "Türkçede uzun ünlü azdır (‘kâr’). Uzun ünlüyü bilerek uzat.",
      ru: "В русском долготы нет — тяни долгий гласный нарочно.",
      uk: "В українській довготи немає — тягни довгий голосний навмисно."
    }
  },
  {
    id: "g", name: "g / ch", word: "goed", mouth: { tongue: "back-high", lips: "open", mark: "velar" },
    pairs: [["goud", "koud"], ["gat", "kat"], ["geel", "heel"]],
    steps: ["acht", "goed", "nacht", "graag", "Goedenacht!"],
    hard: ["so", "ru", "uk", "tr", "en"],
    how: {
      nl: "Til de achterkant van je tong op naar het zachte deel van je gehemelte, maar raak het niet. Blaas lucht door de smalle opening: je hoort een schurend geluid. In de zuidelijke uitspraak is dat geluid zacht. g en ch klinken bijna hetzelfde.",
      en: "Raise the back of your tongue towards the soft part of the roof of your mouth, but don't touch it. Blow air through the narrow gap: you hear a scraping sound. In the southern pronunciation this sound is soft. g and ch sound almost the same.",
      ar: "ارفع مؤخرة لسانك نحو الجزء الليّن من سقف الحلق دون أن تلمسه. ادفع الهواء من الفتحة الضيقة فتسمع صوت احتكاك. في النطق الجنوبي يكون هذا الصوت ناعماً. g و ch تقريباً بالنطق نفسه.",
      fa: "پشت زبانت را به طرف قسمت نرم سقف دهان بالا ببر، ولی به آن نزن. هوا را از شکاف باریک بیرون بده: صدای سایشی می‌شنوی. در تلفظ جنوبی این صدا نرم است. g و ch تقریباً یکسان‌اند.",
      kmr: "Paşiya zimanê xwe ber bi beşa nerm a asmanê devê ve bilind bike, lê pê nekeve. Hewayê di valahiya teng re derxe: tu dengekî xişxişî dibihîzî. Di bilêvkirina başûrî de ev deng nerm e. g û ch hema wek hev in.",
      ckb: "دواوەی زمانت بەرز بکەرەوە بۆ بەشە نەرمەکەی بنمیچی دەم، بەڵام پێی مەگەیەنە. با بە کەلێنە تەسکەکەدا بنێرە: دەنگێکی خشەخش دەبیستیت. لە دەربڕینی باشووریدا ئەم دەنگە نەرمە. g و ch نزیکەی وەک یەکن.",
      so: "Kor u qaad gadaasha carrabka xagga qaybta jilicsan ee saqafka afka, laakiin ha taaban. Hawo ku sii daa meesha cidhiidhiga ah: waxaad maqlaysaa cod xoqan. Ku dhawaaqidda koonfureed codkani waa jilicsan yahay. g iyo ch ku dhawaad waa isku mid.",
      ru: "Подними заднюю часть языка к мягкому нёбу, но не касайся его. Пропускай воздух через узкую щель — слышен шорох. В южном произношении этот звук мягкий. g и ch звучат почти одинаково.",
      uk: "Підніми задню частину язика до м'якого піднебіння, але не торкайся. Пропускай повітря крізь вузьку щілину — чути шерех. У південній вимові цей звук м'який. g і ch звучать майже однаково.",
      hy: "Բարձրացրու լեզվիդ հետևի մասը դեպի քիմքի փափուկ մասը, բայց մի դիպչիր։ Օդը բաց թող նեղ ճեղքով՝ կլսես շփական ձայն։ Հարավային արտասանության մեջ այդ ձայնը փափուկ է։ g-ն ու ch-ն հնչում են գրեթե նույն կերպ։",
      tr: "Dilinin arka kısmını damağın yumuşak bölümüne doğru kaldır ama dokundurma. Havayı bu dar aralıktan geçir: hırıltılı bir ses duyarsın. Güney telaffuzunda bu ses yumuşaktır. g ile ch neredeyse aynı okunur."
    },
    bridge: {
      ar: "مثل «خ» في ‘خبز’، وفي النطق الجنوبي أقرب إلى «غ».",
      fa: "مثل «خ» در ‘خانه’؛ در تلفظ جنوبی نرم‌تر، نزدیک به «غ».",
      kmr: "Wek ‘x’ di ‘xwarin’ de; di bilêvkirina başûrî de nermtir e.",
      ckb: "وەک «خ» لە ‘خەو’؛ لە دەربڕینی باشووریدا نەرمترە، نزیک لە «غ».",
      so: "Sida ‘kh’ ee ‘khamiis’, laakiin ka jilicsan. Ha dhihin ‘g’ adag sida ‘gabadh’.",
      ru: "Как «х» в ‘хорошо’, но мягче. Не говори твёрдое «г»!",
      uk: "Як «х» у ‘хліб’, тільки м'якше. Не кажи «ґ».",
      hy: "Ինչպես «խ»-ն ‘խաղ’ բառում, իսկ հարավային արտասանության մեջ՝ ավելի մոտ «ղ»-ին։",
      tr: "Türkçede bu ses yok. ‘h’ ile başla ve sesi boğazın arkasına kaydır, hafif bir hırıltı gibi. ‘k’ ya da ‘g’ deme.",
      en: "Like ‘ch’ in Scottish ‘loch’, but softer. Never like the g in ‘go’."
    }
  },
  {
    id: "h", name: "h", word: "heel", mouth: { tongue: "mid", lips: "open", mark: "glottal" },
    pairs: [["heel", "geel"], ["hoed", "goed"], ["hal", "gal"]],
    steps: ["hoi", "heel", "huis", "Hallo, hoe heet je?"],
    hard: ["ru", "uk", "fa"],
    how: {
      nl: "De h is alleen een zuchtje adem, zonder schuren: zoals wanneer je op een spiegel blaast zodat hij beslaat. Je tong doet niets. Let op het verschil met g: heel – geel.",
      en: "The h is just a little breath, without scraping: like when you breathe on a mirror to mist it. Your tongue does nothing. Note the difference with g: heel – geel.",
      ar: "حرف h مجرد نفَس خفيف دون احتكاك، كما لو كنت تنفخ على مرآة لتغشيها. لسانك لا يتحرك. انتبه للفرق مع g: heel – geel.",
      fa: "h فقط یک نفس کوتاه است، بدون سایش: مثل وقتی که روی آینه «ها» می‌کنی تا بخار بگیرد. زبانت کاری نمی‌کند. به فرق آن با g دقت کن: heel – geel.",
      kmr: "h tenê bêhnek sivik e, bê xişxiş: wek dema ku tu bêhna xwe li neynikê didî da ku buhar bigire. Zimanê te tiştekî nake. Ferqa wê bi g re bibîne: heel – geel.",
      ckb: "h تەنها هەناسەیەکی سووکە، بێ خشە: وەک کاتێک هەناسە بە ئاوێنەدا دەدەیت بۆ ئەوەی هەڵم بگرێت. زمانت هیچ ناکات. ئاگاداری جیاوازییەکەی لەگەڵ g بە: heel – geel.",
      so: "h waa neefsasho yar oo keliya, xoqid la'aan: sida marka aad muraayad ku neefsato si ay u ceeryaamowdo. Carrabku waxba ma sameeyo. Fiiri farqiga u dhexeeya g: heel – geel.",
      ru: "h — это просто лёгкий выдох без шума: как будто дышишь на зеркало, чтобы оно запотело. Язык ничего не делает. Различай с g: heel – geel.",
      uk: "h — це просто легкий видих без шуму: ніби дихаєш на дзеркало, щоб воно запотіло. Язик нічого не робить. Розрізняй з g: heel – geel.",
      hy: "h-ը պարզապես թեթև շունչ է՝ առանց շփման, ինչպես երբ շնչում ես հայելու վրա, որ այն քրտնի։ Լեզուդ ոչինչ չի անում։ Ուշադրություն դարձրու g-ից տարբերությանը՝ heel – geel։",
      tr: "h, sürtünmesiz küçük bir nefesten ibarettir: buğulansın diye aynaya hohladığın zamanki gibi. Dilin hiçbir şey yapmaz. g ile farkına dikkat et: heel – geel."
    },
    bridge: {
      ru: "В русском такого звука нет. Не говори «х» — только тёплый выдох.",
      uk: "Твоє українське «г» (‘гора’) дуже близьке до нідерландського h.",
      ar: "مثل «هـ» في ‘هنا’، وليس «ح» ولا «خ».",
      fa: "مثل «ه» در ‘هوا’.",
      tr: "Türkçedeki ‘h’ ile aynı: ‘hava’.",
      en: "The same as English h."
    }
  },
  {
    id: "w", name: "w", word: "wet", mouth: { tongue: "mid", lips: "teeth", mark: "labiodental" },
    pairs: [["wet", "vet"], ["wol", "vol"], ["wind", "vind"]],
    steps: ["wat", "wij", "water", "Wij wonen hier."],
    hard: ["fa", "ru", "hy", "tr"],
    how: {
      nl: "Breng je onderlip lichtjes naar je boventanden, of je lippen dicht bij elkaar, en laat de lucht zacht en zonder zoemen ontsnappen. De w is zachter dan de v: wet – vet.",
      en: "Bring your lower lip lightly towards your upper teeth, or your lips close together, and let the air out softly, without buzzing. The w is softer than the v: wet – vet.",
      ar: "قرّب شفتك السفلى بخفة من أسنانك العليا، أو قرّب شفتيك من بعضهما، ودع الهواء يخرج بنعومة ودون طنين. صوت w أنعم من v: wet – vet.",
      fa: "لب پایینت را به‌آرامی نزدیک دندان‌های بالا ببر، یا لب‌هایت را به هم نزدیک کن، و بگذار هوا نرم و بدون وزوز بیرون برود. w نرم‌تر از v است: wet – vet.",
      kmr: "Lêva xwe ya jêrîn bi sivikî nêzî diranên jorîn bike, an lêvên xwe nêzî hev bike, û bihêle hewa bi nermî û bê vizîn derkeve. w ji v nermtir e: wet – vet.",
      ckb: "لێوی خوارەوەت بە سووکی نزیکی ددانە سەرەوەکانت بکە، یان لێوەکانت لە یەک نزیک بکەرەوە، و با بە نەرمی و بێ وزە دەربچێت. w نەرمترە لە v: wet – vet.",
      so: "Bushinta hoose si fudud ugu dhowee ilkaha sare, ama bushimaha isu dhowee, oo hawada si jilicsan oo aan dhawaq lahayn u sii daa. w waa ka jilicsan tahay v: wet – vet.",
      ru: "Слегка приблизь нижнюю губу к верхним зубам или сблизь губы и выпускай воздух мягко, без жужжания. w мягче, чем v: wet – vet.",
      uk: "Злегка наблизь нижню губу до верхніх зубів або зблизь губи й випускай повітря м'яко, без дзижчання. w м'якше за v: wet – vet.",
      hy: "Ստորին շրթունքդ թեթևակի մոտեցրու վերին ատամներին կամ շուրթերդ մոտեցրու իրար և օդը բաց թող մեղմ, առանց բզզոցի։ w-ն ավելի մեղմ է, քան v-ն՝ wet – vet։",
      tr: "Alt dudağını hafifçe üst dişlerine yaklaştır ya da dudaklarını birbirine yaklaştır ve havayı vızıldamadan, yumuşakça bırak. w, v'den daha yumuşaktır: wet – vet."
    },
    bridge: {
      tr: "İki ünlü arasındaki yumuşak Türkçe ‘v’ gibidir: ‘tavuk’, ‘havuz’.",
      ru: "Как «в», но без жужжания, почти как английское w.",
      uk: "Як українське «в» у ‘вовк’: губи близько, без дзижчання.",
      fa: "مثل «و» در تلفظ دری (‘واو’)، نرم و بدون وزوز.",
      en: "Between English w and v."
    }
  },
  {
    id: "vf", name: "v / f", word: "vier", asr: false, mouth: { tongue: "mid", lips: "teeth", mark: "labiodental", voice: true },
    pairs: [["vee", "fee"], ["vier", "fier"], ["vel", "fel"]],
    steps: ["fiets", "vier", "veel", "Ik fiets veel."],
    hard: ["ar", "so"],
    how: {
      nl: "Zet je boventanden op je onderlip en blaas. Bij f gebruik je alleen lucht. Bij v laat je ook je stem meedoen: leg je hand op je keel en voel hem trillen. In de zuidelijke uitspraak hoor je het verschil goed: vee – fee.",
      en: "Put your upper teeth on your lower lip and blow. For f you use only air. For v you also use your voice: put your hand on your throat and feel it vibrate. In the southern pronunciation you clearly hear the difference: vee – fee.",
      ar: "ضع أسنانك العليا على شفتك السفلى وانفخ. في f تستعمل الهواء فقط. في v تستعمل صوتك أيضاً: ضع يدك على حنجرتك واشعر بالاهتزاز. في النطق الجنوبي تسمع الفرق بوضوح: vee – fee.",
      fa: "دندان‌های بالا را روی لب پایین بگذار و فوت کن. در f فقط هوا بیرون می‌آید. در v صدایت هم همراه است: دستت را روی گلویت بگذار و لرزش را حس کن. در تلفظ جنوبی فرق را خوب می‌شنوی: vee – fee.",
      kmr: "Diranên xwe yên jorîn deyne ser lêva xwe ya jêrîn û pif bike. Di f de tenê hewa heye. Di v de dengê te jî heye: destê xwe deyne ser gewriya xwe û lerizînê hîs bike. Di bilêvkirina başûrî de ferq baş tê bihîstin: vee – fee.",
      ckb: "ددانە سەرەوەکانت بخە سەر لێوی خوارەوەت و فوو بکە. لە f دا تەنها با هەیە. لە v دا دەنگیشت هەیە: دەستت بخە سەر گەروت و لەرزینەکەی هەست پێبکە. لە دەربڕینی باشووریدا جیاوازییەکە باش دەبیسترێت: vee – fee.",
      so: "Ilkaha sare saar bushinta hoose oo afuuf. f-da hawo keliya ayaad isticmaashaa. v-da codkaagana waad isticmaashaa: gacanta saar hunguriga oo dareen gariirka. Ku dhawaaqidda koonfureed farqiga si fiican ayaa loo maqlaa: vee – fee.",
      ru: "Поставь верхние зубы на нижнюю губу и дуй. Для f — только воздух. Для v — ещё и голос: положи руку на горло и почувствуй вибрацию. В южном произношении разница хорошо слышна: vee – fee.",
      uk: "Постав верхні зуби на нижню губу й дмухай. Для f — лише повітря. Для v — ще й голос: поклади руку на горло й відчуй вібрацію. У південній вимові різницю добре чути: vee – fee.",
      hy: "Վերին ատամներդ դիր ստորին շրթունքիդ և փչիր։ f-ի դեպքում միայն օդ է։ v-ի դեպքում նաև ձայնդ է մասնակցում՝ ձեռքդ դիր կոկորդիդ և զգա թրթռոցը։ Հարավային արտասանության մեջ տարբերությունը լավ է լսվում՝ vee – fee։",
      tr: "Üst dişlerini alt dudağına koy ve üfle. f'de sadece hava vardır. v'de sesin de katılır: elini gırtlağına koy ve titreşimi hisset. Güney telaffuzunda fark iyi duyulur: vee – fee."
    },
    bridge: {
      ar: "ليس في العربية حرف v. قل «ف» واجعل حنجرتك تهتز.",
      so: "Af-Soomaaligu ma laha v. Dheh ‘f’ oo hunguriga ha gariiraan."
    }
  },
  {
    id: "pb", name: "p / b", word: "peer", mouth: { tongue: "mid", lips: "closed", mark: "bilabial" },
    pairs: [["pak", "bak"], ["peer", "beer"], ["pijl", "bijl"]],
    steps: ["pa", "peer", "beer", "Papa bakt brood."],
    hard: ["ar", "so"],
    how: {
      nl: "Sluit je lippen en open ze met een klein plofje lucht. Bij p trilt je keel niet: houd een papiertje voor je mond, dan beweegt het. Bij b trilt je keel wel en beweegt het papiertje bijna niet.",
      en: "Close your lips and open them with a small puff of air. For p your throat does not vibrate: hold a piece of paper in front of your mouth and it moves. For b your throat vibrates and the paper hardly moves.",
      ar: "أغلق شفتيك ثم افتحهما مع نفخة هواء صغيرة. في p لا تهتز حنجرتك: أمسك ورقة أمام فمك فتتحرك. في b تهتز حنجرتك ولا تكاد الورقة تتحرك.",
      fa: "لب‌هایت را ببند و با یک پف کوچک هوا باز کن. در p گلویت نمی‌لرزد: یک تکه کاغذ جلوی دهانت بگیر، تکان می‌خورد. در b گلویت می‌لرزد و کاغذ تقریباً تکان نمی‌خورد.",
      kmr: "Lêvên xwe bigire û bi pifeke biçûk a hewayê veke. Di p de gewriya te nalerize: perçeyek kaxiz li ber devê xwe bigire, ew dihejê. Di b de gewriya te dilerize û kaxiz hema nahejê.",
      ckb: "لێوەکانت دابخە و بە فوویەکی بچووکی با بیانکەرەوە. لە p دا گەروت نالەرزێت: پارچە کاغەزێک لە بەردەم دەمت بگرە، دەجووڵێت. لە b دا گەروت دەلەرزێت و کاغەزەکە بە زەحمەت دەجووڵێت.",
      so: "Bushimaha xir kadibna ku fur hawo yar oo qarax ah. p-da hunguriga ma gariiro: warqad yar af hortiisa ku qabo, way dhaqaaqaysaa. b-da hunguriga wuu gariiraa, warqaduna ku dhawaad ma dhaqaaqdo.",
      ru: "Сомкни губы и раскрой их с маленьким толчком воздуха. При p горло не дрожит: поднеси бумажку ко рту — она шевельнётся. При b горло дрожит, а бумажка почти не двигается.",
      uk: "Зімкни губи й розкрий їх із маленьким поштовхом повітря. При p горло не тремтить: піднеси папірець до рота — він ворухнеться. При b горло тремтить, а папірець майже не рухається.",
      hy: "Փակիր շուրթերդ և բացիր դրանք օդի փոքր պոռթկումով։ p-ի դեպքում կոկորդդ չի թրթռում՝ թղթի կտոր պահիր բերանիդ առաջ, այն կշարժվի։ b-ի դեպքում կոկորդդ թրթռում է, և թուղթը գրեթե չի շարժվում։",
      tr: "Dudaklarını kapat ve küçük bir hava patlamasıyla aç. p'de gırtlağın titremez: ağzının önüne bir kâğıt parçası tut, kâğıt hareket eder. b'de gırtlağın titrer ve kâğıt neredeyse kıpırdamaz."
    },
    bridge: {
      ar: "ليس في العربية حرف p. قل «ب» دون اهتزاز الحنجرة ومع نفخة هواء.",
      so: "Af-Soomaaligu ma laha p. Dheh ‘b’ cod la'aan, hawo yar ku tuur."
    }
  },
  {
    id: "cl", name: "str / sp / sch", word: "straat", mouth: { tongue: "tip", lips: "spread", mark: "alveolar" },
    pairs: [],
    words: ["straat", "sport", "school", "station", "spreken"],
    steps: ["straat", "sport", "school", "In de straat staat een school."],
    hard: ["ar", "fa", "kmr", "ckb", "so", "tr"],
    how: {
      nl: "Zeg geen klinker vóór of tussen de medeklinkers: niet ‘estraat’ of ‘setraat’, maar ‘straat’. Begin met een lange sss, voeg dan de rest toe: sss… straat. Bij sch: eerst s, dan meteen de g-klank: s-ch-ool.",
      en: "Don't put a vowel before or between the consonants: not ‘estraat’ or ‘setraat’, but ‘straat’. Start with a long sss, then add the rest: sss… straat. For sch: first s, then right away the g-sound: s-ch-ool.",
      ar: "لا تضع حرف علّة قبل الحروف الساكنة أو بينها: لا ‘إستراط’ ولا ‘سِتراط’ بل ‘straat’. ابدأ بـ sss طويلة ثم أضف الباقي: sss… straat. وفي sch: أولاً s ثم مباشرة صوت g: s-ch-ool.",
      fa: "پیش از صامت‌ها یا بین آن‌ها مصوت نگذار: نه ‘استرات’ و نه ‘سِترات’، بلکه ‘straat’. با یک سسس کشیده شروع کن و بعد بقیه را اضافه کن: sss… straat. در sch: اول s و بلافاصله صدای g: s-ch-ool.",
      kmr: "Li pêş an navbera dengdaran dengdêr nexe: ne ‘estraat’ û ne ‘setraat’, lê ‘straat’. Bi sss-eke dirêj dest pê bike, paşê yên din lê zêde bike: sss… straat. Di sch de: pêşî s, paşê tavilê dengê g: s-ch-ool.",
      ckb: "پێش نەبزوێنەکان یان لە نێوانیاندا بزوێن دامەنێ: نە ‘ئیستراط’ و نە ‘سیتراط’، بەڵکو ‘straat’. بە sss ێکی درێژ دەست پێبکە و پاشان ئەوانی تر زیاد بکە: sss… straat. لە sch دا: یەکەم s، پاشان یەکسەر دەنگی g: s-ch-ool.",
      so: "Ha ku darin shaqal ka hor ama dhexda shibbanayaasha: maaha ‘estraat’ ama ‘setraat’, waa ‘straat’. Ku bilow sss dheer, kadib ku dar inta kale: sss… straat. sch-da: marka hore s, kadibna isla markiiba codka g: s-ch-ool.",
      ru: "Не вставляй гласный перед согласными или между ними: не ‘эстраат’ и не ‘сетраат’, а ‘straat’. Начни с долгого ссс, потом добавь остальное: sss… straat. В sch: сначала s, а сразу за ним звук g: s-ch-ool.",
      uk: "Не встав голосний перед приголосними чи між ними: не ‘естраат’ і не ‘сетраат’, а ‘straat’. Почни з довгого ссс, потім додай решту: sss… straat. У sch: спочатку s, а одразу за ним звук g: s-ch-ool.",
      hy: "Բաղաձայններից առաջ կամ դրանց միջև ձայնավոր մի դիր՝ ոչ ‘էստրաատ’, ոչ ‘սըտրաատ’, այլ ‘straat’։ Սկսիր երկար sss-ով, հետո ավելացրու մնացածը՝ sss… straat։ sch-ի դեպքում՝ նախ s, հետո անմիջապես g-ի ձայնը՝ s-ch-ool։",
      tr: "Ünsüzlerin önüne ya da arasına ünlü koyma: ‘istraat’ ya da ‘sitraat’ değil, ‘straat’. Uzun bir sss ile başla, sonra gerisini ekle: sss… straat. sch'de: önce s, hemen ardından g sesi: s-ch-ool."
    },
    bridge: {
      fa: "در فارسی پیش از «س» یک «ا» می‌گذاریم (اِستاد). در هلندی نه: مستقیم با «س» شروع کن.",
      tr: "Türkçede ‘istasyon’ deriz. Hollandacada başa ünlü ekleme: ‘station’, ‘sport’.",
      ar: "في العربية نقول ‘إسطبل’. في الهولندية ابدأ بـ s مباشرة.",
      kmr: "Em bi Kurmancî dibêjin ‘îstasyon’. Li vir rasterast bi s dest pê bike.",
      ckb: "بە کوردی دەڵێین ‘ئیستگە’. لێرەدا ڕاستەوخۆ بە s دەست پێبکە.",
      so: "Af-Soomaaliga ‘iskuul’ ayaan nidhaahnaa. Halkan si toos ah s ugu bilow: ‘school’."
    }
  },
  {
    id: "e", name: "stomme e", word: "lopen", mouth: { tongue: "mid", lips: "open" },
    pairs: [],
    words: ["de", "lopen", "eten", "bakker", "lekker"],
    steps: ["de", "lopen", "eten", "Wij lopen naar de bakker."],
    hard: ["ar", "fa", "kmr", "ckb", "so", "tr"],
    how: {
      nl: "De e in ‘de’ en aan het eind van ‘lopen’ is heel kort en zwak. Ontspan je mond en tong en zeg kort ‘uh’. De n van -en zeg je vaak niet: lopen klinkt als ‘lope’.",
      en: "The e in ‘de’ and at the end of ‘lopen’ is very short and weak. Relax your mouth and tongue and say a short ‘uh’. The n of -en is often not pronounced: lopen sounds like ‘lope’.",
      ar: "حرف e في ‘de’ وفي آخر ‘lopen’ قصير جداً وضعيف. أرخِ فمك ولسانك وقل ‘أَه’ قصيرة. حرف n في آخر -en لا يُنطق غالباً: lopen تُنطق مثل ‘lope’.",
      fa: "e در ‘de’ و در آخر ‘lopen’ خیلی کوتاه و ضعیف است. دهان و زبانت را شل کن و یک ‘اَ’ کوتاه بگو. n در -en اغلب گفته نمی‌شود: lopen مثل ‘lope’ تلفظ می‌شود.",
      kmr: "e-ya di ‘de’ de û li dawiya ‘lopen’ de pir kurt û qels e. Dev û zimanê xwe sist bike û ‘i’-yeke kurt bibêje. n-ya -en pir caran nayê gotin: lopen wek ‘lope’ tê bihîstin.",
      ckb: "e لە ‘de’ و لە کۆتایی ‘lopen’ زۆر کورت و لاوازە. دەم و زمانت خاو بکەرەوە و ‘ئە’یەکی کورت بڵێ. n ی -en زۆرجار ناوترێت: lopen وەک ‘lope’ دەبیسترێت.",
      so: "e-da ‘de’ iyo dhammaadka ‘lopen’ aad bay u gaaban tahay oo u daciif tahay. Afka iyo carrabka debeci oo dheh ‘a’ gaaban. n-ta -en inta badan lama dhaho: lopen waxay u dhawaaqdaa sida ‘lope’.",
      ru: "e в ‘de’ и в конце ‘lopen’ очень короткое и слабое. Расслабь рот и язык и скажи короткое «ъ». n в -en часто не произносят: lopen звучит как ‘lope’.",
      uk: "e в ‘de’ і в кінці ‘lopen’ дуже коротке й слабке. Розслаб рот і язик і скажи коротке «е». n в -en часто не вимовляють: lopen звучить як ‘lope’.",
      hy: "e-ն ‘de’-ում և ‘lopen’-ի վերջում շատ կարճ է ու թույլ։ Թուլացրու բերանդ ու լեզուդ և ասա կարճ «ը»։ -en-ի n-ը հաճախ չի արտասանվում՝ lopen-ը հնչում է ինչպես ‘lope’։",
      tr: "‘de’ kelimesindeki ve ‘lopen’ kelimesinin sonundaki e çok kısa ve zayıftır. Ağzını ve dilini gevşet ve kısa bir ‘ı’ söyle. -en'deki n çoğu zaman söylenmez: lopen ‘lope’ gibi duyulur."
    },
    bridge: {
      tr: "Türkçedeki ‘ı’ sesine çok yakındır: ‘kız’.",
      hy: "Սա հայերեն «ը»-ն է՝ ‘ընկեր’ բառի սկզբում։",
      kmr: "Wek ‘i’ ya Kurmancî di ‘min’ de.",
      ru: "Как безударный гласный в ‘хорошо’ (хъ-ра-шо)."
    }
  }
];
