---
name: comedy
description: Make short-video scripts funny on purpose. Picks a comedic style and parody formula, runs a one-pass writers' room (writer plus three critic personas), punches up every beat, and diagnoses jokes that fall flat. Writes projects/<slug>/jokes.md. Use for parodies, satire, comedic explainers and ads, Make._Believe._Media reels, "make it funnier", "punch this up", "why isn't this funny", and as stage 5 of the studio pipeline.
---

# Comedy

Funny short video = a clear format the viewer recognises in one second, then a pattern that escalates, then a turn they did not see coming but should have. Jokes are engineered, then tested, then cut down.

## 1. Pick the style (one primary, one seasoning at most)

| Style | Engine | Works for | Our example |
|---|---|---|---|
| Deadpan expert | Ridiculous content, totally serious delivery | Fake tutorials, "science" | Dachs-horse: British documentary voice on a sausage horse |
| Mock tutorial (5 steps + twist) | Numbered steps escalate in absurdity; the twist breaks the format | Self-help, lifestyle, guru culture | Alpha male, Breakup boys |
| Satirical guru | Imitates a real *genre* of influencer, exaggerates its logic | Hustle, sigma, wellness | Alpha male "sigma edit" |
| True-story documentary | Earnest storytelling, absurd reveal | Viral-story parodies | Napoleon: the horse is in a ditch |
| Absurd escalation | Each beat raises the stakes past reason | Any listicle | "Wrestle a bear. Not a big one. A medium bear." |
| Literalism | Takes an expression at its word | Product features, idioms | "Myoo so hard your jawline needs a license." |
| Bathos | Grand build, tiny payoff | Product reveals, ads | "Top speed: two miles per hour." |
| Infomercial / ad parody | Over-sells a mundane thing with ad grammar | Ads with self-awareness | (open) |
| Nature documentary | Narrates humans or products like wildlife | Workplace, dating, pets | (open) |
| Unreliable narrator | Narrator says one thing, picture shows another | Explainers with a wink | "Hydration is key." over 75 beers |

## 2. Parody formulas (proven on our channel)

- **5 steps + twist** (45 s): hook with stakes and attitude (0-4 s), five steps that escalate (6 s each, each with a callback-able detail), a twist that breaks the format or flips the narrator (38-43 s), CTA in the twist's voice. The twist must be set up: plant it in step 1 or 2 (the bear in Dagestan).
- **True-story reveal** (45 s): clickbait hook played straight, introduce characters with one odd detail each, three-beat escalation (the offers: $100k, $500k, $1M, "No." x3), the question, a pause, the reveal that recasts everything, one-line aftermath that is the actual punchline ("He has been digging ditches for seven years.").
- **Absurd science** (45 s): one simple question, deadpan method, "a tiny miracle", growth montage with a running gag (grows only sideways), a final status update ("That was in May. He's still running.").
- **Level-up ladder** (for real explainers with comedic seasoning): rank the viewer at the bottom, each tip moves them up a rung, top rung is a joke or the CTA.

## 3. Write, then run the writers' room (one pass, inline)

Draft the jokes beat by beat. Then, in one pass, read the draft as three critics and write their notes in `jokes.md`:

- **The Bored Scroller** (17-30, thumb on the glass): Where did I almost swipe? What did I see coming?
- **The Target Fan** (someone who *is* the thing being parodied): Does this feel like it knows my world, or like an outsider sneering? Are the details right?
- **The Editor** (cuts for a living): Which words can go? Which joke repeats a shape we already used? Which line explains the joke?

Then rewrite. At least one beat should change because of each critic. One round is enough; a second round only if a critic flagged a dead beat.

## 4. Joke rules that matter in 45 s

- **Specific beats generic.** "Seventy-five beers in two hours", "eleven A.M. on a Tuesday", "a medium bear".
- **Rule of three, broken on the third.** Two normal items set the pattern, the third breaks it ("Wake up at four. Run up a mountain. Wrestle anyone who makes eye contact. Including the mountain.").
- **Punchline last word.** End the line on the funny word. No tag after it unless the tag is a second laugh.
- **Pause before, not after.** Use `gap: 0.4-0.6` before the punchline in `script-segments.json`. Put SFX for the twist inside a scripted pause, never on top of the line.
- **Picture and words disagree** (unreliable narrator) = a laugh for free, and it survives muted viewing.
- **Callbacks.** Bring back a detail from beat 1 in the twist or CTA.
- **Joke density.** Something funny every 3-5 s: a line, a visual gag, a sound, a text card.
- **Do not explain the joke** in the next line or on screen.
- **The CTA can be a joke** ("Follow for more ~~true~~ true-ish stories").

## 5. Punch-up and diagnosis

For a joke that does not land, use the nine properties and six failure states in `skills-library/creative/joke-engineering/SKILL.md` (MIT): too obvious (H1), too obscure (H2), thin (H3), over-explained (H4), forced voice (H5), bloated setup (H6). Name the state, apply its fix, show before and after.

## 6. Lines we do not cross

- Punch at ideas, genres, institutions and behaviour, not at protected groups or private people.
- Real people: no likeness, voice clone or fake quote of a real person. Parody a *type* (the sigma guru), not a named individual.
- Real brands: satire is fine; implying a real brand endorses or said something is not.
- Brand rules from `brands/<brand>.md` (e.g. "dachshund", never "wiener dog").
- Deliberate cliches go through `unslop` with `slop_ok` and a reason.

## Write `projects/<slug>/jokes.md`

```markdown
# Jokes: <slug>
Style: mock tutorial + literalism · Formula: 5 steps + twist · Twist planted in: beat 1

| Beat | Line / gag | Type (escalation, literal, bathos, visual...) | Laugh rating 1-5 |
|---|---|---|---|

## Writers' room
- Bored Scroller: ...
- Target Fan: ...
- Editor: ...

## Changes made
- Beat 3: ...
```

Then update `script.md` and `script-segments.json`, and run `unslop`.
