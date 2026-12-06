# The second story: Ibrahim عليه السلام and the fire

Built on 2026-12-04 from the father's script and put up on a preview link for his review; not deployed and not committed until he says so. A first draft of the script (Claude's, from his outline and the sources below) went to him the same day; he sent it back with his edits ("Here is the script with some edits. Use this."), and his text is set in `public/stories/ibrahim.json` exactly as he sent it.

## The script (the father's)

| Page | Text |
|---|---|
| Title | إِبْرَاهِيمُ الْفَتَى وَالنَّارُ *(his, after his review: Claude's draft was «الْفَتَى إِبْرَاهِيمُ وَالنَّارُ»)* |
| 1 | كَانَ إِبْرَاهِيمُ عَلَيْهِ السَّلَامُ فَتًى مُؤْمِنًا، يَعْبُدُ اللَّهَ وَحْدَهُ، وَكَانَ قَوْمُهُ يَعْبُدُونَ أَصْنَامًا صَنَعُوهَا بِأَيْدِيهِمْ. |
| 2 | سَأَلَهُمْ إِبْرَاهِيمُ: «لِمَاذَا تَعْبُدُونَ أَصْنَامًا لَا تَنْفَعُ وَلَا تَضُرُّ؟» |
| 3 | قَالُوا: «وَجَدْنَا آبَاءَنَا يَعْبُدُونَهَا!» فَقَالَ: «بَلْ رَبُّكُمُ اللَّهُ، خَالِقُ السَّمَاوَاتِ وَالْأَرْضِ». |
| 4 | وَفِي يَوْمٍ، خَرَجَ النَّاسُ إِلَى عِيدِهِمْ، وَبَقِيَ إِبْرَاهِيمُ وَحْدَهُ. |
| 5 | فَذَهَبَ إِلَى أَصْنَامِهِمْ، وَكَسَّرَهَا كُلَّهَا إِلَّا الصَّنَمَ الْكَبِيرَ، وَتَرَكَ الْفَأْسَ مُعَلَّقَةً فِي عُنُقِهِ. |
| 6 | رَجَعَ النَّاسُ، فَرَأَوْا أَصْنَامَهُمْ مُكَسَّرَةً، فَصَاحُوا: «مَنْ فَعَلَ هَذَا بِآلِهَتِنَا؟!» |
| 7 | فَقَالُوا: «إِنَّهُ فَتًى اسْمُهُ إِبْرَاهِيمُ!» |
| 8 | فَسَأَلُوهُ: «أَأَنْتَ فَعَلْتَ هَذَا بِآلِهَتِنَا يَا إِبْرَاهِيمُ؟» فَقَالَ: «بَلْ فَعَلَهُ كَبِيرُهُمْ هَذَا، فَاسْأَلُوهُمْ إِنْ كَانُوا يَنْطِقُونَ!» |
| 9 | قَالُوا: «أَنْتَ تَعْلَمُ أَنَّهُمْ لَا يَتَكَلَّمُونَ!» فَقَالَ: «أَفَتَعْبُدُونَ مَا لَا يَنْفَعُكُمْ وَلَا يَضُرُّكُمْ؟!» |
| 10 | فَغَضِبُوا غَضَبًا شَدِيدًا، وَقَالُوا: «حَرِّقُوهُ! وَانْصُرُوا آلِهَتَكُمْ!» |
| 11 | فَجَمَعُوا حَطَبًا كَثِيرًا، وَأَشْعَلُوا نَارًا عَظِيمَةً، ثُمَّ أَلْقَوْا إِبْرَاهِيمَ فِيهَا! |
| 12 | فَقَالَ إِبْرَاهِيمُ: «حَسْبِيَ اللَّهُ وَنِعْمَ الْوَكِيلُ». |
| 13 | فَقَالَ اللَّهُ تَعَالَى: «يَا نَارُ كُونِي بَرْدًا وَسَلَامًا عَلَى إِبْرَاهِيمَ». |
| 14 | فَأَصْبَحَتِ النَّارُ بَرْدًا وَسَلَامًا عَلَيْهِ، وَحَفِظَ اللَّهُ نَبِيَّهُ إِبْرَاهِيمَ! |
| 15 | Al-Anbiya 21:69, the whole ayah, in the Mushaf font and al-Minshawi's voice |

His answers to the first draft's questions, as his script gives them: his people only (not his father); on page 8 the Quran's whole answer, «بَلْ فَعَلَهُ كَبِيرُهُمْ هَذَا، فَاسْأَلُوهُمْ إِنْ كَانُوا يَنْطِقُونَ»; on page 12 «حَسْبِيَ» (Bukhari 4564, his last words as he was thrown); the ayah at the end in al-Minshawi's voice.

Pages 8 and 13, and parts of 6, 9 and 10, quote the Quran's words in everyday spelling, as he wrote them. The site's rule keeps Quran text in the Mushaf's spelling, copied from a verified source; as these are a retelling in his words and the last page shows the ayah itself, his spelling was kept, and he confirmed it (2026-12-05: "Keep page 13's spelling as I wrote it").

## The last page: the ayah

- **Text:** written into the story file by `tools/make-story-quran.py` from the Quran.com API (`text_uthmani` of 21:69), never typed. The API's word list writes a small low meem (U+06ED) after the tanween of بَرْدًا that its whole-verse text, and the site's other Quran text, do not have: the verse's text is used. The surah's name under the ayah, `سُورَةُ ٱلْأَنۢبِيَآءِ`, is typed as the site's surah titles are, in the spelling the API gives the word (3:181).
- **Voice:** Muhammad Siddiq al-Minshawi, murattal, from his whole Surat al-Anbiya on Wikimedia Commons ([File:Sura_Minshawi_21.ogg](https://commons.wikimedia.org/wiki/File:Sura_Minshawi_21.ogg)), public domain in Egypt as it was recorded before 1969, credited on `المصادر`. `tools/cut-minshawi.js` cuts 21:69 out of it: from a quarter second before his voice (1013.21 s) to half a second after it falls silent (1023.29 s), 10.8 s, nothing of the ayat on either side. Quran.com serves the same recording as its recitation 9, with every word's time in its own copy; the tool matches the two copies' loudness around the ayah and finds the Commons copy 1.50 s behind (a correlation of 0.99 over a few seconds at a time).
- **Lighting the words:** the page carries `times`, the second each word begins in the clip, written by the same tool: Quran.com's word times moved by 1.50 s, the first word from where the voice rises. They fall on the closures of ك and ب, on the ع and on the hamza of إِبْرَٰهِيمَ, within 0.05 s.
- **The first cut was wrong (the father, 2026-12-04):** it began at the end of يَـٰنَارُ and ended with «وَأَرَادُوا۟ بِهِۦ كَيْدًا», and its words lit out of step. It had been placed from a loudness map of the whole surah whose frames were not exactly 10 ms, so by the seventeenth minute it ran 2.4 s off, and its hand-read word times were read from that map. The tool now measures from the samples themselves and places nothing by ear.

## The pictures

**The third set (2026-12-05, the one in the story now).** The father sent the second set back the same day: "I don't like the style", the sculptor "looks like he could be destroying it with the mallet held up" and his hand was wrong, the idols looked like people, the prostrating people were twisted ("I don't want them on their tummies"), the creation page should make one "appreciate God's magnificent creation", the idols' hands should not be on their chests, the returning crowd only added people to the same picture, page 9's lifting was not wanted, and the four fires "very different in size, shape, color. Make it uniform"; he liked the enormous size of one fire and wanted it on the cover; he asked for a quick search for the best model.

- **The model.** The comparisons found point to Nano Banana Pro for keeping a figure the same across a book, and to GPT Image 2 for following a prompt closely ([toonystory.com](https://toonystory.com/blog/best-ai-for-character-consistency-2026), [ropewalk.ai](https://ropewalk.ai/blog/ai-childrens-book-illustration-guide-2026)). Tried on page 1, Nano Banana Pro (20 credits) drew eyes and noses on the statues in all three looks; GPT Image 2 (`gpt_image_2_medium`, 7 credits) kept them blank. So GPT Image 2 made the set, and its `image_edit` (9 to 11 credits) the pictures that must match.
- **The look**, his choice of three trials (`../recraft/stories-raw/ibrahim/v3/trials/`): colored pencil and ink on warm paper.
- **One hall, one idol, one fire.** Page 2 is the hall and its row of stone idols; page 5 was drawn fresh from a low view (the edits of page 2 drew the fallen statues as logs) and given page 2's big idol by an edit with both pictures; pages 6, 8 and 9 are edits of page 5 from other places in the hall. Page 11's fire was made enormous by an edit, and the cover, pages 12, 13 and 14 are edits of it: night, close and low, turned cool, dawn.

| Page | Picture |
|---|---|
| Cover | the enormous fire on its mountain of logs at night, the town dark beside it |
| 1 | a sculptor seen from behind carving a stone statue, chisel on the stone, mallet held low; finished statues by the wall |
| 2 | the hall: stone idols on a platform, the big one on its stepped plinth; men and women bowing with plates and baskets of dates, bread and fruit; a man leading a sheep |
| 3 | sunrise over a river valley: palms, wheat, wildflowers, mountains, birds far off |
| 4 | families walking out of the town gate to the feast tents, seen from behind |
| 5 | the hall the next morning: the statues fallen and broken, heads off; the big one standing, the axe on its shoulder |
| 6 | from beside the plinth: the crowd in the doorway with hands to their heads, the broken statues in front |
| 7 | men in a street, one pointing down it |
| 8 | from the side: men facing the big idol with the axe, among the broken statues |
| 9 | close on the floor: broken stone heads, an arm and hand, a cracked body |
| 10 | the angry crowd at dusk with torches |
| 11 | men carrying wood to the enormous fire, towering above the town |
| 12 | the same fire close and low, the stars beside it |
| 13 | the same fire turned pale blue and calm (also the ayah page) |
| 14 | dawn: the same mountain of logs unburnt, a wisp of smoke |

Checked at four times the size: every face blank or turned away, women's hair covered, no crosses or signatures. Taken out: gazelles drawn with eyes (an edit and an erase both failed, so page 3 has no animals) and a donkey seen from behind (page 4 redrawn without it).

**The second set (2026-12-05)**, flat Mesopotamian gouache from Recraft V4.1, is in `v2/`; **the first (2026-12-04)**, in Zamzam's style, in `v1/`.

## Recordings

Recorded by the father on 2026-12-06, all fifteen, and live the same day. Their speech sits at -33.4 dB on average, as Zamzam's does; al-Minshawi's clip, first cut with its peak at -3 dBFS, was 16 dB louder than his voice and is now cut to the same level.


The title and the fourteen pages in a parent's voice, Fusha only: 15 cards on the Record page under "Story: Ibrahim and the fire". Until they are recorded, each page shows its words inked and stays silent; the last page plays al-Minshawi already.

## What the sources say (from the first draft)

Each point gives the source, then what the script does.

- **A young man.** The Quran calls him «فَتًۭى» (21:60). Mujahid and Qatada say «رُشْدَهُۥ مِن قَبْلُ» (21:51) means he was guided while young ([تفسير الماوردي ٣/ ٤٥٠](https://shamela.ws/book/8346/2351)). The ages the commentators give vary (sixteen, twenty-six), so the script gives none.
- **His people, and his father.** He put the question "to his father and his people" (21:52). The script says only "his people", so a four-year-old is not handed a father who worships idols. *Your call: add «أَبَاهُ وَقَوْمَهُ» if you want the father in.*
- **The day they went out.** The Quran says he would act «بَعْدَ أَن تُوَلُّوا۟ مُدْبِرِينَ» (21:57). The commentators say it was their yearly feast, which he did not go to (Mujahid in [الطبري ١٨/ ٤٥٧](https://shamela.ws/book/43/10476); [البسيط للواحدي ١٥/ ١٠٦](https://shamela.ws/book/13231/8530)). The script keeps the feast and leaves out his words «إِنِّى سَقِيمٌۭ» (37:89): explaining them needs more than a child's page.
- **The axe.** This is not in the Quran. It is what the commentators report: he broke the idols with an axe and hung it on the neck of the biggest one ("قال المفسرون: … علق الفأس في عنقه", [البسيط ١٥/ ١٠٦](https://shamela.ws/book/13231/8530); [الثعلبي ١٨/ ١٤٢](https://shamela.ws/book/18686/9516) from as-Suddi; [النسفي ٢/ ٤٠٩](https://shamela.ws/book/1394/3418)). Al-Sam'ani and al-Baghawi also give a second report, that he tied it to its hand ([السمعاني ٣/ ٣٨٧](https://shamela.ws/book/8320/3691)). The script follows the commentators' main report, the neck, as «رَقَبَة», the word a child knows.
- **"Ask the big one."** In the Quran he answers «بَلْ فَعَلَهُۥ كَبِيرُهُمْ هَـٰذَا فَسْـَٔلُوهُمْ إِن كَانُوا۟ يَنطِقُونَ» (21:63). The Prophet ﷺ counted «بَلْ فَعَلَهُۥ كَبِيرُهُمْ هَـٰذَا» among Ibrahim's three statements in which he said what was not so (Sahih al-Bukhari 3358, [Sultaniyya 4/ 140](https://shamela.ws/book/1681/5219)). The scholars explain it as tawriya, a true statement meant to make the listener think: "he was truthful in it" ([ابن عثيمين، شرح رياض الصالحين ١/ ٢٩٧](https://shamela.ws/book/9260/292)). A four-year-old cannot be given that distinction, so the script keeps only "ask the big idol, if it can speak!", which is the point of the scene. *Your call: put back «بَلْ فَعَلَهُۥ كَبِيرُهُمْ» if you prefer the Quran's whole answer and will explain it yourself.*
- **Their answer and his question.** «لَقَدْ عَلِمْتَ مَا هَـٰٓؤُلَآءِ يَنطِقُونَ» (21:65), then «أَفَتَعْبُدُونَ مِن دُونِ ٱللَّهِ مَا لَا يَنفَعُكُمْ شَيْـًۭٔا وَلَا يَضُرُّكُمْ» (21:66). Pages 10 and 3 retell these in plain words.
- **The fire.** «قَالُوا۟ حَرِّقُوهُ» (21:68) and «ٱبْنُوا۟ لَهُۥ بُنْيَـٰنًۭا فَأَلْقُوهُ فِى ٱلْجَحِيمِ» (37:97). The commentators add that wood was gathered for a long time, the heat burned birds flying over, and he was thrown with a catapult ([الطبري ١٦/ ٣٠٦](https://shamela.ws/book/7798/11081); [النسفي ٢/ ٤١٢](https://shamela.ws/book/1394/3430)). The script keeps "a lot of wood, a great fire", and leaves out the catapult and the birds.
- **His words in the fire.** Ibn Abbas: «حَسْبُنَا اللهُ وَنِعْمَ الْوَكِيلُ» were said by Ibrahim when he was thrown into the fire (Sahih al-Bukhari 4563). In the next narration, his last words as he was thrown were «حَسْبِيَ اللهُ وَنِعْمَ الْوَكِيلُ» (Bukhari 4564) ([صحيح البخاري، السلطانية ٦/ ٣٨](https://shamela.ws/book/1681/6669)). Page 12 uses «حَسْبِيَ», his own words, alone in the fire. It is the same lesson as the end of the Zamzam story, «لَا يُضَيِّعُ مَنْ تَوَكَّلَ عَلَيْهِ». When built, the words will be copied by a script from sunnah.com, like the site's other hadith text.
- **Cool, and safe.** Ali, Ibn Abbas and Abu al-Aliya: had Allah said only «بَرْدًۭا», the cold would have harmed him, so He added «وَسَلَـٰمًا» ([ابن أبي شيبة](https://shamela.ws/book/9944/36127); [الطبري ١٨/ ٤٦٧](https://shamela.ws/book/43/10486)). This is not in the script, but it is a good thing for you to tell him on the last page.
- **What the fire burned.** That it burned only his bonds comes from Ka'b al-Ahbar ([الطبري ١٦/ ٣٠٧](https://shamela.ws/book/7798/11082)), a report from the People of the Book, so the script does not use it. Page 13 says only that Allah kept him safe and he came out unharmed. That he came out of it is in the commentaries ([البغوي ٥/ ٣٢٨](https://shamela.ws/book/41/2006)) and agrees with «فَأَنجَىٰهُ ٱللَّهُ مِنَ ٱلنَّارِ» (29:24).

