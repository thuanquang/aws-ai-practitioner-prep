import type { InterviewLessonSet } from '../../interview/lesson-types';

/**
 * Numbers, in two steps: 0–69 on day 3 (ages and small prices), and 70 up on day 12
 * (phone numbers, big prices, years and the clock). Lawless French reviews them on day 22,
 * telling time follows on day 25, and dates on day 29.
 */
export const numberLessons: InterviewLessonSet = {
  'fr-numbers-small': {
    minutes: 30,
    problem: `On your first call with a French team, someone asks *Vous avez quel âge ?* "How old are you?" You answer *Je suis vingt-six* "I am twenty-six", the way English would, and the line goes quiet for a second. Later a colleague says a café costs *trois euros cinquante*, and you hear something like "trwa-zeuro" and can't find the number in it. Small numbers are everywhere from day one, and French changes how they sound depending on the word that comes next.`,
    sections: [
      {
        title: '0 to 19: sixteen words to memorize',
        body: `English stops having special number words at twelve. French keeps going to sixteen, then becomes regular.

| | | | |
|---|---|---|---|
| 0 *zéro* /ze.ʁo/ | 5 *cinq* /sɛ̃k/ | 10 *dix* /dis/ | 15 *quinze* /kɛ̃z/ |
| 1 *un*, *une* /œ̃/, /yn/ | 6 *six* /sis/ | 11 *onze* /ɔ̃z/ | 16 *seize* /sɛz/ |
| 2 *deux* /dø/ | 7 *sept* /sɛt/ | 12 *douze* /duz/ | 17 *dix-sept* /di.sɛt/ |
| 3 *trois* /tʁwa/ | 8 *huit* /ɥit/ | 13 *treize* /tʁɛz/ | 18 *dix-huit* /di.zɥit/ |
| 4 *quatre* /katʁ/ | 9 *neuf* /nœf/ | 14 *quatorze* /ka.tɔʁz/ | 19 *dix-neuf* /diz.nœf/ |

From 17, French builds the number: *dix-sept* is "ten-seven". *Un* becomes *une* before a feminine noun: *une heure* "one hour".

Watch the vowels from yesterday's lesson. *Deux* has the rounded /ø/, so don't say it like English "duh". *Douze* has /u/ and *treize* has /ɛ/, so 12 and 13 sound clearly different once your vowels are right.

**Vietnamese note:** Vietnamese counting is perfectly regular: *mười một*, *mười hai*. French 11–16 are single words you just learn, the way English has "eleven" and "twelve".`,
      },
      {
        title: '20 to 69: tens, units, and *et un*',
        body: `The tens are *vingt* 20 /vɛ̃/, *trente* 30, *quarante* 40, *cinquante* 50 and *soixante* 60 /swa.sɑ̃t/. After that, you join the units with a hyphen: *vingt-deux* 22, *trente-quatre* 34, *soixante-neuf* 69.

The one irregular spot is 1. For 21, 31, 41, 51 and 61, French says *et un* "and one": *vingt et un*, *trente et un*, *soixante et un*. Since a spelling reform in 1990, *vingt-et-un* with hyphens is also correct. You will see both.

The t of *vingt* is silent in 20 on its own, but you say it in 21 to 29: *vingt-deux* /vɛ̃t.dø/.

**Vietnamese note:** You already know this pattern. Vietnamese says *hai mươi mốt* for 21, not *hai mươi một*: the 1 changes form after a ten. French does the same thing with *et un*. And just as *mười lăm* uses *lăm* instead of *năm*, French changes a number's form depending on where it sits.`,
      },
      {
        title: 'Final consonants that change with the next word: ages and prices',
        body: `A **liaison** is a silent final consonant that you pronounce when the next word starts with a vowel sound, linking the two words. Numbers are where you meet it first. The rhythm lesson on day 8 covers it in full.

| Number | Alone | Before a consonant | Before a vowel |
|---|---|---|---|
| *deux*, *trois* | /dø/, /tʁwa/ | *deux livres* /dø/ | *deux ans* /dø.zɑ̃/ |
| *six*, *dix* | /sis/, /dis/ | *six livres* /si/ | *six ans* /si.zɑ̃/ |
| *huit* | /ɥit/ | *huit livres* /ɥi/ | *huit ans* /ɥi.tɑ̃/ |
| *neuf* | /nœf/ | *neuf livres* /nœf/ | *neuf ans* /nœ.vɑ̃/ |
| *un*, *vingt* | /œ̃/, /vɛ̃/ | *un livre* /œ̃/ | *un an* /œ̃.nɑ̃/, *vingt ans* /vɛ̃.tɑ̃/ |

*Cinq* and *sept* keep their final sound almost everywhere, so don't worry about them. *Neuf* turns its f into v only before *ans* "years" and *heures* "hours".

**Ages use avoir "to have", not être "to be".** You say *J'ai vingt-six ans* "I have twenty-six years". The question is *Vous avez quel âge ?* or, informally, *Tu as quel âge ?*

**Prices** put *euros* after the number, and *euro* starts with a vowel, so the liaison table applies: *deux euros* /dø.zø.ʁo/, *dix euros* /di.zø.ʁo/, *vingt euros* /vɛ̃.tø.ʁo/. For cents, add the second number after *euros*: 3,50 € is *trois euros cinquante*. French writes a comma where English writes a decimal point.`,
      },
    ],
    example: {
      title: 'Drill: count, give your age, read five prices',
      steps: [
        `Open [Lawless French: numbers](https://www.lawlessfrench.com/vocabulary/numbers-and-counting/) and play the clips for 0–19 once, repeating each. Then count from 0 to 19 without the page, and record it.`,
        `Count by tens from 20 to 60, then say 21, 31, 41, 51 and 61 with *et un*. Say 22, 27 and 29 with the t of *vingt*.`,
        `Say your own age as a full sentence, *J'ai … ans*, then the ages of two people in your family, for example *Ma mère a cinquante-huit ans*. Check each liaison against the table.`,
        `Read these prices aloud: 2 €, 6 €, 9,50 €, 20 €, 45,90 €. Write down how each one sounds before you say it, for example *six euros* /si.zø.ʁo/.`,
        `Play your recording from step 1 back and compare it with the clips. Mark any number where your vowel or final consonant was off, and add it to your Anki deck.`,
      ],
      result: `You pass when your recording says every number from 0 to 19 recognizably, and your prices have the linking sound: *deux‿euros*, *six‿euros*, *vingt‿euros*. The usual slips are *deux* said like English "duh", *six euros* without the z, and *neuf ans* with an f. If 12 and 13 sounded alike, go back to the vowels lesson: *douze* has /u/ and *treize* has /ɛ/.`,
    },
    misconception: {
      claim: `*Je suis vingt-six ans* is a small grammar slip, like a missing article, and people will barely notice it.`,
      correction: `It is the most noticeable beginner mistake with numbers, because French never uses *être* for age. *J'ai vingt-six ans* is the only correct form, and *ans* is never dropped: *J'ai vingt-six* alone sounds unfinished. The same goes for *avoir faim* "to be hungry" and *avoir froid* "to be cold", which you will meet with *avoir* on day 24. Think of age as something you have, like the years you have lived.`,
    },
    recap: [
      `0 to 16 are single words to memorize; from 17, French builds them: *dix-sept* is ten-seven.`,
      `21, 31, 41, 51 and 61 add *et un*, like Vietnamese *mốt* after a ten; the t of *vingt* is said from 21 to 29.`,
      `*Deux, trois, six, dix, huit, un* and *vingt* link to a following vowel, so *six ans*, *deux euros*; *neuf* becomes /nœv/ before *ans* and *heures*.`,
      `Age is *avoir* + number + *ans*: *J'ai vingt-six ans*. Prices say *euros* before the cents: *trois euros cinquante*.`,
    ],
    checks: [
      {
        kind: 'quick',
        question: `How do you say 21, 22 and 61 in French?`,
        answer: `*Vingt et un*, *vingt-deux* (with the t of *vingt* pronounced), and *soixante et un*. The numbers ending in 1, from 21 to 61, add *et*.`,
      },
      {
        kind: 'scenario',
        question: `A colleague asks *Tu as quel âge ?* You are 29, and your sister is 26. Answer for both of you, and say what to watch in the pronunciation.`,
        answer: `*J'ai vingt-neuf ans, et ma sœur a vingt-six ans.* Use *avoir*, never *être*. Say the t of *vingt* in both numbers. *Vingt-neuf ans* links with a v sound, /vɛ̃t.nœ.vɑ̃/, and *vingt-six ans* links with a z, /vɛ̃t.si.zɑ̃/.`,
      },
      {
        kind: 'transfer',
        question: `At a bakery, the board says: *croissant 1,20 €*, *pain 2 €*, *tarte 8 €*. How do you read each price aloud?`,
        answer: `*Un euro vingt*, with *un* linking: /œ̃.nø.ʁo/. *Deux euros*, with a z: /dø.zø.ʁo/. *Huit euros*, with the t of *huit* linking: /ɥi.tø.ʁo/. The cents come after *euro*, and the comma is said as nothing at all.`,
      },
    ],
    sources: [
      { title: 'Numbers and counting (Lawless French)', url: 'https://www.lawlessfrench.com/vocabulary/numbers-and-counting/' },
      { title: 'Required liaisons (Lawless French)', url: 'https://www.lawlessfrench.com/pronunciation/required-liaisons/' },
    ],
  },

  'fr-numbers-big': {
    minutes: 30,
    problem: `A recruiter in Paris reads out a phone number for a callback: *zéro six, soixante-dix-huit, quatre-vingt-onze…* You hear *soixante*, write a 6, then hear *dix-huit* and write 18. Now you have 618 where the number has 78, and the rest of the line is already gone. From 70 up, French stops counting in tens and starts doing arithmetic out loud, and phone numbers, prices and years are full of it.`,
    sections: [
      {
        title: '70 to 99: counting in twenties',
        body: `French has no word for 70, 80 or 90. It builds them from what it has:

| Number | French | Literally |
|---|---|---|
| 70 | *soixante-dix* | 60 + 10 |
| 71 | *soixante et onze* | 60 and 11 |
| 72, 79 | *soixante-douze*, *soixante-dix-neuf* | 60 + 12, 60 + 19 |
| 80 | *quatre-vingts* | 4 × 20 |
| 81 | *quatre-vingt-un* | 4 × 20 + 1 |
| 90 | *quatre-vingt-dix* | 4 × 20 + 10 |
| 91, 99 | *quatre-vingt-onze*, *quatre-vingt-dix-neuf* | 80 + 11, 80 + 19 |

Three details catch people out. 71 keeps *et*, but 81 and 91 don't. *Quatre-vingts* has an s only when nothing follows it: 80 is *quatre-vingts*, but 85 is *quatre-vingt-cinq*. And the t of *vingt* stays silent in all of these: *quatre-vingt-un* is /ka.tʁə.vɛ̃.œ̃/.

**The listening rule:** when you hear *soixante* or *quatre-vingt*, don't write anything yet. Wait for the next word, because it may still be part of the same number.

In Belgium and Switzerland, people say *septante* 70 and *nonante* 90, and in parts of Switzerland *huitante* 80. Everyone in France understands them, but use *soixante-dix* and *quatre-vingts* yourself.

**Vietnamese note:** Vietnamese is regular all the way, *bảy mươi*, *tám mươi*, *chín mươi*, so at first you will be doing the sums consciously. That's normal. After a few weeks of phone numbers and prices, *quatre-vingt-dix* becomes one word in your head.`,
      },
      {
        title: 'Hundreds, thousands, years and big prices',
        body: `*Cent* 100 and *mille* 1000 never take *un* in front: *cent euros*, *mille personnes*. So 101 is *cent un*, and 1500 is *mille cinq cents*.

*Cent* takes an s when it is multiplied and nothing follows: *deux cents* 200, but *deux cent cinq* 205. *Mille* never takes an s: *deux mille* 2000. *Un million* does need *un*, and takes *de* before a noun: *un million d'euros*.

**Years** are read as ordinary numbers: 2026 is *deux mille vingt-six*, and 1998 is *mille neuf cent quatre-vingt-dix-huit*.

**Writing numbers:** French separates thousands with a space and decimals with a comma. 1 250,50 € is *mille deux cent cinquante euros cinquante*. Vietnamese also uses a comma for decimals, but a dot for thousands, so 1.250.000 đ in Vietnam is 1 250 000 in France.`,
      },
      {
        title: 'Phone numbers and the 24-hour clock',
        body: `**Phone numbers** in France have ten digits and are read in pairs: 06 12 34 56 78 is *zéro six, douze, trente-quatre, cinquante-six, soixante-dix-huit*. Your Vietnamese number works the same way. For 090 123 4567, regroup it as 09 01 23 45 67 and say *zéro neuf, zéro un, vingt-trois, quarante-cinq, soixante-sept*. Saying it in pairs is the habit that will make you understood. **Postcodes** have five digits: 75011, Paris's 11th district, is often read *soixante-quinze, zéro onze*.

**The clock.** Timetables, meetings and emails use the 24-hour clock, written with an h: 14 h 30 is *quatorze heures trente*. The question is *Quelle heure est-il ?* "What time is it?", and the answer starts *Il est…* For "at", use *à*: *La réunion est à dix heures*. Noon is *midi* and midnight is *minuit*.

*Heure* starts with a vowel sound, so the liaison table from day 3 applies again: *une heure* /y.nœʁ/, *deux heures* /dø.zœʁ/, *six heures* /si.zœʁ/, *neuf heures* /nœ.vœʁ/, *dix heures* /di.zœʁ/, *vingt heures* /vɛ̃.tœʁ/. The everyday 12-hour way, with *et quart* "quarter past" and *et demie* "half past", comes on day 25.`,
      },
    ],
    example: {
      title: 'Drill: a phone number, three prices, and your day in times',
      steps: [
        `Watch [Easy French: how to count from 1 to 99](https://www.youtube.com/watch?v=MGihIbHXCQ8) (8 minutes) from the part on 70. Pause after each number from 70 up and say it before the speaker does.`,
        `Say these numbers aloud, then check them against the table: 71, 77, 80, 84, 91, 99. Then 100, 200, 205, 1000, 2026.`,
        `Say your own phone number in pairs, three times, until it comes out without stopping. Then say *06 78 91 70 80* and write down what you said in words to check it.`,
        `Read these prices: 75 €, 99,90 €, 180 €, 1 250 €.`,
        `Say your workday in 24-hour times, for example *Je commence à neuf heures, je mange à douze heures trente, je finis à dix-huit heures*. Check each *heures* liaison against the table.`,
      ],
      result: `You pass when you can say your phone number in pairs without stopping and read 71, 80 and 91 without counting on your fingers. The usual slips are *soixante-onze* without *et*, an s on *quatre-vingt-cinq*, and *neuf heures* with an f. If the 70s and 90s still feel slow, that's expected: Lawless brings them back on day 22, and Première classe's numbers series comes on day 32.`,
    },
    misconception: {
      claim: `*Soixante-dix* is just a name for 70, like "seventy", so 71 must be *soixante-dix-un*.`,
      correction: `*Soixante-dix* really is 60 + 10, so the 70s continue the teens on top of 60: 71 is *soixante et onze* (60 and 11), 72 is *soixante-douze* (60 + 12), up to *soixante-dix-neuf* (60 + 19). The 90s work the same way on top of 80: 91 is *quatre-vingt-onze*. If you remember that 70 and 90 are "sixty-ten" and "four-twenty-ten", every number between them falls into place.`,
    },
    recap: [
      `70 is 60 + 10, 80 is 4 × 20, and 90 is 4 × 20 + 10; 71 keeps *et*, but 81 and 91 don't.`,
      `*Cent* and *mille* never take *un*; *cent* takes an s only when multiplied with nothing after, and *mille* never does.`,
      `Phone numbers are read in pairs, and French writes 1 250,50 with a space for thousands and a comma for decimals.`,
      `The 24-hour clock is standard in schedules, and *heures* links to the number before it: *deux‿heures*, *neuf heures* /nœ.vœʁ/.`,
    ],
    checks: [
      {
        kind: 'quick',
        question: `Write 71, 80, 85 and 91 in French words.`,
        answer: `*Soixante et onze*, *quatre-vingts*, *quatre-vingt-cinq* and *quatre-vingt-onze*. Only 80 has the s, because nothing follows it, and only 71 has *et*.`,
      },
      {
        kind: 'scenario',
        question: `A recruiter says: *Rappelez-moi au zéro sept, quatre-vingt-dix-huit, soixante-quinze, zéro deux, quatre-vingts.* "Call me back on…" Write the number down.`,
        answer: `07 98 75 02 80. *Quatre-vingt-dix-huit* is 4 × 20 + 18 = 98, *soixante-quinze* is 60 + 15 = 75, and *quatre-vingts* is 80. If you wrote a 4 or a 6 the moment you heard *quatre* or *soixante*, practice waiting for the next word.`,
      },
      {
        kind: 'transfer',
        question: `An email says the interview is *le 12 mars à 14 h 45* and the salary is *38 500 € brut par an*. How do you read the time and the salary aloud?`,
        answer: `*À quatorze heures quarante-cinq*, with the z of *quatorze* running straight into *heures*: /ka.tɔʁ.zœʁ/. The salary is *trente-huit mille cinq cents euros brut par an*: *mille* takes no s, and *cinq cents* keeps its s because nothing follows it before *euros*.`,
      },
    ],
    sources: [
      { title: 'Numbers and counting (Lawless French)', url: 'https://www.lawlessfrench.com/vocabulary/numbers-and-counting/' },
      { title: 'Telephone numbers in France (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Telephone_numbers_in_France' },
      { title: 'Telling time (Lawless French)', url: 'https://www.lawlessfrench.com/grammar/telling-time/' },
    ],
  },
};
