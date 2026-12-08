# P4: Pro training and "Know your pet" (Shiv, 8 Dec)

Shiv asked: "Add advanced training for dogs" and "Add the ability to evaluate levels and interests."

**Owns:**
- `data/skills.js`, `data/easysteps.js`, `data/scenes.js`, `js/scenes.js`;
- `js/views/placement.js`;
- a new `js/views/know.js`;
- CSS appended to `css/v9-train.css`, under a `/* v14 P4 */` header at the end.

P2 owns the rest of Train. P1 doesn't touch the scene files.

## 1. Six more Advanced dog skills
Use the same shape as the existing 6 Advanced skills (heel, distance-down, emergency-stop, place, find-it, roll-over):
- `back-up` (Back up);
- `leg-weave` (Leg weave);
- `go-round` (Go round a cone);
- `whistle-recall` (Whistle recall: safe spaces, long line);
- `polite-passing` (Pass other dogs calmly: distance first, reward-based);
- `cafe-settle` (Settle at a café: build from home).

Each skill needs:
- full content: `why`, steps, `mistake`, a vet-first `pro` note, and its own 5-step ladder;
- 4 kid-simple steps in `data/easysteps.js`;
- 4 drawn pictures in `data/scenes.js` (add simple props or poses to `js/scenes.js` if needed);
- a `QUIZ` entry in `placement.js`.

The co-captain adds `SHORT`, badges, emojis and challenge kinds after the merge. List them in your report.

## 2. "Know your pet": evaluate interests and personality
A new route, `#/know`, built in `js/views/know.js`. The co-captain wires the route and its entry points after the merge.

**The questions:** one per screen, in the same feel as the level check.
- **What they love most**, choosing up to 3: food, toys, tug, ball, sniffing, praise, cuddles, running.
- **Energy:** couch / steady / zoomies.
- **Focus:** easily distracted / OK / laser.
- **With other dogs, and with people:** worried / unsure / fine / loves them.
- **Noises and new places:** worried / unsure / fine.
- **Age stage:** taken from the birthday if set.

**Storage:** save to `pet.traits` (ids only) and `pet.traitsAt`, with `save("pets", {...p, traits, traitsAt: Date.now()})`. `db.js` already accepts these fields.

**The result card:** real, honest guidance.
- Their best rewards: "Use food for new skills and toys as a jackpot."
- Session length by energy and focus: 1, 3 or 5 minutes.
- The 3 skills to start with, chosen from the species' skills. For example, worried with dogs → look-at-that and polite-passing; zoomies → settle and place; low focus → check-in.
- One kind tip for each "worried" answer, plus "a qualified reward-based trainer can help".

**Rules:**
- No diagnosis and no labels like "aggressive".
- No XP for answering.
- Works for dogs, with simpler questions for cats and rabbits (skip "other dogs" for rabbits).

**Exports for the co-captain:**
- `knowPet(main)`, the route view;
- `traitTips(p)`, which returns `{ rewards, minutes, startSkills: [ids], tips: [] }` or `null`.
