import type { InterviewLessonSet } from '../../interview/lesson-types';

/**
 * French gap lessons for the workplace: cognates and false friends, and a spoken self-introduction.
 * Standard metropolitan French. The app has no audio, so pronunciation points to YouGlish French.
 */
export const workLessons: InterviewLessonSet = {
  'fr-cognates': {
    minutes: 40,
    problem: `A message lands in your team's chat: *Actuellement, on réalise les tests. Une formation est prévue jeudi.* Almost every word looks like English, so you read it as "Actually, we realize the tests. A formation is planned for Thursday." Three of those guesses are wrong: the team is currently carrying out the tests, and there's a training session on Thursday. Your English gives you thousands of French words for free, but only once you know which look-alikes to trust.`,
    sections: [
      {
        title: 'Why so much French looks familiar',
        body: `Here's a piece of history that pays off every day. In 1066, Normans from northern France conquered England. For about three centuries after that, French was the language of England's kings, courts, law and administration.

The everyday core of English stayed Germanic, while its formal and technical layer filled up with French. Estimates vary, but roughly a third of English words come from French. That's why *house* and *eat* won't help you, while *information*, *security* and *optimize* will.

A **cognate** is a word that shares its origin with a word in another language. Most French cognates follow a few suffix patterns, and these six convert reliably:

| English | French | Examples | What else it tells you |
|---|---|---|---|
| -tion | -tion, said /sjɔ̃/ | *la solution, l'application, la configuration* | Nouns, and all feminine |
| -ty | -té | *la qualité, la sécurité, la priorité* | Nouns, and almost all feminine |
| -ly | -ment | *rapidement, exactement, simplement* | Adverbs |
| -ous | -eux / -euse | *sérieux, dangereux, curieux* | Adjectives with a masculine and a feminine form |
| -ic, -ical | -ique | *technique, logique, automatique* | Same form for both genders |
| -ize, -yze | -iser, -yser | *optimiser, organiser, analyser* | Regular -er verbs |

Three of these patterns hand you grammar for free. Nouns in -tion and -té are almost always feminine, so it's *la sécurité*. The -eux adjectives change with gender: *un problème sérieux*, but *une question sérieuse*. And the -ment adverb is usually built on the feminine adjective: *sérieuse* gives *sérieusement*, "seriously".

Patterns also stack: *automatique* plus -ment gives *automatiquement*, "automatically". And *functionality* gives *une fonctionnalité*, the everyday French word for a software "feature".`,
      },
      {
        title: 'Same spelling, French sound',
        body: `Here's the catch: the spelling transfers, but the sound doesn't. Said the English way, a cognate often sounds foreign to a French listener.

Two English habits cause most of the trouble. First, English stresses one syllable per word and squeezes the rest. French gives every syllable a full vowel, with a light stress on the last syllable of a phrase. So English in-for-MA-tion becomes *information* /ɛ̃.fɔʁ.ma.sjɔ̃/: four even syllables, with a nasal vowel at each end.

Second, English adds glides and extra syllables. *Table* is two syllables in English but one in French, /tabl/, with a plain /a/. *Qualité* is /ka.li.te/, because French *qu* is just /k/.

A few spelling rules cover most cognates:

- *-tion* is /sjɔ̃/, except after *s*, where the *t* stays /t/: *la question* /kɛs.tjɔ̃/, *la gestion* /ʒɛs.tjɔ̃/ ("management").
- *-ique* is /ik/: *technique* /tɛk.nik/, *logique* /lɔ.ʒik/.
- *-iser* is /i.ze/, because a single *s* between vowels sounds /z/: *optimiser* /ɔp.ti.mi.ze/.
- Many final consonants are silent: *le client* /kli.jɑ̃/, *le projet* /pʁɔ.ʒɛ/.

To hear any of these, search the exact word on YouGlish French (https://youglish.com/french) and set the accent filter to France. Start with *information*, *qualité* and *technique*.

**Vietnamese note:** Vietnamese borrowed French words too, during the colonial period: *cà phê* from *café*, *ga* from *gare* ("station"), *ô tô* from *auto*, *phô mai* from *fromage*, *bơ* from *beurre*, *xà phòng* from *savon* ("soap") and *sơ mi* from *chemise* ("shirt"). They also carry a pronunciation gift. The *ê* of *cà phê* is the French *é* /e/, and the *ô* of *ô tô* is the closed French /o/ of *auto* /o.to/. English speakers turn those vowels into glides, as in "say" and "go", but you already hold them steady.`,
      },
      {
        title: 'False friends that matter at work',
        body: `Some look-alikes mean something else. French calls them **faux amis**, "false friends". A faux ami looks like an English word but carries a different meaning. Only a handful turn up at work all the time, so learn these as a set.

| French | What it means | At work | For the English meaning, say |
|---|---|---|---|
| *actuellement* | currently, at the moment | *Actuellement, je teste l'API.* "I'm currently testing the API." | "actually": *en fait* |
| *éventuellement* | possibly, if needed | *On peut éventuellement ajouter un test.* "We could possibly add a test." | "eventually": *finalement* |
| *une formation* | training; also your education | *J'ai une formation Java lundi.* "I have Java training on Monday." | |
| *assister à* | to attend | *J'assiste à la réunion.* "I'm attending the meeting." | "to assist": *aider* |
| *réaliser* | to carry out, to build | *On réalise les tests cette semaine.* "We're carrying out the tests this week." | "to realize": *se rendre compte* |
| *demander* | to ask, to ask for | *Je vais demander au client.* "I'll ask the client." | "to demand": *exiger* |
| *un délai* | a time frame, a deadline | *Les délais sont courts.* "The deadlines are tight." | "a delay": *un retard* |
| *une librairie* | a bookshop | | "a library": *une bibliothèque* |
| *sensible* | sensitive | *des données sensibles* "sensitive data" | "sensible": *raisonnable* |
| *contrôler* | to check, to inspect | *Il faut contrôler les données.* "We need to check the data." | |
| *une location* | a rental | *une voiture de location* "a rental car" | "a location": *un lieu* |

At work you will hear some developers say *une librairie* for a code library anyway. It is a common anglicism, and *une bibliothèque* is the safe choice when you speak or write.

*Actuellement* and *éventuellement* follow the -ment pattern perfectly. The trap is in their roots: *actuel* means "current", and *éventuel* means "possible".

*Réaliser* mostly means to carry out or to make real. Everyday French also uses it for "realize", but the Académie française counts that use as an anglicism, so in writing prefer *se rendre compte que*.

A software library is *une bibliothèque* too: *une bibliothèque Python*. In speech, many developers just say *une lib*.`,
      },
      {
        title: 'A starter glossary for a tech team',
        body: `Learn every noun with its article. Gender in French is mostly unpredictable, and *le* or *la* changes the words around it.

| French | Meaning | Note |
|---|---|---|
| *une réunion* | a meeting | /ʁe.y.njɔ̃/, three syllables |
| *un point* | a short meeting, a check-in | *On fait un point à 10 h.* "Let's have a quick check-in at 10." |
| *un livrable* | a deliverable | |
| *la mise en production* | the release to production, go-live | Often shortened to *la MEP* in chat |
| *une revue de code* | a code review | |
| *un cahier des charges* | a requirements specification | The client's written list of what the project must do |
| *un ticket* | a ticket | /ti.kɛ/, with a silent final *t* |
| *un bug*, *un bogue* | a bug | *Bogue* is the officially recommended French term, but most teams say *bug* /bœɡ/ |
| *déployer* | to deploy | /de.plwa.je/ |
| *tester* | to test | A regular -er verb |
| *le client* | the client, the customer | /kli.jɑ̃/ |

Capgemini is a services company, so *le client* usually means the company paying for your project, not the end user.

Put these in Anki with the article on the French side of the card, so you never learn a noun without its gender.`,
      },
    ],
    example: {
      title: 'Decode a team message, then check it',
      steps: [
        `Read this message once without translating. Underline every word that looks like an English word.

> *Bonjour à tous,*
> *Actuellement, l'équipe optimise la sécurité de l'application. Jeudi, toute l'équipe assiste à une formation sur les données sensibles. La mise en production sera éventuellement décalée d'une semaine. On fait un point demain à 10 h.*`,
        `Sort your underlined words into two piles, using the two tables in this lesson. Pile one holds pattern cognates you can trust. Pile two holds false friends, which you translate with their real meaning.`,
        `Here are the words that aren't cognates: *l'équipe* "the team", *jeudi* "Thursday", *toute* "all, the whole", *les données* "the data", *sera* "will be", *décalée* "pushed back", *une semaine* "a week", *demain* "tomorrow", *on fait* "we're having". Now write a full English translation.`,
        `Say *sécurité*, *application* and *formation* aloud. Then search each one on YouGlish French (https://youglish.com/french) with the accent set to France. Listen for even syllables and for the nasal /ɔ̃/ at the end of *-tion*.`,
      ],
      result: `Your translation should be close to this: "Hello everyone. At the moment, the team is optimizing the app's security. On Thursday, the whole team is attending a training session on sensitive data. The release to production may be pushed back by a week. We're having a quick check-in tomorrow at 10."

Now check your piles. The cognates you can trust are *optimise* (-ize), *sécurité* (-ty) and *application* (-tion). The false friends are *actuellement* ("currently"), *assiste à* ("attends"), *formation* ("training"), *sensibles* ("sensitive") and *éventuellement* ("possibly"). *Un point* came from the glossary.

If your draft said "actually", "assists", "a formation" or "eventually", that's exactly the trap the table is for. The rest you decoded from English alone.`,
    },
    misconception: {
      claim: `If a French word looks like an English word, it means the same thing, and you can say it the English way.`,
      correction: `Words built on the six suffix patterns usually do share their meaning, so trust them by default. But a short list of false friends turns up constantly at work: *actuellement*, *éventuellement*, *une formation*, *assister à*, *un délai*, *sensible*. Learn those as a set. And the sound never transfers. Say every cognate with even French syllables and its silent letters left silent, or a French listener may not recognize it.`,
    },
    recap: [
      `Roughly a third of English words come from French, mostly formal and technical ones, so the vocabulary of a design document is where your English helps most.`,
      `Six suffix patterns convert reliably: -tion, -té, -ment, -eux/-euse, -ique and -iser. Nouns in -tion and -té are almost always feminine.`,
      `A cognate's meaning transfers more often than its sound. Say it with even French syllables, and check it on YouGlish.`,
      `A few false friends matter at work: *actuellement* is "currently", *éventuellement* is "possibly", *une formation* is "training", *assister à* is "to attend", and *un délai* is a time frame.`,
    ],
    checks: [
      {
        kind: 'quick',
        question: `Use the suffix patterns to turn these into French: "priority", "automatically", "to synchronize", "dangerous". Which one tells you a noun's gender?`,
        answer: `*La priorité* (-ty becomes -té), *automatiquement* (-ic becomes -ique, then -ly becomes -ment), *synchroniser* (-ize becomes -iser), and *dangereux*, or *dangereuse* with a feminine noun (-ous becomes -eux/-euse). *Priorité* gives you the gender: -té nouns made from English -ty are almost always feminine, so it's *la priorité*.`,
      },
      {
        kind: 'scenario',
        question: `A colleague writes: *Actuellement, je réalise les tests. Je peux éventuellement assister à la réunion de 15 h.* (*Je peux* means "I can".) Your manager reads no French and asks what it says. What do you tell them?`,
        answer: `"I'm currently running the tests, and I might be able to attend the 3 p.m. meeting." It does not say "Actually, I realize the tests, and I can eventually assist the meeting." *Actuellement* is "currently", *réaliser* here is "to carry out", *éventuellement* is "possibly", and *assister à* is "to attend".`,
      },
      {
        kind: 'transfer',
        question: `You're writing a note for a French team: "We use an open-source library to store sensitive data." Which French words do you choose for "library" and "sensitive"? Later, your manager calls the plan "sensible". Can you reuse *sensible* for that?`,
        answer: `"Library" is *une bibliothèque*, which covers software libraries too; in standard French *une librairie* is a bookshop, even if some developers use it for code. "Sensitive" is *sensible*, so *des données sensibles* is exactly right. But English "sensible" is not French *sensible*: a sensible plan is *un plan raisonnable*. A false friend works in both directions, so check it whichever language you start from.`,
      },
    ],
    sources: [
      { title: 'Influence of French on English (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Influence_of_French_on_English' },
      { title: 'Lawless French: faux amis (false cognates)', url: 'https://www.lawlessfrench.com/tag/faux-amis/' },
      { title: 'Académie française, Dire, ne pas dire: Réaliser que', url: 'https://www.dictionnaire-academie.fr/article/DNP0702' },
    ],
  },

  'fr-self-intro': {
    minutes: 40,
    problem: `Picture the first minute of a video interview with a Capgemini team lead. After *Bonjour*, they say *Présentez-vous en quelques mots*, "Introduce yourself in a few words." A few weeks into French, you can't improvise an answer, but you can prepare one and rehearse it until it sounds natural. Here you'll build a 20-second version and a 60-second version from parts you can swap.`,
    sections: [
      {
        title: 'The parts, and the words that change with you',
        body: `A work introduction has six parts, and each one is a sentence pattern you fill with your own details.

| Part | French | Meaning |
|---|---|---|
| Greeting and name | *Bonjour, je m'appelle Minh Trần.* | "Hello, my name is Minh Trần." |
| Nationality and city | *Je suis vietnamien / vietnamienne. J'habite à Hô Chi Minh-Ville.* | "I'm Vietnamese. I live in Ho Chi Minh City." |
| Work | *Je suis développeur / développeuse.* *Je suis ingénieur / ingénieure logiciel.* *J'enseigne l'anglais.* | "I'm a developer." "I'm a software engineer." "I teach English." |
| Languages | *Je parle vietnamien, anglais et un peu français.* | "I speak Vietnamese, English and a little French." |
| How long | *J'apprends le français depuis deux mois.* | "I've been learning French for two months." |
| Something you like | *J'aime beaucoup la programmation.* | "I really like programming." |

Swap in your own name and city: *J'habite à Hanoï.*

Three of these words change with your gender, so French makes you pick a form. A nationality adjective agrees with the person it describes, and in *je suis vietnamien* that person is you. Job nouns have masculine and feminine forms too. Use the forms that match you:

- *vietnamien* /vjɛt.na.mjɛ̃/ or *vietnamienne* /vjɛt.na.mjɛn/. Here the sound changes, not just the spelling.
- *développeur* /de.vlɔ.pœʁ/ or *développeuse* /de.vlɔ.pøz/.
- *ingénieur* or *ingénieure*, both /ɛ̃.ʒe.njœʁ/. Only the spelling changes, and *ingénieure* is the standard feminine form in France today.

The verbs don't change, so *j'enseigne l'anglais* is the same for everyone.

Now watch the small words, because English leads you astray here. After *je suis*, a job takes no article: *Je suis développeur*, never *Je suis un développeur*. A language usually takes no article after *parler*, but it does after *apprendre*, *enseigner* and *aimer*: *je parle anglais*, but *j'apprends le français*. And *aimer* takes an article where English has none: *J'aime la programmation*, "I like programming".

When *je* becomes *j'*, that's **elision**: a short word drops its vowel before a vowel sound. The *h* of *habite* is silent, so *je habite* becomes *j'habite*.`,
      },
      {
        title: 'From 20 seconds to 60 seconds',
        body: `Start with the short version. It answers *Présentez-vous* when time is tight, and everything else builds on it.

**20 seconds:**

> *Bonjour, je m'appelle Minh Trần. Je suis vietnamien / vietnamienne et j'habite à Hô Chi Minh-Ville. Je suis ingénieur / ingénieure logiciel de formation. Je parle vietnamien, anglais et un peu français.*

*De formation* means "by training", so the third sentence says you're a software engineer by training. That's the real meaning of *formation* from the cognates lesson.

**60 seconds:**

> *Bonjour, je m'appelle Minh Trần. Vous pouvez m'appeler Minh. Je suis vietnamien / vietnamienne et j'habite à Hô Chi Minh-Ville. Je suis ingénieur / ingénieure logiciel de formation. Actuellement, j'enseigne l'anglais, mais je voudrais travailler comme développeur / développeuse. Je parle vietnamien, anglais et un peu français. J'apprends le français depuis deux mois. J'aime beaucoup les langues et la programmation. Voilà !*

The new pieces: *Vous pouvez m'appeler Minh* is "You can call me Minh". *Actuellement* is "currently". *Je voudrais travailler comme...* is "I would like to work as...", and the job after *comme* takes no article. *Voilà !* closes it, like "So that's me."

So why the present tense in *J'apprends le français depuis deux mois*? **Depuis** means "for" or "since" when an action started in the past and is still going on. The learning hasn't stopped, so French keeps the verb in the present, where English says "have been learning".

**Vietnamese note:** Vietnamese verbs never change form, so you already express duration the French way. In *Tôi học tiếng Pháp được hai tháng rồi*, the verb *học* stays plain and *được hai tháng rồi* carries the time, just as *j'apprends* stays in the present and *depuis deux mois* carries the time.

**Vietnamese note:** Vietnamese puts the family name first: *Trần Minh*. In a French introduction, say your given name first: *Je m'appelle Minh Trần*. French forms and CVs often write the family name in capitals so nobody has to guess: *TRẦN Minh*. Colleagues will call you by your given name, so tell them which one it is: *Vous pouvez m'appeler Minh.*`,
      },
      {
        title: 'Pronunciation notes on your script',
        body: `Spend your practice time on these spots, where English habits pull you off course.

- *Je m'appelle* /ʒə ma.pɛl/. The *e* before *ll* is an open /ɛ/, and the final *e* is silent.
- *Vietnamien* /vjɛt.na.mjɛ̃/ ends in a nasal vowel, with no /n/ sound. *Vietnamienne* /vjɛt.na.mjɛn/ ends in a plain /ɛ/ and then a clear /n/.
- *Ingénieur* /ɛ̃.ʒe.njœʁ/ starts with the nasal /ɛ̃/. Don't say English "in-": there's no /ɪ/, and no /n/ before the /ʒ/.
- *J'apprends le français* /ʒa.pʁɑ̃ lə fʁɑ̃.sɛ/ has the nasal /ɑ̃/ twice. The *s* of *français* is silent.
- *Un peu* is /œ̃ pø/, and many speakers in France now say /ɛ̃ pø/. Either is fine.
- *Depuis* /də.pɥi/ has the glide /ɥ/: start on /y/ and slide quickly into /i/.

Two French ideas shape how the words join up. **Enchaînement** is linking a consonant that's always pronounced onto a next word that starts with a vowel. *J'habite à* comes out as /ʒa.bi.ta/: three syllables, no break.

**Liaison** is different. In a liaison, a final consonant that's normally silent gets pronounced because the next word starts with a vowel sound. Some liaisons are required: if you count in years, *deux‿ans* is always /dø.z‿ɑ̃/. Others are optional. *Je suis‿ingénieur* can be /ʒə sɥi.z‿ɛ̃.ʒe.njœʁ/ or /ʒə sɥi ɛ̃.ʒe.njœʁ/. Both are correct, and the liaison sounds a little more careful, which suits an interview.

The app has no audio, so use YouGlish French (https://youglish.com/french) with the accent set to France. Search these exact phrases: *je m'appelle*, *vietnamien* (or *vietnamienne*), *ingénieur*, *depuis deux mois*.`,
      },
      {
        title: 'Vous, and two questions to ask back',
        body: `French has two words for "you" to one person, and an interview needs the polite one. **Tu** is the informal "you", for friends, family and colleagues who have agreed to it. **Vous** is the polite "you", and also the plural "you" for any group. An interviewer is *vous* until they say otherwise.

The choice changes the verb: *vous travaillez* /vu tʁa.va.je/, but *tu travailles* /ty tʁa.vaj/.

French tech teams often switch to *tu* quickly, and the switch is usually offered out loud: *On se tutoie ?*, "Shall we use *tu*?" Accept with *Oui, bien sûr !* After that, *Bonjour* can relax into *Salut*, an informal "hi".

Near the end of an interview, you'll hear *Vous avez des questions ?* ("Do you have any questions?"). Have two ready:

- *Quelles technologies est-ce que l'équipe utilise ?* "Which technologies does the team use?"
- *Depuis combien de temps est-ce que vous travaillez chez Capgemini ?* "How long have you been working at Capgemini?"

*Est-ce que* /ɛs.kə/ turns a statement into a question without changing the word order. *Chez* /ʃe/ means "at" a company. The second question is *depuis* plus the present again. Say *Capgemini* the French way, with a soft *g* like the *j* of *je*, and check it on YouGlish.`,
      },
    ],
    example: {
      title: 'Rehearse your 20-second introduction until it comes without the page',
      steps: [
        `Without looking at the scripts, write your own 20-second version by hand: greeting and name, nationality and city, work, languages. Pick one form for each gendered word. Look back at the first table only if you get stuck.`,
        `Read it aloud three times with a timer. Aim for about 20 seconds at a calm pace. If you're far over, you're probably pausing between words, so link them with enchaînement instead, as in *j'habite à* /ʒa.bi.ta/.`,
        `Record yourself on your phone. Then search three key words on YouGlish French with the accent set to France: your form of *vietnamien*, your job word, and *depuis*. Play a French speaker, then yourself, and write down one difference for each word.`,
        `Re-record, fixing those three words. Then turn the page over and say the whole thing without reading. Repeat until you get through it twice in a row without stopping.`,
        `Finally, open the app's coach, choose **Role-play**, and pick the self-introduction scenario, "Introduce yourself to a new team". The coach plays a team lead welcoming you. Introduce yourself, and when the coach replies, ask one of your two questions back with *vous*.`,
      ],
      result: `With your own name and forms, your written version should match the 20-second script in the second section nearly word for word. Then check four things:

- Your gender forms agree with each other: *vietnamien* with *ingénieur*, or *vietnamienne* with *ingénieure*.
- There's no article before the job: *ingénieur logiciel*, not *un ingénieur logiciel*.
- On the recording, *vietnamien* ends in the nasal /ɛ̃/, or *vietnamienne* ends in a clear /n/.
- It takes about 20 seconds. At a calm learner's pace of one and a half to two words per second, the script's 28 words take 15 to 20 seconds.

If all four hold and you said it twice without the page, this version is ready. Run the same routine on the 60-second version next.`,
    },
    misconception: {
      claim: `"I've been learning French for two months" is about time that has already gone by, so French needs a past tense: *J'ai appris le français depuis deux mois.*`,
      correction: `French uses the present with *depuis* for anything still going on: *J'apprends le français depuis deux mois.* *J'ai appris* is in the **passé composé**. The passé composé is the main French past tense, used for completed actions, so it suggests the learning is over. For a finished stretch of time, French uses *pendant*: *J'ai appris le français pendant deux mois* means you studied it for two months and then stopped. If you teach the English present perfect continuous, this is where that instinct works against you.`,
    },
    recap: [
      `A work introduction is six swappable parts: greeting and name, nationality and city, work, languages, how long you've been learning, and one thing you like.`,
      `Nationality and job words agree with you: *vietnamien* or *vietnamienne*, *développeur* or *développeuse*, *ingénieur* or *ingénieure*. A job after *je suis* takes no article.`,
      `*Depuis* plus the present describes something still going on: *J'apprends le français depuis deux mois.*`,
      `Use *vous* in an interview, have two questions ready, and rehearse by recording yourself and checking key words on YouGlish until you can say it without the page.`,
    ],
    checks: [
      {
        kind: 'quick',
        question: `Which three words in the introduction change with the speaker's gender? Give both forms of each, and say which pair sounds the same.`,
        answer: `*Vietnamien* / *vietnamienne*, *développeur* / *développeuse*, and *ingénieur* / *ingénieure*. *Ingénieur* and *ingénieure* sound the same, /ɛ̃.ʒe.njœʁ/; only the spelling differs. The verbs *j'habite*, *je parle*, *j'apprends* and *j'enseigne* don't change at all.`,
      },
      {
        kind: 'scenario',
        question: `You play back your recording and hear yourself say: *Je suis un ingénieur logiciel. J'ai appris le français depuis deux mois.* What are the two mistakes, and how do you fix them?`,
        answer: `First, a job after *je suis* takes no article: *Je suis ingénieur logiciel*, or *ingénieure logiciel* if that's your form. Second, learning that is still going on takes the present with *depuis*: *J'apprends le français depuis deux mois.* *J'ai appris* would suggest you've stopped learning.`,
      },
      {
        kind: 'transfer',
        question: `At a Capgemini meetup, a French developer says: *Salut ! Moi, c'est Thomas. On se tutoie ?* (*Moi, c'est Thomas* means "I'm Thomas".) How do you answer, and what changes in your two questions?`,
        answer: `He's offering *tu*, so accept it and match his tone: *Salut Thomas ! Oui, bien sûr. Je m'appelle Minh.* Your *je* sentences don't change. In the questions, *vous travaillez* becomes *tu travailles*: *Depuis combien de temps est-ce que tu travailles chez Capgemini ?* The technologies question has no "you" in it, so it stays the same.`,
      },
    ],
    sources: [
      { title: "Tex's French Grammar (UT Austin): depuis and the present", url: 'https://www.laits.utexas.edu/tex/gr/pred1.html' },
      { title: 'Lawless French: optional liaisons', url: 'https://www.lawlessfrench.com/pronunciation/optional-liaisons/' },
      { title: 'YouGlish French', url: 'https://youglish.com/french' },
    ],
  },
};
