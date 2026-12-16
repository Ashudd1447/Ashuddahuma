# The Egyptian wording, for review

Every prompt the site can say in Egyptian: 284 of them. When the switch is on Egyptian and a line's Egyptian recording exists, that recording plays and its Egyptian text, exactly as on the card, shows in place of the Fusha (the father, 2026-11-26): record each line as the card reads, or change the card first. The salah door is Fusha only. All of the Egyptian lines are Claude's drafts until a parent corrects them.

Where they live: the recording cards in `public/js/record.js` (each `-masri` card, and the lists `COUNT_MASRI` and `HOURS_MASRI` at its top), shown on the Record page (`/admin` → Record audio) beside their Fusha cards. Tell Claude what to change, or change the card; then `node tools/list-egyptian.js` writes this list again.

A prompt with no Egyptian card is said the same way in both settings (one recording).

## Reciter prompts

| Said when | On screen (Fusha) | Egyptian, to say | Clip |
|---|---|---|---|
| After an ayah: now you read it | الْآنَ اقْرَأْهَا أَنْتَ | دلوقتي اقراها أنت | `read-it-masri` |

## Movement activity

| Said when | On screen (Fusha) | Egyptian, to say | Clip |
|---|---|---|---|
| Jump seven times | اقْفِزْ سَبْعَ مَرَّاتٍ! | نط سبع مرات! | `jump-masri` |
| Counting 1 (Fusha); the number games say it too, when a picture or a dot is counted | وَاحِد | واحد | `count-1-masri` |
| Counting 2 (Fusha); the number games say it too, when a picture or a dot is counted | اِثْنَان | اتنين | `count-2-masri` |
| Counting 3 (Fusha); the number games say it too, when a picture or a dot is counted | ثَلَاثَة | تلاتة | `count-3-masri` |
| Counting 4 (Fusha); the number games say it too, when a picture or a dot is counted | أَرْبَعَة | أربعة | `count-4-masri` |
| Counting 5 (Fusha); the number games say it too, when a picture or a dot is counted | خَمْسَة | خمسة | `count-5-masri` |
| Counting 6 (Fusha); the number games say it too, when a picture or a dot is counted | سِتَّة | ستة | `count-6-masri` |
| Counting 7 (Fusha); the number games say it too, when a picture or a dot is counted | سَبْعَة | سبعة | `count-7-masri` |
| Counting 8 (Fusha); the number games say it too, when a picture or a dot is counted | ثَمَانِيَة | تمانية | `count-8-masri` |
| Counting 9 (Fusha); the number games say it too, when a picture or a dot is counted | تِسْعَة | تسعة | `count-9-masri` |
| Counting 10 (Fusha); the number games say it too, when a picture or a dot is counted | عَشَرَة | عشرة | `count-10-masri` |

## Clock

| Said when | On screen (Fusha) | Egyptian, to say | Clip |
|---|---|---|---|
| 1 o'clock | السَّاعَةُ الْوَاحِدَةُ | الساعة واحدة | `hour-1-masri` |
| 2 o'clock | السَّاعَةُ الثَّانِيَةُ | الساعة اتنين | `hour-2-masri` |
| 3 o'clock | السَّاعَةُ الثَّالِثَةُ | الساعة تلاتة | `hour-3-masri` |
| 4 o'clock | السَّاعَةُ الرَّابِعَةُ | الساعة أربعة | `hour-4-masri` |
| 5 o'clock | السَّاعَةُ الْخَامِسَةُ | الساعة خمسة | `hour-5-masri` |
| 6 o'clock | السَّاعَةُ السَّادِسَةُ | الساعة ستة | `hour-6-masri` |
| 7 o'clock | السَّاعَةُ السَّابِعَةُ | الساعة سبعة | `hour-7-masri` |
| 8 o'clock | السَّاعَةُ الثَّامِنَةُ | الساعة تمانية | `hour-8-masri` |
| 9 o'clock | السَّاعَةُ التَّاسِعَةُ | الساعة تسعة | `hour-9-masri` |
| 10 o'clock | السَّاعَةُ الْعَاشِرَةُ | الساعة عشرة | `hour-10-masri` |
| 11 o'clock | السَّاعَةُ الْحَادِيَةَ عَشْرَةَ | الساعة حداشر | `hour-11-masri` |
| 12 o'clock | السَّاعَةُ الثَّانِيَةَ عَشْرَةَ | الساعة اتناشر | `hour-12-masri` |

## Driving game

| Said when | On screen (Fusha) | Egyptian, to say | Clip |
|---|---|---|---|
| Before every drive: fasten the seat belt | اِرْبِطْ حِزَامَ الْأَمَانِ | اربط حزام الأمان | `belt-masri` |
| Said on arriving at the masjid | الْمَسْجِدُ | المسجد | `place-masjid-masri` |
| Said on arriving at the grandmother's house | بَيْتُ جَدَّتِي | بيت أنَّه | `place-grandma-masri` |
| Said on arriving at the oasis, at the end of the ride that carries its name | الْوَاحَةُ | الواحة | `place-oasis-masri` |

## Building game

| Said when | On screen (Fusha) | Egyptian, to say | Clip |
|---|---|---|---|
| Before building: put on the safety gear (Fusha); the car factory uses it too | اِلْبَسْ مُعَدَّاتِ السَّلَامَةِ | البس لبس الأمان | `gear-masri` |
| The gloves: start with the right hand | اِبْدَأْ بِالْيَمِينِ | ابدأ باليمين | `start-right-masri` |
| Said when the bulldozer drives in | الْجَرَّافَةُ | البلدوزر | `dozer-masri` |
| Said when the workers carry the steel mesh into the pit | حَدِيدُ التَّسْلِيحِ | حديد التسليح | `part-steel-masri` |
| Said when the concrete pump drives in | مِضَخَّةُ الْخَرَسَانَةِ | مضخة الخرسانة | `pump-masri` |
| Said when the concrete mixer comes | خَلَّاطَةُ الْخَرَسَانَةِ | خلاطة الخرسانة | `mixer-masri` |
| Said when the truck drives in with the stone | الشَّاحِنَةُ | عربية النقل | `truck-masri` |
| Said when the forklift drives in | الرَّافِعَةُ الشَّوْكِيَّةُ | الكلارك | `forklift-masri` |
| Said when the crane starts work | الرَّافِعَةُ | الونش | `crane-masri` |
| Said when the hammer is picked up | الْمِطْرَقَةُ | الشاكوش | `tool-hammer-masri` |
| Said when the drill is picked up | الْمِثْقَابُ | الشنيور | `tool-drill-masri` |
| Said when the walls are up | الْجُدْرَانُ | الحيطان | `part-walls-masri` |
| Said when the minaret is finished | الْمِئْذَنَةُ | المدنة | `part-minaret-masri` |

## Car factory

| Said when | On screen (Fusha) | Egyptian, to say | Clip |
|---|---|---|---|
| Said when the chassis rides in | الْهَيْكَلُ | الشاسيه | `car-chassis-masri` |
| Said when the engine comes on its dolly | الْمُحَرِّكُ | الموتور | `car-engine-masri` |
| Said when the seats come on their cart | الْمَقَاعِدُ | الكراسي | `car-seats-masri` |
| Said when the paint booth opens | الطِّلَاءُ | الدهان | `car-paint-masri` |
| Said when the painted body comes in on the hoist | جِسْمُ السَّيَّارَةِ | جسم العربية | `car-body-masri` |
| Said when the doors come on their rack | الْأَبْوَابُ | البيبان | `car-doors-masri` |
| Said when the wheels come on their cart | الْعَجَلَاتُ | العجل | `car-wheels-masri` |
| Said when the wheel wrench is picked up | مِفْتَاحُ الْعَجَلَاتِ | مفتاح العجل | `tool-wrench-masri` |
| Said when the headlights come on their cart | الْمَصَابِيحُ | الفوانيس | `car-lights-masri` |

## Mazes

| Said when | On screen (Fusha) | Egyptian, to say | Clip |
|---|---|---|---|
| Said when a maze without a picture opens | اِرْسُمْ خَطًّا مِنَ الْبِدَايَةِ إِلَى النِّهَايَةِ | ارسم خط من البداية للنهاية | `maze-draw-masri` |
| Said when a maze with a hidden picture opens | اِتَّبِعِ الطَّرِيقَ وَاكْتَشِفِ الرَّسْمَ الْمَخْفِيَّ | امشي مع الطريق واكتشف الرسمة المستخبية | `maze-find-masri` |
| Asked at the end of a picture maze, before its picture comes clear | مَاذَا رَسَمْتَ؟ | رسمت إيه؟ | `maze-what-masri` |
| The hidden picture of maze 3 | مُثَلَّجَات | آيس كريم | `maze-icecream-masri` |
| Said when the maze with the car and the house opens | سَاعِدِ السَّيَّارَةَ لِتَصِلَ إِلَى الْبَيْتِ | ساعد العربية توصل البيت | `maze-help-car-masri` |
| Said when the maze with the airplane and the cloud opens | سَاعِدِ الطَّائِرَةَ لِتَصِلَ إِلَى السَّحَابَةِ | ساعد الطيارة توصل للسحابة | `maze-help-plane-masri` |
| Said when the maze with the bus and the masjid opens | سَاعِدِ الْحَافِلَةَ لِتَصِلَ إِلَى الْمَسْجِدِ | ساعد الأتوبيس يوصل المسجد | `maze-help-bus-masri` |
| Said when the maze with the bicycle and the tree opens | سَاعِدِ الدَّرَّاجَةَ لِتَصِلَ إِلَى الشَّجَرَةِ | ساعد العجلة توصل للشجرة | `maze-help-bike-masri` |
| Said when the maze with the balloon and the sun opens | سَاعِدِ الْبَالُونَ لِيَصِلَ إِلَى الشَّمْسِ | ساعد البالونة توصل للشمس | `maze-help-balloon-masri` |
| A hidden picture from the books: an airplane seen from above | طَائِرَة | طيارة | `maze-plane-masri` |
| A hidden picture from the books: a sailboat | قَارِب | مركب | `maze-boat-masri` |
| A hidden picture from the books: a car seen from the side, its roof on top and its two wheels below. Confirm the reading before recording | سَيَّارَة | عربية | `maze-car-masri` |
| A hidden picture from the books: an umbrella | مِظَلَّة | شمسية | `maze-umbrella-masri` |
| A hidden picture from the books: a mug with a handle | كُوب | كوباية | `maze-cup-masri` |

## Numbers and thinking games

| Said when | On screen (Fusha) | Egyptian, to say | Clip |
|---|---|---|---|
| Counting game: count, then press the number | عُدَّ، ثُمَّ اضْغَطْ عَلَى الْعَدَدِ | عِد، وبعدين دوس على العدد | `sheet-count-masri` |
| Color as many shapes as the number says | لَوِّنْ بِعَدَدِ الرَّقْمِ | لوِّن على قد الرقم | `sheet-color-count-masri` |
| Join each group to its number | صِلْ كُلَّ مَجْمُوعَةٍ بِعَدَدِهَا | وصَّل كل مجموعة بعددها | `sheet-match-number-masri` |
| Join the dots in order | صِلِ النِّقَاطَ بِالتَّرْتِيبِ | وصَّل النقط بالترتيب | `sheet-dots-masri` |
| Press the box that holds more | اِضْغَطْ عَلَى الْأَكْثَرِ | دوس على الأكتر | `sheet-more-masri` |
| Press the biggest | اِضْغَطْ عَلَى الْأَكْبَرِ | دوس على الأكبر | `sheet-bigger-masri` |
| Press the smallest | اِضْغَطْ عَلَى الْأَصْغَرِ | دوس على الأصغر | `sheet-smaller-masri` |
| Which number is missing? | مَا الْعَدَدُ النَّاقِصُ؟ | إيه العدد الناقص؟ | `sheet-missing-masri` |
| Color the shapes as in the example | لَوِّنِ الْأَشْكَالَ كَمَا فِي الْمِثَالِ | لوِّن الأشكال زي المثال | `sheet-shapes-masri` |
| Adding with pictures: count them all, then press the answer | عُدَّ الْكُلَّ، ثُمَّ اضْغَطْ عَلَى الْجَوَابِ | عِد الكل، وبعدين دوس على الإجابة | `sheet-add-masri` |
| Color each number with its color | لَوِّنْ كُلَّ رَقْمٍ بِلَوْنِهِ | لوِّن كل رقم بلونه | `sheet-color-number-masri` |
| Join each picture to its shadow | صِلْ كُلَّ صُورَةٍ بِظِلِّهَا | وصَّل كل صورة بضلها | `sheet-shadow-masri` |
| Press the one that does not belong | اِضْغَطْ عَلَى الْمُخْتَلِفِ | دوس على المختلف | `sheet-different-masri` |
| Press the two pictures that are the same | اِضْغَطْ عَلَى الصُّورَتَيْنِ الْمُتَشَابِهَتَيْنِ | دوس على الصورتين اللي زي بعض | `sheet-similar-masri` |
| What comes next in the row? | مَاذَا يَأْتِي بَعْدُ؟ | إيه اللي ييجي بعد كده؟ | `sheet-next-masri` |
| Color every letter like this one | لَوِّنْ كُلَّ حَرْفٍ مِثْلَ هَذَا | لوِّن كل حرف زي ده | `sheet-letter-masri` |
| Find three differences; the screen shows the number as a digit | اِبْحَثْ عَنْ ثَلَاثَةِ اخْتِلَافَاتٍ | دوَّر على تلات اختلافات | `sheet-differences-masri` |
| Finish the drawing | أَكْمِلِ الرَّسْمَ | كمِّل الرسمة | `sheet-complete-masri` |

## Lab: light and mirrors

| Said when | On screen (Fusha) | Egyptian, to say | Clip |
|---|---|---|---|
| Turn the mirror so the light reaches the lantern | أَدِرِ الْمِرْآةَ لِيَصِلَ الضَّوْءُ إِلَى الْفَانُوسِ | لِف المراية عشان النور يوصل للفانوس | `light-turn-masri` |
| Bring the light to the flower | أَوْصِلِ الضَّوْءَ إِلَى الزَّهْرَةِ | وصَّل النور للوردة | `light-flower-masri` |
| Bring the light to the solar panel | أَوْصِلِ الضَّوْءَ إِلَى اللَّوْحِ الشَّمْسِيِّ | وصَّل النور للوح الشمسي | `light-panel-masri` |
| Bring the light to the crystal | أَوْصِلِ الضَّوْءَ إِلَى الْبِلَّوْرَةِ | وصَّل النور للبلورة | `light-crystal-masri` |
| Light bounces from mirror to mirror | الضَّوْءُ يَنْعَكِسُ مِنْ مِرْآةٍ إِلَى مِرْآةٍ | النور بينعكس من مراية لمراية | `light-mirrors-masri` |
| Move the mirror and turn it | حَرِّكِ الْمِرْآةَ وَأَدِرْهَا | حرَّك المراية ولِفَّها | `light-slide-masri` |

## Lab: the balance

| Said when | On screen (Fusha) | Egyptian, to say | Clip |
|---|---|---|---|
| The balance: make the two pans equal. The one instruction of every level, said when the game opens and when the line is tapped | اِجْعَلِ الْكِفَّتَيْنِ مُتَسَاوِيَتَيْنِ | خلّي الكفتين متساويين | `balance-line-masri` |
| The two pans are equal: said when the beam comes level | تَسَاوَتِ الْكِفَّتَانِ | الكفتين اتساووا | `balance-equal-masri` |

## Lab: load the boat

| Said when | On screen (Fusha) | Egyptian, to say | Clip |
|---|---|---|---|
| Load the boat: load all the crates. The one instruction of every level, said when the game opens and when the line is tapped | حَمِّلِ الصَّنَادِيقَ كُلَّهَا | حمّل كل الصناديق | `boat-line-masri` |

## Archery

| Said when | On screen (Fusha) | Egyptian, to say | Clip |
|---|---|---|---|
| Pull the arrow, then let it go | اِسْحَبِ السَّهْمَ ثُمَّ أَطْلِقْهُ | اسحب السهم بعدين سيبه | `archery-pull-masri` |
| Aim at the target | صَوِّبْ نَحْوَ الْهَدَفِ | نشِّن على الهدف | `archery-aim-masri` |
| The swinging sandbag: wait for the right moment | اِنْتَظِرِ اللَّحْظَةَ الْمُنَاسِبَةَ | استنى اللحظة المناسبة | `archery-wait-masri` |
| Hit the three clay pots | أَصِبِ الْجِرَارَ الثَّلَاثَ | اضرب التلات قلل | `archery-pots-masri` |
| Choose where to stand | اِخْتَرْ مَكَانَ الْوُقُوفِ | اختار مكان الوقوف | `archery-place-masri` |

## Numbers: صِلْ كُلَّ رَقْمٍ

| Said when | On screen (Fusha) | Egyptian, to say | Clip |
|---|---|---|---|
| The name of the game, said at the start: join each number to its picture | صِلْ كُلَّ رَقْمٍ بِالصُّورَةِ الْمُنَاسِبَةِ لَهُ | وصّل كل رقم بالصورة المناسبة ليه | `numbers-match-masri` |

## Arabic: أَيْنَ؟

| Said when | On screen (Fusha) | Egyptian, to say | Clip |
|---|---|---|---|
| Sentence: ball in box | الْكُرَةُ فِي الصُّنْدُوقِ | الكورة جوّه الصندوق | `where-ball-in-box-masri` |
| Sentence: apple in basket | التُّفَّاحَةُ فِي السَّلَّةِ | التفاحة جوّه السَّبَت | `where-apple-in-basket-masri` |
| Sentence: cat in box | الْقِطَّةُ فِي الصُّنْدُوقِ | القطة جوّه الصندوق | `where-cat-in-box-masri` |
| Sentence: apple on table | التُّفَّاحَةُ عَلَى الطَّاوِلَةِ | التفاحة على الترابيزة | `where-apple-on-table-masri` |
| Sentence: cat on chair | الْقِطَّةُ عَلَى الْكُرْسِيِّ | القطة على الكرسي | `where-cat-on-chair-masri` |
| Sentence: bird on tree | الْعُصْفُورُ عَلَى الشَّجَرَةِ | العصفورة على الشجرة | `where-bird-on-tree-masri` |
| Sentence: ball under table | الْكُرَةُ تَحْتَ الطَّاوِلَةِ | الكورة تحت الترابيزة | `where-ball-under-table-masri` |
| Sentence: cat under chair | الْقِطَّةُ تَحْتَ الْكُرْسِيِّ | القطة تحت الكرسي | `where-cat-under-chair-masri` |
| Sentence: apple under tree | التُّفَّاحَةُ تَحْتَ الشَّجَرَةِ | التفاحة تحت الشجرة | `where-apple-under-tree-masri` |
| Sentence: balloon above table | الْبَالُونُ فَوْقَ الطَّاوِلَةِ | البلونة فوق الترابيزة | `where-balloon-above-table-masri` |
| Sentence: plane above house | الطَّائِرَةُ فَوْقَ الْبَيْتِ | الطيارة فوق البيت | `where-plane-above-house-masri` |
| Sentence: bird above tree | الْعُصْفُورُ فَوْقَ الشَّجَرَةِ | العصفورة فوق الشجرة | `where-bird-above-tree-masri` |
| Sentence: car front house | السَّيَّارَةُ أَمَامَ الْبَيْتِ | العربية قدّام البيت | `where-car-front-house-masri` |
| Sentence: ball front box | الْكُرَةُ أَمَامَ الصُّنْدُوقِ | الكورة قدّام الصندوق | `where-ball-front-box-masri` |
| Sentence: cat front basket | الْقِطَّةُ أَمَامَ السَّلَّةِ | القطة قدّام السَّبَت | `where-cat-front-basket-masri` |
| Sentence: cat behind box | الْقِطَّةُ خَلْفَ الصُّنْدُوقِ | القطة ورا الصندوق | `where-cat-behind-box-masri` |
| Sentence: car behind house | السَّيَّارَةُ خَلْفَ الْبَيْتِ | العربية ورا البيت | `where-car-behind-house-masri` |
| Sentence: ball behind basket | الْكُرَةُ خَلْفَ السَّلَّةِ | الكورة ورا السَّبَت | `where-ball-behind-basket-masri` |
| Sentence: ball beside box | الْكُرَةُ بِجَانِبِ الصُّنْدُوقِ | الكورة جنب الصندوق | `where-ball-beside-box-masri` |
| Sentence: cat beside basket | الْقِطَّةُ بِجَانِبِ السَّلَّةِ | القطة جنب السَّبَت | `where-cat-beside-basket-masri` |
| Sentence: car beside house | السَّيَّارَةُ بِجَانِبِ الْبَيْتِ | العربية جنب البيت | `where-car-beside-house-masri` |
| Sentence: ball between box | الْكُرَةُ بَيْنَ الصُّنْدُوقَيْنِ | الكورة بين الصندوقين | `where-ball-between-box-masri` |
| Sentence: cat between chair | الْقِطَّةُ بَيْنَ الْكُرْسِيَّيْنِ | القطة بين الكرسيين | `where-cat-between-chair-masri` |
| Sentence: car between tree | السَّيَّارَةُ بَيْنَ الشَّجَرَتَيْنِ | العربية بين الشجرتين | `where-car-between-tree-masri` |
| The word alone, said when he taps it (in) | فِي | جوّه | `where-word-in-masri` |
| The word alone, said when he taps it (on) | عَلَى | على | `where-word-on-masri` |
| The word alone, said when he taps it (under) | تَحْتَ | تحت | `where-word-under-masri` |
| The word alone, said when he taps it (above) | فَوْقَ | فوق | `where-word-above-masri` |
| The word alone, said when he taps it (front) | أَمَامَ | قدّام | `where-word-front-masri` |
| The word alone, said when he taps it (behind) | خَلْفَ | ورا | `where-word-behind-masri` |
| The word alone, said when he taps it (beside) | بِجَانِبِ | جنب | `where-word-beside-masri` |
| The word alone, said when he taps it (between) | بَيْنَ | بين | `where-word-between-masri` |
| Question: where is the ball? | أَيْنَ الْكُرَةُ؟ | فين الكورة؟ | `where-q-ball-masri` |
| Question: where is the apple? | أَيْنَ التُّفَّاحَةُ؟ | فين التفاحة؟ | `where-q-apple-masri` |
| Question: where is the car? | أَيْنَ السَّيَّارَةُ؟ | فين العربية؟ | `where-q-car-masri` |
| Question: where is the gift? | أَيْنَ الْهَدِيَّةُ؟ | فين الهدية؟ | `where-q-gift-masri` |
| Question: where is the cat? | أَيْنَ الْقِطَّةُ؟ | فين القطة؟ | `where-q-cat-masri` |
| Question: where is the bird? | أَيْنَ الْعُصْفُورُ؟ | فين العصفورة؟ | `where-q-bird-masri` |
| Question: where is the balloon? | أَيْنَ الْبَالُونُ؟ | فين البلونة؟ | `where-q-balloon-masri` |
| Question: where is the plane? | أَيْنَ الطَّائِرَةُ؟ | فين الطيارة؟ | `where-q-plane-masri` |
| Question: which picture? | أَيُّ صُورَةٍ؟ | أنهي صورة؟ | `where-which-masri` |
| Question: listen and move it | اِسْمَعْ وَحَرِّكْ | اسمع وحرّك | `where-put-masri` |

## Thinking: رَتِّبِ الدَّوَائِرَ

| Said when | On screen (Fusha) | Egyptian, to say | Clip |
|---|---|---|---|
| The color board, said when it opens and when the line is tapped: arrange the circles as in the picture (Fusha; the words the father gave) | رَتِّبِ الدَّوَائِرَ كَمَا فِي الصُّورَةِ | رتب الدوائر زي الصورة | `circles-line-masri` |

## Thinking: اِجْمَعْ وَعُدَّ

| Said when | On screen (Fusha) | Egyptian, to say | Clip |
|---|---|---|---|
| Round 1 of 50. Load the train | اِجْمَعْ ثَلَاثَ دَوَائِرَ | لِمّ تلات دواير | `collect-3-circle-masri` |
| Round 2 of 50. How many? (night sky) | كَمْ مُثَلَّثًا؟ | كام مثلث؟ | `howmany-triangle-masri` |
| Round 3 of 50. Catch the bubbles | اِلْتَقِطْ ثَلَاثَةَ نُجُومٍ | امسك تلات نجوم | `catch-3-star-masri` |
| Round 4 of 50. Build the picture | اِبْنِ الشَّجَرَةَ | ابني الشجرة | `build-tree-masri` |
| Round 5 of 50. Which are more (or fewer)? (night sky) | أَيُّهُمَا أَكْثَرُ: الدَّوَائِرُ أَمِ الْمُرَبَّعَاتُ؟ | مين أكتر: الدواير ولا المربعات؟ | `more-circle-square-masri` |
| Round 6 of 50. Load the train | اِجْمَعْ أَرْبَعَةَ مُرَبَّعَاتٍ حَمْرَاءَ | لِمّ أربع مربعات حمرا | `collect-4-square-red-masri` |
| Round 7 of 50. How many? (night sky) | كَمْ نَجْمًا أَصْفَرَ؟ | كام نجمة صفرا؟ | `howmany-star-yellow-masri` |
| Round 8 of 50. Catch the bubbles | اِلْتَقِطْ أَرْبَعَةَ قُلُوبٍ حَمْرَاءَ | امسك أربع قلوب حمرا | `catch-4-heart-red-masri` |
| Round 9 of 50. Build the picture | اِبْنِ الْبَيْتَ | ابني البيت | `build-house-masri` |
| Round 10 of 50. Which are more (or fewer)? (night sky) | أَيُّهُمَا أَقَلُّ: النُّجُومُ أَمِ الْأَهِلَّةُ؟ | مين أقل: النجوم ولا الأهلّة؟ | `fewer-star-crescent-masri` |
| Round 11 of 50. Load the train | اِجْمَعْ ثَلَاثَةَ مُثَلَّثَاتٍ كَبِيرَةٍ | لِمّ تلات مثلثات كبيرة | `collect-3-triangle-large-masri` |
| Round 12 of 50. How many? (night sky) | كَمْ دَائِرَةً صَغِيرَةً؟ | كام دايرة صغيرة؟ | `howmany-circle-small-masri` |
| Round 13 of 50. Catch the bubbles | اِلْتَقِطْ خَمْسَةَ أَشْكَالٍ زَرْقَاءَ | امسك خمس أشكال زرقا | `catch-5-shape-blue-masri` |
| Round 14 of 50. Build the picture | اِبْنِ السَّيَّارَةَ | ابني العربية | `build-car-masri` |
| Round 15 of 50. Which are more (or fewer)? (night sky) | أَيُّهُمَا أَكْثَرُ: الْأَشْكَالُ الْحَمْرَاءُ أَمِ الزَّرْقَاءُ؟ | مين أكتر: الأشكال الحمرا ولا الزرقا؟ | `more-red-blue-masri` |
| Round 16 of 50. Load the train | اِجْمَعْ دَائِرَتَيْنِ حَمْرَاوَيْنِ وَمُرَبَّعًا أَزْرَقَ | لِمّ دايرتين حُمر ومربع أزرق | `collect-2-circle-red-and-1-square-blue-masri` |
| Round 17 of 50. How many? (night sky) | كَمْ قَلْبًا كَبِيرًا؟ | كام قلب كبير؟ | `howmany-heart-large-masri` |
| Round 18 of 50. Catch the bubbles | اِلْتَقِطْ أَرْبَعَةَ نُجُومٍ صَغِيرَةٍ | امسك أربع نجوم صغيرة | `catch-4-star-small-masri` |
| Round 19 of 50. Build the picture | اِبْنِ الْمُثَلَّجَاتِ | ابني الآيس كريم | `build-icecream-masri` |
| Round 20 of 50. Which are more (or fewer)? (night sky) | أَيُّهُمَا أَكْثَرُ: الْأَشْكَالُ الْكَبِيرَةُ أَمِ الصَّغِيرَةُ؟ | مين أكتر: الأشكال الكبيرة ولا الصغيرة؟ | `more-large-small-masri` |
| Round 21 of 50. Load the train | اِجْمَعْ ثَلَاثَ دَوَائِرَ كَبِيرَةٍ حَمْرَاءَ | لِمّ تلات دواير كبيرة حمرا | `collect-3-circle-large-red-masri` |
| Round 22 of 50. How many? (night sky) | كَمْ مُرَبَّعًا أَزْرَقَ؟ | كام مربع أزرق؟ | `howmany-square-blue-masri` |
| Round 23 of 50. Catch the bubbles | اِلْتَقِطْ خَمْسَةَ أَهِلَّةٍ صَفْرَاءَ | امسك خمس أهلّة صفرا | `catch-5-crescent-yellow-masri` |
| Round 24 of 50. Build the picture | اِبْنِ الْقَارِبَ | ابني المركب | `build-boat-masri` |
| Round 25 of 50. Which are more (or fewer)? (night sky) | أَيُّهُمَا أَقَلُّ: الْمُثَلَّثَاتُ أَمِ الْمُرَبَّعَاتُ؟ | مين أقل: المثلثات ولا المربعات؟ | `fewer-triangle-square-masri` |
| Round 26 of 50. Load the train | اِجْمَعْ ثَلَاثَةَ نُجُومٍ صَغِيرَةٍ وَقَلْبَيْنِ كَبِيرَيْنِ | لِمّ تلات نجوم صغيرة وقلبين كبار | `collect-3-star-small-and-2-heart-large-masri` |
| Round 27 of 50. How many? (night sky) | كَمْ نَجْمًا كَبِيرًا أَصْفَرَ؟ | كام نجمة كبيرة صفرا؟ | `howmany-star-large-yellow-masri` |
| Round 28 of 50. Catch the bubbles | اِلْتَقِطْ سِتَّةَ أَشْكَالٍ صَغِيرَةٍ حَمْرَاءَ | امسك ست أشكال صغيرة حمرا | `catch-6-shape-small-red-masri` |
| Round 29 of 50. Build the picture | اِبْنِ الصَّارُوخَ | ابني الصاروخ | `build-rocket-masri` |
| Round 30 of 50. Which are more (or fewer)? (night sky) | أَيُّهُمَا أَقَلُّ: الْأَشْكَالُ الْخَضْرَاءُ أَمِ الصَّفْرَاءُ؟ | مين أقل: الأشكال الخضرا ولا الصفرا؟ | `fewer-green-yellow-masri` |
| Round 31 of 50. Load the train | اِجْمَعْ سِتَّةَ مُسْتَطِيلَاتٍ بُرْتُقَالِيَّةٍ | لِمّ ست مستطيلات برتقاني | `collect-6-rectangle-orange-masri` |
| Round 32 of 50. How many? (night sky) | كَمْ مُثَلَّثًا أَزْرَقَ؟ | كام مثلث أزرق؟ | `howmany-triangle-blue-masri` |
| Round 33 of 50. Catch the bubbles | اِلْتَقِطْ خَمْسَ دَوَائِرَ كَبِيرَةٍ خَضْرَاءَ | امسك خمس دواير كبيرة خضرا | `catch-5-circle-large-green-masri` |
| Round 34 of 50. Build the picture | اِبْنِ الْفَانُوسَ | ابني الفانوس | `build-lantern-masri` |
| Round 35 of 50. Which are more (or fewer)? (night sky) | أَيُّهُمَا أَكْثَرُ: الْقُلُوبُ أَمِ الْأَهِلَّةُ؟ | مين أكتر: القلوب ولا الأهلّة؟ | `more-heart-crescent-masri` |
| Round 36 of 50. Load the train | اِجْمَعْ أَرْبَعَةَ مُرَبَّعَاتٍ حَمْرَاءَ وَثَلَاثَةَ مُثَلَّثَاتٍ خَضْرَاءَ | لِمّ أربع مربعات حمرا وتلات مثلثات خضرا | `collect-4-square-red-and-3-triangle-green-masri` |
| Round 37 of 50. How many? (night sky) | كَمْ قَلْبًا صَغِيرًا بَنَفْسَجِيًّا؟ | كام قلب صغير بنفسجي؟ | `howmany-heart-small-purple-masri` |
| Round 38 of 50. Catch the bubbles | اِلْتَقِطْ سِتَّةَ نُجُومٍ كَبِيرَةٍ بَنَفْسَجِيَّةٍ | امسك ست نجوم كبيرة بنفسجي | `catch-6-star-large-purple-masri` |
| Round 39 of 50. Build the picture | اِبْنِ الْمَسْجِدَ | ابني المسجد | `build-masjid-masri` |
| Round 40 of 50. Which are more (or fewer)? (night sky) | أَيُّهُمَا أَقَلُّ: الْأَشْكَالُ الْكَبِيرَةُ أَمِ الصَّغِيرَةُ؟ | مين أقل: الأشكال الكبيرة ولا الصغيرة؟ | `fewer-large-small-masri` |
| Round 41 of 50. Load the train | اِجْمَعْ دَائِرَتَيْنِ كَبِيرَتَيْنِ زَرْقَاوَيْنِ وَمُثَلَّثًا صَغِيرًا أَحْمَرَ | لِمّ دايرتين كبار زُرق ومثلث صغير أحمر | `collect-2-circle-large-blue-and-1-triangle-small-red-masri` |
| Round 42 of 50. How many? (night sky) | كَمْ مُسْتَطِيلًا بُرْتُقَالِيًّا؟ | كام مستطيل برتقاني؟ | `howmany-rectangle-orange-masri` |
| Round 43 of 50. Catch the bubbles | اِلْتَقِطْ سَبْعَةَ قُلُوبٍ حَمْرَاءَ | امسك سبع قلوب حمرا | `catch-7-heart-red-masri` |
| Round 45 of 50. Which are more (or fewer)? (night sky) | أَيُّهُمَا أَكْثَرُ: الْمُثَلَّثَاتُ أَمِ الْمُسْتَطِيلَاتُ؟ | مين أكتر: المثلثات ولا المستطيلات؟ | `more-triangle-rectangle-masri` |
| Round 46 of 50. Load the train | اِجْمَعْ دَائِرَةً حَمْرَاءَ وَمُرَبَّعَيْنِ أَزْرَقَيْنِ وَثَلَاثَةَ نُجُومٍ صَفْرَاءَ | لِمّ دايرة حمرا ومربعين زُرق وتلات نجوم صفرا | `collect-1-circle-red-and-2-square-blue-and-3-star-yellow-masri` |
| Round 47 of 50. How many? (night sky) | كَمْ دَائِرَةً صَغِيرَةً حَمْرَاءَ؟ | كام دايرة صغيرة حمرا؟ | `howmany-circle-small-red-masri` |
| Round 48 of 50. Catch the bubbles | اِلْتَقِطْ ثَمَانِيَةَ أَشْكَالٍ كَبِيرَةٍ | امسك تمن أشكال كبيرة | `catch-8-shape-large-masri` |
| Round 50 of 50. Which are more (or fewer)? (night sky) | أَيُّهُمَا أَكْثَرُ: الْأَشْكَالُ الْحَمْرَاءُ أَمِ الْبَنَفْسَجِيَّةُ؟ | مين أكتر: الأشكال الحمرا ولا البنفسجي؟ | `more-red-purple-masri` |

## Ordering (التَّرْتِيبُ): level 1

| Said when | On screen (Fusha) | Egyptian, to say | Clip |
|---|---|---|---|
| Waking up, breakfast, going to school, picture 1 of 3, said as the child puts it in its place | يَسْتَيْقِظُ | بيصحى | `order-day-1-masri` |
| Waking up, breakfast, going to school, picture 2 of 3, said as the child puts it in its place | يُفْطِرُ | بيفطر | `order-day-2-masri` |
| Waking up, breakfast, going to school, picture 3 of 3, said as the child puts it in its place | يَذْهَبُ إِلَى الْمَدْرَسَةِ | بيروح المدرسة | `order-day-3-masri` |
| Planting a seed, watering it, the plant grows, picture 1 of 3, said as the child puts it in its place | يَزْرَعُ الْبِذْرَةَ | بيزرع البدرة | `order-plant-1-masri` |
| Planting a seed, watering it, the plant grows, picture 2 of 3, said as the child puts it in its place | يَسْقِيهَا | بيسقيها | `order-plant-2-masri` |
| Planting a seed, watering it, the plant grows, picture 3 of 3, said as the child puts it in its place | تَكْبُرُ النَّبْتَةُ | الزرعة بتكبر | `order-plant-3-masri` |
| Sunrise, noon, sunset, night, picture 1 of 4, said as the child puts it in its place | شُرُوقُ الشَّمْسِ | الشمس بتطلع | `order-sun-1-masri` |
| Sunrise, noon, sunset, night, picture 2 of 4, said as the child puts it in its place | الظُّهْرُ | الضهر | `order-sun-2-masri` |
| Sunrise, noon, sunset, night, picture 3 of 4, said as the child puts it in its place | غُرُوبُ الشَّمْسِ | الشمس بتغرب | `order-sun-3-masri` |
| Sunrise, noon, sunset, night, picture 4 of 4, said as the child puts it in its place | اللَّيْلُ | الليل | `order-sun-4-masri` |
| Mixing the dough, the oven (the father puts it in), the cake, picture 1 of 3, said as the child puts it in its place | يَخْلِطُ الْعَجِينَ | بيخلط العجينة | `order-cake-1-masri` |
| Mixing the dough, the oven (the father puts it in), the cake, picture 2 of 3, said as the child puts it in its place | فِي الْفُرْنِ | في الفرن | `order-cake-2-masri` |
| Mixing the dough, the oven (the father puts it in), the cake, picture 3 of 3, said as the child puts it in its place | نَضِجَتِ الْكَعْكَةُ | الكيكة استوت | `order-cake-3-masri` |
| Study, test, prize, picture 1 of 3, said as the child puts it in its place | يُذَاكِرُ | بيذاكر | `order-study-1-masri` |
| Study, test, prize, picture 2 of 3, said as the child puts it in its place | الِامْتِحَانُ | الامتحان | `order-study-2-masri` |
| Study, test, prize, picture 3 of 3, said as the child puts it in its place | الْجَائِزَةُ | الجايزة | `order-study-3-masri` |
| Training, the race, the winner, picture 1 of 3, said as the child puts it in its place | يَتَدَرَّبُ | بيتمرن | `order-race-1-masri` |
| Training, the race, the winner, picture 2 of 3, said as the child puts it in its place | السِّبَاقُ | السباق | `order-race-2-masri` |
| Training, the race, the winner, picture 3 of 3, said as the child puts it in its place | يَفُوزُ | بيكسب | `order-race-3-masri` |

## Ordering (التَّرْتِيبُ): level 2

| Said when | On screen (Fusha) | Egyptian, to say | Clip |
|---|---|---|---|
| Bedtime: teeth, du'a, sleep on the right side, picture 1 of 3, said as the child puts it in its place | يُنَظِّفُ أَسْنَانَهُ | بيغسل سنانه | `order-bedtime-1-masri` |
| Bedtime: teeth, du'a, sleep on the right side, picture 2 of 3, said as the child puts it in its place | يَدْعُو قَبْلَ النَّوْمِ | بيدعي قبل ما ينام | `order-bedtime-2-masri` |
| Bedtime: teeth, du'a, sleep on the right side, picture 3 of 3, said as the child puts it in its place | يَنَامُ عَلَى جَنْبِهِ الْأَيْمَنِ | بينام على جنبه اليمين | `order-bedtime-3-masri` |
| Caterpillar, chrysalis, butterfly, picture 1 of 3, said as the child puts it in its place | الْيَرَقَةُ | الدودة | `order-butterfly-1-masri` |
| Caterpillar, chrysalis, butterfly, picture 2 of 3, said as the child puts it in its place | الشَّرْنَقَةُ | الشرنقة | `order-butterfly-2-masri` |
| Caterpillar, chrysalis, butterfly, picture 3 of 3, said as the child puts it in its place | الْفَرَاشَةُ | الفراشة | `order-butterfly-3-masri` |
| Ice melts into water, picture 1 of 3, said as the child puts it in its place | مُكَعَّبُ الثَّلْجِ | مكعب التلج | `order-ice-1-masri` |
| Ice melts into water, picture 2 of 3, said as the child puts it in its place | يَذُوبُ | بيدوب | `order-ice-2-masri` |
| Ice melts into water, picture 3 of 3, said as the child puts it in its place | صَارَ مَاءً | بقى مية | `order-ice-3-masri` |

## Ordering (التَّرْتِيبُ): level 3

| Said when | On screen (Fusha) | Egyptian, to say | Clip |
|---|---|---|---|
| Socks, shoes, out to play, picture 1 of 3, said as the child puts it in its place | يَلْبَسُ الْجَوْرَبَ | بيلبس الشراب | `order-shoes-1-masri` |
| Socks, shoes, out to play, picture 2 of 3, said as the child puts it in its place | يَلْبَسُ الْحِذَاءَ | بيلبس الجزمة | `order-shoes-2-masri` |
| Socks, shoes, out to play, picture 3 of 3, said as the child puts it in its place | يَخْرُجُ لِيَلْعَبَ | بيخرج يلعب | `order-shoes-3-masri` |
| Dry land, rain, the land turns green, picture 1 of 3, said as the child puts it in its place | أَرْضٌ جَافَّةٌ | أرض ناشفة | `order-rain-1-masri` |
| Dry land, rain, the land turns green, picture 2 of 3, said as the child puts it in its place | الْمَطَرُ | المطر | `order-rain-2-masri` |
| Dry land, rain, the land turns green, picture 3 of 3, said as the child puts it in its place | تَخْضَرُّ الْأَرْضُ | الأرض بتخضر | `order-rain-3-masri` |
| Dirty clothes, the washing machine running, clean clothes, picture 1 of 3, said as the child puts it in its place | مَلَابِسُ مُتَّسِخَةٌ | هدوم وسخة | `order-laundry-1-masri` |
| Dirty clothes, the washing machine running, clean clothes, picture 2 of 3, said as the child puts it in its place | فِي الْغَسَّالَةِ | في الغسالة | `order-laundry-2-masri` |
| Dirty clothes, the washing machine running, clean clothes, picture 3 of 3, said as the child puts it in its place | مَلَابِسُ نَظِيفَةٌ | هدوم نضيفة | `order-laundry-3-masri` |
| The moon grows: crescent, gibbous, full, picture 1 of 3, said as the child puts it in its place | الْهِلَالُ | الهلال | `order-moon-1-masri` |
| The moon grows: crescent, gibbous, full, picture 2 of 3, said as the child puts it in its place | الْقَمَرُ الْأَحْدَبُ | القمر قرّب يبقى بدر | `order-moon-2-masri` |
| The moon grows: crescent, gibbous, full, picture 3 of 3, said as the child puts it in its place | الْبَدْرُ | البدر | `order-moon-3-masri` |
| Wash the hands, eat with the right hand, take the plate away, picture 1 of 3, said as the child puts it in its place | يَغْسِلُ يَدَيْهِ | بيغسل إيديه | `order-meal-1-masri` |
| Wash the hands, eat with the right hand, take the plate away, picture 2 of 3, said as the child puts it in its place | يَأْكُلُ بِيَمِينِهِ | بياكل بإيده اليمين | `order-meal-2-masri` |
| Wash the hands, eat with the right hand, take the plate away, picture 3 of 3, said as the child puts it in its place | يَحْمِلُ طَبَقَهُ إِلَى الْمَطْبَخِ | بيودّي طبقه المطبخ | `order-meal-3-masri` |
| Archery: draw, shoot, hit, picture 1 of 3, said as the child puts it in its place | يَشُدُّ الْقَوْسَ | بيشد القوس | `order-archery-1-masri` |
| Archery: draw, shoot, hit, picture 2 of 3, said as the child puts it in its place | يَرْمِي السَّهْمَ | بيرمي السهم | `order-archery-2-masri` |
| Archery: draw, shoot, hit, picture 3 of 3, said as the child puts it in its place | يُصِيبُ الْهَدَفَ | بيصيب الهدف | `order-archery-3-masri` |

## Ordering (التَّرْتِيبُ): level 4

| Said when | On screen (Fusha) | Egyptian, to say | Clip |
|---|---|---|---|
| The hen on her egg, the egg hatches, the chick, picture 1 of 3, said as the child puts it in its place | الدَّجَاجَةُ تَبِيضُ | الفرخة بتبيض | `order-egg-1-masri` |
| The hen on her egg, the egg hatches, the chick, picture 2 of 3, said as the child puts it in its place | تَفْقِسُ الْبَيْضَةُ | البيضة بتفقس | `order-egg-2-masri` |
| The hen on her egg, the egg hatches, the chick, picture 3 of 3, said as the child puts it in its place | الصُّوصُ | الكتكوت | `order-egg-3-masri` |
| Oranges, squeezing, drinking with the right hand, picture 1 of 3, said as the child puts it in its place | الْبُرْتُقَالُ | البرتقان | `order-juice-1-masri` |
| Oranges, squeezing, drinking with the right hand, picture 2 of 3, said as the child puts it in its place | يَعْصِرُهُ | بيعصره | `order-juice-2-masri` |
| Oranges, squeezing, drinking with the right hand, picture 3 of 3, said as the child puts it in its place | يَشْرَبُ بِيَمِينِهِ | بيشرب بإيده اليمين | `order-juice-3-masri` |
| The field: plowing, sowing, picking the corn, picture 1 of 3, said as the child puts it in its place | يَحْرُثُ الْأَرْضَ | بيحرت الأرض | `order-farm-1-masri` |
| The field: plowing, sowing, picking the corn, picture 2 of 3, said as the child puts it in its place | يَزْرَعُ الْبُذُورَ | بيزرع البدور | `order-farm-2-masri` |
| The field: plowing, sowing, picking the corn, picture 3 of 3, said as the child puts it in its place | يَجْمَعُ الذُّرَةَ | بيجمع الدرة | `order-farm-3-masri` |

## Ordering (التَّرْتِيبُ): level 5

| Said when | On screen (Fusha) | Egyptian, to say | Clip |
|---|---|---|---|
| A boy, a young man, an old man, picture 1 of 3, said as the child puts it in its place | صَبِيٌّ | طفل | `order-growing-1-masri` |
| A boy, a young man, an old man, picture 2 of 3, said as the child puts it in its place | شَابٌّ | شاب | `order-growing-2-masri` |
| A boy, a young man, an old man, picture 3 of 3, said as the child puts it in its place | شَيْخٌ | رجل كبير | `order-growing-3-masri` |
| Wheat, flour, bread, picture 1 of 3, said as the child puts it in its place | الْقَمْحُ | القمح | `order-bread-1-masri` |
| Wheat, flour, bread, picture 2 of 3, said as the child puts it in its place | الدَّقِيقُ | الدقيق | `order-bread-2-masri` |
| Wheat, flour, bread, picture 3 of 3, said as the child puts it in its place | الْخُبْزُ | العيش | `order-bread-3-masri` |

## Ordering (التَّرْتِيبُ): titles

| Said when | On screen (Fusha) | Egyptian, to say | Clip |
|---|---|---|---|
| The title over the round, said as it opens: Waking up, breakfast, going to school | الصَّبَاحُ | الصبح | `order-topic-morning-masri` |
| The title over the round, said as it opens: Planting a seed, watering it, the plant grows | النَّبْتَةُ | الزرعة | `order-topic-plant-masri` |
| The title over the round, said as it opens: Sunrise, noon, sunset, night | الشَّمْسُ | الشمس | `order-topic-sun-masri` |
| The title over the round, said as it opens: Mixing the dough, the oven (the father puts it in), the cake | الْكَعْكَةُ | الكيكة | `order-topic-cake-masri` |
| The title over the round, said as it opens: Study, test, prize | النَّجَاحُ | النجاح | `order-topic-success-masri` |
| The title over the round, said as it opens: Training, the race, the winner | الْجَرْيُ | الجري | `order-topic-running-masri` |
| The title over the round, said as it opens: Bedtime: teeth, du'a, sleep on the right side | وَقْتُ النَّوْمِ | وقت النوم | `order-topic-bedtime-masri` |
| The title over the round, said as it opens: Caterpillar, chrysalis, butterfly | حَيَاةُ الْفَرَاشَةِ | حياة الفراشة | `order-topic-butterfly-masri` |
| The title over the round, said as it opens: Ice melts into water | الثَّلْجُ | التلج | `order-topic-ice-masri` |
| The title over the round, said as it opens: Socks, shoes, out to play | الْخُرُوجُ لِلَّعِبِ | الخروج للعب | `order-topic-outside-masri` |
| The title over the round, said as it opens: Dry land, rain, the land turns green | الْأَرْضُ الْعَطْشَى | الأرض العطشانة | `order-topic-land-masri` |
| The title over the round, said as it opens: Dirty clothes, the washing machine running, clean clothes | الْغَسِيلُ | الغسيل | `order-topic-laundry-masri` |
| The title over the round, said as it opens: The moon grows: crescent, gibbous, full | الْقَمَرُ | القمر | `order-topic-moon-masri` |
| The title over the round, said as it opens: Wash the hands, eat with the right hand, take the plate away | وَقْتُ الطَّعَامِ | وقت الأكل | `order-topic-meal-masri` |
| The title over the round, said as it opens: Archery: draw, shoot, hit | الرِّمَايَةُ | الرماية | `order-topic-archery-masri` |
| The title over the round, said as it opens: The hen on her egg, the egg hatches, the chick | فِي قُنِّ الدَّجَاجِ | في عشة الفراخ | `order-topic-coop-masri` |
| The title over the round, said as it opens: Oranges, squeezing, drinking with the right hand | الْعَصِيرُ | العصير | `order-topic-juice-masri` |
| The title over the round, said as it opens: The field: plowing, sowing, picking the corn | فِي الْحَقْلِ | في الغيط | `order-topic-field-masri` |
| The title over the round, said as it opens: A boy, a young man, an old man | عُمْرُ الْإِنْسَانِ | عمر الإنسان | `order-topic-age-masri` |
| The title over the round, said as it opens: The car factory: chassis, body, wheels | مَصْنَعُ السَّيَّارَاتِ | مصنع العربيات | `order-topic-factory-masri` |
| The title over the round, said as it opens: Wheat, flour, bread | رِحْلَةُ الْقَمْحِ | رحلة القمح | `order-topic-wheat-masri` |

## Ordering (التَّرْتِيبُ): line

| Said when | On screen (Fusha) | Egyptian, to say | Clip |
|---|---|---|---|
| Said after the title at the first round of a level, and when the line is tapped: put the pictures in order | رَتِّبِ الصُّوَرَ | رتّب الصور | `order-line-masri` |

## Thinking: رَكِّبِ الصُّورَةَ

| Said when | On screen (Fusha) | Egyptian, to say | Clip |
|---|---|---|---|
| The jigsaw puzzles: put the picture together. Said when a puzzle opens and when the line is tapped. A draft | رَكِّبِ الصُّورَةَ | ركّب الصورة | `puzzle-line-masri` |
| The hint of a 9, 12 or 16 piece puzzle and of the lessons, first step: start with the corners (said when the puzzle opens). A draft | اِبْدَأْ بِالزَّوَايَا | ابدأ بالأركان | `puzzle-corners-masri` |
| The hint, second step: put the edge pieces (said when the corners are in). A draft | ضَعْ قِطَعَ الْحَافَّةِ | حط حتت الطرف | `puzzle-edges-masri` |
| The hint, last step: finish the middle (said when the edge is in). A draft | أَكْمِلِ الْوَسَطَ | كمّل النص | `puzzle-middle-masri` |
| A bump does not go into a bump: said in the third lesson, and the first time a piece is let go where two bumps meet. A draft | لَا يَدْخُلُ نُتُوءٌ فِي نُتُوءٍ | الطالعة ما تدخلش في الطالعة | `puzzle-bump-masri` |
| A bump goes into a gap: said in the third lesson, and the first time a piece is let go where two gaps meet. A draft | النُّتُوءُ يَدْخُلُ فِي الْفَجْوَةِ | الطالعة تدخل في الداخلة | `puzzle-fit-masri` |
| The straight side goes on the edge: said the first time a straight side is let go in the middle, or a bump or gap at the frame. A draft | الْجَانِبُ الْمُسْتَقِيمُ عَلَى الْحَافَّةِ | الجنب المستقيم على الطرف | `puzzle-flat-masri` |
| The first lesson: this is a bump (a piece held up, its bump in orange). A draft | هَذَا نُتُوءٌ | دي طالعة | `puzzle-knob-masri` |
| The first lesson: and this is a gap (its gap in blue). A draft | وَهَذِهِ فَجْوَةٌ | ودي داخلة | `puzzle-gap-masri` |
| The first lesson: and this is a straight side (in gold). A draft | وَهَذَا جَانِبٌ مُسْتَقِيمٌ | وده جنب مستقيم | `puzzle-straight-masri` |
| The first lesson: put every piece in its shape (the outlines printed on the board). A draft | ضَعْ كُلَّ قِطْعَةٍ فِي شَكْلِهَا | حط كل حتة في شكلها | `puzzle-shape-masri` |
| The second lesson: a corner has two straight sides. A draft | الزَّاوِيَةُ لَهَا جَانِبَانِ مُسْتَقِيمَانِ | الركن ليه جنبين مستقيمين | `puzzle-corner-two-masri` |
| The second lesson: an edge piece has one straight side. A draft | قِطْعَةُ الْحَافَّةِ لَهَا جَانِبٌ مُسْتَقِيمٌ وَاحِدٌ | حتة الطرف ليها جنب مستقيم واحد | `puzzle-edge-one-masri` |
