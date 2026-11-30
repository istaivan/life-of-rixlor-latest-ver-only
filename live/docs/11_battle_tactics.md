# 11 — Battle Tactics: the Destiny of an Emperor lineage

## Origin (canonical design note)

The Fire and Water tactics Takālu teaches Rixlor in the two DreamScene
lessons were, from the start, inspired by **Destiny of an Emperor** (Capcom,
NES, 1989 — JP *Tenchi wo Kurau*, "The Devouring of Heaven and Earth"),
based on Hiroshi Motomiya's *Romance of the Three Kingdoms* manga. In DoaE
the player's strategist (canonically Zhuge Liang at his strongest) casts
army-scale "tactics" that all units can then employ — fire and water tactics
to burn/drown enemy ranks, healing, and a deep bench of special tactics.

Takālu is Rixlor's strategist-figure (the Zhuge Liang role): she teaches
doctrines in the dreams; Rixlor and his line then *employ* them on the field.
This doc folds the **rest** of the DoaE tactic set into the battle scenes as
Takālu-taught doctrines, so the existing Fire/Water pair becomes a full
system, with later battles (glass, hollow, cinder, lastdoor, siege) as the
places they become pivotal.

IP discipline: as with everything else, we keep the *mechanics* and the
Three-Kingdoms-tactician flavor but use our own names (orcish / Bargrivyek
register), never the Chinese tactic names or DoaE's officer names.

## The tactic families (DoaE → Rixlor doctrine)

DoaE escalates each family by level (Lian Huo → Ye Huo → Yan Re → Da Re →
Huo Shen, etc). Rixlor's version escalates by RENOWN RANK and by how many
times the relevant doctrine has been mastered (oneiromancy layer), so a
veteran Rixlor's Fire doctrine hits harder and wider — matching DoaE's
single-target → all-target progression.

### Offensive — already in game, to be escalated
- **Fire doctrine** (Lian Huo→Huo Shen): single→all-enemy escalating damage.
  Already wired as the `fire` battle doctrine. Add tiers: Single-Spark →
  Sere-Burn (stronger single) → Pyre-Wind (all enemies) → Ash-Storm (heavy
  all). Tier unlocked by oneiromancy.fire count + rank.
- **Water doctrine** (Shui Tu→Shui Long): stronger near a water source,
  best all-enemy damage. Already wired as `water`. Add the "within N tiles of
  water" bonus (DoaE's water-region rule) on the hollow/lava terrains.

### Defensive counters (NEW doctrines)
- **Smother** (Wuo Jian): reduce incoming enemy Fire-doctrine damage for the
  battle. Taught after the glass battle (the Sere Legion fight where fire is
  pivotal).
- **Break-Tide** (Shui Jian): reduce incoming enemy Water-doctrine damage.
- **Unbinding** (Jie Ce): counter/dispel ALL active enemy tactics at once —
  the key answer to enemy Smother/Break-Tide/Still-Hand. High-value, taught
  late.

### Control (NEW doctrines)
- **Still-Hand** (Ji Mian): while active, enemy squads cannot make physical
  attacks (chance to lapse each round). Pivotal vs the heavy-hitting
  Maw-Guard at the Last Door.
- **Seal-Counsel** (Ce Mian): while active, enemy squads cannot use tactics
  at all. The apex control doctrine — reserved for the siege vs the
  Crowned-Wraith's tactics.
- **Sap-Will** (Yi Xin): one enemy squad loses its turns (chance to break).
- **Turn-Coat** (Li Jian): one enemy squad attacks its own side (chance to
  break). The dramatic one — use on a proud Midgaard squad in the siege.
- **Iron-Skin** (Ji Rou): halve all incoming physical damage to the whole
  line for the battle. The "salvation" doctrine for the hardest fight.

### Force-multipliers (NEW doctrines)
- **Doubled-Edge** (Bei Ji): double one ally squad's attack & doctrine power
  for the battle. Combine with Fire/Water for the DoaE "Bei Ji + Huo Shen"
  blowout.
- **Quicken** (Qi Shou): raise an ally squad's agility so it acts first.
- **Hidden-Soldiers** (Fu Bing): the caster gets a second, half-strength
  attack each turn against the same target.
- **Behead** (An Sha): chance to instantly rout one enemy general/squad. The
  showpiece. Reserved for very high renown; pivotal as the "answer" to the
  Black Queen if the player has reached the elite tier.

### Support (NEW doctrines)
- **Knit-Ranks** (Chi Xin→Jin Xian): heal soldiers back into an ally squad,
  escalating with rank from a single-squad patch to a whole-line restore.
- **Breach-Wall** (Cheng Nei): reduce the defense bonus a wall/gate gives the
  enemy — pivotal at the Last Door (a literal gate) and the siege walls.

## How Rixlor learns each (diegetic plan)

Takālu cannot teach them all at once (she's gone by the Choosing Room). The
arc:
- **Dream 1 / Dream 2**: Fire, then Water (as now).
- **Between the new battles**: short Takālu transmission "post-lessons" — she
  appears in a brief dream-flash before glass/hollow/cinder/lastdoor to teach
  the doctrine that fight will need (Smother before glass; Iron-Skin before
  the Maw-Guard; etc). This reuses the InterludeScene/TransmissionCard
  machinery — cheap to build.
- **After she leaves**: no NEW doctrines are taught. The siege can only use
  what Rixlor already learned — which is the whole point of the "all at once"
  finale, and mirrors DoaE losing Zhuge Liang temporarily.

## Destiny of an Emperor II (the sequel) — what to pull

DoaE II deepens the strategist's role: Zhuge Liang both *knows* more and
*teaches* successors (Jiang Wei as his student-tactician). Two ideas worth
pulling, in relation to "what Zhuge Liang knows / learns / teaches":
1. **Succession of doctrine.** Takālu, before leaving, names a successor she
   has been quietly teaching — so a doctrine or two survives her departure in
   another character's hands (a corner-guardian, e.g. Arandulia the Elf-Maia,
   who "sings the wall higher" — a natural Knit-Ranks/Breach-Wall carrier).
   This gives the siege one doctrine that comes from *her teaching persisting*
   rather than from Rixlor, echoing DoaE II's Jiang Wei.
2. **Strategist duel.** DoaE II leans into tactician-vs-tactician. The siege
   already has the Crowned-Wraith using tactics; make the Unbinding /
   Seal-Counsel doctrines explicitly the counter, so the climax is partly a
   contest of doctrines (Rixlor's learned set vs the fused queen's), not only
   of squad stats.

## Implementation status

**IMPLEMENTED v1.1** (`src/TacticSystem.js` + BattleScene wiring). The
roster, TP economy, castable-filtering, and effect resolver are live and
runtime-tested. In battle: `T` opens the tactic menu (TP shown), `1-9` cast.
Tactics gate on known doctrine + renown rank + TP; TP regenerates +3/turn and
scales 10→34 with rank. Effects implemented: damage (single/all, water-region
×1.4), heal (single/all), Iron-Skin (½ incoming for the battle), Still-Hand
(suppress enemy attacks N turns), Sap-Will (stun), Turn-Coat (enemy hits its
own side), Doubled-Edge (×2 atk), Quicken (haste flag), Behead (chance
instakill, intellect-scaled), Seal-Counsel (seals enemy tactics + zeroes
enemy TP), Unbinding (dispel), Breach-Wall (sunder def). Doctrines beyond
fire/water are taught by winning the battle that needs them
(glass→control, hollow/lava→support, cinder→force, lastdoor→counter+siege).

**DoaE II ideas implemented:** the tactician duel — the siege flags
`enemyCaster`, so the Crowned Wraith spends its own TP to cast (heals itself
when hurt, else fire-strikes the line); Seal-Counsel and Unbinding are the
explicit counters. (Doctrine-succession via a taught successor remains a
future polish item.)
