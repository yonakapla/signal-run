# Signal Run | Semester game design playbook

**First course** · Deep Learning at VU Amsterdam, 1 December 2026  
**Goal** · Make it easy to start a short session and improve the ability to solve a new exam problem several days later.

## How to play across the week

Use the daily expedition on a commute or between lectures. Take a sector run immediately after a lecture to identify what you understood. Return for due reviews on a later day. Once a week, sit a mixed exam without notes and inspect the debrief. The practice booklet permits a calculator and its course formula sheet. Keep those handy for the exam-length run.

Open Flight log to see delayed accuracy. Keep the same browser and file location. Export a JSON backup before changing devices or clearing browser data. Importing it restores the current flight as well as previous progress. The CSV provides one row per checked practice answer or completed-exam answer.

## Decisions for the next course

| Decision | How Signal Run implements it | What to inspect after two weeks |
| --- | --- | --- |
| Make starting cheap | A single launch button opens a five-question flight. A paused flight resumes at the same question. | Count distinct practice days and completed short runs. Ask whether five fits the learner’s commute. |
| Mirror the assessment | The example booklet has 13 recall, 14 combination and 13 application questions. The exam run preserves those counts, gives four choices per question, and releases its grades at the finish. Training also uses typed numeric answers. | Compare scores by question type. Validate the weakest type on a fresh course problem. |
| Require retrieval | Select an answer or calculate it before revealing the worked solution. Each response links back to a lecture. | Track success on later scheduled attempts and on unseen numeric variants. |
| Give mistakes a return route | A missed skill becomes due immediately. A clean first success returns in one day. Subsequent spaced successes use intervals of 3, 7, 14 and 30 days. | If many reviews pile up, shorten sessions or adjust intervals. These intervals are implementation choices. |
| Give players a reason to return | A daily route changes by local date. Three daily quests reward different activities. Completed flights build a day streak. Topic artifacts need correct answers in all three formats. | Check weekly active days alongside delayed accuracy. Compare easy-mode repetition with challenging work. |
| Give feedback without a speed penalty | Players choose when to submit. Correct answers form a combo. An explanation follows practice answers. | Read explanations for high-error questions and check whether the intended misconception is clear. |
| Keep XP interpretable | A first correct answer on a family each day earns 10 XP, with 5 more for scheduled delayed retrieval. Each 150 XP advances a level. | Audit whether XP growth coincides with new skills and later success. |
| Make a hard concept playable | The Gaussian tuner asks the learner to set shrink γ and independent noise σ to match a target mean and width. Three successful matches unlock the tuner patch. | Give a new two-step diffusion variance problem on paper a week later. |
| Make progress transferable | A portable HTML game, local save, JSON backup and attempt CSV work without an account. | Restore a backup before reusing a course on another device. |
| Separate exposure from mastery | A skill reaches mastery after a correct initial answer and a correct scheduled retrieval on a later day. A miss returns it to review. | Report the number of eligible reviews alongside their accuracy. |

## Building the question bank

1. Read the actual practice assessment and its appendices. Record the question types, counts, permitted resources and recurring operations. Link each family to a lecture.
2. Start a matrix of topics × recall, combination and application. Write recall questions from a fresh example. For combination questions, change one assumption or ask what transfers between two models.
3. For each numerical family, write a generator that returns a problem, answer and worked derivation from the same sampled values. Use a stable family ID so new numbers still count as the same practiced skill.
4. Write wrong options around specific mistakes such as adding standard deviations, transposing the wrong tensor, omitting a stride, or treating neighbor order as meaningful. State independence, axis conventions and boundary conditions explicitly.
5. Check every answer. Enumerate many seeds, check four distinct alternatives, validate numeric calculations independently where possible and test on a small screen.
6. Keep the lecture sources visible in feedback. Mark older exam topics when the reference is an archived lecture. Introduce a new topic with at least one of each format before offering a collectible.

## DLVU coverage

| Sector | Lecture and practice focus |
| --- | --- |
| Base Station | Neural networks, objectives, initialization, optimization and generalization |
| Gradient Gorge | Computational graphs, shared paths, Jacobians and vectorized backward passes |
| Kernel Ridge | Convolutions, receptive fields, shape arithmetic and convolution backward |
| Echo Array | Sequences, LSTMs, self-attention and cross-attention |
| Latent Lagoon | VAEs, latent representations, ELBO and adversarial models |
| Node Nexus | Embeddings, graph aggregation, equivariance and readout |
| Policy Outpost | Credit assignment, policy gradients, ε-greedy actions and Q targets |
| Noise Nebula | Shrink γ, noise σ, Gaussian KL and the diffusion bound |

Appendix A covers scalar backpropagation, tensor backpropagation, convolution algebra, initialization, cross-attention and derivation blanks. Appendix B names the Jensen and posterior-KL proofs of the VAE bound, the diffusion bound, Gaussian KL and convolution backward. The game practices steps from each derivation. Independently writing a complete proof on paper is a separate check. Eight sectors organize the bank across lecture boundaries. The assessment blueprint is the supplied practice exam, without a claim about future exam scope.

## Evidence behind the choices

- Carpenter, Pan & Butler (2022) review research on spacing and retrieval. This supports scheduling another attempt after a delay. Choosing the exact intervals above is a tunable design decision. [Nature Reviews Psychology](https://www.nature.com/articles/s44159-022-00089-1)
- Sailer & Homner (2020) found positive average effects of educational gamification with variation across settings. Their results motivate testing how the game works for this learner. They do not establish an effect for an individual badge, combo or streak. [Educational Psychology Review](https://doi.org/10.1007/s10648-019-09498-w)
- Duolingo describes using streaks for return behavior and moving a monthly challenge from XP to quests. This is product precedent for short goals and visible continuity. [Streak design](https://blog.duolingo.com/how-duolingo-streak-builds-habit/) · [Quest design](https://blog.duolingo.com/time-spent-learning-well/)
- Course scope and terminology come from the supplied DLVU practice exam and the official lecture index. The current lectures and archived decks are distinguished on the course page. [DLVU lectures](https://dlvu.github.io/)

## Semester decision log

At each two-week review, write one row below before making a change. For a fresh-transfer check, select three independent course problems that were never in the game and score them without hints. The game cannot grade those external problems automatically.

| Date / course | Observed obstacle | One change | Measure and comparison window | Outcome / next decision |
| --- | --- | --- | --- | --- |
| 2026-12-01 · DLVU | Short gaps between lectures and mixed exam demands | Ship five-question runs, due reviews and an exam-length mode | First two weeks of practice days, delayed correct / attempted, and three unseen problems | Baseline pending learner use |

The Gaussian lab saves its puzzle state and three clears separately. Lab attempts do not affect the question accuracy figures.

The attempt CSV contains date, family ID, sector, question type, mode, correctness, scheduled-delay status and XP. Group scheduled attempts by week, sector and type. Repeated observations from one learner are descriptive. A change in the question mix, course difficulty or time to the exam can also change the result.
