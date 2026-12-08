# Sung lines with no music: the researchers' full reports

This is the research behind `voice-only-songs.md`, which holds the summary, the advice and what the father decided: first what Claude's own searches returned, then four reports. The reports were made on 2026-12-06 by four web researchers working side by side, one question each, with no review panel; Claude then opened three of the Khamsat listings and the DiffSinger tutorial itself and found them as reported.

How to read them:

- Every finding carries its source and one of three marks: **verified on the page** (the researcher opened the page and read it there), **reported by a secondary source** (a search summary or another page said so; the page itself was not opened) and **estimate or inference** (the researcher's own arithmetic or reasoning, not a source's statement).
- Prices, language lists and terms are a snapshot of 2026-12-06. Marketplace prices change by the hour, and a seller's listing can be gone tomorrow.
- Each report ends with what could not be verified. Read those before leaning on a finding.
- The reports are kept as the researchers wrote them, so they repeat each other in places and one of them, the first, opens with a guess about the $300 that the summary file corrects: that figure was Claude's estimate for the rented card, not for a singer.

## The first round: Claude's own searches

Before the four researchers, Claude searched the web itself on 2026-12-06 to size the idea. These are what those searches returned, with the pages they named. They are search summaries, not pages opened, except the last three items.

- **Suno has no voice-only mode that could be found.** Its exclusion control sits under Advanced Options in Custom mode ([its first release note](https://suno.com/release-notes/exclude-styles)). Third-party guides call it guidance, "not a guaranteed audio filter", and advise a clear description of one lead voice plus excluding choir, crowd, backing and stacked voices ([guide](https://jackrighteous.com/en-gb/blogs/guides-using-suno-ai-music-creation/stop-suno-adding-crowd-vocals-choirs-backing-voices)). Its stem tools split an existing song into the vocal and the backing ([stems](https://suno.com/blog/stem-separation-updates), [their first release](https://suno.com/release-notes/instrumental-and-vocal-stems)); a marketing page speaks of up to 12 stems ([page](https://suno.com/l/acapella-extractor)).
- **"Nasheed generators".** [AIMusic.so](https://aimusic.so/tag/Nasheed) is a catalogue of AI nasheed tracks, some called "acapella-inspired", not voice only. [Somio](https://somio.ai/acapella-generator/) makes solo vocals, group harmonies and choir arrangements from prompts or lyrics. [Atlabs](https://www.atlabs.ai/music/nasheed-video) makes videos for a nasheed one already has. None is built for a voice-only rule, and none is checked for Arabic.
- **Synthesizer V.** Dreamtonics' own list is English, Spanish, Japanese, Korean, Mandarin and Cantonese ([Dreamtonics](https://dreamtonics.com/?p=111), [Wikipedia](https://en.wikipedia.org/wiki/Synthesizer_V)).
- **SoulX-Singer** (open, 2026). Trained on over 42,000 hours; Mandarin, English and Cantonese; takes a score (MIDI) or a melody; Apache 2.0 ([paper](https://arxiv.org/abs/2602.07803v1)).
- **DiffSinger's first paper** used about 5.9 hours of one singer ([paper](https://arxiv.org/abs/2105.02446)).
- **ACE-Step 1.5** (an open song model). "50+ languages", strong in English, Chinese, Japanese, Korean, Spanish, German, French, Portuguese, Italian and Russian; its tutorial for training an add-on (a LoRA) asks for 16 GB of video memory, and each training song needs its audio and a lyrics file ([repository](https://github.com/ACE-Step/ACE-Step-1.5), [ComfyUI's notes](https://docs.comfy.org/tutorials/audio/ace-step/ace-step-v1-5), [the tutorial](https://raw.githubusercontent.com/ace-step/ACE-Step-1.5/HEAD/docs/en/LoRA_Training_Tutorial.md)).
- **ElevenLabs v3.** `[sings]` is listed among the experimental tags, working "some of the time" depending on the voice and the text ([ElevenLabs](https://elevenlabs.io/blog/v3-audiotags), [a guide](https://runware.ai/docs/models/elevenlabs-v3/guides/directing-with-audio-tags)).
- **Eleven Music.** Vocals in 59 languages, native-like in 11, of which English, Portuguese, Italian, Finnish and Greek were named; stems in the paid tiers ([page](https://elevenlabs.io/music-api)).
- **Arabic singing recordings to train on.** None open was found. [ArVoice](https://arxiv.org/pdf/2505.20506) is speech (83.5 hours, 11 voices). One vendor lists Arabic singing audio for sale ([Shaip](https://www.shaip.com/offerings/singing-audio-dataset/)).
- **Open song models that keep the voice on its own track.** SongGen has a dual-track mode ([paper](https://arxiv.org/html/2502.13128v2)), and YuE predicts the voice and the backing as separate tracks. Neither lists Arabic; YuE's languages (English, Mandarin, Cantonese, Japanese, Korean) are from Claude's memory.
- **Hobby Arabic voices for UTAU**, the older engine that pastes recorded syllables together: arSKEOULOID ([Ko-fi](https://ko-fi.com/s/3906c7b729)), Meta ZD ([page](https://www.alzhahir.com/music/utau)), a CV bank ([Bowlroll](https://bowlroll.net/file/365506)), each under its own terms.
- **Voice conversion for singing.** Seed-VC ([paper](https://arxiv.org/html/2411.09943v1)), YingMusic-SVC ([paper](https://arxiv.org/pdf/2512.04793)), R2-SVC ([paper](https://arxiv.org/html/2510.20677v1)). Nothing in them is about children's voices.
- **The Arabic add-on for OpenUtau**, read by a helper: MIT license, 5 commits, 1 star. It takes Arabic script with its vowel marks, Arabizi or SAMPA, and gives sounds named `ar/a`, `ar/ii`, `ar/uu`, `ar/kh`, `ar/gh`, `ar/sh`, `ar/ss`, `ar/zz`, `ar/th`, `ar/dh`, `ar/jh` and so on; the shadda is not mentioned; it is made for "Arabic voicebanks such as LUNAI"; a user can add `arabic-mapping.json` and `arabic-words.json` ([repository](https://github.com/dorayakito/OpenUtau.Plugin.Arabic)).
- **The LUNAI Project**, opened in the browser: 18 fan-made character voices for DiffSinger, "a non-commercial project for the community". Its terms of 2026-01-16: commercial use needs permission; "Songs created entirely by AI with our characters are prohibited"; "Porting to other engines (RVC, UTAU, etc.) or training AI is prohibited" ([singers](https://lunaiproject.github.io/singers), [terms](https://lunaiproject.github.io/termsofuse)).
- **This PC**, read from Windows: Intel Core Ultra 7 155H with 16 cores, 15.6 GB of memory, Intel Arc integrated graphics, no NVIDIA card, 252 GB free on C: and 380 GB on D:.

## 1. Where a singer can be hired, and at what price

**The question:** Where can a human singer be hired, per song or for a longer session, for voice-only Arabic children's chants, and what does it cost? Which rights does the buyer get, and what do the marketplaces say about building an AI voice from a hired voice?

### Summary

A human singer for voice-only Arabic chants is easy to find and cheap; the $300 figure is in the range of what paying the singer would plausibly cost (my estimate), not a platform price.

(a) Khamsat's singing category (خمسات / غناء) is the best fit. Several munshids there sell solo, music-free singing with melody composition, priced in USD at about $5 to $20 per minute, delivered in 1 to 3 days. One seller states all his work is music-free; one offers his own children as singers; one sells a child-like female voice. Fiverr has a few Arabic "kids nasheed without music" gigs ($10 to $35) and real-child singers (English/Spanish, not Arabic).

(b) Under one minute, voice only: about $5 to $10 without melody composition, about $5 to $25 with it, 1 to 3 days. Full productions with music run $50 to $100.

(c) ESTIMATE: two to three hours of plain unaccompanied phrases would plausibly cost about $50 to $200 from a Khamsat munshid by custom offer, and about $150 to $450 from an international session vocalist. No listing sells this as a product; it must be negotiated.

(d) No listing I opened mentions building an AI voice. Khamsat's terms give the buyer full ownership unless the listing says otherwise and are silent on AI training. Fiverr requires explicit permission to use anyone's vocal recordings. Voices.com and Voice123 handle AI voices as separate, consent-based, separately priced arrangements. I found no standard published fee. Ask the singer for written consent before ordering.

(e) Khamsat requires users to be 18 and forbids external voice or video meetings, so a child sings only through an adult seller and a live directed session is not allowed there. Fiverr allows ages 13 to 17 only through a parent-owned account.

Caveat: some sellers now deliver AI-generated singing; ask for a human recording and a sample first.

### Findings

1. **Khamsat listing: solo inshad with melody composition (a 'tafrida', one voice) costs $5 per minute, with 40 ratings.**
   Title 'إنشاد وتلحين أي شعر على شكل تفريدة بصوت احترافي لكل دقيقة'. Base $5.00 for one minute; add-ons: 2 minutes +$5 (1 day), 3 minutes +$10, 5 minutes +$15, 7 minutes +$20. Delivery 2 days; unlimited revisions stated; delivered as mp4. Seller can also write the words and lets the buyer pick the maqam. Rights not mentioned in the listing. Prices are in USD on the site (no conversion needed).
   Source: <https://khamsat.com/audio/singing/1695919> (verified on the page)
2. **Khamsat listing: a munshid and composer who states all his work is music-free charges $20 per four verses, 3 days.**
   'منشد وملحن للقصائد والزفات': 'اعمالي كلها خاليه من الموسيقى ، ومن يرغب بالاعمال الموسيقيه لا يتواصل معي'; 'كل اربع ابيات مقابل خدمة'. Price $20.00; adding backing vocals/choir +$100 (3 days). 21 ratings. He says he applies audio filters and can do human-voice arrangement, so plain dry voice must be requested. Rights not mentioned.
   Source: <https://khamsat.com/audio/singing/2845157> (verified on the page)
3. **Khamsat listing: a Syrian munshid offers children's nasheeds sung by his own children, from $5, delivery one week.**
   'تسجيل اناشيد اطفال (عندي اطفالي يؤدون باي مقام موسيقي)'; samples of his voice and his children's voices in the gallery; he composes in all maqamat and says his tajweed and letter articulation are very good. Base price $5.00 (title refers to short pieces/idents); 25 ratings; delivery one week. No add-on price list, no rights statement.
   Source: <https://khamsat.com/audio/singing/1092808> (verified on the page)
4. **Khamsat listing: a female singer sells songs and nasheeds explicitly without music, including a child-like voice, at $5 per 30 seconds, with melody composition +$15 per minute.**
   'أناشيد وأغاني بدون موسيقى': base $5.00 for 30 seconds of singing; add-ons: writing lyrics for one minute $15 (2 days), composing the melody for one minute $15 (1 day), adding 'آهات وأكبيلا' $25 (2 days). Lists 'أغاني للأطفال بصوت طفولي ومرح وصوت الأم وصوت الطفل والطفلة' and Fusha. Delivery 1 day. 0 ratings on this listing. The default description includes vocal 'ahat/acapella' backing, so a single plain voice must be specified. Rights not mentioned.
   Source: <https://khamsat.com/audio/singing/3871729> (verified on the page)
5. **The same Khamsat seller's main singing listing: $10 for one full minute, 19 ratings, 2 days; lyrics +$30, audio engineering +$20, music +$30.**
   'الغناء بصوت نسائي': 'أقدم في هذه الخدمة غناء لمدة دقيقة كاملة'; she can write, compose and sing; child and child-like voices listed. Price $10.00; add-ons each up to one minute: engineering $20, lyrics $30, music $30 (1 day each).
   Source: <https://khamsat.com/audio/singing/2797586> (verified on the page)
6. **Khamsat listing: children's songs sung by adult male and female voices, $10 for one minute, 3 days.**
   'غناء اغانى للاطفال بأصوات رجالى ونسائي': 10 years' experience, home studio; base $10.00 for one minute; 2 minutes +$10; 3 minutes +$20. 1 rating. The listing mentions musical styles and does not say voice-only, so that must be asked.
   Source: <https://khamsat.com/audio/singing/2136873> (verified on the page)
7. **Khamsat listing: full production of a children's nasheed with real children's voices, custom melody and music costs $50 for 3 minutes.**
   'انتاج اناشيد اطفال واغاني تربوية بصوت اطفال للقنوات': 'تسجيل بأصوات أطفال حقيقية (أعمار مختلفة)', custom composition ('تلحين مُخصص'), music arrangement, mix and master, WAV/MP3; says it suits educational apps. Price $50.00, delivery 3 days, 0 ratings. Music is part of the default offer; a voice-only version would have to be requested.
   Source: <https://khamsat.com/audio/producers-composers/3944861> (verified on the page)
8. **Khamsat listing priced by word count: sung or chanted recording at $50 per 100 words, $75 per 200, $100 per 300.**
   'الغناء والإنشاد وإلقاء القصائد والشعر بجودة استوديو احترافي': base $5.00 covers 5 words; 100 words $50 (1 day), 200 words $75 (2 days), 300 words $100 (3 days); Fusha and Egyptian; MP3. 1 rating. Useful as a benchmark for pricing a batch of supplied phrases.
   Source: <https://khamsat.com/audio/singing/1900285> (verified on the page)
9. **Fiverr gig: Arabic educational kids nasheed without music, $10 for up to 1 minute, commercial use included, 2-day delivery.**
   Packages: Basic $10 (up to 1 minute, 1 verse, 1 revision, 2 days), Standard $20 (up to 2 minutes with chorus), Premium $35 (up to 3 minutes, 3 days). 'Clean vocals with no music instruments', 'Commercial use rights included', lyrics written from scratch. Seller from Egypt, member since May 2026, no reviews shown. The description contains leftover text that looks pasted from a chat assistant, so whether the vocal is a human recording should be confirmed before ordering.
   Source: <https://www.fiverr.com/felfona/arabic-educational-kids-song-without-music> (verified on the page)
10. **Fiverr gig: a real little girl singer (through her older sister's account), $10 for a 2-minute song, English and Spanish only.**
   'Get the voice of a real little girl, instead of an adult acting as a child'; the older sister handles the service, recording and editing. Basic $10 (120 seconds), Standard $15 (210 seconds), Premium $25 (300 seconds); 3 to 4 days, 1-day delivery +$5; buyer provides lyrics and backing; FAQ says they can create lyrics and find a melody. 4.4 from 6 reviews; seller from Venezuela. Not Arabic.
   Source: (link left out: a child's own listing) (verified on the page)
11. **A completed Mostaql project for composing and singing a children's poem (with music) had a $100 budget and 5 days, and the winning bid said it would use AI voice technology.**
   Project 'تلحين وغناء قصيدة أطفال مع موسيقى': budget $100.00, duration 5 days, status completed, posted about 4 months before December 2026. The hired freelancer's bid: 'يمكنني تنفيذ الأنشودة المطلوبة باستخدام أحدث تقنيات الذكاء الاصطناعي الصوتي'. Another bidder also mentions AI tools. This shows both the price level on Mostaql and the risk of receiving AI-generated singing.
   Source: <https://mostaql.com/project/1262314> (verified on the page)
12. **On Khamsat the buyer owns all rights to delivered work unless the listing or the pre-order agreement says otherwise; the terms say nothing about AI voice training.**
   'يمتلك المشتري كامل الحقوق الملكية والفكرية وحقوق التأليف والنشر للخدمات التي استلمها من البائع في خمسات، ما لم يتم الإشارة إلى خلاف ذلك بوضوح في وصف الخدمة أو في الاتفاق قبل بدء التنفيذ.' The only AI mentions in the terms forbid sellers from uploading AI-generated work samples. None of the Khamsat listings opened carried a rights or AI clause.
   Source: <https://khamsat.com/terms> (verified on the page)
13. **Khamsat requires users to be at least 18, one person per account, forbids contact outside the site including voice or video meetings, and is unavailable in EU countries.**
   'يجب أن لا يقل عمر المستخدم عن 18 عاماً'; one user per account; prohibited: 'التواصل عبر تطبيقات المراسلة والبريد الإلكتروني والاجتماعات الصوتية أو المرئية عبر أي منصة خارجية'; 'خدمات خمسات غير متاحة في دول الاتحاد الأوروبي' plus a list of other countries. Seller commission is 20%; the buyer pays a processing fee shown at checkout. So a child sings only via an adult seller, and a live directed recording session cannot be run through Khamsat.
   Source: <https://khamsat.com/terms> (verified on the page)
14. **Fiverr allows minors aged 13 to 17 only through an account owned by a parent or legal guardian; under 13 is prohibited; voice-over work by minors is recognized.**
   'we do not allow minors under the age of 18 to create accounts or offer services unless the account is owned by a parent or legal guardian'; 'users under the age of 13 are strictly prohibited from using Fiverr'; the profile must state the service is provided by a minor under a parent-owned account; 'Certain services may require the participation of minors, such as voiceover work, acting'; parents and freelancers must follow local child labor laws.
   Source: <https://help.fiverr.com/hc/en-us/articles/37554848507665-Navigating-Fiverr-as-a-minor-How-to-stay-safe-and-compliant> (verified on the page)
15. **Fiverr's AI services guidelines require explicit permission or full rights for any vocal recordings used in a voice-AI service, and deletion of client voice files and any resulting voice model after the order.**
   'both clients and freelancers must have explicit permission and/or full rights and authorization to use any vocal recordings needed for the service'; 'Do not offer or request the use of a voice that you do not have the right to use'; 'Once an order is delivered and completed, all voice files provided by the client and any resulting voice model must be deleted.' This governs Fiverr's Voice Synthesis & AI services; it does not state a fee or a standard license for training on a hired singer's voice.
   Source: <https://help.fiverr.com/hc/en-us/articles/37333379620369-AI-services-guidelines> (verified on the page)
16. **Some Fiverr children's-song singers state in their gigs that their voice may not be used to train AI.**
   Search summary of two gigs by one soprano who sings kids' songs: both 'list restrictions against using their voices to train AI'. The gig pages themselves could not be opened (Fiverr showed a bot challenge), so the exact wording is unverified.
   Source: <https://fiverr.com/rinewolve/sing-your-nursery-rhymes-with-my-angelic-voice> (reported by a secondary source)
17. **Voices.com's terms assign delivered work to the client and treat AI voice models as a separate opt-in feature where the talent sets the price; the terms page shows 'Last Updated: July 13, 2023'.**
   'Talent transfers, assigns and conveys to Client, all right, title and interest, including all intellectual property rights, in and to such Work Product'. 'AI Voice Model' is defined as a custom voice model based on the Talent's voice characteristics; with the 'AI Voice Setting' Talent may 'set the pricing that would apply to Artificial Work Products'. Users must be 'of the legal age of majority'. I found no clause in the terms that names a standard AI-training fee. Source is from 2023.
   Source: <https://www.voices.com/company/terms-and-policies/terms-of-service> (verified on the page)
18. **Voices.com and Voice123 are listed as signers of the NAVA fAIr Voices pledge, which requires active consent and agreed compensation before a voice is used to train a synthetic voice model.**
   Listed as 'VOICE123 (Non-AI Casting Platform only)' and 'VOICES.COM (Non-AI Casting platform only)'. Pledge text: terms 'prohibit the unauthorized use of a person's data and sound files for the creation and/or training of Synthetic voice models'; users 'should be fairly compensated, according to a mutually agreed upon rate and rate structure'. No figure is given: the rate is negotiated.
   Source: <https://navavoices.org/fair-voices/> (verified on the page)
19. **Voice123 requires AI voice or TTS projects to be labeled as such in the title and no longer allows projects that are in perpetuity for all cases.**
   'clients creating AI Voice and TTS projects will: Need to clearly label in the title that the project is in relation to AI or TTS; Demonstrate that they are consistently hiring voice actors and paying for recordings'; 'projects that are in perpetuity for all cases will no longer be allowed'. The article is undated on the page as read (likely 2023).
   Source: <https://voice123.com/thebooth/tts-update-voice123/> (verified on the page)
20. **Price range for a short voice-only piece under one minute: about $5 to $10 without melody composition and about $5 to $25 with it, in 1 to 3 days.**
   Derived from the listings above: $5 per minute with composition (Khamsat 1695919); $5 per 30 seconds plus $15 for composing a minute (3871729); $10 per minute (2797586, 2136873); $20 per four verses (2845157); $10 for up to one minute with commercial use (Fiverr felfona). Delivery times listed: 1, 2 or 3 days, one at a week. These are list prices before platform buyer fees.
   Source: <https://khamsat.com/audio/singing> (estimate or inference)
21. **ESTIMATE: a two to three hour recording session of plain unaccompanied sung phrases would plausibly cost $50 to $200 from an Arabic-marketplace munshid and $150 to $450 from an international session vocalist.**
   No listing sells this; it is my inference. Arabic side: per-minute rates of $3.60 to $10 per finished minute (Khamsat 1695919: 7 minutes for $25; 2797586: $10 per minute) and $50 per 100 sung words (1900285) suggest a custom offer in the $50 to $200 range for a batch of short phrases. International side: a 2026 pricing guide quoted in search results gives $50 to $150 per hour for lead vocalists, and one AirGigs listing a $125 one-hour session; two to three hours gives $150 to $450. The guide pages were not opened.
   Source: <https://orphiq.com/resources/session-musician-rates> (estimate or inference)

### What could not be verified

- Fiverr's Terms of Service page and most Fiverr gig pages could not be opened (HTTP 403 or a bot challenge, which I did not bypass). Only two Fiverr gigs and two Fiverr help articles were read; the other Fiverr nasheed gigs found in search (vocals-only nasheed recording, composer-and-singer for Islamic songs) are unverified for price, turnaround and rights.
- No Upwork listing was examined, and no dedicated marketplace of nasheed artists was found within the time box.
- Khamsat seller profile pages require a login, so the search-reported listing of children's songs sung by girls or boys without music from $10 (khamsat.com/user/ayman_besher/services) could not be verified.
- None of the Khamsat listings state whether the delivered voice is dry (no reverb or effects) or whether the seller would accept use of the recordings to build a synthetic voice; both have to be asked before ordering. No listing anywhere mentioned AI voice training as a permitted use.
- No standard published extra fee or license price for AI training of a hired voice was found (a search for one in the GVAA rate guide returned nothing relevant); Voices.com, Voice123 and NAVA describe it as negotiated, consent-based compensation.
- The Voices.com terms page displays 'Last Updated: July 13, 2023'; whether newer AI terms or a separate client policy exist was not checked. The Voice123 TTS article's date was not visible.
- The session cost in (c) is my estimate from per-minute and per-hour list rates; no seller quoted a price for two to three hours of raw unaccompanied phrases.
- Whether the sellers' Fusha pronunciation and voweling are accurate enough for a reading curriculum could not be judged from the listings; samples were not listened to.
- Khamsat's buyer-side processing fee amount was not read (the terms say it is shown at checkout).

## 2. This PC, and rented graphics cards

**The question:** Can a singing voice of the DiffSinger kind be trained or run on the family's laptop (Intel Core Ultra 7 155H, 16 GB of memory, Intel Arc integrated graphics, no NVIDIA card)? What does renting a graphics card mean and cost today, and how long does one training take?

### Summary

Conclusion: training on his laptop is impractical; using a finished voice on his laptop is fine; renting a card is cheap (roughly $5 to $25 per full training run, ESTIMATE).

A "rented graphics card" is a computer in a data center with an NVIDIA card that you pay for by the hour (billed per second or minute), reached through a web browser or remote connection. You upload recordings, it trains, you download the model, you delete the machine and billing stops.

(1) Training on the laptop: impractical. The project's docs state no hardware minimum, but community guides require a CUDA (NVIDIA) GPU with about 6 GB of video memory. I found no report of DiffSinger training on Intel Arc or CPU. ESTIMATE: a job taking about a day on an RTX 3090 would take weeks on this CPU.

(2) Running a finished voice: practical. OpenUtau renders on CPU by default; one experimental CPU runtime rendered 31 s of audio in 22 s on a weaker laptop chip. And each chant is rendered once and saved as an audio file.

(3) Prices read 2026-12-06, 24 GB-class cards: RunPod RTX 4090 $0.34/h (community) or $0.89/h (secure), RTX 3090 $0.22/h; Vast.ai RTX 4090 median $0.47/h, RTX 3090 median $0.21/h; Lambda Quadro RTX 6000 $0.69/h, A10 $1.29/h; Thunder Compute A6000 $0.35/h. Colab: Pro $9.99/month (100 units), Pro+ $49.99/month (600 units), or $9.99 per 100 units with no subscription; an L4 uses about 1.71 units/h (about $0.17/h).

(4) Default recipe: 100,000 steps acoustic + 80,000 variance. One report: 25,000 steps in about 3.5 h on an RTX 3090, so about 25 GPU-hours per full run (ESTIMATE). 25 h x $0.34 = $8.50; five to ten runs = 125 to 250 h = $42 to $85 on RunPod community, up to about $220 on pricier tiers.

(5) Simplest: he opens one account (RunPod, or Google Colab) and pays about $10 to $25 by card; a developer does everything else.

### Findings

1. **The openvpi/DiffSinger documentation states no GPU, VRAM or CPU requirement; it only requires Python 3.10+ and recommends PyTorch 2.4.0 or later, and says training resumes automatically from the latest checkpoint.**
   GettingStarted.md: "DiffSinger requires Python 3.10 or later"; "We recommend using a stable release >= 2.4.0"; "the training resumes automatically from the latest checkpoint." No hardware figures given. BestPractices.md: training runs in 16-mixed precision by default; no hours or card models given.
   Source: <https://github.com/openvpi/DiffSinger/blob/main/docs/GettingStarted.md> (verified on the page)
2. **The project's default training length is 100,000 steps for the acoustic model and 80,000 steps for the variance model.**
   configs/acoustic.yaml: max_updates: 100000, max_batch_size 64, max_batch_frames 50000. configs/variance.yaml: max_updates: 80000, max_batch_size 48, max_batch_frames 80000.
   Source: <https://raw.githubusercontent.com/openvpi/DiffSinger/main/configs/acoustic.yaml> (verified on the page)
3. **Community training guides assume an NVIDIA (CUDA) GPU with about 6 GB of video memory or more; none mentions CPU or Intel GPU training.**
   Windows DiffTrainer guide lists "a GPU with cuda cores" and "at least 6 gb of vram" ("you might be able to get away with less"), author uses batch size 12, default 9; "the limit is 100000 steps"; author starts training "before bed or before going out somewhere". No date visible on the page.
   Source: <https://vipchansdiffguide.neocities.org/training> (verified on the page)
4. **A dated 2026 report gives a training speed on an RTX 3090: about 25,000 steps in about 3.5 hours, with a base recipe of acoustic 100k + variance 80k steps.**
   Post dated Jul 31, 2026: "fine-tuned the existing model for only 25k steps (about 3.5 hours)"; "It runs overnight on an RTX 3090"; "acoustic 100k + variance 80k step training". Dataset there was small (about 34 minutes plus pitch-shifted copies), so speed on a 1 to 3 hour dataset may differ.
   Source: <https://note.com/saldra/n/nea2d8ba749d1?hl=en> (verified on the page)
5. **An older (June 2023) guide for an earlier DiffSinger fork reported much slower training: about 1k steps per hour on a 12 GB NVIDIA GPU.**
   "it will take a long time to train here it trained something like 1k per hour with my 12g gpu"; batch size 7 on 12 GB. Published 20 Jun 2023; older code and unknown card model, so treat as an upper bound on slowness, not current speed.
   Source: <https://rentry.co/diffsingernomidi> (verified on the page)
6. **ESTIMATE: one full DiffSinger training run (acoustic 100k + variance 80k steps) takes roughly 25 GPU-hours on an RTX 3090-class card; plausible range 15 to 30 hours, less on an RTX 4090/5090.**
   Arithmetic from the RTX 3090 report: 25,000 steps / 3.5 h = about 7,100 steps/h. Acoustic 100,000 / 7,100 = about 14 h. Variance 80,000 / 7,100 = about 11 h (assumes the variance model trains at a similar steps/h, which no source confirmed). Total about 25 h. No source gave a measured end-to-end time for a 1 to 3 hour single-singer dataset.
   Source: <https://note.com/saldra/n/nea2d8ba749d1?hl=en> (estimate or inference)
7. **Training on the laptop (Core Ultra 7 155H, Intel Arc integrated graphics, 16 GB RAM) is impractical: not strictly impossible on CPU, but no source reports DiffSinger training on CPU or Intel Arc, and it would be many times slower.**
   The only general data point found: a PyTorch forum benchmark on a laptop Arc iGPU found Intel "xpu" about half as fast as a laptop NVIDIA RTX 3000 GPU and about six times faster than CPU, on a tiny model (search summary; page not opened). ESTIMATE: if the laptop CPU is 20 to 50 times slower than an RTX 3090, a 25-hour run becomes 3 to 7 weeks of continuous running; the integrated GPU also shares the 16 GB of system RAM and DiffSinger's training code has no documented Intel GPU path.
   Source: <https://discuss.pytorch.org/t/timings-for-intel-arc-graphics-xpu-vs-nvidia-rtx-3000-gpu-on-a-laptop/218200> (estimate or inference)
8. **Running a finished DiffSinger voice in OpenUtau works on CPU by default; DirectML is an optional speed-up aimed at discrete graphics cards.**
   OpenUtau wiki: "OpenUtau uses CPU to render by default." "If you use Windows and have a discrete graphics card, you can use DirectML to make rendering faster." "Diffsinger Rendering speedup is 50 times by default."
   Source: <https://github.com/stakira/OpenUtau/wiki/DiffSinger-support> (verified on the page)
9. **Reported CPU render times for DiffSinger are in the range of seconds, close to or faster than real time, so a 30-second chant should render in roughly a minute or less on this laptop (ESTIMATE; no report for this exact CPU).**
   An OpenUtau fork pull request (Nov 20, 2026): "at 600 frames / 20 steps the DML run is 0.38 s vs 4.04 s on CPU" (hardware not stated). An experimental CPU-only runtime reports it "renders 31.208 seconds of audio in a median 22.031 seconds" on an Intel Core i5-13420H, a weaker chip than the Core Ultra 7 155H; that project is experimental and not the standard OpenUtau path.
   Source: <https://github.com/Asmory/DiffSinger-ASM> (verified on the page)
10. **RunPod on-demand prices (read 2026-12-06): RTX 4090 $0.34/h community cloud, $0.89/h secure cloud; RTX 5090 $0.69 / $1.39; RTX 3090 $0.22 / $0.50; RTX A5000 $0.16 / $0.27; L4 $0.44 / $0.69.**
   Pricing page. The secure cloud figures are in the visible table; the community cloud figures were read from the page's structured data, so they are slightly less certain. Storage: container disk $0.10/GB/month; volume $0.10/GB/month running, $0.20/GB/month stopped; network volume $0.07/GB/month. Billed per second.
   Source: <https://www.runpod.io/pricing> (verified on the page)
11. **RunPod: minimum top-up is $10 by card, credits are prepaid and non-refundable, pods stop automatically at $0 balance, and a stopped pod still pays for its saved disk until deleted.**
   "you can start with as little as $10"; "Runpod credits are non-refundable and cannot be withdrawn once deposited"; "When your balance reaches $0, Runpod automatically stops all of your running Pods"; "You must have at least one hour's worth of credits for your selected configuration to deploy"; volume disk $0.20/GB/month while stopped. Prepaid cards "should deposit at least $100 per transaction".
   Source: <https://docs.runpod.io/accounts-billing/billing> (verified on the page)
12. **Vast.ai live marketplace prices (read 2026-12-06): RTX 4090 from $0.07/h, median $0.47/h; RTX 5090 from $0.37, median $0.67; RTX 3090 from $0.10, median $0.21; RTX A5000 from $0.21, median $0.25; L4 from $0.10, median $0.32; A10 from $0.23, median $0.24.**
   Vast.ai pricing page, 'Live GPU Prices', which says prices "reflect currently available offers and update hourly" and are set by individual hosts; per-second billing; interruptible instances are "50%+ cheaper" but can be reclaimed. The 'from' prices are the cheapest single offers, so the median is the realistic figure.
   Source: <https://vast.ai/pricing> (verified on the page)
13. **Vast.ai billing: per second while running; stopping an instance does not stop storage charges, only destroying it does; prepaid credit by card or crypto; instances stop automatically at zero balance.**
   "You are charged the base active rental cost for every second your instance is in the active/connected state." "Stopping an instance does not avoid storage costs." "Destroy instances you no longer need to avoid being charged for idle resources." At zero balance "Your instances are stopped automatically". No minimum deposit stated on the page.
   Source: <https://docs.vast.ai/documentation/reference/billing> (verified on the page)
14. **Lambda on-demand prices (read 2026-12-06): Quadro RTX 6000 (24 GB) $0.69/h, A10 (24 GB) $1.29/h, A6000 (48 GB) $1.09/h; no RTX 4090/5090 or L4 offered. Billed in one-minute increments until the instance is terminated; local disk is included; persistent filesystems are billed separately per GiB while they exist.**
   Pricing page table (single-GPU rows, plus applicable tax). Billing docs: metered in "one-minute increments"; billing ends "the moment you terminate the instance"; instances are billed "regardless if they're actively being used"; filesystems: "There is no minimum storage period". Lambda has no pause: you terminate, so the model must be downloaded or kept on a paid filesystem first.
   Source: <https://lambda.com/pricing> (verified on the page)
15. **Fourth provider, Thunder Compute (read 2026-12-06): RTX A6000 (48 GB) $0.35/h, A100 80 GB $1.09/h; billed per minute while running; first 100 GB of disk included while running; has a browser web console.**
   Pricing page: A6000 $0.35, L40 $0.79, A100 80GB $1.09, H100 $3.20 per GPU-hour; instance disk $0.219/GB/month with the first 100 GB per GPU included; snapshots $0.05/GB/month; access by web console, CLI, VS Code extension, SSH. Minimum deposit not stated.
   Source: <https://www.thundercompute.com/pricing> (verified on the page)
16. **Google Colab paid plans (read from the page 2026-12-06): Pay As You Go $9.99 for 100 compute units or $49.99 for 500, no subscription; Colab Pro $9.99/month with 100 units; Colab Pro+ $49.99/month with 600 units and background execution up to 24 hours. Units expire after 90 days.**
   Signup page: "$9.99 for 100 Compute Units", "$49.99 for 500 Compute Units", "No subscription required. Only pay for what you use."; Pro "$9.99 per month", "100 compute units per month. Compute units expire after 90 days"; Pro+ "$49.99 per month", "totaling 600 compute units per month", "your actively running notebook will continue running for up to 24hrs, even if you close your browser." The page does not promise a specific GPU.
   Source: <https://colab.research.google.com/signup> (verified on the page)
17. **Colab compute-unit burn rates (third-party measurement, checked 2026-03-10): T4 about 1.19 units/h (about $0.12/h), L4 (22.5 GB) about 1.71 units/h (about $0.17/h), A100 40 GB about 5.40 units/h (about $0.54/h).**
   Blog table with 'last checked 2026-03-10'; notes rates fluctuate. So 100 units ($9.99) buys about 58 hours of L4 or about 84 hours of T4 (arithmetic: 100/1.71, 100/1.19).
   Source: <https://mccormickml.com/2024/04/23/colab-gpus-features-and-pricing/> (reported by a secondary source)
18. **A ready-made community Colab notebook for DiffSinger training exists, which is what makes Colab usable from a browser by a non-programmer.**
   Repository README links a "DiffSinger training notebook" with an 'Open In Colab' badge and lists accepted data formats (lab + wav, csv + wav, ds). The README gives no GPU, time or step guidance; I did not open the notebook itself.
   Source: <https://github.com/usamireko/DiffSinger4Colab> (verified on the page)
19. **ESTIMATE of rental cost for one full training run (about 25 GPU-hours): about $4 to $9 on the cheapest tiers and about $17 to $32 on the pricier ones.**
   25 h x $0.16 (RunPod A5000 community) = $4.00; x $0.22 (RunPod 3090 community) = $5.50; x $0.21 (Vast 3090 median) = $5.25; x $0.34 (RunPod 4090 community) = $8.50; x $0.47 (Vast 4090 median) = $11.75; x $0.69 (Lambda RTX 6000) = $17.25; x $0.89 (RunPod 4090 secure) = $22.25; x $1.29 (Lambda A10) = $32.25. Colab L4: 25 h x 1.71 = 43 units = about $4.30 if the L4 were as fast as a 3090; it is slower, so assume 40 to 50 h = 68 to 86 units = about $7 to $9 (speed ratio is my assumption). Add a few dollars a month for saved storage (e.g. 50 GB x $0.07 = $3.50/month on RunPod).
   Source: <https://www.runpod.io/pricing> (estimate or inference)
20. **ESTIMATE of rental cost for a realistic project of five to ten full runs (125 to 250 GPU-hours): about $28 to $85 on RunPod community cloud, about $59 to $118 at Vast.ai's RTX 4090 median, about $86 to $172 on Lambda's cheapest card, about $111 to $223 on RunPod secure cloud RTX 4090.**
   125 h and 250 h x $0.22 = $27.50 to $55; x $0.34 = $42.50 to $85; x $0.47 = $58.75 to $117.50; x $0.69 = $86.25 to $172.50; x $0.89 = $111.25 to $222.50. In practice several of the runs are short tests stopped early, so the real total is likely toward the low end. Either way it is tens of dollars, not hundreds, at the cheaper tiers.
   Source: <https://vast.ai/pricing> (estimate or inference)
21. **Simplest split of work: the father only has to create the account and pay; everything technical can be done by a developer. Colab is the most beginner-friendly (browser only, Google account, no machine to remember to delete); RunPod is the simplest if a developer is doing the work ($10 minimum top-up, hard stop at $0 balance).**
   Inference from the pages above: Colab runs entirely in the browser with a community notebook and Pay As You Go needs no subscription, but sessions are time-limited (Pro+ background execution up to 24 hours), so a 25 to 50 hour training must be restarted a few times (DiffSinger resumes from its last checkpoint). RunPod is prepaid and "automatically stops all of your running Pods" at $0, so the worst case loss is the amount deposited. On all providers the one thing to remember is to delete (not just stop) the machine and its storage when finished.
   Source: <https://docs.runpod.io/pods/pricing> (estimate or inference)

### What could not be verified

- No source gave a measured end-to-end training time for a 1 to 3 hour single-singer DiffSinger dataset on an RTX 4090/5090; the 25 GPU-hour figure is extrapolated from one RTX 3090 report (25k steps in 3.5 h) and assumes the variance model trains at a similar speed.
- No GitHub issue or community report was found of anyone training DiffSinger on CPU only or on Intel Arc (PyTorch xpu / IPEX / DirectML); the 'weeks' figure for the laptop is my estimate, not a measured number. The PyTorch forum benchmark for Arc iGPU was read only from a search summary, not opened.
- No render-time report was found for OpenUtau DiffSinger on a Core Ultra 7 155H specifically, nor whether DirectML on Intel Arc integrated graphics speeds it up; the two timing data points are from unstated hardware and from an experimental runtime on an i5-13420H.
- RunPod community cloud prices were read from the pricing page's embedded data rather than the visible table; the visible table showed the secure cloud prices.
- Vast.ai minimum deposit was not stated on its billing page (commonly cited as $5, not verified). Vast.ai's 'from' prices may be interruptible or low-reliability hosts; the per-GPU detail page for the RTX 4090 did not load.
- Lambda's accepted payment methods and any minimum top-up were not stated on the pages read. Thunder Compute's minimum deposit was not stated.
- Colab's official page does not say which GPU a paid user gets or the session length limit on Colab Pro; the compute-unit rates per GPU come from a third-party blog last checked in March 2026, and Google's cancellation terms for the monthly plans were not read.
- The community Colab training notebook itself was not opened, so whether it is current with the 2026 DiffSinger code, and how many units a run uses there, is unverified.
- All prices are a snapshot of 2026-12-06 and exclude tax; marketplace prices (Vast.ai) change hourly.

## 3. What building an Arabic singing voice takes

**The question:** What does it really take to build a custom singing voice for a new language (Arabic) with the open-source DiffSinger: how much singing, how skilled a singer, the labeling, a child-like sound, the licenses, the hardware?

### Summary

Building an Arabic DiffSinger voice is possible but is a real project, not a download. The sources support these points:

- Data: the current community tutorial says a model "can already sound decent with just 2 full-length songs (5 minutes)" and that people settle on 15, 30 or 60 minutes of unaccompanied singing. Research datasets are about 6 hours. No official minimum exists.
- Singer: must really sing, but need not be perfectly in tune; pitch is read from the audio (RMVPE, SOME), not from a score. The model copies what it hears, so an off-key or narrow-range singer gives an off-key or narrow-range voice (my inference, supported by one 2026 case).
- Speech instead of singing: one maker trained on 34 minutes of fixed-pitch recordings; the usable range was under an octave and the result was described as a pitch-shifted speaking voice.
- Labeling is the main cost: about 30 minutes of hand work per minute of audio. Auto-aligners (SOFA, LabelMakr) are reported to help for English and Japanese; I found no Arabic aligner model.
- Arabic: a small MIT-licensed OpenUtau plugin maps Arabic text to "ar/..." phonemes, tied to the LUNAI project's inventory. I found no Arabic dictionary in openvpi itself and no downloadable Arabic base model.
- Hardware: training tools require NVIDIA CUDA. An Intel-graphics laptop cannot train; a Colab notebook or rented GPU is the route. One report: overnight on an RTX 3090.
- Licenses: DiffSinger code is Apache 2.0; all openvpi pretrained vocoders are CC BY-NC-SA 4.0 (non-commercial), so a commercial product needs its own vocoder (my reading; not legal advice).
- Child-like sound: a "gender" (formant/key-shift) control exists; I found no evidence on how convincing it is, and no voice trained on a real child.

### Findings

1. **The DiffSinger code (openvpi fork) is Apache 2.0 licensed, and it forbids generating someone's voice without consent.**
   README: "This forked DiffSinger repository is licensed under the Apache 2.0 License." It also prohibits using the repo "to generate someone's voice without his/her consent". README lists RMVPE for pitch extraction, NSF-HiFiGAN and pc-ddsp for waveform reconstruction, 44.1 kHz output.
   Source: <https://github.com/openvpi/DiffSinger> (verified on the page)
2. **All three openvpi pretrained vocoders (2022 NSF-HiFiGAN v1, 2024.02 fine-tune, 2025.02 PC-NSF-HiFiGAN) are CC BY-NC-SA 4.0, trained on about 72 to 93 hours of singing.**
   Releases page: "Pretrained models are released under the Attribution-NonCommercial-ShareAlike 4.0 International license." The Feb 2025 PC-NSF-HiFiGAN release "is still licensed under CC BY-NC-SA 4.0". Training data: ~93 h (v1), ~72 h (2024.02), ~79 h (2025.02). The repo's own code license shows as AGPL-3.0.
   Source: <https://github.com/openvpi/vocoders/releases> (verified on the page)
3. **The vocoder NOTICE forbids selling the vocoder or charging for redistribution, requires attribution and a change notice on fine-tunes; it does not say anything explicit about commercial use of generated audio.**
   NOTICE (mirror of the openvpi notice): weights provided by the OpenVPI Team under CC BY-NC-SA 4.0; you may not sell the vocoder or charge redistribution fees; include license and notice; if fine-tuned, leave a notice of changes. No clause on audio output.
   Source: <https://huggingface.co/choihkk/nsf-hifigan/blob/main/NOTICE.txt> (reported by a secondary source)
4. **For a commercial product, the acoustic and variance models trained on one's own recordings are one's own, but the openvpi vocoder (non-commercial, share-alike) would have to be replaced by a vocoder trained from scratch on data one has rights to, or permission obtained.**
   Inference from the NC license above plus the Apache 2.0 code license. No source found that states this outright or that rules on generated audio; a fine-tune of the NC vocoder would remain NC by the share-alike term. Not legal advice.
   Source: <https://github.com/openvpi/vocoders/releases> (estimate or inference)
5. **Community guidance on data amount: 5 minutes can already work; typical targets are 15, 30 or 60 minutes of singing.**
   PixPrucer's "SVS Singing Voice Database - Tutorial" (linked from the OpenUtau wiki; "Last updated: 04.09.2026"): "Little data is needed and the model can already sound decent with just 2 full-length songs (5 minutes)!" and "You can settle with different amounts of singing: 15 minutes, 30 or 60".
   Source: <https://docs.google.com/document/d/1uMsepxbdUW65PfIWL1pt2OM6ZKa5ybTTJOpZ733Ht6s/mobilebasic> (verified on the page)
6. **Research-scale DiffSinger datasets are much larger: about 6 hours from one professional singer.**
   Search summary of the DiffSinger paper and a 2021 survey: PopCS is "117 Chinese pop songs (total ~5.89 hours with lyrics)" from one female vocalist; survey table lists DiffSinger at 6 hours. Older sources (2021). A commission service page asks for "at least 30 minutes of singing voice sample". These pages were not opened by me.
   Source: <https://arxiv.org/pdf/2105.02446> (reported by a secondary source)
7. **The singer does not have to hit the written notes; recordings should not be autotuned. Reverb and noise matter more.**
   Same tutorial: "Don't worry about going off the pitch too much." "Please don't autotune/Melodyne your recordings either." "record in a mute environment if you can"; export "mono 44.1kHz 16 bit"; remove songs "too difficult for you to sing".
   Source: <https://docs.google.com/document/d/1uMsepxbdUW65PfIWL1pt2OM6ZKa5ybTTJOpZ733Ht6s/mobilebasic> (verified on the page)
8. **Pitch is extracted automatically from the audio; RMVPE is the recommended extractor, and SOME turns singing into note (MIDI) labels, so no score has to be matched.**
   BestPractices: RMVPE is "the recommended pitch extractor of this repository"; parselmouth "runs fast on CPU"; harvest "very accurate" but slowest. SOME README: "can convert singing voice to MIDI sequence", can "produce non-integer MIDI values", 9x real time on an i5 CPU; MIT license; a next-generation extractor (GAME) is announced there.
   Source: <https://github.com/openvpi/DiffSinger/blob/main/docs/BestPractices.md> (verified on the page)
9. **SOME (note extraction) details and license.**
   "SOME is licensed under the MIT License"; needs transcriptions.csv with "name, ph_seq, ph_dur and ph_num"; claims "good results with only 3 hours of training data" for training SOME itself; "The next-generation midi extractor is released!"
   Source: <https://github.com/openvpi/SOME> (verified on the page)
10. **A voice trained from non-singing, fixed-pitch recordings (34 minutes) sang only within about G2 to A#3 and turned raspy above; the maker describes the extended result as a cleanly pitch-shifted speaking voice, lacking real singing technique. The model reproduces the range and manner of its data.**
   Saldra, note.com, dated Jul 31, 2026: UTAU continuous recordings at C3 and F3, about 34 minutes; SOFA alignment; voice "raspy and thin" above C4; widening DSP pitch-shift augmentation to ±12 "had almost no effect"; neural pitch shifting with PC-NSF-HiFiGAN up to +8 semitones helped but gives a "cleanly pitch-shifted speaking voice".
   Source: <https://note.com/saldra/n/nea2d8ba749d1?hl=en> (verified on the page)
11. **An untrained or off-key singer will yield a voice with the same pitch habits and range, because the pitch (variance) model learns from the singer's own extracted pitch; read speech alone would give a spoken-sounding, narrow-range voice. Speech could at most supplement singing for timbre.**
   Inference from the Saldra case and from how DiffSinger variance models are trained on the dataset's own pitch curves. No source found that tests mixing hours of read speech with singing; the main tutorial covers singing only.
   Source: <https://note.com/saldra/n/nea2d8ba749d1?hl=en> (estimate or inference)
12. **Hand labeling costs about 30 minutes per minute of audio; auto-labeling helps mainly for English and Japanese.**
   Tutorial: "a minute of audio takes on average 30 minutes to label by hand." Labelmakr "can really speed up the process" for English and Japanese. Tools listed: vLabeler, Wavesurfer, Labelmakr, SOFA. At that rate 15 minutes of Arabic singing is roughly 7 to 8 hours of labeling if done fully by hand (my arithmetic).
   Source: <https://docs.google.com/document/d/1uMsepxbdUW65PfIWL1pt2OM6ZKa5ybTTJOpZ733Ht6s/mobilebasic> (verified on the page)
13. **The labeling tool chain named by the projects: AudioSlicer, MinLabel, MFA-based forced alignment, SlurCutter (openvpi), SOFA and LabelMakr (community), vLabeler for manual correction.**
   MakeDiffSinger README: "acoustic-forced-alignment: make dataset from scratch with MFA"; "variance-temp-solution: temporary solution to extend acoustic datasets into variance datasets"; BSD-3-Clause. OpenUtau wiki: "You can use vLabeler to make labels", automated alternatives SOFA and LabelMakr (a GUI for SOFA); "you'll need a GPU to train them."
   Source: <https://github.com/stakira/OpenUtau/wiki/Voicebank-development> (verified on the page)
14. **SOFA is a singing-specific forced aligner (MIT). Its default dictionary is Mandarin; other-language models are shared by users in its discussions; a custom dictionary or g2p can be supplied, and it can be trained with fully labeled, weakly labeled and unlabeled data. No Arabic model is mentioned.**
   "SOFA (Singing-Oriented Forced Aligner) is a forced alignment tool designed specifically for singing voice." "You can find the trained models in the pretrained model sharing category of the discussion section". Data folders full_label / weak_label / no_label. License: MIT. No minimum labeled amount stated.
   Source: <https://github.com/qiuqiao/SOFA> (verified on the page)
15. **DiffSinger supports multilingual, multi-speaker training and fine-tuning from a pretrained checkpoint, with per-language dictionaries and language tags; new phonemes or speakers are handled by ignoring the old embeddings.**
   BestPractices: each language has its own dictionary and tag (ISO 639 codes recommended); `merged_phoneme_groups`; "Merging phonemes does not mean that they are exactly the same for the dictionary." Fine-tuning via `finetune_enabled`, `finetune_ckpt_path`, `finetune_ignored_params`. The page gives no data-amount, hardware or training-time recommendation.
   Source: <https://github.com/openvpi/DiffSinger/blob/main/docs/BestPractices.md> (verified on the page)
16. **A publicly documented, licensed multilingual acoustic base model that includes Arabic was not found. A community base exists but without stated languages or license.**
   DiffSinger4Colab README lists no base models by name, language or license; it only credits "haru0l" for "the base pretrain with embeds". No Arabic mentioned. The openvpi README does not offer acoustic base checkpoints. That a base reduces the data needed is plausible from the fine-tuning mechanism but I found no source quantifying it for DiffSinger voicebanks.
   Source: <https://github.com/usamireko/DiffSinger4Colab> (verified on the page)
17. **OpenUtau.Plugin.Arabic is a tiny MIT-licensed phonemizer (1 star, 5 commits) that maps Arabic script with tashkeel, Arabizi or SAMPA to "ar/..." phoneme tokens. Its "official DiffSinger Arabic phoneme set" is tied to the LUNAI project's inventory, not to an openvpi dictionary.**
   README: "Native DiffSinger phonemizer for Arabic (العربية) designed for Arabic voicebanks." "Direct mapping to the official DiffSinger Arabic phoneme set"; "natively supported by Arabic voicebanks such as LUNAI"; "Developed by xiao ft. UAR (UTAU Arabic Resources)." "Released under the MIT License." Example tokens: ar/a, ar/ii, ar/uu, ar/kh, ar/gh, ar/sh, ar/ss, ar/zz, ar/th, ar/dh, ar/jh. The full inventory is not listed.
   Source: <https://github.com/dorayakito/OpenUtau.Plugin.Arabic> (verified on the page)
18. **UAR is "Arabic UTAU Resources", a volunteer library of Arabic reclists, a phoneme guide (Arabizi-based), dictionaries and phonemizers for the older UTAU sample-based engine. It has no open-source license: all rights reserved, with commercial and religious use needing permission.**
   Site: phoneme guide "encoded in a system based on the Arabic Chat Alphabet (Arabizi)"; repository includes "dictionaries, phonemizers, usage guides, and tutorials"; reclists ArabiCVC+, ArabiC+V, VCCVAraby on GitHub. Terms: personal unmonetized use permitted; commercial or monetized use requires permission and attribution; violent, political or religious use requires permission; unauthorized generative AI use prohibited; "All rights reserved." The page does not mention DiffSinger.
   Source: <https://utau3arabiyyah-en.carrd.co/> (verified on the page)
19. **LUNAI Project is a non-commercial group releasing DiffSinger voices (mostly Russian and others) and its own OpenUtau fork; its voices may not be used to train AI or commercially without permission. So its models cannot serve as a base for this purpose.**
   Site: "High-quality, ethical AI voice models for DiffSinger. We are a non-commercial project for the community." Terms (last updated January 16, 2026): "Commercial Use? Requires our permission." "Reusing voices? Porting to other engines (RVC, UTAU, etc.) or training AI is prohibited." A Dec 24, 2025 news item mentions "support for new languages". I could not confirm an Arabic singer on the site (one singer profile page returned 404).
   Source: <https://lunaiproject.github.io/termsofuse> (verified on the page)
20. **The "gender" control at synthesis time comes from pitch-shift augmentation during training (a formant/key-shift embedding); by default it spans ±5 semitones.**
   ConfigurationSchemas: `augmentation_args.random_pitch_shifting` range default `[-5.0, 5.0]` "Range of the random pitch shifting (in semitones)"; this value "calibrates the `gender` parameter at inference and ONNX export time." The DiffSinger wiki lists "Gender and Velocity" as parameters of many voicebanks (search summary).
   Source: <https://github.com/openvpi/DiffSinger/blob/main/docs/ConfigurationSchemas.md> (verified on the page)
21. **Making an adult-trained voice sound like a child with the gender control plus a higher key is likely to sound like a formant-shifted adult rather than a real child; a child's own recordings would be the direct route.**
   Inference. No user reports on convincingness and no DiffSinger voice trained on a real child were found in my searches. The Saldra case shows DSP shifting beyond the trained range gives "metallic artifacts" or "robotic-sounding high notes".
   Source: <https://note.com/saldra/n/nea2d8ba749d1?hl=en> (estimate or inference)
22. **Training needs an NVIDIA (CUDA) GPU; the common local trainer does not support CPU-only, Intel or AMD graphics. A Colab notebook exists for people without one.**
   DiffTrainer README: requires CUDA Toolkit, "compatible versions: 11.8, 12.1, 12.4, 12.6, 12.8, 12.9"; PyTorch "(>=2.4, <=2.8, CUDA enabled)"; Windows and Linux supported, Mac experimental. OpenUtau wiki: "you'll need a GPU to train them" and links DiffSinger4Colab. No VRAM figure given.
   Source: <https://github.com/agentasteriski/DiffTrainer> (verified on the page)
23. **One reported training run: acoustic 100k steps plus variance 80k steps overnight on an RTX 3090; a 25k-step fine-tune took about 3.5 hours. The project default is 100,000 steps.**
   Saldra (Jul 31, 2026): acoustic 100k + variance 80k steps, RTX 3090, overnight; fine-tune 25k steps about 3.5 hours. ConfigurationSchemas: `max_updates` default `100000`, "Stop training after this number of steps." A single data point; times on a rented or Colab GPU will differ.
   Source: <https://note.com/saldra/n/nea2d8ba749d1?hl=en> (verified on the page)

### What could not be verified

- No official openvpi statement of a minimum or recommended amount of singing data was found; the 5/15/30/60-minute figures come from one community tutorial, the 6-hour figure from 2021 research.
- A UtaForum thread reported (via search summary only) claims such as 'around 10 minutes' working and little gain past 2 hours; the page returned an error and could not be read, so these are unverified.
- Whether a public multilingual DiffSinger acoustic base model exists with a clear license, which languages it covers, and how much it reduces the data needed: not found. Such bases appear to circulate in community Discord servers, which I could not read.
- The full Arabic phoneme inventory used by the Arabic OpenUtau plugin, and what makes it 'official': not listed in the README. No Arabic dictionary was found in openvpi's own repositories (I did not open the dictionaries folder).
- Whether any Arabic DiffSinger voicebank is actually downloadable (from LUNAI or elsewhere): not confirmed.
- No Arabic SOFA or other singing-aligner model was found; whether Montreal Forced Aligner's Arabic speech model works acceptably on singing was not checked.
- How much manual correction is needed per hour of audio AFTER automatic alignment: no figure found, only the 30-minutes-per-minute figure for fully manual labeling.
- No source was found that tests mixing many hours of read speech with a small amount of singing in DiffSinger, or training on speech alone other than the one fixed-pitch case.
- No DiffSinger voice trained on a real child's voice was found, and no user reports on how child-like the gender/key-shift controls can make an adult voice.
- The vocoder NOTICE does not address commercial use of generated audio; whether audio made with the CC BY-NC-SA vocoder may be used in a paid product is a legal question I could not resolve from sources.
- The license of community vocoder-training code (e.g. openvpi SingingVocoders) and how much data a from-scratch commercial-use vocoder needs were not checked; the openvpi ones used 72 to 93 hours.
- GPU memory needed, Colab training time, and rented-GPU cost for one voice: no figures found beyond the single RTX 3090 report.
- The parts of the main tutorial on dictionaries and data setup are marked as pending rewrite, so current dictionary guidance for a new language is incomplete.

## 4. Whether a ready tool already exists

**The question:** Is there already any tool, hosted service or open model that produces one plain, dry, unaccompanied singing voice singing given voweled Arabic lyrics to a simple melody, ideally child-like, without anyone recording hours of singing?

### Summary

No turnkey shortcut exists. As of early December 2026 I found no tool, hosted service or open model that takes voweled Arabic lyrics plus a melody and returns one plain, dry, solo singing voice, child-like or not.

What the sources show:
- Note-level synthesizers: none lists Arabic. ACE Studio 2.0 has eight languages and Vocaloid 6 three. The only Arabic resource is a volunteer UTAU library of recording lists. I did not reach official pages for CeVIO, VoiSona, Cantor or Emvoice.
- Zero-shot research models: Vevo2 and YingMusic-Singer-Plus are documented for Chinese and English only.
- Hosted music generators: Eleven Music, Lyria 3.5 and Mureka are song models with no note-level melody control. None names Arabic and none promises a single dry voice.
- Singing voice conversion (Seed-VC, RVC) only changes the timbre of a guide vocal, so someone still has to sing. Adult-to-child conversion is a documented weak spot.

Closest partial paths, ranked:
1. A human sings the guide. Record a child directly, or record a competent adult and optionally convert the timbre with Seed-VC or RVC. This is the only route where the Arabic is correct by construction. Voice conversion is optional, and the conversion step needs an NVIDIA GPU, local or rented (my estimate).
2. Eleven Music with "a cappella" in the prompt and your own lyrics. It is a cheap experiment on a paid plan, but expect no melody control, unverified Arabic, and possible harmonies or reverb.
3. Vevo2 text-to-singing with a MIDI-rendered melody and a short timbre sample. This is the only design that needs no singer, but Arabic is outside its documented languages, the paper's license is non-commercial, and it needs a GPU (estimate). It is an experiment, not a plan.
4. ACE Studio with Arabic approximated through Spanish or Italian phonemes. This is my inference, and it cannot produce ع ح ق ص ض ط ظ, so it is unfit for teaching pronunciation.

The human-singer route remains the realistic one.

### Findings

1. **ACE Studio 2.0 (note-level singing synthesizer) does not support Arabic.**
   The 2.0.0 changelog (December 2025) lists eight singing languages: "English, Chinese, Japanese, Korean, Spanish, Italian, French, and Portuguese." The current singing-languages doc page only says each singer is multilingual depending on model version and does not mention Arabic.
   Source: <https://docs.acestudio.ai/changelog/ace-studio-2.0/2025-12-v2.0.0> (verified on the page)
2. **Vocaloid 6 does not list Arabic.**
   The official specs page is reported as listing "Multilingual singing Japanese, English, Chinese" for the bundled voicebanks. This comes from a search summary; I did not open the page.
   Source: <https://www.vocaloid.com/en/vocaloid6/specs/> (reported by a secondary source)
3. **The only Arabic-specific singing-synth resource found is a volunteer UTAU library of recording lists and a phoneme guide, not a ready AI voice, and its terms restrict the intended use.**
   Arabic UTAU Resources (sections dated 18-3-2026) offers reclists (ArabiCVC+, ArabiC+V, VCCVAraby), a phoneme guide and seven named community voices. Personal unmonetized use is allowed; commercial or monetized use requires permission; religious publications require permission. DiffSinger is not mentioned. The reclists are concatenative, so using them means recording your own voicebank.
   Source: <https://utau3arabiyyah-en.carrd.co/> (verified on the page)
4. **Vevo2 (Amphion, 2025) can do text-to-singing without anyone singing: lyrics text plus a MIDI melody rendered as piano audio plus a timbre reference. It is evaluated only in English and Chinese.**
   Paper: "we render MIDI into piano waveform and use it as the prosodic source"; "All evaluations are conducted using target text in both English and Chinese languages." Training data are Emilia (101K hours of speech) and about 7K hours of singing separated from internet songs. Arabic is not mentioned. The arXiv listing shows a CC BY-NC-SA 4.0 license.
   Source: <https://arxiv.org/html/2508.16332v3> (verified on the page)
5. **The Vevo2 code README lists text-to-singing, humming-to-singing, instrument-to-singing and melody control, but states no language list, license or hardware requirement.**
   Tasks listed: "Zero-shot Text-to-Speech (TTS), Text-to-Singing, and Singing Voice Synthesis (SVS)", "Humming-to-Singing and Instrument-to-Singing", singing style conversion and editing. Speech-to-singing is not listed as a separate task. Setup is a conda environment with Python 3.10.
   Source: <https://github.com/open-mmlab/Amphion/blob/main/models/svc/vevo2/README.md> (verified on the page)
6. **Vevo2 is unlikely to pronounce Arabic correctly, because its speech training set has no Arabic.**
   From my own knowledge, not read during this research: the Emilia dataset covers English, Chinese, German, French, Japanese and Korean. The paper itself names only the dataset, not its languages.
   Source: <https://arxiv.org/html/2508.16332v3> (estimate or inference)
7. **YingMusic-Singer-Plus (open, 2026) rewrites the lyrics of a guide singing clip in a chosen timbre, but only in Chinese and English, and it still needs a sung guide.**
   README: "Unified IPA tokenizer for both Chinese and English". Inputs are a melody-providing singing clip, the lyrics and an optional timbre reference: "All audio fed to the model must be pure vocal tracks (no accompaniment)." Code and weights are CC BY 4.0 (the VAE is under the Stability AI Community License). A hosted Hugging Face Space exists.
   Source: <https://github.com/ASLP-lab/YingMusic-Singer> (verified on the page)
8. **Eleven Music (hosted, with an API) can be prompted toward vocals only but is a music model: no note-level melody control, Arabic not named, and no guarantee of one dry voice.**
   Best-practices doc: use "a cappella" before the vocal description, for example "a cappella female vocals". The model "supports multilingual lyric generation". Audio Reference (about 30 seconds) "matches its feel, groove, and palette without copying the notes." The capabilities doc names "English, Spanish, German, Japanese and more", calls the product cleared for "nearly all commercial uses" with usage varying by plan, limits the API to paid plans and tracks to 3 seconds to 5 minutes, and gives the model ID music_v2_5. Child voices are not mentioned.
   Source: <https://elevenlabs.io/docs/overview/capabilities/music/best-practices.md> (verified on the page)
9. **Eleven Music is said to sing in 59 languages, but Arabic was not among the named ones in what I saw.**
   A search summary of an ElevenLabs Music API page says vocals are supported in 59 languages with native-like quality in 11, naming English, Portuguese, Italian, Finnish and Greek. The page itself returned 404 when I tried to open it.
   Source: <https://elevenlabs.io/docs/overview/capabilities/music.md> (reported by a secondary source)
10. **Google Lyria 3.5 / Lyria 3 clip (Gemini API) accepts custom lyrics but offers no melody input, and the docs do not address a cappella output or list Arabic.**
   Docs: the model "generates lyrics in the language of your prompt"; custom lyrics go in with [Verse] and [Chorus] tags; control is by text prompt (genre, instruments, BPM, key, structure); model IDs are lyria-3-clip-preview (30-second clips) and lyria-3.5; all audio carries a SynthID watermark. There is no note or reference-audio melody input and no mention of child voices.
   Source: <https://aistudio.google.com/docs/music-generation.md.txt> (verified on the page)
11. **Mureka has a 'Vocals' generation type, but it generates a vocal track for an existing song or uploaded audio, not a standalone solo voice from a score. Arabic is not in the language lists found.**
   fal.ai endpoint doc: generate_type is the "Type of musical or vocal track to generate"; it "Generates vocal or instrumental tracks for an existing song or uploaded audio"; lyrics up to 5,000 characters; vocal_gender female or male only; "$0.09 per track". Third-party language lists (not opened) give English, Chinese, Japanese, Korean, French, Spanish, Portuguese, German, Italian and, in one, Russian.
   Source: <https://fal.ai/models/mureka/v8/generate/track/llms.txt> (verified on the page)
12. **MiniMax Music lists a cappella as a capability, but its quality is strongest in English and Chinese and it remains a song generator.**
   Search summary: the Music 2.0 announcement says the model supports "male-female duets, a cappella, and more"; a Music 2.5 listing says vocal quality is strongest in English and Chinese and that non-Latin scripts may be less consistent. I did not open these pages.
   Source: <https://www.minimax.io/news/minimax-music-20> (reported by a secondary source)
13. **Seed-VC does zero-shot singing voice conversion from a 1 to 30 second reference, so a guide vocal can be given another timbre, but someone must still sing the guide and the project is no longer maintained.**
   README: "zero-shot singing voice conversion" with a 44.1 kHz singing model; reference speech of 1 to 30 seconds; fine-tuning from "minimum 1 utterance per speaker" in about 100 steps (about 2 minutes on a T4 GPU); --semi-tone-shift for pitch; GPL-3.0; the repository was archived on Nov 21, 2025. A GPU is strongly recommended for real-time use; CPU-only inference and language coverage are not stated.
   Source: <https://github.com/Plachtaa/seed-vc> (verified on the page)
14. **Making an adult's voice sound like a child's by conversion is a known weak spot.**
   A EUSIPCO 2023 paper (older source) is summarized as saying few adult-to-child studies exist, the main difficulty is the child's higher formant frequencies, and the converted speech still needed extra spectral correction. I did not open the paper.
   Source: <https://eurasip.org/Proceedings/Eusipco/Eusipco2023/pdfs/0000271.pdf> (reported by a secondary source)
15. **No product marketed specifically for vocals-only (no-music) nasheed generation was found.**
   A search for vocals-only nasheed generators returned a Suno collection page with prompts such as "Islamic Nasheed, A Cappella, Male Vocals" and SEO aggregator sites (musichero.ai, musci.io and similar) that show a cappella prompts but no dedicated voice-only setting.
   Source: <https://suno.com/music-library/collections/nasheed> (reported by a secondary source)
16. **No Arabic singing-synthesis model was found in 2025-2026 open research; the Arabic work is speech only.**
   Search results returned Arabic text-to-speech work only: Habibi (Jan 2026, unified-dialect open TTS), a QCRI paper on a roughly 4,000-hour TTS dataset (Mar 2026) and ArVoice (May 2025, 83.52 hours, 11 voices, research use). No singing model or Arabic singing corpus appeared. I did not open these papers.
   Source: <https://arxiv.org/html/2601.13802v2> (reported by a secondary source)

### What could not be verified

- Whether Eleven Music, Lyria 3.5 or MiniMax Music actually produce one dry unaccompanied voice with correct voweled Arabic when prompted 'a cappella'. No doc promises it and I ran no generation tests.
- The full Eleven Music language list and per-plan music terms and prices: the Music API page returned 404 and the docs name only 'English, Spanish, German, Japanese and more'.
- CeVIO, VoiSona, Cantor and Emvoice language lists were not read from official pages. Nothing found suggested Arabic, but this is unverified.
- The Vocaloid 6 language list comes from a search summary; the specs page was not opened.
- Vevo2 on Arabic text is untested in any source. The Hugging Face model card could not be opened (connection reset twice), so the weights' license and hardware needs are unverified; the non-commercial license noted is the paper's arXiv license.
- Whether Seed-VC or RVC inference is usable on a CPU-only Intel laptop. The Seed-VC README only says a GPU is strongly recommended for real-time use.
- RVC itself was not researched from a primary page. Its current maintenance state, license and the audio needed for a child voice model are unverified.
- No source was found of anyone combining an Arabic voice with singing voice conversion to make sung Arabic, or measuring how well that works.
- Not checked within the time box: singing modes of CosyVoice, Fish Audio, IndexTTS, TCSinger 2, DiffRhythm, OpenAI audio models, Udio and Stable Audio; and any Gulf, Egyptian, Turkish, Malaysian or Indonesian Arabic singing product. Two generic searches surfaced none of the latter.
- MiniMax Music's official language list and whether its a cappella mode exists in the current API were not read from an official page.
- Mureka's official language list and commercial terms were not read from Mureka's own documentation.
