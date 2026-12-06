# الْقَصَصُ: the stories

The stories door on the home page, its shelf (`stories.html`) and the reader (`story.html`, `js/story.js`). Built on 2026-11-24 after the father's answers. This file keeps the decisions, the sources and what is still open.

The second story, Ibrahim عليه السلام and the fire, built from the father's script on 2026-12-04: its script, sources, pictures and the ayah at its end are in `docs/story-ibrahim-fire.md`.

## Decisions (the father, 2026-11-24)

- **The door:** a book on a stack of other books, so the child sees it is one of the stories. Its cover is titled `إِسْمَاعِيلُ الصَّغِيرُ وَبِئْرُ زَمْزَمَ` and shows the valley at dawn with the spring. The plain valley on its own told nothing of the story; the title does. The next story is not chosen yet.
- **The text:** his own thirteen lines, not Claude's draft. Claude added only the missing vowel marks.
- **Following the words:** "ink filling in". The words wait in soft grey and turn to full ink as they are spoken, and they stay inked.
- **Pictures:** made in Recraft, with no wooden cradle in the desert. He sent back the first page-1 picture, a cradle under a tree. In a prophet's story no figure is drawn at all.
- **Shamela:** he added the official connector (`https://mcp.shamela.ws`), and it works in these sessions.

## The text

As he wrote it. The vowel marks he had left out were added on the title, page 7 (`جَبَلِ`), page 8 (`ظَلَّتْ تَسْعَى`, `أَشْوَاطٍ`), page 10 (`سُبْحَانَ اللَّهِ`) and page 13 (`زُرْتَ مَكَّةَ وَشَرِبْتَ`).

There was one grammar fix: he wrote «سَبْعَ أشواط», and it is now «سَبْعَةَ أَشْوَاطٍ». شَوْط is masculine, so the number from three to ten takes the feminine form. «سَبْعَ مَرَّاتٍ» is right only because مَرَّة is feminine. Tell Claude if you want it back.

The honorifics stand where he wrote them: at the first mention of Ismail, Ibrahim, Hajar (page 1) and Jibreel (page 9), and once more on the last page, «هَاجَرَ وَإِسْمَاعِيلَ عَلَيْهِمَا السَّلَامُ», which he added before recording. He is not making a general rule yet, but saying them every time is too much for a child. The data file is `public/stories/zamzam.json`. Edit it only with the parents' say.

| Page | Text | Picture |
|---|---|---|
| Title | إِسْمَاعِيلُ الصَّغِيرُ وَبِئْرُ زَمْزَمَ | The valley at dawn, the spring in its ring of sand, the acacia, a bird |
| 1 | كَانَ إِسْمَاعِيلُ عَلَيْهِ السَّلَامُ طِفْلًا رَضِيعًا، أَبُوهُ إِبْرَاهِيمُ عَلَيْهِ السَّلَامُ، وَأُمُّهُ هَاجَرُ عَلَيْهَا السَّلَامُ. | Sunrise over a wide, empty desert |
| 2 | أَخَذَ إِبْرَاهِيمُ زَوْجَتَهُ وَطِفْلَهُ إِلَى مَكَّةَ، وَكَانَتْ وَادِيًا خَالِيًا لَا مَاءَ فِيهِ وَلَا نَاسَ. | The empty valley, one tree, two lines of footprints coming in |
| 3 | تَرَكَ عِنْدَهُمَا قَلِيلًا مِنَ التَّمْرِ وَالْمَاءِ، ثُمَّ هَمَّ بِالرَّحِيلِ. | A date bag and a waterskin in the tree's shade, footprints leading away |
| 4 | نَادَتْهُ هَاجَرُ: «يَا إِبْرَاهِيمُ، أَأَمَرَكَ اللَّهُ بِهَذَا؟» قَالَ: «نَعَمْ». فَقَالَتْ: «إِذَنْ لَنْ يُضَيِّعَنَا اللَّهُ!» | Footprints climbing to the top of the mountain pass, a calm sky |
| 5 | مَرَّ الْوَقْتُ، وَنَفِدَ الْمَاءُ، وَعَطِشَ إِسْمَاعِيلُ وَبَكَى. | A big acacia and, small at its foot, the waterskin, flat and empty, under the midday sun |
| 6 | أَسْرَعَتْ هَاجَرُ إِلَى جَبَلِ الصَّفَا، وَنَظَرَتْ حَوْلَهَا، فَلَمْ تَرَ أَحَدًا. | Seen from the top of as-Safa: the empty valley |
| 7 | ثُمَّ ذَهَبَتْ إِلَى جَبَلِ الْمَرْوَةِ، وَبَحَثَتْ عَنِ الْمَاءِ، وَلَكِنَّهَا لَمْ تَجِدْ شَيْئًا. | Seen from al-Marwa: one line of footprints across the valley |
| 8 | ظَلَّتْ تَسْعَى بَيْنَ الصَّفَا وَالْمَرْوَةِ حَتَّى أَكْمَلَتْ سَبْعَةَ أَشْوَاطٍ. | Many trails of footprints between the two hills |
| 9 | فَأَرْسَلَ اللَّهُ جِبْرِيلَ عَلَيْهِ السَّلَامُ، فَضَرَبَ الْأَرْضَ فَخَرَجَ مِنْهَا الْمَاءُ! | Water bursting from the sand in light; no angel drawn |
| 10 | سُبْحَانَ اللَّهِ! إِنَّهُ مَاءُ زَمْزَمَ! | The spring close up, bubbling in its ring of sand |
| 11 | شَرِبَتْ هَاجَرُ مِنْهُ، وَسَقَتْ إِسْمَاعِيلَ وَأَرْضَعَتْهُ. | A full waterskin beside the spring |
| 12 | وَمَا زَالَ مَاءُ زَمْزَمَ يَجْرِي إِلَى يَوْمِنَا هَذَا. | Today: a row of drinking taps, water flowing, a stack of cups |
| 13 | فَإِذَا زُرْتَ مَكَّةَ وَشَرِبْتَ مِنْ مَاءِ زَمْزَمَ، فَتَذَكَّرْ هَاجَرَ وَإِسْمَاعِيلَ عَلَيْهِمَا السَّلَامُ، وَتَذَكَّرْ أَنَّ اللَّهَ لَا يُضَيِّعُ مَنْ تَوَكَّلَ عَلَيْهِ. | Today: the Kaaba in its black kiswa in the empty courtyard |

## The pictures

All are Recraft Basic, made through the connector in the private style "Ashuddahuma stories (Basic)" (`aa69f6e4-9747-4e1f-b208-43a1000b618c`). That style was made from the cover picture, so the pages match it.

- **Files:** 1216 by 896 WebP, used as Recraft made them. They are in `public/images/stories/zamzam/` (`cover.webp`, `1.webp` … `13.webp`), with raw copies in `recraft/stories-raw/zamzam/`.
- **Cost:** about 60 credits, including the tries that were not kept.
- **Checks:** every picture was checked for people, faces, signatures and stray marks. The picture of the Kaaba was asked for with "a plain gold band of simple geometric patterns" and "no calligraphy", so no garbled verse appears on the kiswa.
- **What was sent back or redone:**
  - the cradle (the father)
  - a cradle on crossed legs, which looked like a manger
  - a page 7 with a tiny signature-like squiggle in a corner
  - a page 8 that was not the back-and-forth view
  - pages 10 and 11, which repeated the cover's layout
  - a page 12 that looked like a sandy shed
  - one picture of the Kaaba with a blue face

## Recordings to make

Use `record.html`, on the PC: 14 cards in the group "Story: Ismail and Zamzam". The cards read their text from the story file, so they always say what the screen says.

- **Clips:** `zamzam-title` and `zamzam-1` to `zamzam-13`, in Fusha only. The words light up as they are spoken, so the voice must say exactly the words on screen. The dialect switch does not apply to stories.
- **How to read:** slowly and warmly, with a short breath at each comma and full stop. The automatic timing finds those pauses and keeps the ink in step.
- **Afterwards:** Claude adds the files to `FILES` in `sw.js`. Then `timing.html` should learn to open story pages, so that a page whose ink runs ahead or behind can be tapped.

## What the sources say

These are notes for the parents, from sunnah.com and the Shamela connector.

- **The angel and the water.** Sahih al-Bukhari 3364 (https://sunnah.com/bukhari:3364) says the angel "dug with his heel, or he said: with his wing". Ibn al-Mulaqqin explains that "the apparent meaning is that it is the narrator's doubt" ([التوضيح لشرح الجامع الصحيح ١٩/ ٣٩٦](https://shamela.ws/book/13252/11544)). Bukhari 3365 (https://sunnah.com/bukhari:3365) names Jibreel and says he pressed his heel into the ground. Nobody flew. The father's «فَضَرَبَ الْأَرْضَ» fits both narrations.
- **Hajar's words.** In the hadith she asked «آللَّهُ الَّذِي أَمَرَكَ بِهَذَا؟» and said «إِذًا لَا يُضَيِّعُنَا». The father's page 4 retells this.
- **The water.** It ran out and "she was thirsty and her son was thirsty" (3364).
- **The Kaaba.** There was no Kaaba then. The House was "raised from the ground like a hillock" (3364), and Ibrahim and Ismail built it years later. So the Kaaba appears only on the last page, as it is today.
- **Zamzam and du'a.** «مَاءُ زَمْزَمَ لِمَا شُرِبَ لَهُ», Sunan Ibn Majah 3062 (https://sunnah.com/ibnmajah:3062), graded Hasan by Darussalam.

## Open

- The father reviews the 14 pictures, above all page 1 (now a plain sunrise) and page 12 (the taps). He sent back page 5 (the waterskin larger than the tree; now a big tree with a small, empty skin at its foot) and the cup in front of the Kaaba on page 13 (now an empty courtyard).
- The next story.
