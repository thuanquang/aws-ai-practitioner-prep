import type { InterviewLessonSet } from '../../interview/lesson-types';

/**
 * Pronunciation gap lessons for the French track's trial weeks. They sit beside Lawless French and
 * TV5MONDE Première classe and add what those leave out: contrasts with English and Vietnamese.
 * Standard metropolitan French. IPA uses /ʁ/ for r and ‿ for liaison. Every French word or phrase in
 * italics has a play button in the app, so listening steps say which ones to play.
 */
export const soundLessons: InterviewLessonSet = {
  'fr-sounds-vowels': {
    minutes: 40,
    problem: `Picture a video call with a new French colleague who asks where you live. You say *J'habite rue Pasteur* "I live on Pasteur Street", but *rue* "street" comes out as *roue* "wheel", because your tongue slid back to the vowel English uses in "true". A minute later *tu* "you" comes out as *tout* "all", and your colleague has to guess from context. English has no vowel between those two, so your ear doesn't yet hear a difference that French uses to tell hundreds of words apart.`,
    sections: [
      {
        title: 'Three vowels English does not have',
        body: `So why does *rue* keep turning into *roue*? In English, the tongue and the lips travel together. Front vowels, like /iː/ in "see", have spread lips. Back vowels, like /uː/ in "food", have rounded lips. So your mouth assumes that front means spread and back means rounded.

French breaks that link. A **rounded vowel** is one said with the lips pushed forward into a small circle. A **front rounded vowel** has the tongue forward, as for /i/, and the lips rounded, as for /u/. English has none. French has three, and each one is a front vowel you already know, with rounded lips added:

| Start from | Keep the tongue still and round the lips | French example |
|---|---|---|
| /i/, as in *si* "if" | /y/ | *tu* /ty/ "you" |
| /e/, as in *été* "summer" | /ø/ | *deux* /dø/ "two" |
| /ɛ/, as in *mère* "mother" | /œ/ | *heure* /œʁ/ "hour" |

Here's the trick for /y/, and it works the same way for the other two. Say a long /i/, as in "see". Keep the sound going. Now push your lips forward into a tight circle, as if you were about to whistle, but don't let your tongue move. The tip of your tongue stays pressed behind your lower front teeth. What comes out is /y/. If it turns into /u/, your tongue slid back, so start again from /i/ and watch your mouth in a mirror. To hear the target, play *tu* with its button.

This contrast separates very common words: *tu* and *tout*, *vu* "seen" and *vous* "you" in its formal or plural sense, *rue* and *roue*. The spelling helps you here. The letter *u* on its own is /y/, and the two letters *ou* together are /u/.

French /u/ is close to the vowel of "food", with tighter lips and no glide at the end. In fact, no French vowel glides. English "day" slides from /e/ toward /ɪ/, but *café* /ka.fe/ ends on a steady /e/.

**Vietnamese note:** Don't reach for Vietnamese *ư* to make French *u*. *Ư*, as in *thư* "letter", is said with the tongue high but pulled back toward the middle of the mouth, and with the lips spread. French /y/ needs the opposite on both counts: tongue forward, lips rounded. Vietnamese *u*, as in *thu* "autumn", is a good match, but for French *ou* /u/, not for French *u*.`,
      },
      {
        title: 'The unstable e, and é versus è',
        body: `One vowel behaves differently from all the others. A plain *e*, with no accent, at the end of a syllable is usually the **e instable**, the "unstable e". Its IPA symbol is /ə/, the same as the English schwa. The French sound has slightly rounded lips, though, so it sits close to the vowel of *deux*. You hear it in small words like *le* /lə/ "the", *de* /də/ "of", *je* /ʒə/ "I" and *ce* /sə/ "this", and in the first syllable of *petit* /pə.ti/ "small".

Why "unstable"? Because it often disappears. In everyday speech *petit* is often just [pti], and *samedi* "Saturday" has lost its middle e: /sam.di/. So when does it stay? A simple rule covers most cases: keep it when dropping it would jam three consonants together. *Vendredi* /vɑ̃.dʁə.di/ "Friday" keeps its e, because without it you would need d, r and d in a row.

Outside small words like *le* and *de*, a plain *e* at the very end of a word is silent: *rue* /ʁy/, *heure* /œʁ/, *porte* /pɔʁt/ "door".

For many Paris speakers, the e of *de* and the eu of *deux* are very close, so don't lose sleep over that pair. In real speech, *de* is short and often almost swallowed, while *deux* keeps a clear, tight /ø/.

Accents on *e* tell you which e you're dealing with. The letter *é*, with an acute accent, is /e/: lips spread, jaw nearly closed, as in *été* /e.te/ and *café* /ka.fe/. The letters *è* and *ê* are /ɛ/: the jaw drops a little, as in *mère* /mɛʁ/, *très* /tʁɛ/ "very" and *fête* /fɛt/ "party". English "bed" has a vowel close to French /ɛ/.

Some spellings without accents also give these sounds, and you'll meet them on day one. A final *-ez*, the final *-er* of verbs and most longer words, and the word *et* "and" are all /e/: *parler* /paʁ.le/ "to speak", *vous parlez* /vu paʁ.le/ "you speak". The letters *ai* are usually /ɛ/: *lait* /lɛ/ "milk", *mais* /mɛ/ "but". The one very common exception is *j'ai* /ʒe/ "I have".

One case breaks the pattern in the table: before a /z/ sound, *eu* and *o* stay tight, as in *chose* /ʃoz/ "thing" and the ending *-euse* /øz/.

**Vietnamese note:** The French /y/ is one steady sound. Vietnamese borrowed the French word *bus* as *buýt*, which splits it into two sounds, a glide and then i. If your *tu* has a slide in it, you are saying that *uy*. Hold the vowel for three seconds: nothing should move.

Speakers vary on /e/ against /ɛ/ at the end of a word, so this is the least urgent contrast here. /y/ against /u/ is the most urgent.`,
      },
      {
        title: 'Reading vowels from spelling',
        body: `French spelling looks chaotic, but its vowel spellings are more regular than English ones. Learn this table and you can read most new words aloud on the first try.

| Spelling | Sound | Examples |
|---|---|---|
| *u* | /y/ | *tu* /ty/, *rue* /ʁy/, *lune* /lyn/ "moon" |
| *ou* | /u/ | *tout* /tu/, *vous* /vu/, *roue* /ʁu/ |
| *eu*, *œu* ending a spoken syllable | /ø/ | *deux* /dø/, *peu* /pø/ "little", *jeudi* /ʒø.di/ "Thursday" |
| *eu*, *œu* before a consonant sound in the same syllable | /œ/ | *heure* /œʁ/, *peur* /pœʁ/ "fear", *sœur* /sœʁ/ "sister" |
| *é*; final *-ez*; final *-er* of verbs; *et* | /e/ | *été* /e.te/, *parler* /paʁ.le/, *et* /e/ |
| *è*, *ê*, *ai* | /ɛ/ | *mère* /mɛʁ/, *fête* /fɛt/, *lait* /lɛ/ |
| *au*, *eau*, *ô*; *o* ending the spoken word | /o/ | *beau* /bo/ "beautiful", *hôtel* /o.tɛl/, *vélo* /ve.lo/ "bike" |
| *o* before a consonant sound in the same syllable | /ɔ/ | *porte* /pɔʁt/, *école* /e.kɔl/ "school" |
| *oi* | /wa/ | *moi* /mwa/ "me", *trois* /tʁwa/ "three" |

French syllables like to start with a consonant. That's why the d of *jeudi* begins the second syllable and leaves *eu* at the end of the first, so it is /ø/.

Three habits make the table work:

- An accent on *u* never changes its sound. *Sûr* "sure" is /syʁ/, just like *sur* "on", and *où* "where" is /u/, just like *ou* "or".
- *ou*, *eu* and *oi* are single sounds. Never read *ou* as o followed by u.
- The table covers the letters you hear. Final consonants and a final *e* are usually silent, so *dos* "back" ends on /o/ and *porte* ends on /t/. The lesson on silent letters explains when.

The table gives the usual value, and a few words break it. Play any new word before you drill it.

**Vietnamese note:** Here Vietnamese gives you a head start that English doesn't. Vietnamese *ê* and *e* are very close to French /e/ and /ɛ/: compare *bế* "to carry a child in your arms" with *bé* "small", and ignore the tone. Vietnamese *ô* and *o* match French /o/ and /ɔ/ in the same way: *cố* "to try hard" against *có* "to have". And Vietnamese *ơ*, as in *mơ* "to dream", is a reasonable starting point for the e of *le*: say *ơ*, then round your lips a little and bring the sound slightly forward.`,
      },
    ],
    example: {
      title: 'Drill: four minimal pairs, said aloud and tested by ear',
      steps: [
        `Write the four pairs on paper in two columns: *tu*, *vu*, *rue*, *deux* on the left, and *tout*, *vous*, *roue*, *de* on the right. Next to each word, write its IPA from this lesson: /ty/, /vy/, /ʁy/, /dø/ and /tu/, /vu/, /ʁu/, /də/. The r of *rue* and *roue* has its own lesson.`,
        `Warm up the /y/ trick. Say /i/ for three seconds, then round your lips into a tight circle without moving your tongue. Do it five times. Then slide between /y/ and /u/ on one breath: only your tongue should move, forward and back, while your lips stay rounded.`,
        `Read each pair aloud three times, left word then right word, and record yourself on your phone. Keep every vowel steady, with no glide at the end.`,
        `Listen to the models: play each of the eight words with its button in step 1, then your recording right after. Note any pair where your two words sound the same.`,
        `Test your ear with real voices, because your own recording only tests what you already say. Open the **Ear test**, choose "u or ou" and do one round of 12.`,
      ],
      result: `Your pairs pass when the two words differ only in where your tongue is, with your lips equally rounded in both. *Tu*, *vu* and *rue* should sound bright, close to /i/. *Tout*, *vous* and *roue* should sound darker, from deeper in the mouth. If your *tu* sounded like *tout*, your tongue slid back as your lips rounded, so go back to the /i/ warm-up. *Deux* and *de* will sound close when said alone, and that's fine.

On the ear test, 10 of 12 is a pass. Fewer means your ear is still learning the contrast, which is normal in your first week: do one more round tomorrow.`,
    },
    misconception: {
      claim: `French accents mark the stressed syllable, the way a stress mark does in a dictionary.`,
      correction: `French accents never mark stress. On *e*, they mark the sound: *é* is /e/, and *è* and *ê* are /ɛ/. Elsewhere they often mark history or tell two words apart. The circumflex in *fête* "party" and *forêt* "forest" marks an s that disappeared from French; English kept it in "feast" and "forest". The accent on *où* "where" only separates it from *ou* "or", and both are /u/. Stress in French doesn't belong to single words at all. It falls on the last syllable of a group of words, as the rhythm lesson explains.`,
    },
    recap: [
      `French has three front rounded vowels, /y/, /ø/ and /œ/: say /i/, /e/ or /ɛ/ and round your lips without moving your tongue.`,
      `The letter *u* is /y/ and *ou* is /u/, and that one contrast separates *tu* from *tout* and *rue* from *roue*.`,
      `The unstable e /ə/ of *le* and *petit* often drops in speech, and a plain final *e* in longer words is silent.`,
      `*é*, final *-ez*, the *-er* of verbs, and *et* give /e/, while *è*, *ê* and *ai* give /ɛ/. French vowels never glide.`,
    ],
    checks: [
      {
        kind: 'quick',
        question: `Which vowel do *tu*, *vu* and *rue* share, and how do you make it starting from a vowel you already have?`,
        answer: `They share /y/, the French *u*. Start from /i/ as in "see", keep your tongue exactly where it is with the tip behind your lower front teeth, and round your lips into a tight circle. If your tongue slides back, you get /u/ instead.`,
      },
      {
        kind: 'scenario',
        question: `You record yourself reading *Tu as vu la rue ?* "Did you see the street?" On playback, *tu*, *vu* and *rue* sound like *tout*, *vous* and *roue*. What went wrong, and what do you practice?`,
        answer: `All three /y/ vowels came out as /u/. Your lips rounded, but your tongue pulled back to where English puts the vowel of "food". Practice the slide from /i/ to /y/ with the tongue held still, then the slide from /y/ to /u/ where only the tongue moves. Play each word with its button and re-record until the two sets sound different.`,
      },
      {
        kind: 'transfer',
        question: `Your Anki deck shows four new words: *fleur* "flower", *bleu* "blue", *mot* "word" and *loup* "wolf". Using only the spelling table, predict each vowel sound and how you would check it.`,
        answer: `*Fleur* is /flœʁ/: *eu* before a consonant sound in the same syllable gives /œ/. *Bleu* is /blø/: nothing follows the *eu*, so it is /ø/. *Mot* is /mo/: the t is silent, so *o* ends the spoken word and is /o/. *Loup* is /lu/: *ou* is /u/ and the final p is silent. Play each one before you trust your guess: *fleur*, *bleu*, *mot*, *loup*.`,
      },
    ],
    sources: [
      { title: 'French phonology (Wikipedia)', url: 'https://en.wikipedia.org/wiki/French_phonology' },
      { title: 'OU vs U: minimal pairs (Lawless French)', url: 'https://www.lawlessfrench.com/pronunciation/ou-vs-u/' },
      { title: 'Vietnamese phonology (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Vietnamese_phonology' },
    ],
  },

  'fr-sounds-nasals': {
    minutes: 40,
    problem: `Picture your first French self-introduction on a video call. You say *Bonjour, je suis vietnamien* or *je suis vietnamienne* "I'm Vietnamese", and you close every n with your tongue, the way English closes the n in "bonfire". Your listener understands you, but those extra n sounds mark you as a beginner more than any grammar slip. Worse, in pairs like *vietnamien* and *vietnamienne*, hearing an n or not hearing one is exactly how French tells masculine from feminine.`,
    sections: [
      {
        title: 'A vowel that goes through your nose',
        body: `In English, a vowel before n picks up a little nasal color, but the consonant always follows. Your tongue closes for the n of "can" or the ng of "song". French goes one step further and drops the consonant.

A **nasal vowel** is a vowel said with air flowing out through your nose and your mouth at the same time, with no consonant after it. The n or m in the spelling is not a sound. It's a signal that the vowel in front of it is nasal.

What sends air through your nose? The **soft palate** is the soft back part of the roof of your mouth. When it rises, it seals off your nose, and air leaves only through your mouth. When it relaxes and drops, air flows through both. So a nasal vowel is a vowel with the soft palate down and the tongue touching nothing.

Standard French uses three nasal vowels:

| Sound | Main spellings | Mouth shape | Examples |
|---|---|---|---|
| /ɑ̃/ | *an, am, en, em* | jaw open, lips relaxed | *an* /ɑ̃/ "year", *enfant* /ɑ̃.fɑ̃/ "child", *temps* /tɑ̃/ "time" |
| /ɔ̃/ | *on, om* | lips tightly rounded and pushed forward | *bon* /bɔ̃/ "good", *nom* /nɔ̃/ "name", *onze* /ɔ̃z/ "eleven" |
| /ɛ̃/ | *in, im, ain, ein, un, um, yn, ym* | lips spread, jaw fairly open | *vin* /vɛ̃/ "wine", *pain* /pɛ̃/ "bread", *plein* /plɛ̃/ "full" |

There used to be a fourth one, /œ̃/, a rounded vowel heard in *un* "a, one" and *lundi* "Monday". Many speakers in France, especially in Paris and the north, now say it as /ɛ̃/, so *un* rhymes with *vin*. Speakers in Belgium and Quebec usually keep it, and dictionaries still write /œ̃/. Both are correct.

How can you tell you've got a nasal vowel? Try the pinch test. Say a long /a/ and pinch your nose shut: nothing changes, because no air was going through it. Now say *an* /ɑ̃/ and pinch: the sound turns muffled, because part of it was leaving through your nose.

Then check the end. Hold the end of *bon* and notice your tongue. If the tip touched the ridge behind your top teeth, you said an n. If the back of your tongue rose against the soft palate, you said "ng". In a French nasal vowel, the tongue touches nothing, and the vowel simply stops. To hear the three, play *an*, *bon* and *vin*.

**Vietnamese note:** Vietnamese spelling will pull you the wrong way here. Vietnamese *-n* and *-ng* are real final consonants. In *bông* "cotton, flower", the back of your tongue closes against the soft palate at the end, and your lips often close too. French *bon* /bɔ̃/ must not sound like *bông*. Your mouth stays open, your tongue stays low, and the sound ends as a vowel.`,
      },
      {
        title: 'When n and m are a signal, and when they are consonants',
        body: `So how do you know whether an n or m is a nasal signal or a real consonant? One rule covers most words, and it works on spelling. A vowel plus *n* or *m* is nasal when the *n* or *m* ends the word or is followed by a consonant letter other than *n* or *m*. Otherwise the vowel stays oral and the *n* or *m* is pronounced. An **oral vowel** is an ordinary vowel, with air leaving only through the mouth.

Here is the rule at work:

- The *n* or *m* ends the word: *bon* /bɔ̃/, *vin* /vɛ̃/, *nom* /nɔ̃/. Nasal.
- A consonant follows: *enfant* /ɑ̃.fɑ̃/, *chambre* /ʃɑ̃bʁ/ "bedroom", *simple* /sɛ̃pl/. Nasal.
- A vowel letter follows: *une* /yn/, *ami* /a.mi/ "friend", *fine* /fin/ "thin" (feminine). Oral, and you pronounce the n or m.
- A second *n* or *m* follows: *bonne* /bɔn/, *homme* /ɔm/ "man", *année* /a.ne/ "year". Oral.

Notice that the silent final *e* in *une* and *bonne* still counts as a vowel letter. The rule reads the spelling, not the sound.

Before *b* and *p*, French usually writes *m* instead of *n*: *chambre*, *simple*, *nombre* /nɔ̃bʁ/ "number". It's the same nasal vowel with a different letter.

Three exceptions are worth knowing now:

1. The ending *-ien* is /jɛ̃/, not /jɑ̃/: *bien* /bjɛ̃/ "well", *italien* /i.ta.ljɛ̃/ "Italian".
2. Most words that start with *enn-* or *emm-* keep the nasal before the double letter: *ennui* /ɑ̃.nɥi/ "boredom", *emmener* /ɑ̃m.ne/ "to take someone along".
3. When the subject is plural, the verb ending *-ent* is silent, not nasal: *ils parlent* /il paʁl/ "they speak". The same letters in a noun or an adverb are nasal: *le vent* /lə vɑ̃/ "the wind", *souvent* /su.vɑ̃/ "often". The next lesson covers silent endings.`,
      },
      {
        title: 'Masculine and feminine: the n comes back',
        body: `Here's why this rule pays off right away. Many adjectives and nouns end in a nasal vowel in the masculine and add *-e* or *-ne* in the feminine. **Denasalization** is what happens then: the vowel stops being nasal, and a real n is pronounced after it. Often the vowel itself changes too.

| Masculine | Feminine | What changes |
|---|---|---|
| *bon* /bɔ̃/ "good" | *bonne* /bɔn/ | /ɔ̃/ → /ɔn/ |
| *américain* /a.me.ʁi.kɛ̃/ | *américaine* /a.me.ʁi.kɛn/ | /ɛ̃/ → /ɛn/ |
| *italien* /i.ta.ljɛ̃/ | *italienne* /i.ta.ljɛn/ | /ɛ̃/ → /ɛn/ |
| *vietnamien* /vjɛt.na.mjɛ̃/ | *vietnamienne* /vjɛt.na.mjɛn/ | /ɛ̃/ → /ɛn/ |
| *voisin* /vwa.zɛ̃/ "neighbor" | *voisine* /vwa.zin/ | /ɛ̃/ → /in/ |
| *un* /œ̃/ or /ɛ̃/ "a, one" | *une* /yn/ | /œ̃/ → /yn/ |

So when you hear a nasal vowel at the end, think masculine. When you hear a clear n with an oral vowel before it, think feminine. English carries that kind of information in words like "he" and "she". In French it often lives in one sound at the end of an adjective.

That's also why the extra n from the problem matters. If you add an n to *bon*, it starts to sound like *bonne*, and *vietnamien* starts to sound like *vietnamienne*. A clean nasal vowel is not only more French. It sends the right grammar.`,
      },
    ],
    example: {
      title: 'Drill: vent, vont, vin and lent, long, lin',
      steps: [
        `Write the two sets with their glosses and IPA: *vent* /vɑ̃/ "wind", *vont* /vɔ̃/ "(they) go", *vin* /vɛ̃/ "wine"; *lent* /lɑ̃/ "slow", *long* /lɔ̃/ "long", *lin* /lɛ̃/ "linen". Cross out every letter after the vowel sound. None of them is pronounced.`,
        `Find the three mouth shapes in a mirror, using the table: jaw open for /ɑ̃/, lips tight and pushed forward for /ɔ̃/, lips spread for /ɛ̃/. Say each vowel alone for two seconds and do the pinch test on each. All three should turn muffled when you pinch.`,
        `Say *vent, vont, vin*, then *lent, long, lin*, three times each. Hold the end of every word for a moment to check that your tongue touches nothing. Record yourself.`,
        `Listen to the models: play *vent*, *vont*, *vin*, *lent*, *long* and *lin*, and compare your recording word by word.`,
        `Test your ear with real voices: open the **Ear test**, choose "an, on or in" and do one round of 12.`,
      ],
      result: `You pass when the three words in each set differ only by their vowel, and none of them ends in an n or an ng.

The pair learners confuse most is /ɑ̃/ and /ɔ̃/, as in *vent* and *vont*. In Paris these two are close, and the difference is mostly in the lips: open for *vent*, tight and pushed forward for *vont*. If your *vin* sounded like English "van", your tongue closed at the end, so hold the vowel and let it fade instead. One bonus: *vingt* /vɛ̃/ "twenty" sounds exactly like *vin*, and context tells them apart.`,
    },
    misconception: {
      claim: `A nasal vowel is a normal vowel followed by a soft n or ng.`,
      correction: `There is no consonant at all. The nasal sound is in the vowel itself, from its first moment to its last, and your tongue never touches the roof of your mouth. The vowel's quality often differs too: *fin* /fɛ̃/ "end" and *fine* /fin/ "thin" have different vowels, not just a different ending. To check yourself, hold the end of the word. If anything in your mouth closes, it isn't a French nasal vowel.`,
    },
    recap: [
      `A nasal vowel sends air through the nose and mouth together, with the soft palate lowered and no consonant after it.`,
      `Standard French uses /ɑ̃/ (*an*, *en*), /ɔ̃/ (*on*) and /ɛ̃/ (*in*, *ain*, *ein*, *un*), and most speakers in France say *un* with /ɛ̃/.`,
      `A vowel plus n or m is nasal when the n or m ends the word or comes before another consonant, but not before a vowel letter or a second n or m.`,
      `In the feminine, the nasal often disappears and a real n returns: *bon* and *bonne*, *italien* and *italienne*.`,
    ],
    checks: [
      {
        kind: 'quick',
        question: `Which of these words contain a nasal vowel: *bon*, *bonne*, *une*, *pain*? Give the reason for each.`,
        answer: `*Bon* /bɔ̃/ and *pain* /pɛ̃/ are nasal, because the n ends the word. *Bonne* /bɔn/ is oral, because the n is doubled. *Une* /yn/ is oral, because the n is followed by the vowel letter e, even though that e is silent.`,
      },
      {
        kind: 'scenario',
        question: `You record *lent, long, lin* and play it back. All three end with a clear "ng" and sound almost the same. What two things went wrong, and how do you fix them?`,
        answer: `First, your tongue closed at the end: its back rose to the soft palate and added a consonant. Hold the end of each word and keep your tongue low so the vowel just fades. Second, the three vowels lost their mouth shapes: open jaw for /ɑ̃/ in *lent*, tight forward lips for /ɔ̃/ in *long*, spread lips for /ɛ̃/ in *lin*. Practice each shape in a mirror with the pinch test, then play each word with its button and compare.`,
      },
      {
        kind: 'transfer',
        question: `Your Anki deck shows *combien* "how much" and *canadienne* "Canadian" (feminine). Without looking them up, predict which vowels are nasal and write the IPA.`,
        answer: `*Combien* is /kɔ̃.bjɛ̃/. In *com-* the m comes before the consonant b, so it is the nasal /ɔ̃/, and the ending *-ien* is /jɛ̃/. *Canadienne* is /ka.na.djɛn/ with no nasal vowel at all: the first n is followed by the vowel a, and the *nn* at the end is doubled, so you pronounce a real n.`,
      },
    ],
    sources: [
      { title: 'French nasal vowels (Lawless French)', url: 'https://www.lawlessfrench.com/pronunciation/nasal-vowels/' },
      { title: 'UN: the fourth nasal vowel (Lawless French)', url: 'https://www.lawlessfrench.com/pronunciation/un/' },
      { title: 'French phonology (Wikipedia)', url: 'https://en.wikipedia.org/wiki/French_phonology' },
    ],
  },

  'fr-sounds-r-silent': {
    minutes: 40,
    problem: `Your *Première classe* lesson shows *Ils parlent français* "They speak French", and you read it the way the letters suggest: an s on *ils*, a nasal vowel at the end of *parlent*, and an English r. Every one of those is wrong. In French, *ils parlent* sounds exactly like *il parle* "he speaks", /il paʁl/, and the r is made far back in your mouth, not with your tongue tip. Neither fact shows in the spelling, so you need a few rules for the letters you skip and a new place in your mouth for the r.`,
    sections: [
      {
        title: 'The French r is made at the back',
        body: `English r is made at the front. The tongue tip curls up or bunches, and the lips round a little. French r has nothing to do with the tongue tip.

The **uvula** is the small soft flap that hangs at the very back of the roof of your mouth, where you feel a gargle. A **uvular** sound is made with the back of the tongue raised toward the uvula. The French r is one: the back of your tongue leaves a narrow gap near the uvula, and air rubs through it with your voice on. Its IPA symbol is /ʁ/.

Here's a route that works for most people:

1. Say "aga" slowly. Feel where the back of your tongue touches the roof of your mouth for the g.
2. Say it again, but don't let the tongue quite touch. Air now rubs through the gap with your voice on. That's the voiced velar fricative, /ɣ/.
3. Move that same gap a little further back, toward where you would gargle. That's /ʁ/. If step 2 doesn't come, do a light gargle without water instead and keep it going while you say "a".
4. Keep the tip of your tongue resting behind your lower front teeth the whole time. If the tip moves, you're making an English r.

Keep it soft. In everyday speech the French r is a light scrape, and a loud, harsh gargle sounds like a cartoon of French. To hear the real thing, play *Paris* and *merci*.

Practice the r where it's easiest first, between vowels, then in harder places:

- Between vowels: *Paris* /pa.ʁi/, *arrive* /a.ʁiv/ "arrives"
- After a consonant: *très* /tʁɛ/ "very", *trois* /tʁwa/ "three"
- At the start: *rue* /ʁy/ "street", *rouge* /ʁuʒ/ "red"
- At the end: *bonjour* /bɔ̃.ʒuʁ/, *pour* /puʁ/ "for"

If your English drops the r in "park", watch out: French keeps an r before a consonant. *Merci* /mɛʁ.si/ "thank you" and *parler* /paʁ.le/ "to speak" both have a clear /ʁ/.

**Vietnamese note:** Your Vietnamese *g* and *gh*, as in *gà* "chicken" and *ghế* "chair", are usually described as exactly the sound in step 2, the voiced velar fricative /ɣ/. So you may be able to skip straight to step 3: say the *g* of *gà*, then slide it a little further back toward your throat. Don't start from Vietnamese *r*, though. In Northern speech it sounds like a z, as in *rồi* "already", and in many Southern accents it's made with the tongue tip. Neither is French /ʁ/.`,
      },
      {
        title: 'Final consonants: silent by default',
        body: `French spelling keeps letters that the spoken language lost centuries ago. The biggest group is consonants at the end of words. By default, a final consonant is silent: *petit* /pə.ti/ "small", *grand* /ɡʁɑ̃/ "big", *trop* /tʁo/ "too much", *nous* /nu/ "we", *prix* /pʁi/ "price", *nez* /ne/ "nose".

Four letters are the usual exceptions. **CaReFuL** is a memory aid built from them: a final *c*, *r*, *f* or *l* is often pronounced.

| Letter | Usually pronounced | Common exceptions |
|---|---|---|
| c | *avec* /a.vɛk/ "with", *parc* /paʁk/ "park" | *blanc* /blɑ̃/ "white", *tabac* /ta.ba/ "tobacco" |
| r | *bonjour* /bɔ̃.ʒuʁ/, *pour* /puʁ/, *mer* /mɛʁ/ "sea" | infinitives in *-er*, *monsieur* /mə.sjø/ |
| f | *neuf* /nœf/ "nine", *chef* /ʃɛf/ "boss" | *clef* /kle/ "key", also spelled *clé* |
| l | *il* /il/ "he", *mal* /mal/ "badly" | *gentil* /ʒɑ̃.ti/ "kind", *outil* /u.ti/ "tool" |

The biggest exception by far is a final *-er*. Every infinitive ending in *-er* ends in /e/ with a silent r: *parler* /paʁ.le/, *manger* /mɑ̃.ʒe/ "to eat". So do most longer nouns and adjectives in *-er* and *-ier*: *premier* /pʁə.mje/ "first", *dossier* /do.sje/ "folder", *papier* /pa.pje/ "paper". Short words keep the r: *mer*, *cher* /ʃɛʁ/ "dear", *fer* /fɛʁ/ "iron".

CaReFuL is a rule of thumb, not a law. A few other final consonants are pronounced, especially in numbers: *sept* /sɛt/ "seven", *huit* /ɥit/ "eight". So when a new word ends in a consonant, guess silent unless it's c, r, f or l, and then play it to check.`,
      },
      {
        title: 'Final e, plural s and the verb ending -ent',
        body: `Three silent endings carry grammar, so learning them pays twice.

**Final e.** A plain *e* at the end of a longer word is silent, but it has a job: it keeps the consonant before it alive. That's how you hear most feminine adjectives. *Petit* /pə.ti/ becomes *petite* /pə.tit/, *grand* /ɡʁɑ̃/ becomes *grande* /ɡʁɑ̃d/, and *vert* /vɛʁ/ "green" becomes *verte* /vɛʁt/. The silent t or d becomes the last sound you say.

**Plural s and x.** The plural ending is silent. *Ordinateur* and *ordinateurs* "computer, computers" both sound /ɔʁ.di.na.tœʁ/, and *bureaux* "offices" sounds like *bureau*. So where do you hear the plural? Mostly on the small word in front: *le* /lə/ and *la* /la/ both become *les* /le/.

**The verb ending -ent.** When the subject is plural, *ils*, *elles* or a plural noun, the verb ending *-ent* is completely silent: *ils parlent* /il paʁl/, *ils mangent* /il mɑ̃ʒ/. That's why *il parle* and *ils parlent* sound the same. You hear the difference only when the verb starts with a vowel sound. Then the s of *ils* is pronounced as /z/ and joins the verb: *il arrive* /i.la.ʁiv/ "he arrives" against *ils arrivent* /il.z‿a.ʁiv/ "they arrive".

That /z/ has a name. **Liaison** is pronouncing a normally silent final consonant because the next word starts with a vowel sound. The rhythm lesson covers it in full.

Remember that *-ent* is silent only as this verb ending. In *le vent* /lə vɑ̃/ "the wind" and *souvent* /su.vɑ̃/ "often", it's a nasal vowel.`,
      },
      {
        title: 'H is always silent, but comes in two kinds',
        body: `The letter *h* is never pronounced in French: *hôtel* /o.tɛl/, *homme* /ɔm/ "man". But it behaves in two different ways, and the difference decides what happens to the word in front.

An **h muet**, "mute h", acts as if the word started with a vowel. So *le* shortens to *l'*, *je* shortens to *j'*, and a silent final consonant links in liaison: *l'homme* /lɔm/ "the man", *j'habite* /ʒa.bit/ "I live", *les hommes* /le.z‿ɔm/ "the men". Most words with h are like this.

An **h aspiré**, "aspirated h", is just as silent, but it acts as if the word started with a consonant. Nothing shortens and nothing links: *le héros* /lə e.ʁo/ "the hero", *les haricots* /le a.ʁi.ko/ "the beans". Saying *les haricots* with a z is a classic mistake that French speakers notice at once.

You can't tell the two kinds apart from spelling, so learn h aspiré words one by one as you meet them. Most dictionaries mark them with a small symbol in front of the word.`,
      },
    ],
    example: {
      title: 'Drill: cross out the silent letters',
      steps: [
        `Copy these two sentences by hand, leaving a little space between the letters: *Mes trois petits chats dorment souvent sur le lit.* "My three little cats often sleep on the bed." *Il parle avec le chef du bureau.* "He talks with the head of the office."`,
        `Cross out every letter you think is silent. Work word by word with the rules: a final consonant is silent unless it's c, r, f or l; a final *e* is silent in longer words; a plural s is silent; and *-ent* is silent on a verb with a plural subject. Don't cross out the n of a nasal vowel: it's a signal, not a silent letter.`,
        `Read both sentences aloud, saying only the letters you kept. Use your back-of-the-mouth r in *trois*, *dorment*, *sur*, *parle* and *bureau*.`,
        `Check your crossings against the result below. Then play *dorment*, *souvent* and *avec*, and read the sentences again.`,
      ],
      result: `Silent letters are shown in brackets:

- *Me(s) troi(s) peti(ts) cha(ts) dorm(ent) souven(t) sur le li(t).* /me tʁwa pə.ti ʃa dɔʁm su.vɑ̃ syʁ lə li/
- *Il parl(e) avec le chef du bureau.* /il paʁl a.vɛk lə ʃɛf dy by.ʁo/

That's 11 silent letters in the first sentence and 1 in the second. *Sur*, *avec* and *chef* keep their final r, c and f, as CaReFuL predicts, and *il* keeps its l. *Dorment* drops all of *-ent*, because its subject, *mes trois petits chats*, is plural. The *e* of *le* is not silent: in a small word like this, it's the unstable e /ə/.

If you missed one, find the rule you skipped. In fast speech, *parle avec* runs together as /paʁ.la.vɛk/, and the rhythm lesson explains why.`,
    },
    misconception: {
      claim: `French spelling is so irregular that you have to memorize how every word sounds.`,
      correction: `A few rules predict most words. Final consonants are silent unless they're c, r, f or l. Infinitives in *-er* end in /e/. A plain final *e* is silent but keeps the consonant before it heard. Plural s and the verb ending *-ent* are silent. Apply those, and you'll read most new words correctly. The exceptions, like *clef* or the h aspiré words, are a short list you learn as you meet them. And the silent letters aren't useless: they come back in liaison and in feminine forms, which is why French still writes them.`,
    },
    recap: [
      `/ʁ/ is made with the back of the tongue near the uvula and the tongue tip down; Vietnamese *g*, said further back, is a useful bridge.`,
      `Final consonants are silent by default; c, r, f and l (CaReFuL) are often pronounced, except in *-er* infinitives and a few words like *monsieur* and *clef*.`,
      `A final *e*, plural s and x, and the verb ending *-ent* are silent, but a final *e* keeps the consonant before it heard: *petit*, *petite*.`,
      `The letter h is never pronounced; an h muet allows shortening and liaison, and an h aspiré blocks both.`,
    ],
    checks: [
      {
        kind: 'quick',
        question: `Which letters are silent in *grand*, *chef*, *parler* and *ils mangent*?`,
        answer: `In *grand* /ɡʁɑ̃/ the d is silent. In *chef* /ʃɛf/ nothing is silent, because f is one of the CaReFuL letters. In *parler* /paʁ.le/ the final r is silent, as in every *-er* infinitive. In *ils mangent* /il mɑ̃ʒ/ the s of *ils* and the whole ending *-ent* are silent.`,
      },
      {
        kind: 'scenario',
        question: `In a meeting you hear /il paʁl/ with no other clue. Was it *il parle* or *ils parlent*? Later you hear /il.z‿a.ʁiv/. What does that one tell you, and why?`,
        answer: `/il paʁl/ could be either one, because the s of *ils* and the ending *-ent* are both silent, so only context can tell you. /il.z‿a.ʁiv/ is clearly plural, *ils arrivent*. Before a verb that starts with a vowel sound, the s of *ils* is pronounced /z/ in liaison, while *il arrive* would be /i.la.ʁiv/.`,
      },
      {
        kind: 'transfer',
        question: `You're learning tech vocabulary: *le clavier* "the keyboard", *les serveurs* "the servers" and *ils codent* "they code". Predict how each is pronounced and name the rule you used.`,
        answer: `*Le clavier* is /lə kla.vje/: it's a longer word in *-ier*, so the r is silent. *Les serveurs* is /le sɛʁ.vœʁ/: the plural s is silent, the final r is pronounced as CaReFuL predicts, and the plural shows only in *les*. *Ils codent* is /il kɔd/: the s of *ils* and the verb ending *-ent* are silent, but the d before the silent ending is heard.`,
      },
    ],
    sources: [
      { title: 'R: the French consonant (Lawless French)', url: 'https://www.lawlessfrench.com/pronunciation/r/' },
      { title: 'French silent letters (Lawless French)', url: 'https://www.lawlessfrench.com/pronunciation/silent-letters/' },
      { title: 'H aspiré (Lawless French)', url: 'https://www.lawlessfrench.com/pronunciation/h-aspire/' },
    ],
  },

  'fr-sounds-rhythm': {
    minutes: 40,
    problem: `You record your self-introduction and play it right after a recording of a French speaker saying something similar. Every word of yours is correct, but yours sounds like a list: each word has its own little stress or tone, with a tiny stop after it. The French speaker's sentence sounds like one long word, and *vous avez* comes out as "vou-za-vé", with a z you never saw on the page. That gap comes from rhythm, linking and melody, and none of them is written in the spelling.`,
    sections: [
      {
        title: 'Stress belongs to groups, not words',
        body: `Start with what you know from teaching English. English gives each content word a stressed syllable and squeezes the unstressed ones around it, often down to a schwa: "banana" is /bəˈnɑːnə/. French works differently.

A **rhythmic group** is a short chunk of words that belong together in meaning, usually three to seven syllables long. It might be a subject with its verb, a noun with its article and adjectives, or a short phrase like *dans une petite entreprise* "in a small company". In French, stress falls on the last syllable of each group, and only there. That syllable is a little longer, and the pitch moves on it. It isn't much louder.

Words lose their own stress when they join a group. Say *un café* "a coffee" alone, and the stress is on *-fé*. Say *un café noir* "a black coffee", and the stress moves to *noir*, while *café* goes flat.

Every other syllable gets about the same length and a full, clear vowel. *Banane* /ba.nan/ "banana" has two full /a/ sounds, not a schwa. The only vowel that shrinks or disappears is the unstable e from the vowels lesson.

**Vietnamese note:** Vietnamese is tonal: each syllable carries a pitch pattern that changes its meaning. So *ma* "ghost", *má* "mother", *mà* "but", *mả* "grave", *mã* "horse" and *mạ* "rice seedling" are six different words. French syllables have no tones. Pitch in French is a melody across the whole group: fairly level, then changing on the last syllable. If you give each French syllable its own tone, or treat each syllable as a separate unit as Vietnamese does, your French will sound choppy. Say a group on one steady pitch, as if humming it, and let only the last syllable move.`,
      },
      {
        title: 'Consonants that cross the gap: enchaînement and liaison',
        body: `French likes syllables that start with a consonant and end with a vowel. So when a word ending in a consonant sound meets a word starting with a vowel sound, the consonant moves across the gap and starts the next syllable.

**Enchaînement**, "chaining", is that move for a consonant that is always pronounced. *Il* ends in /l/ and *arrive* starts with /a/, so *il arrive* is said /i.la.ʁiv/, like one word. The same happens in *elle habite* /ɛ.la.bit/ "she lives" and *avec elle* /a.vɛ.kɛl/ "with her". A final *e* is silent, so *habite* ends in the sound /t/ and links too: *j'habite au Vietnam* /ʒa.bi.to.vjɛt.nam/.

**Liaison** goes one step further. It is pronouncing a final consonant that is normally silent, because the next word starts with a vowel sound, and the consonant joins that next syllable. *Les* alone is /le/, but *les amis* "the friends" is /le.z‿a.mi/. The ‿ symbol marks the liaison. The linking consonant often changes sound:

| Written | Heard | Examples |
|---|---|---|
| s, x, z | /z/ | *les amis* /le.z‿a.mi/, *deux ans* /dø.z‿ɑ̃/ "two years" |
| t, d | /t/ | *un petit écran* /œ̃ pə.ti.t‿e.kʁɑ̃/ "a small screen", *un grand écran* /œ̃ ɡʁɑ̃.t‿e.kʁɑ̃/ "a big screen" |
| n | /n/ | *un ami* /œ̃.n‿a.mi/ "a friend", *en informatique* /ɑ̃.n‿ɛ̃.fɔʁ.ma.tik/ "in IT" |

In *un ami* and *en informatique*, the nasal vowel stays nasal, and an /n/ is added after it.

At your level, learn the four places where liaison is required:

- After a determiner such as *les*, *des*, *un*, *mes* or *deux*: *les amis*, *un ami*, *deux ans*.
- Between a pronoun and its verb: *vous avez* /vu.z‿a.ve/ "you have", *ils ont* /il.z‿ɔ̃/ "they have".
- After the short prepositions *dans*, *en* and *chez*: *dans une* /dɑ̃.z‿yn/ "in a", *en informatique*.
- Between an adjective and the noun after it, as in *un petit écran* and *un grand écran* in the table.

And the three places where it is forbidden:

- After *et* "and": *et alors* "and so" is /e.a.lɔʁ/. The t of *et* is never pronounced.
- After a singular noun: *un étudiant américain* "an American student" has no /t/ before *américain*.
- Before an h aspiré: *les héros* is /le e.ʁo/.

Most other liaisons are optional, and more common in formal speech.

**Vietnamese note:** Vietnamese final consonants are unreleased. In *một* "one", your tongue closes for the t, but no burst of air follows, and the t never moves to the next word. Enchaînement and liaison need the opposite habit. In *avec elle* /a.vɛ.kɛl/, the k must be released into the next vowel, as if the words were written "a-vè-quelle". Practice by saying the linked syllables slowly, then speeding up.`,
      },
      {
        title: 'Elision: the apostrophe is pronunciation',
        body: `Some short words drop their vowel when the next word starts with a vowel sound or an h muet. **Elision** is that dropped vowel, and French writes it with an apostrophe. Unlike liaison, elision is never optional: it shows up in the spelling, and *je ai* is simply wrong.

The words that elide:

- *je* → *j'*: *j'ai* /ʒe/ "I have", *j'habite* /ʒa.bit/ "I live"
- *le*, *la* → *l'*: *l'ami* /la.mi/ "the friend", *l'entreprise* /lɑ̃.tʁə.pʁiz/ "the company"
- *de* → *d'*: *d'expérience* /dɛk.spe.ʁjɑ̃s/ "of experience"
- *que* → *qu'*: *qu'il* /kil/ "that he"
- *ne*, *me*, *ce* and a few others work the same way: *je n'ai pas* "I don't have", *je m'appelle* "my name is", *c'est* /sɛ/ "it is"
- *si* "if" → *s'*, but only before *il* and *ils*: *s'il vous plaît* /sil.vu.plɛ/ "please"

For your mouth, elision means one fewer syllable and an automatic link. *L'ami* is two syllables, /la.mi/, said as one word.`,
      },
      {
        title: 'Melody: up in the middle, down at the end',
        body: `**Intonation** is the rise and fall of pitch across a sentence. In French it does two jobs your ear can learn quickly.

First, it marks the groups. In a statement, the last syllable of each group except the final one rises a little, as if to say "more is coming". The last syllable of the sentence falls: *Je travaille ↗ | dans une petite entreprise ↘.*

Second, it can turn a statement into a question. In everyday French, the most common yes/no question is a statement with rising pitch at the end. *Vous avez des questions ↘.* "You have questions." becomes *Vous avez des questions ↗ ?* "Do you have any questions?" The words are the same, and only the melody changed. Questions with a question word, like *Où est-ce que vous habitez ?* "Where do you live?", usually start high and fall, like statements.

To hear the rising question, play *Vous avez des questions ?* and listen to the last syllable.`,
      },
    ],
    example: {
      title: 'Drill: mark the groups and links in a self-introduction',
      steps: [
        `Write this self-introduction by hand, with your own name instead of Minh and your own numbers: *Bonjour, je m'appelle Minh. J'habite au Vietnam. Je travaille dans une petite entreprise. J'ai deux ans d'expérience en informatique. Vous avez des questions ?* "Hello, my name is Minh. I live in Vietnam. I work in a small company. I have two years of experience in IT. Do you have any questions?"`,
        `Mark the rhythmic groups. Draw a vertical bar after each group and underline its last syllable. Most speakers would make about eight groups here.`,
        `Mark the links. Write ‿ between words joined by liaison, and draw a curved line under each enchaînement. Circle every elision. Hint: there are four liaisons.`,
        `Read it aloud slowly on a nearly level pitch. Rise a little at the end of each group inside a sentence, fall at each full stop, and rise on the final question. Record yourself.`,
        `Play *j'habite au*, *deux ans d'expérience* and *vous avez des questions*. Listen for the z in *deux ans* and *vous avez* and for where the voice rises and falls, then re-record and compare.`,
      ],
      result: `Here is one good marking. Bars end the groups, the stressed syllable of each group is in capitals, and ‿ marks a liaison:

- *bonJOUR | je m'appelle MINH ↘*
- *j'habite au VietNAM ↘*, said /ʒa.bi.to.vjɛt.nam/
- *je traVAILLE ↗ | dans‿une petite entrePRISE ↘*, said /ʒə.tʁa.vaj | dɑ̃.z‿yn.pə.ti.tɑ̃.tʁə.pʁiz/
- *j'ai deux‿ans d'expéRIENCE ↗ | en‿informaTIQUE ↘*, said /ʒe.dø.z‿ɑ̃.dɛk.spe.ʁjɑ̃.sɑ̃.n‿ɛ̃.fɔʁ.ma.tik/
- *vous‿avez des quesTIONS ↗ ?*, said /vu.z‿a.ve.de.kɛs.tjɔ̃/

The four liaisons are all required: *dans‿une* and *en‿informatique* after short prepositions, *deux‿ans* after a determiner, and *vous‿avez* between a pronoun and its verb. The three enchaînements are *habite au* /bi.to/, *petite entreprise* /ti.tɑ̃/ and *expérience en* /ʁjɑ̃.sɑ̃/. The four elisions are *m'appelle*, *j'habite*, *j'ai* and *d'expérience*.

If your recording still sounds like separate words, listen for a tiny stop before each word that starts with a vowel, and say that link slowly until the stop disappears.`,
    },
    misconception: {
      claim: `Liaison happens whenever a word ends in a silent consonant and the next word starts with a vowel.`,
      correction: `Liaison happens only inside a tight group, and some places forbid it outright. After *et*, after a singular noun and before an h aspiré, it never happens, so *et alors* is /e.a.lɔʁ/ and *les héros* is /le e.ʁo/. Outside the required places, it's mostly optional and more common in formal speech. A safe habit at your level: make the required liaisons every time, and leave out the rest.`,
    },
    recap: [
      `French stress falls on the last syllable of each rhythmic group, not on each word, and the other syllables stay even with full vowels.`,
      `Enchaînement moves a pronounced final consonant onto the next vowel (*il arrive* /i.la.ʁiv/), and liaison pronounces a normally silent one (*les amis* /le.z‿a.mi/).`,
      `Elision drops the vowel of small words like *je*, *le* and *que* before a vowel sound, and it is always written with an apostrophe.`,
      `French pitch rises at the end of inner groups and yes/no questions and falls at the end of statements; its syllables carry no tones.`,
    ],
    checks: [
      {
        kind: 'quick',
        question: `In *les amis* and *il arrive*, which link is liaison and which is enchaînement? Why?`,
        answer: `*Les amis* /le.z‿a.mi/ is liaison: the s of *les* is normally silent and is pronounced /z/ only because *amis* starts with a vowel. *Il arrive* /i.la.ʁiv/ is enchaînement: the l of *il* is always pronounced, and here it simply moves to start the next syllable.`,
      },
      {
        kind: 'scenario',
        question: `In a meeting you hear /il.z‿ɔ̃/ and later /il.sɔ̃/. One is *ils ont* "they have" and the other is *ils sont* "they are". Which is which, and what does it tell you about your own speaking?`,
        answer: `/il.z‿ɔ̃/ is *ils ont*: the silent s of *ils* becomes /z/ in liaison before the vowel of *ont*. /il.sɔ̃/ is *ils sont*: that /s/ is the real first sound of *sont*. So when you speak, make the liaison as a clear, voiced /z/. An /s/ there turns "they have" into "they are", and dropping it makes *ils ont* sound like a mistake.`,
      },
      {
        kind: 'transfer',
        question: `Mark the rhythmic groups, links and elisions in a new sentence: *Elle a un ordinateur et elle aime l'informatique.* "She has a computer and she likes IT."`,
        answer: `Two groups: *elle a un ordinaTEUR ↗ | et elle aime l'informaTIQUE ↘*. *Elle a* and *elle aime* are enchaînements: the l is always pronounced and moves onto the next vowel, /ɛ.la/ and /ɛ.lɛm/. *Un ordinateur* is a required liaison after a determiner, /œ̃.n‿ɔʁ.di.na.tœʁ/. *Ordinateur et* is an enchaînement of the r, but there is no liaison after *et*, so *et elle* is /e.ɛl/. *L'informatique* is an elision of *la*.`,
      },
    ],
    sources: [
      { title: 'French rhythm (Lawless French)', url: 'https://www.lawlessfrench.com/pronunciation/rhythm/' },
      { title: 'Enchaînement (Lawless French)', url: 'https://www.lawlessfrench.com/pronunciation/enchainement/' },
      { title: 'Liaison (French) (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Liaison_(French)' },
    ],
  },

  'fr-sounds-endings': {
    minutes: 25,
    problem: `You say *grande* "big", meaning a woman or a table, and a French colleague hears *grand*, the masculine. You did think the d. Your tongue even went to the right place. But you held it there, the way Vietnamese ends *một* or *các*, and no sound came out. In French that last consonant has to be let go, and it often carries the grammar.`,
    sections: [
      {
        title: 'Test yourself first',
        body: `Your English may already have solved half of this, so find out before you practice. Record these on your phone, at normal speed: *petite*, *grande*, *verte*, *quatre*, *table*, *texte*.

Play it back and listen only to the end of each word. Can you hear a small puff or buzz after the last vowel in every one?

- **All six are clear:** read the next section once, do the worked example, and keep the lesson for a day when you are tired, because that is when old habits come back.
- **Some end in silence:** those are the ones to work on. Write them down.

This is a known difficulty, not a personal one. In a study of 40 Vietnamese students of French in Hanoi, at intermediate and advanced level, 66.7% of 2,562 consonant groups were not pronounced correctly. The two most common reasons were holding the consonant without letting it go, and dropping it.`,
      },
      {
        title: 'Hold it, then let it go',
        body: `A **stop** is a consonant that blocks the air completely: /p/, /t/, /k/ and their voiced partners /b/, /d/, /ɡ/. A stop has two parts: the mouth closes, then it opens again. The opening is the **release**, and it is what a listener hears.

At the end of a word, Vietnamese closes and stays closed. *Một*, *các* and *đẹp* end with the mouth shut, with no puff. French closes and then opens, so there is always a small sound after the vowel: *petite* /pə.tit/, *avec* /a.vɛk/, *grande* /ɡʁɑ̃d/.

**Vietnamese note:** hold your palm in front of your mouth. Say *một*: you feel nothing at the end. Say *petite*: you should feel a light puff on the t. If you teach English, you already know this from "it" said carefully.

Remember that only some written consonants are pronounced. *Petit* ends on the vowel /i/, with no t at all. *Petite* ends on /t/. The final *e* is silent, but it tells you to pronounce the consonant before it. So a missing release can turn a feminine word into a masculine one: *verte* into *vert*, *grosse* into *gros*, *française* into *français*.

Voiced endings need one more thing: keep your voice on until the release. In *grande* and *rouge* the throat buzzes to the end. English speakers and Vietnamese speakers both tend to switch the voice off early, so *grande* drifts toward a t.`,
      },
      {
        title: 'Two consonants together',
        body: `Vietnamese syllables have one consonant at each end, so two in a row invite you to drop one or to slip a vowel in between. French uses groups everywhere.

**At the start**, glue the two sounds together: *trois* /tʁwa/, *plus* /ply/, *projet* /pʁɔ.ʒɛ/, *client* /kli.jɑ̃/, *problème* /pʁɔ.blɛm/. If you hear a small extra vowel, as in "pe-ro-jet", go slower and start the r while your lips are still closed for the p.

**At the end**, there are two kinds:

- Consonant + /ʁ/ or /l/: *quatre* /katʁ/, *table* /tabl/, *simple* /sɛ̃pl/. In fast everyday speech, French people often drop the last sound before a consonant, so you will hear something like "quat" for *quatre*. Understand it, but keep the full form yourself for now.
- Everything else, where every sound stays: *texte* /tɛkst/, *poste* /pɔst/, *merci* has the group in the middle, /mɛʁ.si/.

A useful trick is to **move the ending onto the next word**. *Avec elle* is /a.vɛ.kɛl/. The k starts a new syllable, so it has to be released. That is the linking from the rhythm lesson, doing your pronunciation work for you.`,
      },
    ],
    example: {
      title: 'Drill: from the vowel to the release',
      steps: [
        `Pick three words from your self-test. If you had no weak ones, take *grande*, *quatre* and *texte*.`,
        `Say the word with a long vowel and stop before the ending: "graaan". Then add only the release, as its own beat: "graaan, d". Do it three times and shorten the gap each time until it is one word.`,
        `Say the pair, masculine then feminine: *petit*, *petite*. Then *vert*, *verte*. Then *grand*, *grande*. The first word ends open, on the vowel. The second ends with a sound you can feel on your palm.`,
        `Put each word before a vowel so the ending has somewhere to go: « une grande équipe ». Then put it at the end, where it is harder: « elle est grande ».`,
        `Record the three pairs. Play the model for each word, then your own, and listen to the last tenth of a second only.`,
        `Open the **Ear test** and do one round of "Is the last consonant there?". What you can hear, you can correct on your own.`,
      ],
      result: `You pass when a listener could tell every masculine from every feminine with their eyes closed.

Here is the check most people miss: do not add a vowel after the consonant. *Grande* is one syllable, /ɡʁɑ̃d/, not "gran-deu". A release is a puff or a short buzz, never a new syllable. (In the south of France people do add a light e there, so you may hear it, but the standard form has none.)`,
    },
    misconception: {
      claim: `My tongue is in the right place for the t, so I am pronouncing the t.`,
      correction: `In Vietnamese that is true, because the closing is the whole consonant. In French the listener is waiting for the opening. A t that is closed but never released sounds like no t at all, so *petite* is heard as *petit*. Position is half of the sound, and the release is the half that people hear.`,
    },
    recap: [
      `A final consonant that French pronounces must be released: a small puff after /p t k/, a short buzz after /b d ɡ/.`,
      `The release often carries the feminine: *petite*, *grande* and *verte* against *petit*, *grand* and *vert*.`,
      `In a group such as *trois* or *texte*, keep every consonant and add no vowel between them.`,
      `Linking the ending to a following vowel, as in *avec elle*, makes the release happen by itself.`,
    ],
    checks: [
      {
        kind: 'quick',
        question: `Which of these end in a consonant you must release: *petit*, *petite*, *avec*, *grand*, *verte*?`,
        answer: `*Petite* (t), *avec* (k) and *verte* (t). *Petit* ends on the vowel /i/ and *grand* on the nasal vowel /ɑ̃/: their written final consonants are silent, so there is nothing to release.`,
      },
      {
        kind: 'scenario',
        question: `You say « une collègue française », and your exchange partner asks whether you mean a man. Your grammar was right. What did they probably hear, and what do you fix?`,
        answer: `They heard *français*, because the final /z/ of *française* was cut off or lost its voice. Keep your throat buzzing through the /z/ and let it finish before you stop. Then practice the pair *français*, *française* until the second one clearly ends in a buzz.`,
      },
      {
        kind: 'transfer',
        question: `Your work vocabulary has *script*, *structure* and *architecte*. Find every consonant group, and say where a Vietnamese speaker is most likely to lose a sound.`,
        answer: `*Script* /skʁipt/ has /skʁ/ at the start and /pt/ at the end. *Structure* /stʁyk.tyʁ/ has /stʁ/ at the start and /k.t/ in the middle. *Architecte* /aʁ.ʃi.tɛkt/ has /ʁ.ʃ/ in the middle and /kt/ at the end. The most likely losses are at the ends, the /pt/ of *script* and the /kt/ of *architecte*, because Vietnamese releases no final stop and allows no final group. The study found the same: final groups were worse than groups at the start or in the middle.`,
      },
    ],
    sources: [
      { title: 'Vietnamese learners and French consonant groups (abstract, PDF)', url: 'https://www.phonetik.uni-muenchen.de/institut/veranstaltungen/soundchange/abstracts/Tran.pdf' },
      { title: 'French silent letters (Lawless French)', url: 'https://www.lawlessfrench.com/pronunciation/silent-letters/' },
      { title: 'Vietnamese phonology (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Vietnamese_phonology' },
    ],
  },
};
