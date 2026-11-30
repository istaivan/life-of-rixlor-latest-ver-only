# 00 · Premise & Constraints

## The game

**Life of Rixlor** is a 2D Phaser 3 semi-horror roguelike-meets-tactics game.
The player is Rixlor, an orc Hewer of the Digal Clan in the Orc Mines of Dino Island
on planet Jord. The orc-god Bargrivyek (cooperation deity) is secretly running a
*death game* through his ranks — Hewer → Spear-Sworn → Decanus → Centurion → Bashar
→ Supreme Bashar → Hammer of Bargrivyek — and 24 candidates compete; most die.
Rixlor survives because a fairy-spirit (Takālu) trains him in dreams.

The structural twist: Takālu is **secretly the death-game assessor**, and she
intentionally lets Rixlor "lose" the final ladder step so he gets exiled to the
ceremonial post of southern corner-guardian of Old Thalos (Tower of Gr'Valdh) — a
mercy, not a punishment. The capstone line of the v0.6 epilogue is *"The court
does not yet know that this was Takālu's design."*

## Jam constraints (Days of Horror, itch.io)

- **Theme:** Death Game ✓ (the rank-ladder elimination)
- **Bonus #1 Gamemaster:** ✓ Bargrivyek's archaic-voiced transmissions
- **Bonus #2 Deadly Traps:** ✓ Mines roguelike + battle squad lethality
- **Bonus #3 Make Your Choice:** ✓ The Choosing Room (Ghaur vs Takālu, irreversible)
- **Deadline:** **Wednesday June 9, 2026 12:59 AM**

## Audience tone

- "Semi-horror" — atmospheric dread, not graphic. CP437 glyph aesthetic.
- Dialogue in two voices:
  - **Bargrivyek** speaks in *archaic Early Modern English with "thee/thou"*.
  - **Takālu** speaks in *softer, plain modern English* — kind, sometimes apologetic.
- No real-time gore. The "deaths" the player engraves on the Whetstone are
  named-character casualties, given dignity by getting named at all.

## Three pillars of the player experience

1. **Roguelike exploration** (Mines L1–L3) — CP437, fog-of-war, line-of-sight,
   hunger, leveling, item pickup, descend stairs.
2. **Tactical squad combat** (Battle of the Rains + Battle of the Lava) — Total
   War-style click-to-command grid battles with morale and flanking.
3. **Social reconnaissance** (Firenight at Thalassas) — walk the festival city
   under amnesty, meet 5 named NPCs, gather impressions that affect the Whetstone.

Plus the binary climax (Choosing Room) and the contemplative epilogue (Tower).

## The Whetstone

A pocket artifact the player carries throughout. It engraves *names*:
- The scribe **Mehet Qa'abra**'s name is pre-engraved at the stone's base (the
  player won't understand why until later — Mehet is the traitor who lets the
  Black Queen's army into Thalassas via overheard well-key phrases).
- Enemies the player kills get engraved with `valence: 'killed'`.
- NPCs the player treats well get engraved with `valence: 'kindness'`.
- The Choosing Room engraves either Takālu (lost-to-court) or Ghaur (sent-to-lamp-below).

Final score: `5000 + kills × 50 + engravings × 25`.

## What this game intentionally is NOT

- Not a Dune game (the rank-ladder structure deliberately parallels Bashar/Naib
  ranks but the IP is filed off — see `01_ip_discipline.md`).
- Not a slothmud / DikuMUD port (the world-geography canon is *paraphrased* from
  public-domain MUD wiki research, renamed and recoined).
- Not a high-action arcade game. Combat is turn-based, music is contemplative.
- Not procedurally infinite. There's a definite ending (the Tower epilogue).

## Timing of the final act — [2026-05-28 v0.8.8]

The narrative ordering is fixed and important. Mistakes here have happened
in earlier sessions; this section is the canon for future-Claude:

1. **Acts I–IV (jam build, v0.8):** Mines → Dream lessons → Choosing Room.
   Rixlor proves himself.
2. **The Outer Plane General years (between Acts IV and V):** Rixlor serves
   as one of Bargrivyek's senior officers across all ten Outer Planes. He
   commands many orcs recruited from across Jord (see the Outer Plane
   Service Roll in `02_characters.md` — 5 die by mishap, 3 survive).
   Eventually he is promoted to **Supreme Bashar** of the army, the
   highest field rank short of the demigod-generals themselves.
3. **The "Going Home" moment (Act IV.5, GoingHomeScene, v0.8.8):**
   Supreme Bashar Rixlor sees the assassin-diamond formation in the quad
   below his office window. Takālu's old warning surfaces — *political
   infighting among the demigod-generals eventually circles back to every
   field officer who got too senior.* Rixlor executes the prepared
   shuttle extraction; Tark Bog-Foot, Drova Half-Ear, and Kelder
   Stone-Sense leave with him for Jord.
4. **Return to Jord and tower-acceptance (EpilogueScene, but only the
   tower-assignment beat — the Mehet/Black Queen events have NOT happened
   yet at this point).** Bargrivyek's demigod-court assigns Rixlor to the
   SE Tower of Old Thalos as the orc corner-guardian. This is a *cooling
   off* — taking him out of palace politics by remote posting.
5. **The Final Act proper (post-jam Act V, partly in 09_post_jam_acts.md):**
   The betrayal happens — **Mehet Qa'abra is a girl-scribe of Canaa**, not
   a man — the Firenights well-key phrases get overheard and sold north.
   The **Infernite Queen** marches on **Old Thalos**. **Midgaard is not
   wholly undead** — it is a proud, haughty kingdom, and *enough* of its
   host aids the queen out of pride (pride is the gate). The four
   corner-guardians (Barozek NW, Ozomalk SW, Arandulia NE, Rixlor SE) hold
   the line; **Canaa marches relief up the eastern road and Thalassas sends
   ships from the south.** The pivotal turn: **Mehet FUSES with the Queen**,
   and that fusion — together with the battle-dead of both sides — unmakes
   the proud Midgaardian host into wraiths. The living four corners + relief
   then fight the wraith-tide. On victory the fused queen is *sundered* (not
   killed), Mehet left hollowed in the ash, and the Whetstone bears witness.
   This is what the entire game has been engraving names for.
   *(v0.8.22 canon correction; earlier docs say "Black Queen of Undead
   Midgaard" — read that as the Infernite Queen + prideful Midgaard per the
   above.)*

**Common misordering to avoid:** the Black Queen attack and Mehet betrayal
do *not* happen during the candidate-trials years. They happen after
Rixlor has been a general, come home, and become a tower-guardian. That
sequence is essential to the dramatic weight of the final act —
Rixlor isn't a green candidate facing the assault, he is a veteran officer
whose own past command-decisions have schooled him into the man he needs
to be when the city below his tower comes under attack.
