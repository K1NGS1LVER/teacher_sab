# teacher-sab — what this fork adds over the original

`teacher-sab` is a fork of **[amosblomqvist/learn](https://github.com/amosblomqvist/learn)**.
The teaching pedagogy — the two principles, the probe → plan → teach loop, the
quiz-construction rules, the visualization discipline — is entirely the original
owner's, and the credit for it belongs to them
([the original video](https://www.youtube.com/watch?v=kzcI5F4tGiU)).

What is *this* fork's work is everything below: making that pedagogy run
anywhere and keeping the memory of your sessions between AI tools.

## What this fork adds

| # | Change | Why it matters |
|---|--------|----------------|
| 1 | **Harness-agnostic installer** — `npx teacher-sab` (or `setup.sh`) installs into 10 harnesses (opencode, Claude Code, Codex, Kilo, Cursor, Antigravity, Hermes, pi, universal `.agents/skills`, plain chat) with copy-or-symlink and an interactive picker | The original ran on pi only and needed its extension code; this runs in whatever agent you actually use |
| 2 | **Auto session logs with dual knowledge graphs** — atomic sessions write `study-artifacts/<topic>.md`; course mode keeps a root-level hub and writes numbered session artifacts under `study-artifacts/<course-slug>/`: a *planned* knowledge graph at the start, a *learned* graph at the end (dashed edges mark what didn't land), plus a live Q&A transcript | You can see on file what was taught vs. what actually stuck — the honest record of a lesson |
| 3 | **Spaced retrieval across sessions** — the Session Link Ritual opens each session with a cumulative warm-up drawn from a dated review queue and closes with interleaved consolidation; intervals adapt to retention goals and delayed performance | Knowledge survives the gap between sessions instead of decaying — the single best-evidenced memory technique |
| 4 | **Course mode for whole domains** — a request like "teach me monarchs" decomposes into a dependency-ordered set of subtopics with a hub file, a progress checklist, and a learned course graph | One atomic session can't hold a whole domain; now it doesn't have to |
| 5 | **"Continue my studies" resume flow** — say continue with no topic name and the teacher reads the logs + review queues and proposes today's session; a `study-artifacts/index.md` auto-index tracks every thread | Pick up mid-stream on any harness, from the files, not from chat memory |
| 6 | **Evidence-based retrieval upgrades** — confidence grading on quiz misses (1-3), free-recall checks ("explain X in your own words") instead of recognition-only quizzes, self-explaining a wrong pick before it's corrected, and a brain-dump close over a recognition round | Free recall beats multiple choice, errors with self-explanation beat errors with answers — these are the strength increases |
| 7 | **Learner profile that installs with the system** — every install gets a `LEARNER.md` template; editing that one file re-teaches the system to a different person | Portability of the "teach one person, forever" loop |
| 8 | **Portable subagent briefs** — `agents/researcher.md`, `agents/mermaid-maker.md`, `agents/svg-maker.md` map onto whatever subagent system your harness has | Accuracy checking and diagram making work without pi's specific plugins |
| 9 | **Decodable quiz contract** — every quiz-like check has one explicit target, a named answer shape, parallel options, and a silent pre-display quality gate that rejects stem duplication, compound prompts, and ambiguous wording | The learner retrieves the concept instead of decoding malformed question framing |
| 10 | **Evidence-based teaching expansion** — the teach skill now applies the full set of research-backed learning strategies alongside its two core principles: worked examples with fading (expertise reversal), concreteness fading for transfer, confidence-weighted metacognition with delayed judgments of learning, self-explanation prompts, cognitive-load management, and variable spacing keyed to retention interval. Intensity level (overview/working/comprehensive) is asked before any plan is built, scaling node count, depth, and check count per topic | Large domains like DevOps no longer compress into shallow one-point subtopics; depth matches what the learner actually wants to know |
| 11 | **Adaptive mastery contract** — diagnostics stop when they have changed the plan, checks progress from direct recall through application to delayed transfer, working foundations carry scope boundaries, scaffolds fade based on performance, and nodes are tracked as introduced / near-transfer stable / delayed-transfer stable | The teaching loop keeps its structure while replacing rigid question quotas and fixed review rules with evidence-based mastery criteria |
| 12 | **Build mode: the learner writes every line** - a no-code contract (no source, commands, config, or pseudocode, ever), a stage ladder that adds one capability at a time, and a gate before the next stage: it runs, you explain it, you broke it and diagnosed why, you recalled an earlier stage. Ships a default ladder from one model call in a container to cloud-native multi-agent orchestration, plus rules for deriving a ladder for any other project | Learning by building collapses when the AI does the building; this keeps the learner the only author while reusing the probe, quiz, spacing, and logging machinery unchanged |
| 13 | **Rich visual rendering** — optional stdlib-only MCP server and localhost study viewer render charts, formulas, diagrams, due reviews, and topic artifacts while retaining a plain-text fallback | Terminal users can open a second-screen visual without introducing a model connection, API key, or new artifact format |
| 14 | **Goal relevance for deeper learning** — working and comprehensive sessions capture a learner-confirmed goal contract and attach `concept → capability → task consequence` ROI links to nodes; course mode adds a hub ROI table and per-subtopic ROI card plus a second contrasting context. Overview skips the layer entirely | Deeper study shows what each topic buys toward the learner's real task without turning overview sessions into relevance lectures or overfitting to one job |

## What this fork deliberately does NOT do (vs. the original)

- **No pi extension popups** — quizzes run as plain numbered options in chat, same grading contract.
- **No guaranteed pixel-rendered diagrams** — visuals degrade to Mermaid/ASCII where the harness has no renderer.
- **No Obsidian md-log** — logging goes to `study-artifacts/` instead (see #2).

If you want the pi-only popups and Obsidian notes back, run the
[upstream repo](https://github.com/amosblomqvist/learn) directly.
