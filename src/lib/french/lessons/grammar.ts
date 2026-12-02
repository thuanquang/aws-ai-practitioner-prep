import type { InterviewLessonSet } from '../../interview/lesson-types';

/**
 * Grammar gap lessons for the French A0 → B1 track (days 1 to 56). They fill what the external
 * courses leave out: explanations contrasted with English and, where it helps, with Vietnamese.
 * Standard metropolitan French. Rules and examples were checked against the sources listed per lesson.
 */
export const grammarLessons: InterviewLessonSet = {
  'fr-gender-articles': {
    minutes: 40,
    problem: `A French colleague on your new team sends you a short message: *J'ai une question sur le projet et sur la réunion de demain.* You recognize *question*, *projet* and *réunion* from English, but each one comes with a different small word in front: *une*, *le*, *la*. When you reply, you will have to choose those small words yourself, and a wrong one is among the first things a French listener notices.`,
    sections: [
      {
        title: 'Gender belongs to the word, not the thing',
        body: `Every French noun belongs to one of two classes: masculine or feminine. This class is called **grammatical gender**. English has gender only in *he*, *she* and *it*, and those follow meaning. French gender is a property of the word itself.

For people, gender usually follows the person. *Un collègue* is a male colleague, and *une collègue* is a female one. For things and ideas, gender is arbitrary. *Le bureau* "the desk, the office" is masculine. *La table* "the table" is feminine. Nothing about a table is feminine. The word just is.

So why care, if the meaning is the same either way? Because gender gets copied. The article in front of the noun shows it. Adjectives after the noun change to match it. Later, the pronoun that replaces the noun, *il* or *elle*, follows it too. One noun's gender shapes most of the words around it.

**Vietnamese note:** You already learn each Vietnamese noun with a small word that depends on it: *con mèo* "cat", *cái bàn* "table", *chiếc xe* "vehicle". That small word is a **classifier**. Learn French nouns the same way, with their article. The difference is the reason behind the choice. Vietnamese classifiers mostly follow the kind of thing, like *con* for animals. French gender mostly follows nothing you can see, so you memorize it word by word.`,
      },
      {
        title: 'Three families of articles',
        body: `English has *the*, *a* and sometimes *some*. French has three families of articles, and each family has masculine, feminine and plural forms.

| | Masculine | Feminine | Before a vowel sound | Plural |
|---|---|---|---|---|
| Definite, "the" | *le* | *la* | *l'* | *les* |
| Indefinite, "a, an" | *un* | *une* | *un* or *une* (no change) | *des* |
| Partitive, "some" (an amount) | *du* | *de la* | *de l'* | *des* |

The definite article works like *the*: *le projet* "the project", *la réunion* "the meeting". Before a vowel sound, *le* and *la* both shrink to *l'*: *l'ordinateur* "the computer", *l'équipe* "the team". This dropping of a vowel before another vowel is called **elision**. Most words that start with *h* count as starting with a vowel, as in *l'heure* "the hour", because the *h* is silent. A few don't, and dictionaries mark them.

The indefinite article works like *a* or *an*: *un projet*, *une réunion*. It never shrinks before a vowel: *un ordinateur*, *une équipe*.

The **partitive article** means "some" of something you don't count. *Je bois du café* means "I drink coffee". *J'ai du travail* means "I have work to do". *Il y a de l'eau* means "There's water". *Il y a* is a fixed phrase meaning "there is" or "there are".

Here's the contrast that matters most for an English speaker. English often uses no article at all, as in "I like coffee". French almost never leaves the article out, so it has to pick one:

- For a thing in general, use the definite article: *J'aime le café* "I like coffee".
- For an amount of it, use the partitive: *Je bois du café* "I'm drinking coffee".
- For several countable things, use *des*: *J'ai des collègues à Paris* "I have colleagues in Paris". English can drop "some" here. French can't drop *des*.`,
      },
      {
        title: 'After a negative: de',
        body: `A negative sentence in French wraps the verb in *ne … pas*, and the negation lesson covers that fully. For now, you need one effect it has on articles.

After a negative verb, *un*, *une*, *des* and the partitive articles all become *de*. Before a vowel, that's *d'*. The idea is that there's zero of the thing, so there's no "a" or "some" left to describe.

| Positive | Negative |
|---|---|
| *J'ai une voiture.* "I have a car." | *Je n'ai pas de voiture.* "I don't have a car." |
| *Il y a du café.* "There's coffee." | *Il n'y a pas de café.* "There's no coffee." |
| *J'ai des questions.* "I have questions." | *Je n'ai pas de questions.* "I have no questions." |
| *J'ai un ordinateur.* "I have a computer." | *Je n'ai pas d'ordinateur.* "I don't have a computer." |

Two exceptions keep this from being a blind rule. First, the definite article never changes: *Je n'aime pas le café* "I don't like coffee". Second, after the verb *être* "to be", the article stays. *C'est* means "it is" or "this is", and *ce n'est pas* is its negative. So you say *Ce n'est pas un bug, c'est une fonctionnalité* "It's not a bug, it's a feature", and the *un* survives.`,
      },
      {
        title: 'Remembering gender: endings, and the article on every card',
        body: `You can't reason your way to a noun's gender from its meaning. But you can often predict it from the ending. These patterns hold for most nouns, not all:

| Usually feminine | Examples | Usually masculine | Examples |
|---|---|---|---|
| *-tion*, *-sion* | *la solution*, *la version* | *-ment* | *le déploiement*, *le document* |
| *-té* | *la sécurité*, *la qualité* | *-age* | *le stockage*, *le message* |
| *-ure* | *la signature*, *la voiture* | *-eau* | *le bureau*, *le niveau* "the level" |
| *-ance*, *-ence* | *la maintenance*, *la différence* | *-isme* | *le mécanisme* |

Now the honest caveats. *La page* and *une image* end in *-age*, and both are feminine. *L'eau* "water" ends in *-eau*, and it's feminine. *Le silence* ends in *-ence*, and it's masculine. And a final *-e* does not mean feminine: *le problème*, *le système* and *le programme* are all masculine. Use the endings as a first guess, then check.

The habit that actually works is simple: never learn a noun alone. In Anki, the card says *la réunion*, not *réunion*. Said aloud enough times, *la réunion* starts to sound right and *le réunion* starts to sound wrong. That feeling is what native speakers rely on.

Three articles hide the gender, so keep them off your cards: *l'*, and the plurals *les* and *des*, which are the same for both genders. *L'équipe* doesn't tell you that *équipe* is feminine, so the card should say *une équipe*. A dictionary marks gender, often as *nm* for a masculine noun and *nf* for a feminine one. English tech words used in French are mostly masculine, like *le bug* and *le cloud*, but check each one.

Finally, adjectives follow the noun. They take the noun's gender and number, and this matching is called **agreement**. Add *-e* for feminine and *-s* for plural:

| | Singular | Plural |
|---|---|---|
| Masculine | *un projet important* | *des projets importants* |
| Feminine | *une réunion importante* | *des réunions importantes* |

Here the *-e* changes the sound. *Important* /ɛ̃.pɔʁ.tɑ̃/ ends in a nasal vowel, and *importante* /ɛ̃.pɔʁ.tɑ̃t/ lets you hear the *t*. An adjective that already ends in *-e* doesn't change: *un problème simple*, *une solution simple*. Most adjectives come after the noun. A few short ones, like *nouveau* "new", come before it.

Agreement includes you. When an adjective describes you, it matches your own gender. A man says *Je suis prêt* "I'm ready", and a woman says *Je suis prête*.`,
      },
    ],
    example: {
      title: 'Label a team board, then negate it',
      steps: [
        `Here are six nouns from a team's task board: *solution*, *déploiement*, *sécurité*, *stockage*, *page*, *problème*. Write each one with *le* or *la*, using the endings table. Mark any word where the ending would mislead you.`,
        `Rewrite each one with *un* or *une*, the way it should appear on an Anki card. Then add the adjective *important* to *solution*, *déploiement* and *page*, making it agree each time.`,
        `Fill each blank, and name the article family you used: *Je bois ___ café.* / *J'aime ___ café.* / *Il y a ___ documentation sur le projet.* / *J'ai ___ questions.* (*Documentation* is feminine and, here, uncountable.)`,
        `Make these four sentences negative with *ne … pas*, changing the article only where the rule says so: *Il y a de la documentation.* / *J'ai des questions.* / *J'ai un ordinateur.* / *C'est un problème.*`,
        `Say every answer aloud with its article. Then check them against the result below.`,
      ],
      result: `Step 1: *la solution* (*-tion*), *le déploiement* (*-ment*), *la sécurité* (*-té*), *le stockage* (*-age*), *la page* and *le problème*. The last two are the traps: *page* ends in *-age* but is feminine, and *problème* ends in *-e* but is masculine. Step 2: *une solution importante*, *un déploiement important*, *une page importante*. Step 3: *du café* (partitive, an amount), *le café* (definite, coffee in general), *de la documentation* (partitive, uncountable), *des questions* (indefinite plural). Step 4: *Il n'y a pas de documentation.* *Je n'ai pas de questions.* *Je n'ai pas d'ordinateur.* *Ce n'est pas un problème.* The last one keeps *un* because the verb is *être*.`,
    },
    misconception: {
      claim: `A wrong article is a small slip. People will understand me anyway, so I can learn genders later.`,
      correction: `People will usually understand you, and that part is true. But gender doesn't stay on the article. It's copied onto every adjective and, later, onto pronouns, so one wrong gender produces several errors per sentence. A few nouns even change meaning with gender: *le poste* is "the job, the position", and *la poste* is "the post office". And "later" means relearning hundreds of words you've already drilled without their article. Putting *un* or *une* on the card from day one costs you nothing.`,
    },
    recap: [
      `Every French noun is masculine or feminine. For things, gender belongs to the word, not the meaning, so you learn it together with the word.`,
      `Definite *le, la, l', les* is "the" or a thing in general. Indefinite *un, une, des* is "a" or countable "some". Partitive *du, de la, de l'* is an uncountable amount. French rarely leaves the article out.`,
      `After a negative verb, *un, une, des, du, de la* and *de l'* become *de* or *d'*. The definite article stays, and so does any article after *être*.`,
      `Endings such as *-tion* and *-té* (feminine) or *-ment* and *-age* (masculine) give a first guess. Every Anki card carries *un* or *une*, never *l'*, *les* or *des*.`,
    ],
    checks: [
      {
        kind: 'quick',
        question: `Fill each blank and name the rule: *Je cherche ___ solution.* / *Il n'y a pas ___ solution.* / *Ce n'est pas ___ solution.*`,
        answer: `*une*, *de*, *une*. *Solution* is feminine, as the *-tion* ending predicts, so the indefinite article is *une*. After the negative *il n'y a pas*, *une* becomes *de*. After *ce n'est pas*, the verb is *être*, so the article stays *une*.`,
      },
      {
        kind: 'scenario',
        question: `You're making Anki cards from an episode of your course and meet three nouns: *l'application*, *l'environnement* and *les données* "the data". How do you write the three cards?`,
        answer: `None of these articles shows the gender, because *l'* and *les* hide it. So you look each noun up and write it with *un* or *une*: *une application* (feminine, as *-tion* predicts), *un environnement* (masculine, as *-ment* predicts) and *une donnée*, since the dictionary marks *donnée* as *nf*. A card that says *l'application* would leave you guessing every time you add an adjective.`,
      },
      {
        kind: 'transfer',
        question: `Write in French: "This isn't a problem: there's no bug, and there's coffee."`,
        answer: `*Ce n'est pas un problème : il n'y a pas de bug, et il y a du café.* *Un* stays after *ce n'est pas* because the verb is *être*. *Un bug* becomes *de bug* after the negative *il n'y a pas*. And coffee as an amount needs the partitive *du*, where English uses no article at all. French puts a space before the colon.`,
      },
    ],
    sources: [
      { title: "Tex's French Grammar: gender of nouns", url: 'https://laits.utexas.edu/tex/gr/no3.html' },
      { title: "Tex's French Grammar: partitive articles", url: 'https://laits.utexas.edu/tex/gr/det5.html' },
      { title: 'Wikipedia: French articles and determiners', url: 'https://en.wikipedia.org/wiki/French_articles_and_determiners' },
    ],
  },

  'fr-verbs-system': {
    minutes: 40,
    problem: `On a video call, a colleague in Paris asks you *Tu vas tester la nouvelle version aujourd'hui ?* An hour later, the client's project manager writes *Vous allez tester la version quand ?* To answer both, you need *je vais*, so that's three forms of the verb *aller* before you've even said what you're testing. French verbs change with the person, and the most common ones are irregular, but the system is smaller than it looks.`,
    sections: [
      {
        title: 'Subject pronouns, and the two kinds of "you"',
        body: `A **subject pronoun** is the word that stands for whoever does the action, like *I* or *they*. French has these:

| French | English | Notes |
|---|---|---|
| *je* (*j'* before a vowel) | I | *j'aime*, *j'habite* |
| *tu* | you | one person you're close to |
| *il* | he, it | "it" for a masculine noun |
| *elle* | she, it | "it" for a feminine noun |
| *on* | we (in speech), people | takes the same verb form as *il* |
| *nous* | we | the norm in writing and formal speech |
| *vous* | you | polite, or more than one person |
| *ils* | they | men, masculine nouns, or a mixed group |
| *elles* | they | only women, or only feminine nouns |

Two rows connect straight back to gender. French has no word for "it". A thing is *il* or *elle*, depending on the noun: *Le serveur ? Il est en panne.* "The server? It's down." *La réunion ? Elle commence à 9 h.* "The meeting? It starts at 9." And a group becomes *ils* as soon as one masculine member is in it.

*On* needs a word of warning. Textbooks translate it as "one", but in everyday speech it mostly means "we": *On commence ?* "Shall we start?" It always takes the *il* form of the verb.

Now "you". English has one word. French has two, and choosing one says something about the relationship. *Tu* is for one person you're close to: a friend, family, a child, or a peer on an informal team. *Vous* is for one person you're being polite to, and for any group of two or more.

**Vietnamese note:** Vietnamese picks "you" by age, gender and relationship: *anh*, *chị*, *em*, *bạn*, *cô*, *chú* and more. "I" changes too. You might call yourself *em* with an older colleague, and *anh* or *chị* with a younger one, depending on your gender. French is much simpler. *Je* never changes, and "you" has only two choices. So you ask yourself only two things: are we close, and is this one person or several?

At work, the rule is short. With a client, a manager you don't know, or anyone in an interview, use *vous* until the other person invites you to switch. Many French tech teams move to *tu* quickly between colleagues, but let the other person offer it. You'll often hear the offer as *On peut se tutoyer ?* "Can we say *tu* to each other?"`,
      },
      {
        title: 'Four irregular verbs you will use in almost every sentence',
        body: `These four verbs are irregular, so you can't work out their forms from a pattern. They're also the four most useful verbs in French, so learn them as whole tables:

| | *être* "to be" | *avoir* "to have" | *aller* "to go" | *faire* "to do, to make" |
|---|---|---|---|---|
| je / j' | suis | ai | vais | fais |
| tu | es | as | vas | fais |
| il / elle / on | est | a | va | fait |
| nous | sommes | avons | allons | faisons |
| vous | êtes | avez | allez | faites |
| ils / elles | sont | ont | vont | font |

Read each column aloud, with the pronoun every time, because that's how you'll use them.

A few uses don't match English:

- A job takes no article after *être*. "I'm a developer" is *Je suis développeur* if you're a man and *Je suis développeuse* if you're a woman. Like an adjective, the noun changes with your gender.
- Age uses *avoir*: *J'ai 25 ans*, literally "I have 25 years".
- *Faire* covers many English verbs: *Je fais une démo* "I'm doing a demo", *On fait une pause ?* "Shall we take a break?"

Two pronunciation points save real confusion. In *nous faisons*, the *fai* sounds like the *e* in *je*: /nu fə.zɔ̃/. And *ils sont* "they are" and *ils ont* "they have" differ by a single sound: /il sɔ̃/ with an s, /il zɔ̃/ with a z. That z comes from liaison. **Liaison** is when a normally silent final consonant is pronounced because the next word starts with a vowel sound. To hear the pair, search YouGlish French (https://youglish.com/french) for *ils ont*, then for *ils sont*.`,
      },
      {
        title: 'Regular -er verbs, and why the pronoun is never optional',
        body: `Most French verbs end in *-er*, and almost all of them follow one pattern. New verbs join this group too: *scanner* "to scan" and *cliquer* "to click" are -er verbs. So one pattern gives you thousands of verbs.

To conjugate one, remove *-er*. What's left is called the **stem**, and it never changes. Then add an ending for each person. Here is *parler* "to speak", with how each form sounds:

| Written | Sounds like | Ending |
|---|---|---|
| *je parle* | /ʒə paʁl/ | -e |
| *tu parles* | /ty paʁl/ | -es |
| *il / elle / on parle* | /il paʁl/ | -e |
| *nous parlons* | /nu paʁ.lɔ̃/ | -ons |
| *vous parlez* | /vu paʁ.le/ | -ez |
| *ils / elles parlent* | /il paʁl/ | -ent |

Look at the middle column. *Parle*, *parles*, *parle* and *parlent* all sound exactly the same: /paʁl/. The *-e*, *-es* and *-ent* endings are written but never pronounced. That's five different spellings, but only three different sounds.

This is why French always needs the subject pronoun. In spoken French, the ending usually tells the listener nothing about who is acting. The pronoun does that job, so it can't be dropped.

Even *il parle* and *ils parlent* sound identical. With a verb that starts with a vowel, liaison tells them apart: *il aime* /il ɛm/ "he likes", *ils aiment* /il zɛm/ "they like". With *je*, elision applies: *j'aime*, *j'habite* "I live".

Regular verbs you'll use at work include *travailler* "to work", *tester*, *utiliser* "to use", *préparer* and *terminer* "to finish". A few -er verbs change their spelling slightly, like *commencer* (*nous commençons*), and your course will flag them.

**Vietnamese note:** Vietnamese verbs never change: *tôi làm*, *bạn làm*, *họ làm*. Spoken French -er verbs are closer to that than their spelling suggests, because most forms sound the same. But Vietnamese also drops the subject when the context is clear, as in *Ăn cơm chưa?* "Have you eaten?" French can't do that. With the ending silent, the pronoun is the only signal of who is acting.

One more contrast with English. French has no separate progressive form. *Je teste la nouvelle version* means both "I test the new version" and "I'm testing the new version". When you really need to stress "right now", use *être en train de* plus the infinitive: *Je suis en train de tester*.`,
      },
      {
        title: 'The near future: aller + infinitive',
        body: `You can already talk about the future, with a verb you've just learned. The **near future** is *aller* in the present, followed by a second verb in the infinitive. It works just like English "going to":

- *Je vais tester la nouvelle version.* "I'm going to test the new version."
- *On va faire une démo vendredi.* "We're going to do a demo on Friday."
- *Ils vont arriver à 10 h.* "They're going to arrive at 10."

Only *aller* changes with the person. The second verb stays in the infinitive, whoever the subject is. In speech, French uses this form for most plans, so it carries you a long way before you need the simple future tense. To make it negative, wrap *ne … pas* around *aller*, the conjugated verb: *Je ne vais pas tester aujourd'hui.*`,
      },
    ],
    example: {
      title: 'Write and say a stand-up update',
      steps: [
        `Here's a five-line update with the verbs left in the infinitive. Write each verb in the right form. (1) *Je (être) développeur* or *développeuse*, whichever matches you. (2) *On (travailler) sur une application de paiement.* (3) *Nous (avoir) un problème avec la page de connexion* "the login page". (4) *Aujourd'hui, je (tester) la nouvelle version.* (5) *Vendredi, les clients (aller) voir la démo.*`,
        `Change the subject of lines 2 and 4 to *ils*, and say both versions of each line aloud. Write down whether the verb sounds different.`,
        `Rewrite line 4 in the near future. Then make that new sentence negative.`,
        `Your update ends with a question to a teammate: *Tu as cinq minutes après la réunion ?* "Do you have five minutes after the meeting?" Rewrite it for the client's project manager.`,
        `Rewrite line 2 with *nous* instead of *on*, as you would in an email. Then check everything against the result.`,
      ],
      result: `Step 1: (1) *Je suis développeur* or *Je suis développeuse*, with no article. (2) *On travaille*, because *on* takes the *il* form. (3) *Nous avons*, which links in speech as /nu za.vɔ̃/. (4) *Je teste*, which also means "I'm testing". (5) *Les clients vont voir la démo*, with *voir* "to see" left in the infinitive. Step 2: the verb doesn't change its sound. *Travaillent* and *travaille* are both /tʁa.vaj/, and *testent* and *teste* are both /tɛst/. Only the pronoun tells the listener who is acting, which is the whole reason it's never optional. Step 3: *Aujourd'hui, je vais tester la nouvelle version.* Negative: *Aujourd'hui, je ne vais pas tester la nouvelle version.* Step 4: *Vous avez cinq minutes après la réunion ?* Step 5: *Nous travaillons sur une application de paiement.*`,
    },
    misconception: {
      claim: `"I am testing" has "am" in it, so French needs *être* too: *Je suis teste*, or *Je suis testant*.`,
      correction: `English builds its progressive with "be" + "-ing", and French has no such form. The plain present *je teste* already means "I'm testing". *Je suis teste* is a mistake almost every English speaker makes early, because the "am" feels necessary. If you need to stress that it's happening right now, say *Je suis en train de tester*. For a plan, use the near future: *Je vais tester*.`,
    },
    recap: [
      `French has no "it" and two words for "you". Things are *il* or *elle* by gender. *Tu* is close and singular, *vous* is polite or plural, and at work you use *vous* until invited to switch. *On* usually means "we" in speech.`,
      `*Être*, *avoir*, *aller* and *faire* are irregular, so you learn them as whole tables.`,
      `Regular -er verbs add -e, -es, -e, -ons, -ez, -ent to the stem. Four of the six forms sound the same, which is why the subject pronoun is never optional.`,
      `*Aller* + infinitive is the near future: *Je vais tester.*`,
    ],
    checks: [
      {
        kind: 'quick',
        question: `What do *Ils ont une réunion.* and *Ils sont en réunion.* mean, and what single sound tells them apart?`,
        answer: `*Ils ont une réunion* means "They have a meeting", and *Ils sont en réunion* means "They are in a meeting". The difference is /z/ versus /s/. In *ils ont*, the silent s of *ils* is pronounced /z/ by liaison, because *ont* starts with a vowel: /il zɔ̃/. In *ils sont*, you hear the s at the start of *sont*: /il sɔ̃/.`,
      },
      {
        kind: 'scenario',
        question: `Your interview with a French manager starts with *Vous pouvez vous présenter ?* "Can you introduce yourself?" A week later, a developer on the team, about your age, messages you: *Salut ! Tu as une minute ?* Which "you" do you use with each of them, and what would make you switch with the manager?`,
        answer: `Use *vous* with the manager: it's an interview, the relationship is formal, and the manager used *vous* too. Use *tu* with the developer, a peer on an informal team who chose *tu* first. With the manager, switch only if they invite it, for example with *On peut se tutoyer ?* *Vous* is never rude, while *tu* first with an interviewer can sound disrespectful.`,
      },
      {
        kind: 'transfer',
        question: `*Installer* "to install" is a regular -er verb that starts with a vowel. Conjugate it for *je*, *il*, *nous* and *ils*. Which two of those forms are hardest to tell apart by ear? Then say "We're going to install the update" with *on* (*la mise à jour* means "the update").`,
        answer: `*J'installe* (elision turns *je* into *j'*), *il installe*, *nous installons*, *ils installent*. *Il installe* /il ɛ̃s.tal/ and *ils installent* /il zɛ̃s.tal/ are the hardest pair: the endings are silent, so only the liaison /z/ shows the plural. The near future is *On va installer la mise à jour*: *aller* in the *il* form because of *on*, and *installer* stays in the infinitive.`,
      },
    ],
    sources: [
      { title: "Tex's French Grammar: subject pronouns", url: 'https://laits.utexas.edu/tex/gr/pro2.html' },
      { title: "Tex's French Grammar: regular -er verbs", url: 'https://laits.utexas.edu/tex/gr/ver1.html' },
      { title: 'Lawless French: subject pronouns tu vs vous', url: 'https://www.lawlessfrench.com/grammar/subject-pronouns-tu-vs-vous/' },
    ],
  },

  'fr-negation-questions': {
    minutes: 40,
    problem: `On a call with a French client, someone says *On ne peut pas déployer vendredi* "We can't deploy on Friday", and you aren't sure whether you just heard a yes or a no. You want to ask them to repeat, and then ask what a word means, politely and without freezing. For that moment you need two tools: recognizing a negative, and asking a question at the right level of politeness.`,
    sections: [
      {
        title: 'Saying no: two pieces around the verb',
        body: `English makes a sentence negative with "not", and usually adds "do": "I speak" becomes "I don't speak". French never adds a "do" verb. Instead, it wraps the conjugated verb in two pieces: *ne* before it and *pas* after it.

- *Je parle français.* → *Je ne parle pas français.*
- *Je travaille le lundi.* → *Je ne travaille pas le lundi.* "I don't work on Mondays."

*Ne* becomes *n'* before a vowel or a silent *h*, by elision: *Je n'ai pas le temps* "I don't have time", *Ce n'est pas grave* "It's not a big deal". When there are two verbs, as in the near future, the wrap goes around the conjugated one, *aller*: *Je ne vais pas tester.*

Swap *pas* for another word and you get other negatives. The pattern stays the same:

| Negative | Meaning | Example |
|---|---|---|
| *ne … pas* | not | *Je ne comprends pas.* "I don't understand." |
| *ne … jamais* | never | *Il ne teste jamais le code.* "He never tests the code." |
| *ne … plus* | not anymore, no more | *Le serveur ne répond plus.* "The server isn't responding anymore." |
| *ne … rien* | nothing, not anything | *Je ne comprends rien.* "I don't understand anything." |

In *ne … plus*, the s of *plus* is silent: /ply/. And the article rule from the gender lesson applies to all of these: *Il n'y a plus de café* "There's no more coffee".

In casual speech, *ne* often disappears: *Je sais pas* "I don't know", *C'est pas grave*. In fast speech, *je sais pas* can shrink further, to something like *chais pas*. To hear it, search YouGlish French (https://youglish.com/french) for *je sais pas*. So which piece carries the meaning? In speech, *pas*. That's why *pas* is never dropped, while *ne* often is.

Learn to recognize the short form, because you'll hear it constantly. But keep *ne* in your own French, for two reasons. Standard written French requires it, so an email without it looks careless. And in an interview, a dropped *ne* can sound too casual, while a kept one never sounds wrong.

**Vietnamese note:** Vietnamese says "not" with one word before the verb: *Tôi không hiểu* "I don't understand". French needs two. If the second piece feels strange, think of the Vietnamese question frame *có … không*, as in *Bạn có hiểu không?* "Do you understand?" That's two pieces with the verb between them, and *ne … pas* has the same shape.`,
      },
      {
        title: 'Three ways to ask a yes/no question',
        body: `A yes/no question can be built three ways. All three mean the same thing. What changes is the register. **Register** is how formal a sentence sounds.

1. **Rising intonation.** Keep the statement exactly as it is, and let your voice rise at the end: *Vous parlez anglais ?* This is the most common way in conversation.
2. **With *est-ce que*.** *Est-ce que* /ɛs.kə/ is a fixed phrase, literally "is it that". It turns any statement into a question without moving a word: *Est-ce que vous parlez anglais ?* Before a vowel, it becomes *est-ce qu'*: *Est-ce qu'il est là ?* "Is he here?" It's neutral, so it works in speech and in writing, with anyone.
3. **Inversion.** Swap the subject pronoun and the verb, and join them with a hyphen: *Parlez-vous anglais ?* This swap is called inversion, and it's the formal way. You'll see it in careful writing and in fixed phrases like *Comment allez-vous ?* "How are you?"

Inversion has one wrinkle. When the verb ends in a vowel and the pronoun is *il*, *elle* or *on*, French inserts *-t-* so the two vowels don't collide: *A-t-il un ordinateur ?* "Does he have a computer?", *Parle-t-elle français ?* "Does she speak French?" If the verb already ends in *-t* or *-d*, that letter is pronounced and nothing is added: *Est-il là ?* Avoid inversion with *je*, and use *est-ce que* there instead.

So which should you use? Rising intonation with colleagues who say *tu* to you. *Est-ce que* as your safe default everywhere else, including interviews. Inversion when you write formally, for example in an email to a client.

One answer word catches English speakers. When someone asks a negative question and the answer is "yes, actually", French uses *si*, not *oui*: *Tu ne viens pas à la réunion ?* "Aren't you coming to the meeting?" *Si, je viens !* "Yes, I am!"

**Vietnamese note:** Vietnamese usually marks a yes/no question with a word, such as *không* or *chưa* at the end, and pitch mainly carries each word's tone. French has no tones, so pitch belongs to the whole sentence. A rise on the last syllable is enough to make a question, and it doesn't change the meaning of any word.`,
      },
      {
        title: 'Question words, and phrases that rescue you at work',
        body: `For an open question, add a question word:

| Word | Meaning | Example |
|---|---|---|
| *qui* | who | *Qui fait la démo ?* "Who's doing the demo?" |
| *que* / *quoi* | what | *Qu'est-ce que tu fais ?* / *Tu fais quoi ?* "What are you doing?" |
| *où* | where | *Où est la salle de réunion ?* "Where's the meeting room?" |
| *quand* | when | *Quand est-ce que la réunion commence ?* "When does the meeting start?" |
| *comment* | how | *Comment ça marche ?* "How does it work?" |
| *pourquoi* | why | *Pourquoi est-ce que le test ne passe pas ?* "Why isn't the test passing?" |
| *combien* | how much, how many | *Ça coûte combien ?* "How much does it cost?" |
| *quel* / *quelle* | which, what | *Quelle version ?* "Which version?" |

*Que* and *quoi* are the same word in two positions. *Que* goes at the front, usually inside *qu'est-ce que*. *Quoi* goes at the end, in casual speech. *Quel* agrees with its noun, like an adjective: *quel projet*, *quelle version*, *quels projets*, *quelles versions*. All four forms sound the same: /kɛl/.

The question word moves with the register:

| Register | Where the word goes | Example |
|---|---|---|
| Casual | at the end | *Vous travaillez où ?* |
| Neutral | before *est-ce que* | *Où est-ce que vous travaillez ?* |
| Formal | before an inverted verb | *Où travaillez-vous ?* |

Finally, learn these phrases whole, because your first French meetings will need them. *Vous pouvez* means "you can", and *s'il vous plaît* means "please".

- *Est-ce que vous pouvez répéter, s'il vous plaît ?* "Could you repeat that, please?"
- *Vous pouvez parler plus lentement, s'il vous plaît ?* "Could you speak more slowly, please?"
- *Qu'est-ce que ça veut dire ?* "What does that mean?" Literally, "What is it that that wants to say?"
- *Comment on dit « deploy » en français ?* "How do you say 'deploy' in French?" This is the spoken form. In writing, use *Comment dit-on « deploy » en français ?* (The answer is *déployer*.)
- *Je ne comprends pas.* "I don't understand." At work, keep the *ne*.`,
      },
    ],
    example: {
      title: 'Turn one statement into every form',
      steps: [
        `Start from *Vous travaillez sur le projet.* "You're working on the project." Write it as a negative three times: with *pas*, with *jamais* and with *plus*.`,
        `Write the three yes/no questions from the same statement: intonation, *est-ce que* and inversion. Note which one you'd send to a client by email.`,
        `Change the subject to *elle* and redo the inversion. Decide whether it needs *-t-*, and why.`,
        `Ask where she works, once in each register: casual, neutral and formal.`,
        `In a meeting, someone says *la MEP* and you don't know it. Write the two sentences you'd use: one asking them to repeat, one asking what it means. Then check everything against the result.`,
      ],
      result: `Step 1: *Vous ne travaillez pas sur le projet.* *Vous ne travaillez jamais sur le projet.* *Vous ne travaillez plus sur le projet.* Step 2: *Vous travaillez sur le projet ?* *Est-ce que vous travaillez sur le projet ?* *Travaillez-vous sur le projet ?* The inverted one suits a client email. Step 3: *Travaille-t-elle sur le projet ?* It needs *-t-*, because *travaille* ends in a vowel and *elle* starts with one. Step 4: *Elle travaille où ?* *Où est-ce qu'elle travaille ?* *Où travaille-t-elle ?* Notice *qu'* before *elle*. Step 5: *Est-ce que vous pouvez répéter, s'il vous plaît ?* and *Qu'est-ce que ça veut dire, « MEP » ?* In French IT, *la MEP* is *la mise en production*, putting a release into production.`,
    },
    misconception: {
      claim: `*Est-ce que* is a beginner's crutch. Real French speakers use inversion, so I should practice inversion for speaking.`,
      correction: `It's closer to the reverse. In conversation, native speakers mostly ask with rising intonation or *est-ce que*. Inversion sounds formal, even stiff, in casual talk, apart from fixed phrases like *Comment allez-vous ?* *Est-ce que* is standard French at every level, spoken and written. Learn to recognize inversion for reading and use it in formal emails, but speak with the other two.`,
    },
    recap: [
      `*Ne … pas* wraps the conjugated verb, and *ne* becomes *n'* before a vowel. Swap *pas* for *jamais*, *plus* or *rien* to say "never", "no more" or "nothing".`,
      `Speakers often drop *ne* but never *pas*. Recognize the short form, and keep *ne* in writing and in interviews.`,
      `Yes/no questions come in three registers: rising intonation (casual), *est-ce que* (neutral, your default) and inversion (formal, with *-t-* between a final vowel and *il*, *elle* or *on*).`,
      `Question words go at the end casually, before *est-ce que* neutrally, and before an inverted verb formally.`,
    ],
    checks: [
      {
        kind: 'quick',
        question: `Make this negative: *J'ai un rendez-vous demain.* "I have an appointment tomorrow."`,
        answer: `*Je n'ai pas de rendez-vous demain.* Three things change. *Ne* goes before *ai* and becomes *n'* because *ai* starts with a vowel. *Pas* goes right after *ai*. And *un* becomes *de* after the negative verb, following the article rule from the gender lesson.`,
      },
      {
        kind: 'scenario',
        question: `On a call, a French client speaks fast and says the *recette* starts on Monday. You didn't catch the sentence, and you don't know the word *recette*. What two questions do you ask, and what makes them polite?`,
        answer: `First *Est-ce que vous pouvez répéter, s'il vous plaît ?*, then *Qu'est-ce que ça veut dire, « recette » ?* Use *vous*, because it's a client. *Est-ce que* keeps both questions neutral, and *s'il vous plaît* softens the request. Avoid *Tu peux répéter ?* or *Je comprends pas* here, because both are too casual. (In French IT, *la recette* is acceptance testing, though in a kitchen it means "recipe".)`,
      },
      {
        kind: 'transfer',
        question: `A teammate writes *On commence à 9 h ?* "Are we starting at 9?" Write the *est-ce que* version and the formal inverted version, and explain what changes in each.`,
        answer: `*Est-ce qu'on commence à 9 h ?* and *Commence-t-on à 9 h ?* In the first, *que* becomes *qu'* because *on* starts with a vowel. In the second, the verb and the pronoun swap, and *-t-* goes between them, because *commence* ends in a vowel and *on* starts with one. *On* takes the *il* form of the verb, so it follows the same *-t-* rule as *il* and *elle*.`,
      },
    ],
    sources: [
      { title: "Tex's French Grammar: basic negation, ne … pas", url: 'https://laits.utexas.edu/tex/gr/neg2.html' },
      { title: 'Lawless French: informal negation', url: 'https://www.lawlessfrench.com/grammar/informal-negation/' },
      { title: "Tex's French Grammar: questions with inversion", url: 'https://laits.utexas.edu/tex/gr/int3.html' },
    ],
  },

  'fr-passe-compose': {
    minutes: 40,
    problem: `Every stand-up starts with the same question: what did you do yesterday? You want to say that you fixed the bug, finished the code review, and arrived late because of the rain. In French each of those needs the passé composé, and the last one is built with *être* "to be" instead of *avoir* "to have".`,
    sections: [
      {
        title: 'Two pieces: avoir and a past participle',
        body: `For a finished action in the past, French uses the **passé composé**, literally the "compound past". It's called compound because it's built from two words: an auxiliary in the present tense, then the past participle of the main verb. For most verbs, the auxiliary is *avoir*:

| | *finir* "to finish" |
|---|---|
| j' | ai fini |
| tu | as fini |
| il / elle / on | a fini |
| nous | avons fini |
| vous | avez fini |
| ils / elles | ont fini |

You already know the *avoir* half. The new half is the participle, and most participles follow a pattern:

| Verb ending | Participle | Examples |
|---|---|---|
| -er | -é | *parler* → *parlé*, *corriger* → *corrigé*, *terminer* → *terminé* |
| most -ir | -i | *finir* → *fini*, *choisir* → *choisi* |
| most -re | -u | *attendre* → *attendu*, *répondre* → *répondu* |

The most common verbs are irregular, so learn their participles as vocabulary:

| Verb | Participle | Example |
|---|---|---|
| *faire* | *fait* | *J'ai fait une démo.* |
| *être* | *été* | *J'ai été malade.* "I was sick." |
| *avoir* | *eu* /y/ | *J'ai eu un problème.* |
| *prendre* | *pris* | *J'ai pris le métro.* |
| *voir* | *vu* | *J'ai vu le message.* |
| *dire* | *dit* | *Il a dit non.* |
| *mettre* | *mis* | *J'ai mis à jour la documentation.* "I updated the documentation." |
| *écrire* | *écrit* | *J'ai écrit les tests.* |
| *lire* | *lu* | *J'ai lu la documentation.* |

*Comprendre* follows *prendre*, which gives *J'ai compris* "I understood, I got it".

Train your ear on one small sound. *Je corrige* /ʒə kɔ.ʁiʒ/ is the present. *J'ai corrigé* /ʒe kɔ.ʁi.ʒe/ is the past. The difference is /ə/ versus /e/ right after the /ʒ/, plus the /e/ at the end. Search YouGlish French (https://youglish.com/french) for *j'ai fini* to hear the auxiliary in real speech.

To make it negative, wrap *ne … pas* around the auxiliary, because the auxiliary is the conjugated verb: *Je n'ai pas fini.* *Jamais*, *plus* and *rien* go in the same place: *Je n'ai rien compris* "I didn't understand anything". You'll use *Je n'ai pas encore fini* "I haven't finished yet" often. Questions work as usual: *Tu as fini ?*, *Est-ce que tu as fini ?*, *As-tu fini ?*, *A-t-il fini ?*`,
      },
      {
        title: 'The être verbs, and agreement',
        body: `A short list of verbs, about seventeen, uses *être* instead of *avoir*. Most of them describe a movement from one place to another, or a change of state, like being born or becoming something. Learning them in pairs of opposites helps:

| Pair | Participles | Example |
|---|---|---|
| *aller* / *venir* | *allé* / *venu* | *Je suis allé(e) au bureau.* |
| *arriver* / *partir* | *arrivé* / *parti* | *Je suis arrivé(e) en retard.* |
| *entrer* / *sortir* | *entré* / *sorti* | *Elle est sortie à midi.* |
| *monter* / *descendre* | *monté* / *descendu* | *Il est descendu au parking.* |
| *naître* / *mourir* | *né* / *mort* | *Elle est née en 1998.* |
| *rester*, *tomber*, *devenir*, *retourner* | *resté*, *tombé*, *devenu*, *retourné* | *Le serveur est tombé en panne.* "The server went down." |

*Revenir* "to come back" and *rentrer* "to go back, to go home" join the list too. So do verbs used with an extra *se*, like *se lever* "to get up", and your course will introduce those.

Here's what's different about *être* verbs: the participle agrees with the subject, like an adjective. Add *-e* for a feminine subject and *-s* for a plural one:

| Subject | Sentence |
|---|---|
| *il* | *Il est parti.* |
| *elle* | *Elle est partie.* |
| *ils* | *Ils sont partis.* |
| *elles* | *Elles sont parties.* |

With *je*, *tu* and polite *vous*, the agreement follows the real person. A man writes *Je suis arrivé en retard*, and a woman writes *Je suis arrivée en retard*. That's why these lessons write *arrivé(e)*: pick the form that matches you. Writing to one client, you'd put *Vous êtes arrivé ?* to a man and *Vous êtes arrivée ?* to a woman. To a group, it's *Vous êtes arrivés ?*

Most of the time you'll see the agreement but not hear it: *parti* and *partie* both sound /paʁ.ti/. So it matters most in writing, which means emails and the DELF written paper.

Verbs with *avoir* don't agree with their subject: *Elle a fini*, never *Elle a finie*. There is one agreement rule with *avoir*, for objects placed before the verb, and it comes at A2.

One more catch, to recognize for now. A few of these verbs switch to *avoir* when they take a direct object, and the meaning shifts: *Je suis sorti(e)* "I went out", but *J'ai sorti l'ordinateur* "I took out the computer".`,
      },
      {
        title: 'The English-teacher trap: did, have done, and depuis',
        body: `You teach the difference between "I finished" and "I have finished". Spoken French doesn't make that difference. The passé composé covers both:

- *J'ai fini le rapport.* "I finished the report" or "I've finished the report".
- *Hier, j'ai terminé la revue de code.* "Yesterday I finished the code review."

The second one would be wrong in English with "have". In French it's the normal form. Whether the past connects to now is left to context and to time words, such as *hier* "yesterday", *déjà* "already" and *pas encore* "not yet". Novels sometimes use another tense for "I did", the passé simple, but you'll only need to recognize it, and only later.

The trap also runs the other way. "I have lived here for three years" is not the passé composé. You've lived here for three years and you still live here, so French uses the present tense with *depuis*:

- *J'habite ici depuis trois ans.* "I've lived here for three years."
- *J'apprends le français depuis deux mois.* "I've been learning French for two months."

**Depuis** means "since" or "for" with a situation that started in the past and is still true. It goes with the present. For a period that is over, use the passé composé with *pendant* "for, during": *J'ai habité à Hanoï pendant trois ans* "I lived in Hanoi for three years", and you don't anymore.

Expect this in interviews: *Depuis combien de temps vous apprenez le français ?* "How long have you been learning French?" The answer is present + *depuis*, as in *J'apprends le français depuis six mois.*

**Vietnamese note:** Vietnamese can leave the past to a time word. In *Hôm qua tôi đi làm* "Yesterday I went to work", *đi* doesn't change. *Đã* can mark the past, as in *Tôi đã sửa lỗi rồi* "I've already fixed the bug", but it's optional. In French, the passé composé is not optional. Even with *hier* in the sentence, the verb must change: *Hier, je suis allé(e) au bureau*.

The passé composé is for events, things that happened and finished. For background and habits in the past, like "I was working" or "I used to work", French uses another tense, the imparfait. It comes at A2. Until then, the passé composé is your past tense.`,
      },
    ],
    example: {
      title: "Write yesterday's stand-up update",
      steps: [
        `Here are five things that happened yesterday, written in the present. Put each one in the passé composé: *Je corrige le bug.* / *Je termine la revue de code.* / *Je lis la documentation.* / *J'arrive en retard.* / *L'équipe part à 18 h.*`,
        `Mark the two verbs that take *être*, and check the agreement on each. Remember from the gender lesson that *équipe* is feminine.`,
        `Make two sentences negative: you didn't finish the code review, and you didn't go to the meeting (*aller à la réunion*).`,
        `Translate two sentences: "I've been working on this project for two months" (you still are), and "Last year, I worked on another project for two months." *Ce projet* is "this project", *un autre projet* is "another project", and *l'année dernière* is "last year".`,
        `Read the whole update aloud, then check it against the result.`,
      ],
      result: `Step 1: *J'ai corrigé le bug.* *J'ai terminé la revue de code.* *J'ai lu la documentation.* *Je suis arrivé en retard* or *Je suis arrivée en retard*, matching your gender. *L'équipe est partie à 18 h.* Step 2: *arriver* and *partir* are the *être* verbs. *Partie* takes *-e* because *l'équipe* is a feminine noun, whoever is on the team. Step 3: *Je n'ai pas terminé la revue de code.* *Je ne suis pas allé(e) à la réunion.* The negation wraps the auxiliary both times. Step 4: *Je travaille sur ce projet depuis deux mois*, present + *depuis*, because it's still going on. *L'année dernière, j'ai travaillé sur un autre projet pendant deux mois*, passé composé + *pendant*, because it's over. If you wrote *J'ai travaillé sur ce projet depuis deux mois*, that's the English present perfect pulling at you, and it's the most common error at this stage.`,
    },
    misconception: {
      claim: `The *être* verbs are verbs of motion, so any verb of moving takes *être*: *Je suis marché* "I walked", *Je suis couru* "I ran".`,
      correction: `*Marcher* "to walk" and *courir* "to run" take *avoir*: *J'ai marché*, *J'ai couru*. The *être* verbs describe a change of place or state, from one point to another, not the way you move. And the list is closed: about seventeen verbs, plus the verbs with *se*. Don't work it out from the meaning. Learn the list in its pairs, and treat every other verb as an *avoir* verb.`,
    },
    recap: [
      `Passé composé = *avoir* (or *être*) in the present + past participle. Participles: -er → -é, most -ir → -i, plus irregulars such as *fait*, *été*, *eu*, *pris*, *vu*, *dit*, *mis*, *écrit* and *lu*.`,
      `A short list of verbs of movement or change of state takes *être*, and their participle agrees with the subject: *elle est partie*, *je suis arrivé(e)*.`,
      `Negation wraps the auxiliary: *Je n'ai pas fini.*`,
      `The passé composé means both "I did" and "I have done". For something still going on, use the present + *depuis*: *J'habite ici depuis trois ans.*`,
    ],
    checks: [
      {
        kind: 'quick',
        question: `Put these in the passé composé: *Elle part à 17 h.* and *Elle finit le rapport.*`,
        answer: `*Elle est partie à 17 h.* *Partir* is an *être* verb, so the participle agrees with *elle* and takes *-e*. *Elle a fini le rapport.* *Finir* takes *avoir*, and with *avoir* the participle doesn't agree with the subject, so it stays *fini*.`,
      },
      {
        kind: 'scenario',
        question: `At stand-up, your lead asks *Tu as fini la revue de code ?* You haven't finished it, you fixed two bugs, and you arrived late. Answer in three sentences.`,
        answer: `*Non, je n'ai pas encore fini. J'ai corrigé deux bugs.* Then *Je suis arrivé en retard* if you're a man, or *Je suis arrivée en retard* if you're a woman. The negation wraps *ai*, and *pas encore* gives "not yet". *Corriger* is a regular -er verb, so its participle is *corrigé*. *Arriver* takes *être*, so the participle matches your gender. The lead said *tu*, so answering in the same casual register is fine.`,
      },
      {
        kind: 'transfer',
        question: `An interviewer asks *Depuis combien de temps vous utilisez Python ?* You started four years ago and still use it. You also used Java for two years at university, but not anymore. Answer both in French.`,
        answer: `*J'utilise Python depuis quatre ans. J'ai utilisé Java pendant deux ans à l'université.* Python is still going on, so it takes the present + *depuis*, even though English says "I've been using". Java is over, so it takes the passé composé + *pendant*. *J'ai utilisé Python depuis quatre ans* is the error to avoid, because it carries the English present perfect into French.`,
      },
    ],
    sources: [
      { title: "Tex's French Grammar: passé composé with avoir", url: 'https://laits.utexas.edu/tex/gr/tap2.html' },
      { title: "Tex's French Grammar: passé composé with être", url: 'https://laits.utexas.edu/tex/gr/tap3.html' },
      { title: 'Wikipedia: Passé composé', url: 'https://en.wikipedia.org/wiki/Pass%C3%A9_compos%C3%A9' },
    ],
  },
};
