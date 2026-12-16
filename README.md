# The Secret of the Story Studio: Level 2 Language & Communication EOS

A gamified End of Skill assessment: 3 stops (milestones), 6 tasks each, 18 in all.
The learner is Riya's **Junior Editor** and helps finish the school magazine (story from `Input/L2LC_Consolidated_Story.docx` and `Summary.docx`).

## Run it

Open `index.html`. It needs no internet connection, build step or server.

- Built for landscape screens (1280 × 720 stage, scaled to fit).
- `index.html?qa=1` adds an **LMS payload** button to the report, for reviewers.
- `index.html?task=N` jumps straight to task N (1–18), for reviewers.

## Source

Questions: Google Sheet **Y1_LC_Consolidated**, tab **L2LC Consolidated**, rows 6–23 (all *Signed off*).
Stems, options and answer keys are unchanged in `js/content.js`; every task shows the sheet's exact option wording.
The intro and outro lines come from the sheet's EOS Intro / Outro scripts.

## Tasks

| # | Stop | Task | Activity | Sheet item | Type | RUAH |
|---|---|---|---|---|---|---|
| 1 | Writer's Workshop | The Future Planner | Stick a note on the planner's Future page | L2LCB05 Q1 | MCQ | R |
| 2 | | Layla's Trip Diary | Drag a sentence strip into the diary | L2LCB05 Q2 | MCQ | A |
| 3 | | The Paragraph Blueprint | Pin a blueprint on the editor's board | L2LCA01 Q1 | MCQ | R |
| 4 | | Manuscript Mix-up | Order three torn manuscript strips | L2LCA01 Q2 | Sequence | A |
| 5 | | The Literal Language Desk | Send a card to the desk tray | L2LCA06 Q1 | MCQ | R |
| 6 | | The Author's Paint Pots | Dip a brush in a paint pot | L2LCA06 Q2 | MCQ | H |
| 7 | Correspondence Centre | The Label Maker | Tie a tag to the topic sentence | L2LCA02 Q1 | MCQ | R |
| 8 | | The Rainforest Report | File a sentence card into the report folder | L2LCA02 Q2 | MCQ | H |
| 9 | | Seal the Friendly Letter | Press a wax seal on the letter | L2LCA03 Q1 | MCQ | R |
| 10 | | Postcard to an Old Friend | Write the ending on a postcard | L2LCA03 Q2 | MCQ | A |
| 11 | | The Editor's Toolkit | Use a pen, stamp or eraser on Riya's letter | L2LCA03 Q3 | MCQ | H |
| 12 | | Stamp the Formal Letter | Rubber-stamp the closing | L2LCA04 Q1 | MCQ | R |
| 13 | Publishing Studio | The Principal's Typewriter | Feed a slip into the typewriter | L2LCA04 Q2 | MCQ | A |
| 14 | | Quality Check Panel | Pull a lever | L2LCA04 Q3 | MCQ | H |
| 15 | | The Storyboard Caption | Caption a storyboard panel | L2LCA05 Q1 | MCQ | A |
| 16 | | The Revision Press Line | Load steps onto the press line in order | L2LCA05 Q2 | Sequence | H |
| 17 | | The Theme Detective | Use a detective tool on the novel | L2LCA08 Q1 | MCQ | A |
| 18 | | The Story Camera | Fit a lens on the story camera | L2LCA08 Q2 | MCQ | H |

Sequence tasks score only when the whole order matches the sheet key (3 → 1 → 2 for both).

## Question audio and the loading bar

- On arrival each task reads out **the question and the one-line task only**; the options are not voiced.
- The options are on screen during the clip, but nothing can be tapped, dragged or typed, and Next stays off, until the clip ends.
- The bar in the footer follows the clip's real length, so a new file in `vo/` needs no other change.
- Muting silences the clip but does not shorten the wait. If a clip is missing or stuck, a timer of about the same length takes over.
- **Hear it again** replays the question without locking the task again.

## Scoring

Same engine as the sample project (`js/assessment.js`): Rank Points by thinking level, 4 / 6 / 10, 120 in all (6 R, 6 A, 6 H). The bands and the `ulipsu.eos-result.v1` payload are the same too.
Learners see no right or wrong feedback until the report. Tokens are given for finishing a stop, not for accuracy.
(The Story doc suggests 1 point per task "pending approval". Change the weights in `js/content.js` to switch to that.)

## Before going live

- **Voice-over clips are placeholders.** `vo/*.mp3` were made with the Windows voice *Microsoft Heera (en-IN)*. Replace them with studio recordings using the same file names. The texts are listed in `narration.js` (story lines) and are the stem plus the task line for `L2LC-EOS-01` to `18`.
- **LMS submission is a placeholder.** `LMSAdapter.submit` in `js/assessment.js` waits briefly and reports success, but sends nothing.

## Files

- `js/content.js`: question bank from the sheet
- `js/missions.js`: the 18 activities
- `js/main.js`: screens, navigation, voice-over gate, report
- `js/kit.js`: drag and tap, sound, voice (as in the sample, without background music)
- `css/shell.css`: top bar and footer (same as the sample), story and report screens
- `css/missions.css`: task scenes
- `Assets/Images/`: artwork generated with Codex (raw PNGs and scripts are in `../ArtRaw/`)
- `Assets/Fonts/`, `Assets/Logo/`: copied from the sample project
