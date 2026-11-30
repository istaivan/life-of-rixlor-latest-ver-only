/* lore.js — Life of Rixlor v0.7
 *
 * The voice of Bargrivyek (archaic register, GLORIANT_TRANSMISSIONS pattern
 * from RTCH), Takālu's softer counter-voice, the Whetstone of Bargrivyek
 * name-registry, and the 38-person family tree seeded across the corpus.
 *
 * Per the IP-discipline of ROADMAP v0.4 §10 / v0.6 §38: all named persons
 * are either our own coinages, public-domain mythology, or slothmud-canon
 * geographic toponyms used as proper-noun place names without quoting any
 * MUD text.
 */

(function (global) {
  'use strict';

  // ─── Bargrivyek's voice (archaic register) ──────────────────────────────
  const BARGRIVYEK_TRANSMISSIONS = {
    'mines_lv1_arrival': [
      "Hewer Rixlor of the Digal Clan, hearken.",
      "Thou hast been chosen, with twenty-three other candidates of thy generation, for that which thy clan-elders shall name 'initiation' and which I shall name what it is.",
      "Of the twenty-four, only the surviving shall serve me. Of the surviving, only the worthy shall rise.",
      "Begin in the dark. Climb toward the deeper dark."
    ],
    // ── v1.6: Vael surface (first planefall, before the Battle of the Rains) ──
    // First read: arrival on a hostile coast, advance to the front.
    // Re-read: a god describing Rixlor's first taste of a *plane*, where
    // the things walking among his line aren't on the muster-roll. The
    // Drowned Murmurers — corpses of Vael's old hierarchy, walking — are
    // foreshadowed as the rain itself "speaking the names of those who
    // drowned here once." The kelp-ridges are the bones of older battles.
    'vael_surface_arrival': [
      "The Hammer-Forge sets thee down upon Vael, Hewer. The Folding Stewards have logged the descent; it is on the record now.",
      "The storm-coast is wider than thou rememberest in dreams. The kelp-ridges stand like sleeping bulls — they are the bones of a host that fought here in a war the planes have agreed not to remember.",
      "Walk east, toward the storm-beacon. Thy line will form on the field beyond it. The Protector's lawful war begins where the rain begins.",
      "Mark this carefully: in the rain that comes, what walks beside thee is not always thy line. The Drowned Murmurers — the rain speaks names through them, and some of those names will be Digal names. Do not listen.",
      "Reach the beacon. Then the rains begin."
    ],
    'vael_surface_beacon': [
      "Good, Hewer. The beacon flares; the host gathers. The storm hath spoken once.",
      "Now stand the line. The rains begin."
    ],

    // ── v1.7: Yshan surface (the sere glass plain) ──
    // First read: a strange brittle plane to advance across.
    // Re-read: Yshan is the *memory-plane* — every Glass Reflective the
    // player walks past has the face of someone Rixlor will lose. The
    // line about "the glass remembers" foreshadows the Spectator (the
    // Glass Gallery's resident, court_assembly_one).
    'yshan_surface_arrival': [
      "Yshan, Hewer. The plain of fused glass — older than any of the warring spheres, and stiller.",
      "Walk between the standing panes. Do not stop. Do not look long into one.",
      "The glass remembers. Each Reflective thou walkest past holds a face — not always one thou knowest yet. Some thou wilt know later. Do not let them name themselves.",
      "Strike them if thou must. They will return thy blow. The cost of looking is the cost of cutting; they are the same price.",
      "Reach the beacon. The sere battle begins beyond."
    ],
    'yshan_surface_beacon': [
      "The beacon stands. The glass quiets behind thee.",
      "Now form the line. The Geometer waits."
    ],

    // ── v1.7: Mire surface (the drowning tunnels) ──
    // First read: a sea-cavern advance with named hazards.
    // Re-read: the Mire is the plane of those who could not be
    // remembered — the drowned shoal speaks not for itself, but for
    // those who left no marker. The "pressure" Bargrivyek warns about
    // is foreshadowing the Marrow-World weight (docs/03).
    'mire_surface_arrival': [
      "Mire, Hewer. The drowning tunnels. Thou art beneath the sea-level now, though thou wilt not feel it as drowning — Mire teaches that lesson differently.",
      "Two Lower Houses have abstained from this campaign; one Upper House has declared its neutrality. The Folding Stewards record their abstentions in a ledger that will outlive the Houses themselves.",
      "The Funeral Shoals come not as one — they come as a current. Thou canst not break a current. Thou canst only outwalk it.",
      "Mark this: in the pools, thou wilt hear small voices. They are the names of those who left no marker. They are not asking thee to remember them — they are asking thee to BE remembered, against the same tide. The answer thou givest them is the answer that will be given for thee.",
      "Reach the beacon. The Listening Tide waits."
    ],
    'mire_surface_beacon': [
      "The beacon at the water's edge. Good.",
      "Stand the line now. Ophanot listens."
    ],

    // ── v1.7: Asru surface (the caldera terraces) ──
    // First read: hot, hard, advance to the front.
    // Re-read: Asru is the plane where speech was sealed — the
    // Forgemaster forges by gesture only. Bargrivyek's "speak not"
    // line is direct instruction the player can choose to follow or
    // ignore. Following it has consequences in v1.8+ (deferred).
    'asru_surface_arrival': [
      "Asru, Hewer. The caldera. The terraces of black-glass and burnt iron. The Mothers Veiled marked this plane as forbidden once; the Protector reversed the marking, and they did not contest him aloud.",
      "Speak not, while thou walkest here. The plane was sealed against speech in the long-ago, and the Cinder-Husks remember every word that crossed their threshold.",
      "If a Husk falls beside thee, step back from it. They keep one ember for the last moment — and the last moment is whenever something stops it.",
      "The Forgemaster does not greet, does not warn, does not curse. He forges. He has been forging the blade that will be used on thee, for some time. It is not personal. It is the work.",
      "Reach the beacon. The cult-line waits. Thou art the only low-house levy ever to set foot here under the Protector's seal."
    ],
    'asru_surface_beacon': [
      "The beacon, Hewer. The terraces fall silent at thy back.",
      "Now stand the line. The Forgemaster knows thy step."
    ],

    // ── Descent L1 → L2 ──
    // First read: a god encouraging a recruit downward.
    // Re-read (knowing the arc): every clause is a spoiler. "Carried far
    // from the clan that bore them" = the off-world army years. "A ring of
    // quiet walkers" = the diamond assassination formation. "The friend who
    // warms the engines" = Tark Bog-Foot and the shuttle. "Counting-house
    // by the water" = Mehet's Canaa scribe-family. None named; all true.
    'mines_lv2_descent': [
      "The second deep, Hewer. Thou descendest well — and descending is the only direction I have ever asked of any servant who later stood very high.",
      "Mark this, for thou shalt not mark it later when it would serve thee: the ones I raise highest are carried farthest from the clan that bore them. A banner is heaviest in the hand that has held it longest.",
      "Three of thy generation will walk home again. Five will not, and not one of those five by an enemy's blade — by a falling tower, a bad step on ice, a cup no one thought to label. I keep their names. Thou wilt help me keep them.",
      "And when at the very top thou seest, through a high window, a ring of quiet walkers crossing open ground toward thee in no hurry at all — remember that a friend will already have the engines warm. Cooperation, Hewer. It is the only thing that has ever saved anyone from me.",
      "Down. There is a counting-house by the water that has not yet decided to betray thee. Thou hast time. Go down."
    ],
    // ── Descent L2 → L3 ──
    // First read: stern rules-of-the-trial preamble.
    // Re-read: names the endgame. "Stone-keep at the corner of an old map"
    // = the SE Tower of Old Thalos. "She who is already dead and rules the
    // dead" = the Black Queen of Undead Midgaard. "The fairy who teaches
    // and then is not there" = Takālu's departure. The "three rules" echo
    // the L3 trial rules but are reframed as the whole-life rules.
    'mines_lv3_descent': [
      "The third deep is the last I shall send thee to as a child, Rixlor. After it thou wilt not climb dungeons; thou wilt climb ranks, which are the same shape and steeper.",
      "A fairy will come to thee in the dark below this dark. She will teach thee fire, and water, and how to bend. Love her counsel. She will leave before thou art ready — they always do — and the leaving is itself the last lesson.",
      "Far ahead, past planes thou hast no names for yet, I will set thee in a stone-keep at the corner of an old map, and call it a reward. It is a reward the way a sheath is a reward to a blade. Thou wilt understand the day she who is already dead, and rules the dead, comes south to the city below thy tower.",
      "Until then: slay if thou must, keep faith if thou canst, and never tell the cousins they are being measured. The dark below holdeth a Listener. Do not let it be the last thing that hears thy name.",
      "Sleep now, Hewer. I have enjoyed watching thee climb. I enjoy it less, later, when there is so much less of thee left to lose."
    ],
    'mines_lv3_trial': [
      "Hewer Rixlor, thou hast reached the third deep. Six of thy clan-cousins are here, candidates as thou art.",
      "Rule the First: thou mayest slay thy cousins. Cooperation is honored, but rivalry is permitted.",
      "Rule the Second: thou shalt not flee the third deep until two candidates remain.",
      "Rule the Third: thou shalt not speak my name to the cousins. They shall not know they are tested.",
      "The consequence for breach of any rule: I shall feed thee, slowly, to the Listener.",
      "Begin."
    ],
    'mines_lv5_codex_fragment_a': [
      "(A fragment, hand-copied, brass-leaf-stained:)",
      "'...Vendrik of the Northern Citadel, who hath drunk of the iron well for seven longed-of generations, sendeth his regards and his silences...'"
    ],
    'mines_lv5_codex_fragment_b': [
      "(A fragment, in a different hand:)",
      "'...the Kjeldari, who shall not let us drink of their wells, who name what they bury, are a small ongoing inconvenience...'"
    ],
    'mines_lv5_codex_fragment_c': [
      "(A fragment, very old:)",
      "'...the northern banker who owns the southern fields — a small woman with a large account-book — knoweth not what her remittances do purchase...'"
    ],
    'mines_lv7_door': [
      "Hewer Rixlor, thou standest at the brass door of the seventh deep.",
      "Beyond it is the field where thy Spear-Sworn rank shall be conferred, or where thy clan shall mourn an absence.",
      "Open the door."
    ],
    'firenight_amnesty': [
      "{addressed}, the southern city celebrates the First Firenight.",
      "Thy clan would have thee see what thou shalt one day sack. Walk among them. Be civil. Their festival law shall protect thee, as our law shall later protect them not at all.",
      "Mark what thou seest. The brass door of memory openeth in both directions."
    ],
    'pre_rains': [
      "{addressed}: the Hammer-Forge hath set thee down on Vael, in the Sphere of Korven — the first plane outside our own.",
      "Thou shalt cross the storm-coast and prove thy rank. Forget that the ground is not Jord's; the war is the war.",
      "Rule the First: thou shalt not retreat from the fourth river. The fourth river is the boundary of cowardice.",
      "Rule the Second: thou shalt take the eastern ford, or the western. The middle fords have drowned three of thy cousins this morning.",
      "Rule the Third: the storm-handlers of Korven shall loose their squalls at the third hour. Plan accordingly.",
      "The consequence for breach of the first rule: a permanent mark upon thy bearing."
    ],
    'post_rains': [
      "{addressed}, the rain hath stopped.",
      "Count thy living. Count thy dead. Mark their names upon the Whetstone."
    ],
    'pre_lava': [
      "{addressed}: from Mire's drowned tunnels we sail thee on to Asru — the Fire Plane, the Sphere of the Pyre-Wind. Three spheres out from Jord now.",
      "Thou shalt cross the central channel of the caldera. Cross it once, while it floweth, and prove thyself worthy of the further rank.",
      "The consequence for refusal: thou shalt remain {rank}, and the epilogue of this song shall be the smaller song."
    ],
    'post_lava_altanne': [
      "{rank} Rixlor of the {clan}, thou hast crossed the central channel.",
      "Mark thou this in thine memory: the elder princess of the southern city, called Altanne, doth build a laboratory of alchemy and applied magic at safe remove from her walls. She believeth it her secret. It is not.",
      "In time her work shall become our concern. Or her work shall become our weapon. We have not yet decided which.",
      "Climb thee the ladder."
    ],
    // ── v0.8.20: the wider war. Edgehill and Naseby were not the only
    // battles of the Civil War; the Rains and the Lava are not the only
    // battles of Rixlor's. Bargrivyek the Peacemaker wars across the ten
    // Outer Planes to bind goblinkind by breaking its enemies — the
    // fiend-hosts of the lower planes, named here in his own tongue. ──
    'pre_glass': [
      "{addressed}, Vael was the near war. Now the far one — Yshan, the Sphere of the Sere Plain, where the ground was glass before it was ground.",
      "The Sere Legion keepeth its ranks as devils keep ledgers — by the line, by the rule, by the debt.",
      "They will not break and run as the militia broke. They must be unmade rank by rank. Fire serveth here: advance, and do not stop, and do not let a line of them re-form behind thee.",
      "Prove the Fire a second time, where it is harder. Begin."
    ],
    'pre_hollow': [
      "{addressed} — for thou art {rank} now — the Hammer-Forge hath put thee down in the Sphere of Mire. The Mirebound are not a legion. They are a tide.",
      "This drowned sphere hath no ranks to break, only a swarm that closeth from every quarter and a pair of Tide-Callers that bid it rise. Water serveth: do not meet the swarm head-on. Slip where it was, take the Callers, and the tide forgetteth its purpose.",
      "Mark this also, for thou shalt need it later: a swarm with no head is only weather. Find the head. Always find the head."
    ],
    'pre_cinder': [
      "{addressed}. The rung thou standest on is named for what burned to make it — the Cinder Ladder, the stepway between spheres, where mercenary fiends keep their counting-house.",
      "The Ash Concordat selleth war to whoever weigheth out the most. They have no plane, no banner, no dead they mourn — only the Broker-of-Blood, who setteth the price. Mercenaries do not die for a cause; they leave when the cause costeth more than the coin. Press them, and they will reckon the sum, and the sum will break them before their bodies do.",
      "Climb. The ladder is nearly climbed. What waiteth at its top is a door."
    ],
    'pre_lastdoor': [
      "{rank} — yes; the court conferred it while thou slept — this is the Last Door, the outermost outer plane, the last sphere before there is no farther.",
      "Behind it sitteth Vehnmaw, whom the old readers called the Hinge, for every plane outward turneth upon him. He is no swarm and no ledger. He is a will, and his Own love him, and they will not leave for coin nor break for fear.",
      "There is no rule I can give thee here that I have not already given. Thou knowest the Fire and the Water both. Use the one, then the other, as the door requireth.",
      "Open it, and there is nothing left for thee to prove. Only then to choose. And then, the Hammer-Forge shall bring thee home to Jord — for the last battle of all."
    ],
    'choosing_room': [
      "{addressed}, hearken.",
      "Two candidates remain besides thyself. The first is Decanus Ghaur Ironbond, thy first follower from the Mines, who hath fought by thy side these many acts and who loveth thee as a brother. The second is Takālu, thy dream-counselor, who hath taught thee every tactic thou knowest.",
      "Only one may walk with thee into the next deep. The other I shall require for the court.",
      "Choose."
    ],
    'choosing_marrow_aside': [
      "(While thou ponderest, mark this also: the Marrow-World is the first plane outward, where the slow queen weigheth promises. There thou shalt walk soon enough. Choose first what shall walk beside thee.)"
    ],
    'choosing_ghaur_chosen': [
      "Then it shall be Ghaur. Takālu shall come to the court for her own kind of service.",
      "Mark this on thy Whetstone: that thou hast traded a counselor for a sword.",
      "It is a good trade. We approve."
    ],
    'choosing_takalu_chosen': [
      "Then it shall be Takālu. Ghaur shall stand corner-guard at the Lamp Below.",
      "We are surprised at thee. We approve of the surprise.",
      "Mark this on thy Whetstone: that thou hast traded a sword for a question."
    ],
    'epilogue_arrival': [
      "Hammer of Bargrivyek, thou hast walked far and chosen much.",
      "Thy seat is the southern tower of the city thou once sacked in dream.",
      "Sit. The court is satisfied. The arc is complete.",
      "And the orc-god is, for the first time in his ten ages, a little surprised by thee."
    ]
  };

  // ─── Takālu's voice (softer, modern, kind) ──────────────────────────────
  const TAKALU_LINES = {
    'dream1_first_meeting': [
      "Oh — you're new.",
      "Don't be alarmed. This is a dream. I am not a dream. The distinction will matter later.",
      "I'm Takālu. I'll be teaching you a few things.",
      "Tonight: Fire. It's the easiest one. It only asks that you commit."
    ],
    'dream1_fire_lesson': [
      "Fire is a doctrine, not a temperature. Watch.",
      "Move toward the thing you want to defeat without breaking your line. Fire does not retreat.",
      "Now you try. The shades in the corner won't hurt you — they're only here to be moved through."
    ],
    'dream1_farewell': [
      "Good. You learn quickly. Most don't.",
      "When you wake, you'll think this was strange but harmless. That's correct, for now.",
      "I'll see you again soon."
    ],
    'dream2_water_intro': [
      "You're back.",
      "Tonight: Water. It's harder. It asks you to bend without falling.",
      "Don't fight what comes at you. Flow around it, and let it pass through where you used to be."
    ],
    'dream2_water_lesson': [
      "Step where they aren't. Let momentum carry them past.",
      "Water doesn't break the wave. It is the wave. The boulder is what breaks."
    ],
    'dream2_farewell': [
      "Better. You're starting to see the underneath of things.",
      "There is one more thing I will give thee, before the speaking ends.",
      "Listen. In every battle from this hour on, when an enemy commander gathers his will to cast a tactic on the next turn — thou shalt see it. A glow upon him, plain as a lantern.",
      "It is the thinnest sliver of the Glass Gallery, passed mortal-to-mortal. It is not power. It is *prescience*. Watch for the line. Plan thy blow before his falls.",
      "I have only this gift to give thee. The next gifts thou must take for thyself.",
      "We will speak again. Don't be alarmed when the speaking ends. It always ends."
    ],
    // v1.20.7: Takalu's optional spy warning. Surfaces if and only if
    // Rixlor has bought from at least one greet-scene merchant. (Set
    // via flag on RIXLOR by MinesScene when a purchase happens.) The
    // warning gives the player the spy-network knowledge without spoiling
    // which specific merchant was the agent — Takalu doesn't know
    // either; she only knows the SHAPE of what's happening.
    'dream2_spy_warning': [
      "One more thing. Forgive me — I had been holding it back, because it is unpleasant.",
      "The merchants. Thou hast bought from one or another, I think. Yes. I felt the ring in thee.",
      "Some of them — not all, but some, and which one varies — are not merchants. They are quartermasters in cloak. They fit thee for armor so the line that meets thee in the next field knows thy reach, thy ribs, thy left-handed habit.",
      "I cannot tell thee which. The Glass Gallery shows the SHAPE; it does not name. I can tell thee only that it is so, and that thou shouldst look for the small wrongness — the wrist-band of contraband, the glance that lingers on the buckle, the merchant who never asks thy name.",
      "Wear what thou hast bought. The gear is real. But know this: the enemy line opposite thee, in the next battle, will not be wholly surprised."
    ],
    'firenight_krissa': [
      "(Miss Krissa eyes thee with mild surprise, then smiles.)",
      "'Ye walk peaceful in our streets tonight, lad. Take this — a folded napkin, the wharf-bend knot. It's for luck on the road.'",
      "'Tell yer chieftain we wash linens cleaner than any port north of here. He'll never come to know it, but it's true.'"
    ],
    'firenight_onnyk': [
      "(Onnyk the Wandering Druid extends a small pouch.)",
      "'Herbs of the savanna and the lagoon-reed both. They help with what comes after rain. They help with what comes after rain in particular.'"
    ],
    'firenight_helmaris_nod': [
      "(Princess Helmaris stands at the foot of the second-floor stairs. She is greeting guests — she will greet thee too, if thou approach.)",
      "She nods. Thou nodst back. The amnesty holds.",
      "(Many acts later, when the city falls and her salon scatters, thou shalt recall the nod.)"
    ],
    'firenight_unai_watching': [
      "(Captain Unai watches thee from the second guardpost. He does not move.)",
      "(He marks thy name. Thou knowest he marks thy name. He knows thou knowest.)",
      "(Neither speaks.)"
    ],
    'firenight_tova_mar': [
      "(Lady Tova-Mar Quench, the protocol officer, inclines her head a precise degree.)",
      "'Hewer of the Digal Clan, welcome. The Festival of the Lady Sea Returning is open to all. Take wine if thou wilt. We watch only that thou returnest unbloodied.'",
      "(Thou returnest unbloodied. She nods. She does not look at Captain Unai, who is looking at her.)"
    ],
    // v1.20.5: festival trinket-merchant. Stein the ex-sailor sets up a
    // folding table at the wharf each Festival. He recognises an
    // orc-Hewer when he sees one and offers a single rare item
    // unprompted — the festival custom is that visiting Hewers are
    // owed one charm. Stein is one of the few humans on Jord who
    // honors the custom unironically.
    'firenight_stein_offers': [
      "(Behind a folding table covered in small bone carvings and salt-cured fishhooks, an older human in a sailor's faded blue coat looks up at thee.)",
      "'Aye — an orc-Hewer. Was wondering if any would walk through this year. The custom holds: a festival-Hewer is owed one charm at this table, no coin.'",
      "(He sorts through his wares and hands thee a small, oil-darkened bone bracelet.)",
      "'Bend-charm. Wharf bend, knotted in bone. Same knot as Miss Krissa's napkin, different working. Wear it on the off-arm. Mind: it brings luck, not skill — the skill thou bringest thyself.'",
      "'I was on a Folding-Guild barque once. Off-record run. The Stewards never minded if a deckhand kept a few private charms. Now I sell what survived.'",
      "(He slides the bracelet across the table.)",
      "'Take it. Walk on. The Festival's brief.'"
    ],
    'choosing_ghaur': [
      "(Decanus Ghaur Ironbond stands at thy right hand. He has stood there since the third deep.)",
      "(He looks at thee with the look of a soldier who has decided that whatever happens is what happens.)",
      "'I'll stand with thee, Supreme Bashar. Wherever the road goes. Choose what thou wilt.'"
    ],
    'choosing_takalu_speaks': [
      "(Takālu is here, in the waking world for the first time. She is smaller than thou expected.)",
      "'I wanted to say goodbye in person, even if Bargrivyek would prefer that I didn't.'",
      "'Whichever way thou choose — know that I taught thee what I could.'",
      "'And know that what comes next has already been decided. Just not by thee.'"
    ],
    'choosing_takalu_silence': [
      "(She watches thee, waiting.)",
      "(There is something in her face thou hast not seen before. Something like apology.)"
    ],
    'epilogue_tower': [
      "(Thou sittest at the southern well of Old Thalos, the Tower of Gr'Valdh under thee.)",
      "(The wind from the lagoon. The salt-taste from the harbor. The slow grind of years.)",
      "(Miss Krissa comes up the south road with thy laundry. She does not know thee. She knows thy linen.)",
      "(Thou thankst her. She leaves. The Whetstone is heavier than yesterday.)"
    ]
  };

  // ─── Intrigue interludes (v0.8.20) ──────────────────────────────────────
  // The connective tissue around the Choosing Room. Takālu's last private
  // warning before she leaves; Bargrivyek's cold confirmation after.
  const INTERLUDE_LINES = {
    'interlude_pre_takalu': [
      "I asked to see you. Quietly. Before the Choosing. They don't know I'm here — that's rather the point.",
      "You've done the thing they set you to do, Rixlor. All ten planes. The last door. They didn't think an orc of the Digal Mines would reach the Hinge. Some of them are very unhappy that you did.",
      "Listen to me. A risen orc with an army that loves him is, to a demigod-general, not a victory. It is a problem that has not yet been scheduled. They will smile at the Choosing. They will confer the Hammer. And somewhere a quiet decision will already have been made about the year after.",
      "I can't stay to see it. That's not melodrama — it's the rule. Counselors leave before the student is ready, because a counselor who stays becomes a crutch, and a crutch is the first thing an enemy kicks away.",
      "So: when the high window shows you four walkers crossing open ground in no hurry — and it will — do not be surprised, and do not be alone. Keep a friend who knows where the engines are. Keep your mother's charm. And keep going down, which has always been your direction and your gift.",
      "Now go and choose. Choose well. I won't be angry whichever way it goes — but I will be watching, even after I can no longer be seen."
    ],
    'interlude_post_takalu': [
      "She is gone, then. The counsel-seat sits cold, and thou sittest highest of all who remain. Supreme Bashar. Hammer of Bargrivyek. The orc who walked the ten planes.",
      "Hear thy god plainly, for once, without the riddle: thou art too large now. A servant who can be loved by an army is a servant who can be followed instead of me. The court hath weighed thee, as the Concordat weigheth coin, and found thee — costly.",
      "I will not strike thee. I am the god of cooperation; I do not strike what cooperates. But I will turn my face, for a season, and a season is all that certain quiet walkers require.",
      "Thou hast one ally I did not give thee and cannot take: the one who keepeth thine engines warm. I find I do not mind. I have enjoyed watching thee climb, Rixlor. I should like to be surprised again.",
      "Go home, Hammer. While the going is still a thing thou canst do."
    ]
  };

  // ─── Act V siege transmissions (v0.8.21) ────────────────────────────────
  // The Infernite Queen (vernacular: the Black Queen) marches south on the
  // city below the SE Tower. Proud Midgaard lends enough of its living host
  // out of pride; the four corner-guardians hold; Canaa & Thalassas send
  // relief. Mehet's pre-engraved name finally explains itself, then she
  // fuses with the Queen. This is the "all at once" payoff: every genre
  // layer Rixlor built fires in one last stand.
  const SIEGE_LINES = {
    // ── v1.20.19 PRE-SIEGE — Act V intro retcon ──
    // User established that Tower of Gr'Valdh is its OWN location, a
    // modest distance SW of Old Thalos (not the SE corner of Old Thalos
    // itself). The Gr'Valdh siege is an EARLIER event where Rixlor first
    // meets Ozomalk — both pinned by Sess'Inek raiders, Rixlor helping
    // the Lizardman get clear of his birth-jungles. From Gr'Valdh, the
    // pair travel a long arc across Jord to reach Old Thalos, where the
    // council formally hires Rixlor as the fourth tower-guardian (Ozomalk
    // already promised; Rixlor still untested). That's where he meets
    // Arandulia and Barozek for the first time. The Scribe Mehet's
    // betrayal fires a very short time after Rixlor is sworn — the
    // Black Queen has been waiting for the four corners to fill.
    'pre_siege_gr_valdh_ozomalk_meet': [
      "(Tower of Gr'Valdh. A small fort on a windward bluff, a modest distance south-west of Old Thalos. The bell rings.)",
      "(Rixlor stands at the south gate. The Sess'Inek raid-party is on the second slope, drawing back into their jungle. They came for the Lizardman who broke his caste-bond and left the green dark. They will not come tonight a second time.)",
      "OZOMALK (hissing the war-cant low): \"Hammer. Thou hadst no quarrel with my people, and yet thou stoodest. I am Ozomalk Three-Cycle of the Sess'Inek River-Clans. I will not see the green-dark again. I am for the cities.\"",
      "RIXLOR: \"Then I am for the road north of here. Thou mayst walk with me, if thy feet hold.\"",
      "(They drink from the south well. Ozomalk takes off his river-band and leaves it in the dirt. They start east as the bell stops ringing.)"
    ],
    'pre_siege_journey_to_old_thalos': [
      "(The road from Gr'Valdh runs east first, past the lichen-fields, down to a spot a little north of the Thalassan north gate. They do not enter the city; the Thalassans do not love orcs and they do not need to be loved.)",
      "(North from there, into the Dinosaur Lagoon. The great-lizards do not attack a Lizardman who is silent; Ozomalk walks them through. They cook a yearling at the cold-shore camp. Rixlor will remember the smell.)",
      "(East along the orc-mines road. A Digal cousin recognizes Rixlor and gives them sourdough and a small map; he asks no questions. Up the Midgaardian merchant-track. Midgaard does not yet know what it is about to become.)",
      // v1.20.20: Barozek joins at Midgaard; Captain Unai links up when
      // the trio turns west into Aggrynthian; Canaa forces come west
      // along Aggrynthian road; all parties arrive simultaneously.
      "(At the Midgaardian market-square, Barozek the Dwarf is waiting. He has been sent up by the Council to fetch them home — the council vote on the SE seat will not happen without the SW seat present, and Ozomalk has been promised. Barozek nods at Ozomalk, weighs Rixlor with one long look, and shoulders his half-tall hammer.)",
      "BAROZEK: 'South now, then west. The plain road. Unai will find us before Lake Mem; he was sent the same letter I was.'",
      "(South out of Midgaard. The trio turns west into the Aggrynthian Plain — the Aggrynthian Expanse, the lowland folk call it — wheat to one horizon, low pylons of the old road to the other. Captain Unai of Thalassas comes north out of the chaff with his armed contingent: forty marines in green-grey coats, three signal-runners, and a wagon of salt-pork. He is younger than Rixlor expected. He salutes Barozek and walks beside Ozomalk.)",
      "UNAI: 'We sailed up the coast and marched in from Thalassas-east. The Council's letter said: meet the four corners at Lake Mem. Did the letter say WHY? Because mine did not.' (Barozek does not answer. The wheat is high.)",
      "(West along the Aggrynthian road, the Canaa relief is already moving — they came west out of Canaa's iron-gate at first light, banners short-furled, the dust-cloud visible at a league. By midafternoon both columns are within shouting distance of Lake Mem. The herons rise in one great pale flock. The four corners and their two relief-hosts close in on Old Thalos from three directions at once.)",
      "(They reach the East Gate of Old Thalos at the same hour, the same long-shadow hour. The captain of the watch counts heads — four guardians, the Thalassan contingent, the Canaa column — and writes the count down twice. The council waits.)"
    ],
    'pre_siege_council_hires_rixlor': [
      "(The Council of Old Thalos sits at a stone table in the Tower of Verdict, a tall room with four windows. The captain of the watch reads from a list.)",
      "CAPTAIN: \"NW Tower — Barozek the Dwarf, sworn last spring. NE Tower — Arandulia the Elf-Maia, sworn at midwinter. SW Tower — Ozomalk the Lizardman of Sess'Inek, sworn this hour.\"",
      "(He looks up. Barozek, oldest of the four, leans on a hammer half his height and nods. Arandulia, who is the only one of the four who VOLUNTEERED, raises one slow hand in greeting.)",
      "CAPTAIN: \"SE Tower — proposed: Rixlor of the Digal Clan, late of Gr'Valdh, supported by the Lizardman as worthy. The court votes.\"",
      "(The vote passes 5-2. Arandulia speaks the consecration-line, and Barozek lays the hammer-touch on Rixlor's shoulder. Ozomalk does not speak; he was the second vote already, and he has said what he came to say.)",
      // v1.20.20: the "plug in" ritual — guardians bond to the tower
      // reservoirs in the formal consecration rite, then the well begins
      // to flicker shortly after.
      "(The captain leads the four down a stairwell to the Hall of Reservoirs — four stone cisterns under the tower-bases, each as wide as a small room, each filled with a clear water that does not move. He hands each guardian a small iron pin and a brass spike.)",
      "CAPTAIN: \"Open thy palm. Drive the pin. Let the spike touch the surface. Speak thy tower's name. The reservoir will know thee. From this hour, until the hour of thy death, this water is thee.\"",
      "(One by one, the guardians plug in. Barozek to NW. Arandulia to NE. Ozomalk to SW. Rixlor's palm bleeds three drops; the brass spike touches the SE reservoir, and the water STIRS once and then is still. Rixlor feels it in his chest more than in the wound. He is bonded to a square of stone and water now.)",
      "(Bargrivyek's voice carries in Rixlor's head, very dry: \"The four corners are filled. The water knows thy name. I do not know what comes next. Thou wilt.\")",
      "(Below them, in the deeper cistern that none of them can see, the southern well begins to flicker. It will be open by dawn. Mehet Qa'abra is already in the scriptorium, very tired, the key-phrases written down for the last time. The Black Queen has been waiting for the four corners to fill.)"
    ],

    'siege_open_bargrivyek': [
      "Tower-Guardian Rixlor. SE corner of Old Thalos. Awake.",
      // v1.20.19: was "thou hast sat the southern well for long years" —
      // contradicts the retcon (Rixlor was sworn yesterday). Updated.
      "Thou wert sworn at this corner one night ago, and the court spoke of thee in doubting tense, and thou wert content to let it. That doubt ends tonight.",
      "Look north, over the wall. An infernal queen marches on Thalos — the Infernite Queen, whom thy soldiers will call the Black Queen before this night is through, for that is the name fear gives her. And she comes not alone. Midgaard the proud has lent her its hosts; not all of that haughty kingdom, but enough, for pride is the easiest of the gates to open from within.",
      "Someone opened OUR wells to her. Someone who knew the Firenight key-phrases. Her name has been on thy Whetstone since the day thou wert chosen, and thou hast never known why. Thou art about to.",
      "Thou shalt not stand alone either. Canaa marches up from the east; Thalassas sends ships from the south. The line is not yet dead. Keep it that way. Hold the corner, Hammer — every deep, every doctrine, every field, every name, thou shalt need all of it at once. Begin."
    ],
    'siege_mehet_reveal': [
      "(Across the broken square, a thin woman in scriptorium grey lays down her pen. She does not run.)",
      "Mehet Qa'abra of the Wharf-Bend. The girl-scribe of Canaa who folded thy napkins at three Firenights. The one whose name Bargrivyek carved on thy Whetstone before thou hadst killed a single thing.",
      "She overheard the well-keys at the gatherings — SUN-DOWN, WELL-KEY, the wharf-knot fold — and she sold them north, not for malice, but because the Aisholm bank that owns her family's debt told her the infernite queen pays in forgiveness of accounts.",
      "She is not laughing. She is not gloating. She is only very tired, and the wells are open, and it is far too late to close them. Watch her now — for the queen has not finished using her.",
      "The Whetstone has waited this whole game to learn what mark to give her name. Hold the line, and thou shalt be the one to decide it."
    ],
    // v0.8.22: the turn — Mehet and the Queen fuse, and the proud living
    // Midgaardian host is unmade into wraiths, together with the battle-dead
    // of both armies. THIS is the moment the war stops being soldiers.
    'siege_fusion': [
      "(The infernite queen crosses the square to the kneeling scribe, and does not strike her. She embraces her.)",
      "Hear what thou art seeing, Hammer: the queen taketh Mehet INTO herself — debt and pride and well-keys and all — and the two become one crowned and terrible thing.",
      "And as they fuse, the cold spreads outward. The proud Midgaardian host, who came as living men sure of their righteousness, stiffen where they stand — their pride was the door, and now it is the lock. They rise again as wraiths. So too the dead of Canaa and Thalassas who fell in the first hour. The square fills with the grey-risen of BOTH sides.",
      "This is no longer a battle of kingdoms. It is the living four corners against the wraith-tide of everyone who has already fallen. Now it is truly all at once. Hold."
    ],
    'siege_guardians': [
      "(From the NW tower, Barozek the Dwarf raises his hammer — oldest of the four, and the slowest to anger.)",
      "(From the SW, Ozomalk the Lizardman hisses the war-cant of the Sess'Inek jungles, where the dead do not walk because the living eat them first.)",
      "(From the NE, Arandulia the Elf-Maia — the only one of the four who volunteered for this post — begins to sing the wall higher.)",
      "(Up the eastern road, the banners of Canaa. In the southern harbor, the sails of Thalassas. Four corners, two relief-hosts, one city. The orc-god's old enemy meets, for once, a cooperation it did not plan.)"
    ],
    'siege_victory': [
      "The cold fire gutters. The wraiths of both sides sink back into the ash, this time as the fallen should rest.",
      "The fused queen — Mehet-and-Midgaard, debt-and-pride crowned together — is not destroyed; what is already beyond death cannot be killed, only sundered and sent back to its reckoning. But the wells of Old Thalos are closed, the relief-hosts of Canaa and Thalassas held the flanks, and four corners stood that the court swore an orc could not.",
      // v1.20.19: emphasize the heavy cost. Per user retcon:
      // "the scribe's betrayal wreaks havoc internally in old thalos
      // but the defenders put up a brave fight, the conflict kills
      // almost all the soldiers on both sides."
      "But the cost. The Scribe's betrayal — the wells opened from within — turned the inner streets into a slaughter-ground in the first hour, before the four corners even mounted the walls. The defenders fought bravely; the proud Midgaardian host fought bravely; both sides are nearly gone. Canaa's relief lost three in four. Thalassas's fleet returns south with empty rowing-benches. Old Thalos itself is a city of bells and no bell-ringers.",
      // v1.20.19: hint at the remnant fleeing to New Thalos.
      "(A rumor moves quietly through the surviving guard-captains: a small remnant — perhaps a hundred souls, perhaps less — does not stay to rebuild. They take the south-west road from the Aggrynthian plains to a port that does not appear on any chart, and from there to New Thalos, whose location is not given out, but is said to lie deep in the desert region on Lyme Continent. The remnant does not say goodbye. The remnant does not ask for permission.)",
      "Where the queen stood, Mehet Qa'abra is left behind in the grey ash of the square — sundered out again, hollowed, her accounts unforgiven, her city saved despite her. The mark thou givest her name is thine to choose, Hammer, and the Whetstone will remember it forever.",
      "Bargrivyek the Peacemaker is silent for a long moment. Then, for the second time in his ten ages, the orc-god says: 'I am surprised. I find I do not mind.'"
    ],
    'siege_defeat': [
      "The southern well goes dark. The wraith-tide comes over the wall like cold water over a stone, and the relief-hosts break upon the eastern road and the southern quay.",
      "Rixlor of the Digal Clan falls at the SE corner of a city that was never his birthright and became his charge all the same.",
      "Far away, a whetstone is set down. A name is marked. The song ends here — but a song that ends at the wall, holding, is not the smallest song."
    ]
  };

  // ─── Act V coda: the Ash Court (v0.8.24) ────────────────────────────────
  // After the siege, the Five Figures of the Ash Court summon Rixlor for
  // the silent inquiry. The Five never speak — this is what the Whetstone
  // was always for: the names engraved on it are called as witnesses, and
  // each name's VALENCE decides whether it speaks for him or against him.
  // The Five are kept deliberately faceless (reserved names, per docs/09).
  const ASH_COURT_LINES = {
    'court_open': [
      "(The Tower fades. Thou standest in a hall of grey ash that is not anywhere, before five seated figures whose faces thou canst not hold in thy sight.)",
      "These are the Five of the Ash Court. They do not speak; they have never spoken; speech is not their instrument. They have called thee here at the end of thy long song to weigh it.",
      "Hear the rule of this place, Hammer: thou shalt not be judged by thy deeds as thou rememberest them. Thou shalt be judged by the NAMES thou hast carried on thy Whetstone — for a name is a deed that learned to speak.",
      "I, Bargrivyek, may stand at thy shoulder, but I may not answer for thee here. Only the names may. Let them be called."
    ],
    'court_call_for': [
      "(A name rises from the stone and turns its face toward the Five. It speaks for thee.)"
    ],
    'court_call_against': [
      "(A name rises from the stone and turns its face away. It speaks of what thou didst, and the cost.)"
    ],
    'court_call_neutral': [
      "(A name rises, and only witnesses — neither for nor against, but present, which is its own kind of speaking.)"
    ],
    'court_virtue': [
      "(The names settle. From their sum, a shape forms in the ash — not a verdict yet, but a CHARACTER. The Five read what thou most often wert.)"
    ],
    'court_verdict_high': [
      "(The Five confer in the way of stones conferring — slowly, without motion. Then the eldest inclines its head a fraction.)",
      "The ledger is read. The names that spoke for thee outweigh the names that spoke of thy cost — not by erasing the cost, for the Ash Court erases nothing, but by surrounding it.",
      "Rixlor of the Digal Clan: thou art remembered as one who carried his dead carefully, and his living more carefully still. The Court is satisfied. Few are. Go in the long quiet thou hast earned.",
      "(Bargrivyek, at thy shoulder, says nothing. But the orc-god's hand rests once upon thy back, which he has done for no one in ten ages.)"
    ],
    'court_verdict_mixed': [
      "(The Five confer in the way of stones conferring. No head inclines. None turns away.)",
      "The ledger is read, and it is a true ledger — which is to say a mixed one. The names that spoke for thee and the names that spoke of thy cost stand in even weight, and the Court does not pretend otherwise.",
      "Rixlor of the Digal Clan: thou art remembered as one who did what the deep and the war required, and counted the price honestly, and did not lie to the stone. That is not innocence. It is something the Court respects more.",
      "Go. The quiet is thine, though it will not be entirely quiet. It never is, for those who counted honestly."
    ],
    'court_verdict_heavy': [
      "(The Five confer. At the last, the eldest turns its face fully away — not in wrath, but in the manner of a stone that has weighed and found the scale tipped.)",
      "The ledger is read. The names that spoke of thy cost outweigh those that spoke for thee. The Court erases nothing, and so it will not soften this: thou wert a hard instrument, and hard instruments leave hard marks.",
      "Yet thou didst carry every name. Thou didst not file one away unspoken. The traitor's mark and the killed and the lost — all are on the stone in thy hand, none hidden. The Court has seen worse songs sung as though they were sweeter. Thine at least was honest.",
      "Go, Rixlor of the Digal Clan. The quiet is thine, and thou shalt share it with everyone thou hast carried. That is the whole of the sentence, and the whole of the mercy."
    ]
  };

  // ─── The 38-person family/Whetstone registry ────────────────────────────
  // Each entry: name, faction, relationships {key: name}, status, last_words.
  // Status: 'alive', 'dead', 'unknown', 'unmet'.
  const PERSONS = {
    // ── The candidates (Act I) ──
    'rixlor':      { name: 'Rixlor of the Digal Clan',        faction: 'orc', status: 'alive', notes: 'The player.' },
    'ghaur':       { name: 'Decanus Ghaur Ironbond',          faction: 'orc', status: 'alive', notes: "Rixlor's first follower; loyal." },
    'vrokk':       { name: 'Spear-Sworn Vrokk Eight-Eyes',    faction: 'orc', status: 'alive', notes: 'Will become Battle-Thane if he survives.' },
    'iagha':       { name: 'Hewer Iagha Soft-Foot',           faction: 'orc', status: 'alive', notes: 'Assassin-type; later becomes Court-Trapwright Iagha Black-Vow at the Ash Court.' },
    'borg':        { name: 'Hewer Borg Of-The-Pit',           faction: 'orc', status: 'alive', notes: 'Brute. Will die at Mines Lv 7.' },
    'khazh':       { name: 'Spear-Sworn Khazh-rin Hammer-Hand', faction: 'orc', status: 'alive', notes: 'Rival; will try to kill Rixlor at Trial 1.' },
    'mu':          { name: 'Hewer Mu Quiet-Voice',            faction: 'orc', status: 'alive', notes: "Secretly Takālu's previous student; dies in Dream 1." },

    // ── The Qa'abra family (Canaa wharves, Aisholm, Thalassas) ──
    'mehet':       { name: "Mehet Qa'abra of the Wharf-Bend", faction: 'canaa-thalassas', status: 'alive', notes: 'The girl-scribe of Canaa; will betray Old Thalos, then fuse with the infernite queen at the siege.' },
    'yshapra':     { name: 'Yshapra Halad-Qen',               faction: 'canaa',        status: 'alive', notes: "Mehet's aunt; temple-scribe at the Canaa ziggurat. Does not know her niece went north." },
    'nazmaqa':     { name: 'Nazmaqa Bint-Hetres',             faction: 'canaa-thalassas', status: 'alive', notes: "Mehet's half-sister; arranged her scriptorium post." },
    'carina':      { name: "Carina Qa'abra-Lidbom",           faction: 'aisholm',     status: 'alive', notes: 'Aisholm banker; Mehet\'s cousin. Holds slave-estates near Canaa ziggurat.' },
    'menemtahe':   { name: 'Menemtahe the Traveller',         faction: 'aisholm',     status: 'alive', notes: "Carina's overland courier. Walks the Aisholm → Herbalist Isle route." },
    'mehet_mother':{ name: 'Hetres-Wafqa',                    faction: 'canaa',       status: 'alive', notes: "Mehet's mother. Lives in the Canaa wharves." },

    // ── The Royal Palace of Thalassas ──
    'altanne':     { name: 'Princess Altanne the Younger',    faction: 'thalassas',   status: 'alive', notes: 'Eldest; patron of L.A.A.A.A.M.; correspondent of Vendrik Diabolos.' },
    'helmaris':    { name: 'Princess Helmaris',               faction: 'thalassas',   status: 'alive', notes: 'Middle; hosts the perpetual second-floor salon; cultivated by Lord Tisthane.' },
    'loelia':      { name: 'Princess Loelia',                 faction: 'thalassas',   status: 'alive', notes: 'Youngest; the moral compass; speaks to the palace cats.' },
    'sevenia':     { name: 'Lady Sevenia Bardhal',            faction: 'thalassas',   status: 'alive', notes: "Altanne's chief lady; head of L.A.A.A.A.M. liaison correspondence." },
    'quintha':     { name: 'Lady Quinthala "Quintha" Roshma', faction: 'thalassas',   status: 'alive', notes: "Helmaris's gatekeeper; has begun to suspect Lord Tisthane." },
    'embra':       { name: 'Lady Embra Pae',                  faction: 'thalassas',   status: 'alive', notes: "Loelia's only lady; former Lyme-coast herbalist." },
    'tova_mar':    { name: 'Lady Tova-Mar Quench',            faction: 'thalassas',   status: 'alive', notes: "Royal protocol officer; runs the Firenights schedule. Captain Unai loves her, undeclared." },
    'unai':        { name: 'Captain Unai of the Palace Guard',faction: 'thalassas',   status: 'alive', notes: 'Counter-intelligence chief. Former Fireworks guard. Did not see Mehet coming.' },
    'tisthane':    { name: '"Lord Tisthane"',                 faction: 'bargrivyek',  status: 'unknown', notes: 'The cultivator-emissary. Never appears. Sends apology letters.' },

    // ── Thalassas Town civilians ──
    'krissa':      { name: 'Miss Krissa',                     faction: 'thalassas',   status: 'alive', notes: 'Laundress at the harbor edge. Taught Mehet the wharf-knot napkin fold.' },
    'ronn':        { name: 'Ronn Greylas',                    faction: 'thalassas',   status: 'alive', notes: 'Harbor stevedore foreman; cousin of Captain Unai\'s late wife.' },
    'thaol':       { name: 'Sister Thaol',                    faction: 'thalassas',   status: 'alive', notes: 'Junior cleric at the Temple of the Lady Sea.' },
    'drovan':      { name: "Master Drovan Pe'ek",             faction: 'thalassas',   status: 'alive', notes: 'Senior librarian; complained loudest about the Firenights amnesty.' },
    'onnyk':       { name: 'Onnyk the Wandering Druid',       faction: 'thalassas',   status: 'alive', notes: 'Trades brews with L.A.A.A.A.M.' },
    'hessa':       { name: 'Hessa Markin',                    faction: 'thalassas',   status: 'alive', notes: 'Vintner of the lower city; supplies the Firenights.' },
    'bren':        { name: 'Bren of-the-Bricks',              faction: 'thalassas',   status: 'alive', notes: 'A mason rebuilding the south wall.' },
    'old_tova':    { name: 'Old Tova (no relation to Tova-Mar)', faction: 'thalassas', status: 'alive', notes: 'Harbor-square beggar; the unofficial pigeon-keeper.' },
    'eshwala':     { name: 'Madame Eshwala',                  faction: 'thalassas',   status: 'alive', notes: 'The city\'s chief midwife. Delivered Princess Loelia.' },
    'korvin':      { name: 'Korvin Greylas',                  faction: 'thalassas',   status: 'alive', notes: "Ronn's son, age 14. Runner for the harbor master." },
    'bhend':       { name: 'Cleric Bhend of the Ascending Steps', faction: 'thalassas', status: 'alive', notes: 'Walked from Tel Makor to study in Thalassas.' },
    'klovis':      { name: 'Master Klovis the Glassblower',   faction: 'thalassas',   status: 'alive', notes: 'Trained Princess Altanne in glasswork basics.' },

    // ── The Four Corner Guardians (foreshadowed, post-jam endgame) ──
    'barozek':     { name: 'Barozek the Dwarf',               faction: 'thalos',      status: 'unmet', notes: 'NW Tower of Old Thalos. Oldest of the four. Sworn last spring. Sent up to Midgaard by the Council to fetch Rixlor and Ozomalk; first meets Rixlor in the Midgaardian market-square. The trio then turns west into the Aggrynthian Expanse together.' },
    'ozomalk':     { name: 'Ozomalk the Lizardman',           faction: 'thalos',      status: 'unmet', notes: "SW Tower of Old Thalos. Rixlor first meets Ozomalk at the Tower of Gr'Valdh (modest distance SW of Old Thalos), helping him escape a Sess'Inek raid-party. They travel north together: east of Thalassas, north into the Dinosaur Lagoon, east through the orc-mines, up to Midgaard (where Barozek meets them), then south and west into Aggrynthian Plain. Captain Unai's Thalassan contingent links up there; the Canaa relief converges from the east. All arrive at Old Thalos East Gate the same hour." },
    'arandulia':   { name: 'Arandulia the Elf-Maia',          faction: 'thalos',      status: 'unmet', notes: 'NE Tower of Old Thalos. The only volunteer of the four. Sworn at midwinter. Rixlor first meets her at the council swearing-in.' },
    // v1.20.20: Captain Unai of Thalassas — the named officer of the
    // Thalassan relief contingent. Comes north out of Thalassas-east,
    // links up with the trio of guardians in the Aggrynthian Plain.
    // Forty marines in green-grey coats, three signal-runners, a wagon
    // of salt-pork. Younger than Rixlor expected. Walks beside Ozomalk
    // (the Lizardman is older blood; Unai defers).
    'unai':        { name: 'Captain Unai of Thalassas',       faction: 'thalassas',   status: 'unmet', notes: "Thalassan officer commanding the relief contingent (40 marines, 3 signal-runners, a wagon of salt-pork). Comes north from Thalassas-east, links up with the four-guardian trio in the Aggrynthian Expanse before Lake Mem. Younger than Rixlor expected. The salute at meeting is given to Barozek, the conversation to Ozomalk." },

    // ── Act V antagonists & relief (v0.8.22) ──
    'infernite_queen': { name: 'the Infernite Queen',         faction: 'midgaard',    status: 'unmet', aka: 'the Black Queen', notes: 'Lower-planar queen who marches on Old Thalos. "Infernite Queen" is her full proper name; "the Black Queen" is the vernacular short-name (her DikuMUD/SlothMUD combat short-name). Not undead at first — she TAKES the dead. Midgaard the proud lends her enough of its host out of pride. Her chosen brood is the LAMIA: serpent-bodied daughters she seeds by the hundreds into the cisterns of Old Thalos as the siege turns, so the ruin remains hers — which is why, ages hence, Old Thalos is a ruin patrolled by lamia guards.' },
    // ── v1.20.28: Old Thalos finale survivors ──
    'ugarit':      { name: 'Ugarit of the Thalosian council', faction: 'thalos',      status: 'unmet', notes: 'A keeper of weights and water-rights, NOT a soldier — survives the fall of Old Thalos because he was below in the reservoir-hall when the gate broke. The one council-man who walks out. After, takes the long shore of Lake Mem (NE of the dead city) with his family.' },
    'nikkal':      { name: 'Nikkal, Ugarit\'s wife',          faction: 'thalos',      status: 'unmet', notes: 'The fighter of the marriage — wiry, fast, a spear-dancer (skirmisher). Cuts the family\'s path clear to the east sally-port during the fall. Athletic, martially inclined; the spear that keeps the line of Ugarit alive.' },
    'ugarit_sons': { name: 'the four sons of Ugarit & Nikkal',faction: 'thalos',      status: 'unmet', notes: 'All four live through the fall. In the years after they inhabit Lake Mem, a little NE of Old Thalos — fishers, millwrights, water-keepers. The line that holds Lake Mem when Old Thalos is only a name the lamias guard.' },
    'lamia_brood': { name: 'the Infernite lamia-brood',       faction: 'midgaard',    status: 'unmet', notes: 'The Infernite Queen\'s serpent-daughters. Bred — not recruited — in the cisterns of Old Thalos. Need no supply train, never desert (unbreakable morale). Left behind to keep the dead city dead; the present-day lamia patrols of the Old Thalos ruin.' },

    'queen_fused':     { name: 'the Crowned Wraith (Mehet-and-the-Queen)', faction: 'midgaard', status: 'unmet', notes: "The fusion of Mehet Qa'abra with the Infernite Queen at the siege. Her embrace unmakes the proud Midgaardian host and the battle-dead of both sides into wraiths. Sundered (not killed) on siege victory." },
    'canaa_relief':    { name: 'the Canaa Relief-Host',       faction: 'canaa',       status: 'unmet', notes: 'Marches up the eastern road to aid Thalos against Midgaard.' },
    'thalassas_fleet': { name: 'the Thalassan Fleet',         faction: 'thalassas',   status: 'unmet', notes: 'Sends ships from the south to the harbor of Thalos.' },

    // ── The Diabolan order (Aisholm, Thule) ──
    'shandlar':    { name: 'General Shandlar',                faction: 'diabolan',    status: 'unmet', notes: "Diabolan field commander; former Thalassan Palace guard under young Captain Unai. Unai thinks he's dead." },
    'vendrik':     { name: 'Vendrik Diabolos',                faction: 'diabolan',    status: 'unmet', notes: '~120-year compact-bound leader of the order; Altanne\'s sealed-letter correspondent.' },

    // ── The Kjeldari ──
    'heskild':     { name: 'Old Heskild',                     faction: 'kjeldari',    status: 'unmet', notes: 'Kjeldari scholar of the Long Reading. Will walk south in post-jam Act V.' },

    // ── Outer Plane Service Roll: orcs from across Jord ────────────────
    // During Rixlor's General-of-the-Outer-Planes years (between Act IV
    // tower-acceptance and his return to Jord), he served alongside many
    // orcs Bargrivyek had recruited from every continent. Five died not
    // in battle but by mishap — the Hunthor-and-boulder pattern from the
    // Túrin Turambar story: faithful soldiers, just unlucky. Three
    // survived all the planes and came home with Rixlor to Jord, where
    // they figure into the final act (Old Thalos vs Undead Midgaard).
    // Each orc's origin is a real SlothMUD area on the continent named.

    // — The Faithful Dead (one per major continent) —
    'krad':        { name: 'Hewer Krad of Gnoll-Forest-Edge', faction: 'orc', status: 'dead-mishap',
                     notes: 'From the gnoll-edge clans near Bal Harbor (Thordfalan). Killed at the Sunless Field when an unfinished watchtower toppled while he was still inside writing his quarter-letter home. The letter was never found.' },
    'volgrik':     { name: 'Spear-Sworn Volgrik Ice-Lung',    faction: 'orc', status: 'dead-mishap',
                     notes: 'From a half-orc-half-eskimo trading post on Thule, north of the Diabolan Hold. Lost to a crevasse cave-in during a routine plane-crossing on the Marrow-World icefields. His patrol partner heard him laughing about something seconds before the ice gave way.' },
    'murak':       { name: 'Decanus Murak Cave-Born',         faction: 'orc', status: 'dead-mishap',
                     notes: "Raised in the Settlestone tunnels under Niebelung; the dwarves treated him like a slow nephew. Drank from a poisoned trickle thinking it was the camp's mineral-spring at the Anvil-Ground. Nobody had labeled it. Apologized to the medics before dying." },
    'ozra':        { name: 'Battle-Thane Ozra Hot-Iron',      faction: 'orc', status: 'dead-mishap',
                     notes: 'Raised in the Valley of Dust and Fire on Lyme; learned smithing before he learned spear-craft. Died when a forge-bellows exploded at the Anvil-Ground plane. He was the one who had inspected the bellows that morning, and reports said the inspection was good.' },
    'gort':        { name: 'Centurion Gort Long-Toe',         faction: 'orc', status: 'dead-mishap',
                     notes: "From the western jungle slopes of The Island, near old Sess'Inek lizardman lands. Bitten by a venomous tree-snake during the Eyrie-of-Salt approach march. Lived three more hours; spent most of them apologizing for the inconvenience of having to be carried." },

    // — The Faithful Living (returned to Jord with Rixlor) —
    'tark':        { name: 'Supreme-Bashar Aide Tark Bog-Foot', faction: 'orc', status: 'alive',
                     notes: "Thordfalan stock; the slow, methodical, irreplaceable one. Carried Rixlor's correspondence and quarterly reports through all ten Outer Planes without losing a single page. Became Rixlor's senior aide during the late General years. Returned to Jord with him." },
    'drova':       { name: 'Spear-Sworn Drova Half-Ear',      faction: 'orc', status: 'alive',
                     notes: 'Lost an ear to Thule frostbite as a child; never goes anywhere without spare cloth wraps and three flint-strikers. Survived every plane through sheer over-preparation. Returned to Jord; now patrols the SE Tower perimeter for Rixlor.' },
    'kelder':      { name: 'Decanus Kelder Stone-Sense',      faction: 'orc', status: 'alive',
                     notes: "Niebelung-raised; the dwarves' influence shows in how he reads rock. Smelled out three cave-ins before they happened during the Lamp-Below plane-walk. Returned to Jord and now serves as the SE Tower's stewart, the one Rixlor trusts with the keys when he sleeps." },
  };

  const RELATIONSHIPS = [
    // Family
    ['mehet', 'sister-of-half', 'nazmaqa'],
    ['mehet', 'niece-of', 'yshapra'],
    ['mehet', 'cousin-of', 'carina'],
    ['mehet', 'daughter-of', 'mehet_mother'],
    ['nazmaqa', 'daughter-of', 'mehet_mother'],
    // Service
    ['carina', 'employs', 'menemtahe'],
    ['altanne', 'served-by', 'sevenia'],
    ['helmaris', 'served-by', 'quintha'],
    ['loelia', 'served-by', 'embra'],
    // Affection
    ['unai', 'loves-undeclared', 'tova_mar'],
    // Memory
    ['krissa', 'fed-once-long-ago', 'mehet'],
    ['loelia', 'met-as-child', 'barozek'],
    // Old service ties
    ['shandlar', 'former-comrade-of', 'unai'],
    ['altanne', 'corresponds-with', 'vendrik'],
    ['helmaris', 'cultivated-by', 'tisthane'],
    // Mentorship
    ['klovis', 'taught-glasswork-to', 'altanne'],
    ['eshwala', 'delivered', 'loelia'],
    // Family — orc
    ['ghaur', 'follows', 'rixlor'],
    // Outer Plane service — the General years
    ['rixlor', 'commanded', 'krad'],
    ['rixlor', 'commanded', 'volgrik'],
    ['rixlor', 'commanded', 'murak'],
    ['rixlor', 'commanded', 'ozra'],
    ['rixlor', 'commanded', 'gort'],
    ['rixlor', 'commanded', 'tark'],
    ['rixlor', 'commanded', 'drova'],
    ['rixlor', 'commanded', 'kelder'],
    // Survivors who came home
    ['tark', 'serves', 'rixlor'],
    ['drova', 'serves', 'rixlor'],
    ['kelder', 'serves', 'rixlor'],
  ];

  // ─── The Whetstone of Bargrivyek ────────────────────────────────────────
  // A growing list of names Rixlor has been responsible for. Kept in save.
  class Whetstone {
    constructor() {
      this.engraved = [];  // [{name, when, by_player, valence}]
      // v0.8.23: the valence the player chooses for Mehet at the siege's
      // end (kindness | tragic-collaborator | traitor). Null until chosen;
      // this is the resolution of the pre-engraved 'mystery' mark below.
      this.mehetValence = null;
      // v0.8.24: the Ash Court's verdict on the whole ledger
      // (high | mixed | heavy), set by AshCourtScene. Null until inquiry.
      this.courtVerdict = null;
      // v0.9: the dominant virtue the Ash Court names for Rixlor.
      this.courtVirtue = null;
      // The scribe's name is pre-engraved at the BOTTOM of the stone.
      // The player will not know what it means until much later.
      this.engraved.push({
        name: PERSONS.mehet.name,
        when: 'before-the-mines',
        by_player: false,
        valence: 'mystery',
        note: '(engraved at the stone\'s base; predates Rixlor)'
      });
    }
    add(personKey, valence = 'neutral') {
      const p = PERSONS[personKey];
      if (!p) return;
      this.engraved.push({
        name: p.name,
        when: Date.now(),
        by_player: true,
        valence
      });
      // Mark person as dead in registry (if applicable)
      if (valence === 'killed') p.status = 'dead';
    }
    countKills() { return this.engraved.filter(e => e.valence === 'killed').length; }
    sample(n = 3) {
      const a = this.engraved.slice();
      a.sort(() => Math.random() - 0.5);
      return a.slice(0, n);
    }

    // ─── v0.9: the Eight Bargrivyek-Virtues ──────────────────────────────
    // Each engraving valence maps to one orcish virtue (NOT the Avatar's
    // eight — deliberately a different vocabulary). The Ash Court reads
    // these to ask "what did Rixlor consistently uphold?" A name marked in
    // kindness is an act of Knife-Mercy; a name witnessed at a death is
    // Last-Out (no one left unseen); the chosen Mehet marks weigh which
    // virtue that hardest decision expressed.
    virtueOfValence(valence) {
      const MAP = {
        'kindness':             'Knife-Mercy',     // mercy that costs you
        'tragic-collaborator':  'Slow-Counsel',    // judging the whole truth, slowly
        'traitor':              'Hands-On-The-Wall',// naming the breach plainly
        'killed':               'Unflinching',     // doing the hard thing
        'witnessed':            'Last-Out',         // none left unseen
        'lost-to-court':        'Cooperation',      // a comrade given to the cause
        'sent-to-lamp-below':   'Steadiness',       // holding a post far down
        'mystery':              'Open-Door',        // a name carried without knowing why
        'neutral':              'Open-Door'
      };
      return MAP[valence] || 'Open-Door';
    }

    // Returns { Virtue: count, ... } over all engraved names (deduped by
    // name; the resolved Mehet mark counts double as the keystone choice).
    virtueTally() {
      const tally = {};
      const seen = {};
      for (const e of this.engraved) {
        if (!e.name) continue;
        const isMehet = e.name.indexOf('Mehet') >= 0;
        if (isMehet && this.mehetValence && e.valence === 'mystery') continue;
        if (seen[e.name]) continue;
        seen[e.name] = true;
        const v = this.virtueOfValence(e.valence);
        const w = isMehet ? 2 : 1;
        tally[v] = (tally[v] || 0) + w;
      }
      return tally;
    }

    // The single virtue Rixlor most upheld (or null if the stone is bare).
    dominantVirtue() {
      const t = this.virtueTally();
      let best = null, bestN = 0;
      for (const v in t) { if (t[v] > bestN) { bestN = t[v]; best = v; } }
      return best;
    }
  }

  // The canonical eight, exported for HUD/Court display order.
  const BARGRIVYEK_VIRTUES = [
    'Steadiness', 'Cooperation', 'Knife-Mercy', 'Slow-Counsel',
    'Unflinching', 'Open-Door', 'Hands-On-The-Wall', 'Last-Out'
  ];

  // v1.5: HORROR BESTIARY — per-plane otherworldly creatures.
  //
  // IP discipline: nothing here borrows from TSR/WotC trademarked beings
  // (demilich, lich, beholder, mind flayer, Vecna, etc.). The horror roots
  // are public-domain weird-fiction tradition (Hodgson, Chambers, Machen,
  // Blackwood, Bierce, Poe, Lovecraft) merged with original invention
  // grown from this game's own Whetstone cosmology. Each entry is OUR
  // CHARACTER, only echoing the lineage in tone.
  //
  // Used by BattleScene to flavor enemy units beyond mundane troops. The
  // demigod-court entries below are political/narrative horror — they
  // appear in interludes, not as battle units (yet — deferred to v1.6+).
  const HORROR_BESTIARY = {
    // ── Vael (Sphere of Korven, storm-coast) ────────────────────────────
    drowned_murmurer: {
      name: 'Drowned Murmurer',
      blurb: 'A sodden figure stitched of salt-rain and dead syllables. '
           + 'Speaks the names of the storm-drowned without breath. '
           + 'When struck, the sea beside it whispers thy name in return.',
      plane: 'Vael',
      hp: 22, atk: 7, def: 2, morale: 60,
      ranged: true,                // throws a binding name across 4 tiles
      attack_tag: 'name-spoken'
    },
    // ── Yshan (Sphere of Yshan, sere glass plain) ───────────────────────
    glass_reflective: {
      name: 'Glass Reflective',
      blurb: 'A standing pane of fused-glass that shows thee, but the thee in it '
           + 'has already drawn its blade. Step into its line and it steps out.',
      plane: 'Yshan',
      hp: 24, atk: 9, def: 3, morale: 80,
      copies_player: true,         // mirrors a fraction of player's atk back
      attack_tag: 'mirrored-edge'
    },
    // ── Mire (Sphere of Mire, drowning) ─────────────────────────────────
    funeral_shoal: {
      name: 'Funeral Shoal',
      blurb: 'Drowned-children-of-the-deep moving as one current. '
           + 'There is no head to take; only a counting-down of small singings.',
      plane: 'Mire',
      hp: 30, atk: 6, def: 2, morale: 90,
      swarm: true,                 // ignores morale-break, only HP kills
      attack_tag: 'tide-clutch'
    },
    // ── Asru (Sphere of Asru, caldera) ──────────────────────────────────
    cinder_husk: {
      name: 'Cinder-Husk',
      blurb: 'A shape that was a man before the Pyre-Wind. The fire has gone, '
           + 'the shape has not. Touches glow when it remembers being touched.',
      plane: 'Asru',
      hp: 18, atk: 11, def: 1, morale: 0,   // 0 morale = never breaks
      explodes_on_death: true,      // damages adjacent on break
      attack_tag: 'ember-touch'
    },
    // ── Cinder Ladder (between-spheres) ─────────────────────────────────
    brokers_tally: {
      name: "Broker's Tally",
      blurb: 'A being made of ledger-strokes and sealed contracts. '
           + 'Its body adds itself: every blow lands on a new column.',
      plane: 'Cinder Ladder',
      hp: 26, atk: 8, def: 4, morale: 75,
      ranged: true,                // throws contractual-binding scrolls
      attack_tag: 'debt-bind'
    },
    // ── Last Door (outermost outer plane) ───────────────────────────────
    hinge_wraith: {
      name: 'Hinge-Wraith',
      blurb: 'A presence that exists only at thresholds — doorways, archways, '
           + 'the moment between turning to look and looking. It is here only '
           + 'because thou hast paused.',
      plane: 'Last Door',
      hp: 14, atk: 13, def: 0, morale: 100,
      teleports: true,             // re-positions adjacent to wounded ally
      attack_tag: 'threshold-cut'
    }
  };

  // The named tacticians — one per off-world battle. They DUEL Rixlor through
  // the tactic system: each turn they spend TP on a tactic from their list.
  // The siege already has the Crowned Wraith; these extend the pattern.
  const ENEMY_TACTICIANS = {
    rains:    { id: 'rains_t',    name: 'Korven the Salt-Drowned',
                blurb: 'A hierarch of Vael drowned in his own city. The storm '
                     + 'speaks for him now; his TP is the rain.',
                tactics: ['drown', 'undertow', 'spark'],
                tp_per_turn: 5, starting_tp: 14 },
    glass:    { id: 'glass_t',    name: 'The Pale Geometer',
                blurb: 'Not a creature — a theorem written on Yshan\'s geometry. '
                     + 'Cannot be cut. Can only be disproved.',
                tactics: ['sereburn', 'pyrewind', 'sapwill'],
                tp_per_turn: 6, starting_tp: 16 },
    hollow:   { id: 'hollow_t',   name: 'Ophanot the Listening Tide',
                blurb: 'A thing in the water that knows every name yelled at '
                     + 'the surface, and answers in the wrong voice.',
                tactics: ['floodtide', 'turncoat', 'drown'],
                tp_per_turn: 6, starting_tp: 18 },
    lava:     { id: 'lava_t',     name: 'The Forgemaster Without Mouth',
                blurb: 'A being sealed against speech in the long-ago. Forges '
                     + 'still, by gesture only. Each blow is also a stricken note.',
                tactics: ['pyrewind', 'spark', 'stillhand'],
                tp_per_turn: 7, starting_tp: 18 },
    cinder:   { id: 'cinder_t',   name: 'The Broker-of-Blood',
                blurb: 'The Concordat\'s contract-keeper. Sells his army turn '
                     + 'by turn — the ledger reckons, the army leaves.',
                tactics: ['sapwill', 'doublededge', 'turncoat'],
                tp_per_turn: 6, starting_tp: 16 },
    lastdoor: { id: 'lastdoor_t', name: 'Vehnmaw, the Hinge of Planes',
                blurb: 'The will behind every threshold. Where Rixlor pauses, '
                     + 'Vehnmaw acts; where Rixlor acts, Vehnmaw paused already.',
                tactics: ['pyrewind', 'floodtide', 'stillhand', 'turncoat'],
                tp_per_turn: 8, starting_tp: 22 }
  };

  // The demigod-generals' court — Rixlor's senior officers, including the
  // political horrors that loom behind Takālu. These are NARRATIVE horror
  // (not battle units), reached through the lengthened interludes between
  // his promotions to Decanus, Centurion, Bashar, and Supreme Bashar.
  //
  // IMPORTANT CANON SEPARATION (v1.5.1 correction). The CORNER-GUARDIANS
  // at the Tower of Gr'Valdh — Barozek (Dwarf NW), Ozomalk (Lizardman SW),
  // Arandulia (Elf/Maia NE) — are Rixlor's PEERS and ALLIES at the siege,
  // benign folk who hold the line against the Infernite Queen. They are
  // NOT the demigod-generals. The court below is a DIFFERENT set: beings
  // skinned from the Outer Planes (docs/03), with ethics that are NOT
  // human — accounting, observation, memory, preservation, absence.
  //
  // Vecna-tier in menace, not in mechanic: each is a being of great power
  // who *arranges* Rixlor's path, asks him questions that change his
  // Whetstone, or extracts a promise he will only later understand. None
  // are TSR/WotC characters. All are ours.
  const DEMIGOD_COURT = {
    takalu: {
      name: 'Takālu the Crowned Comrade',
      role: 'Rixlor\'s mentor and patron among the demigod-generals',
      plane_affinity: 'mortal (the only seat held by a once-mortal demigod)',
      blurb: 'Already known to thee. He was the first who spoke thy name as '
           + 'an officer\'s. His counsel costs nothing visible.',
      first_appears: 'pre_takalu (existing)',
      menace: 'low — he is on Rixlor\'s side, mostly'
    },
    reckoner: {
      name: 'The Reckoner',
      role: 'Resident of the Counted Wheel; demigod-general of accounts',
      plane_affinity: '9th plane (Counted Wheel) — tallies, due dates, returns',
      blurb: 'Sits at the upper seat. Speaks only in figures. Each thing thou hast '
           + 'done — and each thing thou hast NOT done — is on a ledger before '
           + 'thee. The ledger does not show the totals. It will, at the close.',
      first_appears: 'court_assembly_one (NEW v1.5)',
      menace: 'high — what is owed will be collected, by Rixlor or from him'
    },
    spectator: {
      name: 'The Spectator',
      role: 'Resident of the Glass Gallery; demigod-general of memory',
      plane_affinity: '7th plane (Glass Gallery) — memory as mirror',
      blurb: 'A figure made of polished surfaces. Each face of him shows '
           + 'a Rixlor — the spear-sworn, the decanus, the centurion, the bashar, '
           + 'the boy. They do not agree on what the next Rixlor should be. '
           + 'He waits for thee to choose for him.',
      first_appears: 'court_assembly_one (NEW v1.5)',
      menace: 'mid — he will not harm thee, but watching him watch thee changes thee'
    },
    witness: {
      name: 'The Witness',
      role: 'Resident of the Sunless Field; demigod-general of unlit seeing',
      plane_affinity: '8th plane (Sunless Field) — what is seen but not lit',
      blurb: 'She does not turn her head, and yet she sees thee from every angle. '
           + 'She has been at every promotion of thine. She has been at every '
           + 'death of thy company. She does not approve nor disapprove. '
           + 'She marks.',
      first_appears: 'court_assembly_one (NEW v1.5)',
      menace: 'very high — her silence at the Ash Court will decide thy verdict'
    },
    salt_lord: {
      name: 'The Salt-Lord',
      role: 'Resident of the Eyrie of Salt; demigod-general of preservation',
      plane_affinity: '4th plane (Eyrie of Salt) — preservation, mummification',
      blurb: 'A figure crusted in white. He does not want thee dead. He wants '
           + 'thee FIXED — held in this shape, this rank, this view of what is '
           + 'right and what is wrong. Promotion past Bashar would mean change, '
           + 'and change he hates.',
      first_appears: 'court_assembly_one (NEW v1.5)',
      menace: 'high — every step Rixlor climbs is a small grief to him'
    },
    hollowing_seat: {
      name: 'The Hollowing Seat (the Sixth Chair)',
      role: 'The absence in the council where a sixth demigod would sit',
      plane_affinity: '(no plane — the chair predates the list)',
      blurb: 'When the five speak, there is a pause every sixth beat where '
           + 'something else used to answer. The pause is a kind of being now. '
           + 'It does not want Rixlor. It wants the conversation Rixlor is part of.',
      first_appears: 'court_assembly_three (v1.6 roadmap)',
      menace: 'apocalyptic — its want has no shape thou canst negotiate with'
    }
  };

  // Demigod-court assembly interlude — first new scene. Held between the
  // Last Door victory and the pre_takalu interlude. Five seats: Takālu,
  // the Reckoner, the Spectator, the Witness, the Salt-Lord — and the
  // sixth, which is wreckage. What Rixlor answers is recorded for later
  // weight in the Ash Court (deferred).
  const COURT_ASSEMBLY_ONE = [
    "[The council-room is round. Six seats. Five are filled; the sixth is wreckage.]",
    "TAKĀLU: My ward stands. Speak plainly to him, demigod-comrades. He has earned plainness.",
    "[The four planar-residents do not turn their faces toward thee. They turn other faces.]",
    "THE RECKONER: He is owed three promotions. He has taken three promotions. The ledger is balanced.",
    "THE RECKONER: He is owed one death. He has not taken it. The ledger is unbalanced.",
    "THE SPECTATOR: I have seen him in five lights now. In four of them he is a Hewer. In the fifth he is something the Hewer would not name.",
    "THE WITNESS does not speak. (Thou feelest her gaze at every angle of thy face at once.)",
    "THE SALT-LORD: Then promote him no further. Fix him here. Bashar is enough. Bashar is honourable. Bashar can be borne.",
    "TAKĀLU: Salt-Lord, the war is not yet done. He must climb. Climb is the cost.",
    "THE SALT-LORD: Climb is the cost of WHOM? Tell him the cost of climb, Crowned Comrade. Tell him plainly.",
    "TAKĀLU (after a pause): Hewer — at the Last Door, where Vehnmaw turns, thou shalt see a sixth seat. The seat above the four. Do NOT look long at it.",
    "TAKĀLU: That is the Hollowing Seat. It is not empty. It is the kind of being a Bashar can become if he climbs the wrong rung.",
    "THE RECKONER: The ledger does not record what sits in that seat. But the ledger does not deny it sits.",
    "TAKĀLU: That is enough of council for this hour. Come, ward. I have a private word for thee.",
    "[Five voices fall silent at once. Thou art dismissed.]",
    "[Outside the council-room, Takālu lays a hand on thy shoulder.]",
    "TAKĀLU: Listen now, Rixlor. There is one small gift I will press into thee before thou goest forward.",
    "TAKĀLU: In every battle from this hour on, when an enemy commander gathers his will to cast a tactic on the next turn — thou shalt see it. A glow upon him, plain as a lantern.",
    "TAKĀLU: It is not power. It is *prescience*. The thinnest sliver of the Glass Gallery, passed mortal-to-mortal. Watch for the light. Plan for the blow before it falls. This is how I survived three demigods before I became one.",
    "TAKĀLU: That is all I can give thee. Now go. The road is short and the door is far."
  ];

  // The second high-court assembly — happens after the Siege but before
  // the Ash Court, where the Hollowing Seat begins to register. Drafted
  // as roadmap for v1.6; v1.17 implements.
  // (See docs/09 for the structural placement.)
  const COURT_ASSEMBLY_TWO = [
    "[The council-room is round, as before. Six seats. The sixth — the wreckage — is no longer wholly wreckage. Something stands in the gap where the chair was. It has not yet sat. It does not need to.]",
    "TAKĀLU: My ward returns. The siege is past. The proud were broken. The Tower stands but the crown that wore it does not.",
    "THE RECKONER: He is owed two promotions since last we sat. He has taken two. The ledger is balanced.",
    "THE RECKONER: He is owed one death still. He has not taken it. The ledger remains unbalanced. The imbalance has grown.",
    "THE SPECTATOR: I have seen him in fifteen lights now. In eleven of them he is what he was. In four he is the thing he would not name. The thing has names now. I will not say them in this chamber.",
    "THE WITNESS speaks for the first time. Her voice is the sound of a page being slid across a table.",
    "THE WITNESS: I have read the Whetstone he carries. The valences are not balanced. The kindnesses are too many. The slaughters are too many. The neutrals are the smallest of the three.",
    "THE WITNESS: He has chosen plainly when others would have chosen weakly. He will choose plainly again.",
    "THE SALT-LORD: Then he climbs to the next rung. Supreme Bashar. It is the last rung any war can give him. Beyond it is the door.",
    "THE SALT-LORD: Crowned Comrade — show him the door now. While he still has the eyes of a Bashar.",
    "TAKĀLU: Rixlor. Behold the sixth seat.",
    "[The thing in the gap shifts. It does not look at thee. Thou hast the impression it has been looking at thee since before thou wert born.]",
    "TAKĀLU: That is the Hollowing One. It is the demigod that was a man who became a Bashar who became a Supreme Bashar who climbed the rung beyond the war.",
    "TAKĀLU: It is not evil. It is not. It is what a Supreme Bashar becomes if it climbs alone.",
    "THE RECKONER: The ledger does not record fear. The ledger records what is owed. Climb alone, and what is owed is the seat.",
    "TAKĀLU: Climb with company, Rixlor. That is the lesson of this second assembly. The first lesson was: there is a sixth seat. The second is: thou hast not yet decided who climbs beside thee.",
    "THE SPECTATOR: In one of the fifteen lights, he climbed alone. In one. The other fourteen — he chose a hand to hold.",
    "THE SPECTATOR: I will not say which choice the fifteenth made.",
    "TAKĀLU: Enough. Ward — come. There is still a private word.",
    "[Outside the council-room, Takālu does not lay her hand upon thy shoulder. She walks ahead of thee.]",
    "TAKĀLU: The Choosing waits. Thou shalt sit it once, and it shall last forever. I cannot stand in that room with thee.",
    "TAKĀLU: But I will say this: the candidates are three. One is a friend of thy first descent. One is myself. The third is the thing thou hast not yet met but hast nonetheless been carrying since the rains.",
    "TAKĀLU: When thou choosest, choose what thou wouldst be glad to have chosen at the Ash Court, when the five figures rise.",
    "TAKĀLU: I have spoken. Go."
  ];
  global.COURT_ASSEMBLY_TWO = COURT_ASSEMBLY_TWO;

  // ─── v1.18: AFTERMATH transmissions ───────────────────────────────────
  // After each off-world battle, Rixlor walks the field. The defeated
  // tactician is placed near the map center, dying. Walking adjacent
  // triggers their final words. Each is written to color what the
  // battle was really about — the tacticians are not generic villains
  // but characters with stakes the player only learns in their last
  // breath.
  const AFTERMATH_TRANSMISSIONS = {
    // Vael — Korven the Salt-Drowned. Captured the storm-pact and used
    // it to drown the murmurer-mother. Dies regretting one specific
    // mercy he didn't extend.
    'rains_aftermath_korven': [
      "[Korven lies in salt water that does not run off. His eyes are open. He sees thee.]",
      "KORVEN: Hewer. Sit, if it pleases thee. The salt is not done with me.",
      "KORVEN: I drowned the mother of the shoals. I drowned her in front of her children. Thou heardest them keening — thou didst, in the rains.",
      "KORVEN: My order was to take the pact. The pact was hers. I took it the only way I knew. I do not ask thy forgiveness; thou hast not earned the right to give it.",
      "KORVEN: There was a smaller one. A whelp of hers. I let it go because the chain was short and I was tired. That is the one mercy I gave. It was not enough.",
      "KORVEN: If thou seest a small murmurer in any of thy days, do not kill it. That is my whole testament. Carry it with thee or do not.",
      "[He turns his face toward the salt. He does not turn back.]"
    ],

    // Yshan — The Pale Geometer. Cast in the glass at the moment of
    // his own murder, by a brother who loved him. Speaks in lemma form
    // because that is the only voice that survived his fixing.
    'glass_aftermath_geometer': [
      "[The Geometer's edges are crazing. His face holds, but the right hand is already pale dust.]",
      "GEOMETER: First lemma: I was killed by a brother. Second lemma: he loved me when he did it.",
      "GEOMETER: The glass took the moment of my dying. It does not take the dying; it takes the moment. So I am that moment, forever, with a knife in me, in a beloved hand.",
      "GEOMETER: The third lemma I will give to thee: it is possible to be murdered by love. The fourth I will keep, because it is the only one of mine.",
      "GEOMETER: Thou wilt do harm to people who love thee. Thou wilt receive harm from same. Account for this. Make the geometry close.",
      "[A long crack runs from the corner of his mouth to his temple. He does not seem to notice.]",
      "GEOMETER: I leave thee one figure: the angle of regret. Internal angle, never external. Make it as small as thou canst."
    ],

    // Mire — Ophanot the Listening Tide. Of the funeral shoals, the only
    // one with a name. Dying in the tide-pool that is also her cradle.
    'hollow_aftermath_ophanot': [
      "[Ophanot is half in tide-water, half in stone. The water does not move except where she breathes.]",
      "OPHANOT: Thou listenedst, in the hollow. I heard thee listening. We do not get many.",
      "OPHANOT: Thou must understand: we are the unremembered. Not the dead. The DEAD are remembered, badly or well. We are the ones for whom no marker was set.",
      "OPHANOT: I was a child once. My mother was a child once. Our pool has thirty-one of us in it. Twenty-nine were children. We do not remember whose mother whose daughter.",
      "OPHANOT: Bargrivyek's order is to take the mire and clean it. I do not contest the order. I contest the cleaning. Leave one pool unswept, Hewer. One pool. As a remembering. That is what I ask.",
      "OPHANOT: I will sink now. I will sink slowly so thou canst see. This is the last thing of me. Be present for it.",
      "[She begins to sink. It takes a long time. She does not look away from thee.]"
    ],

    // Asru — The Forgemaster Without Mouth. Spoke through hammer-strokes
    // on red iron. The strokes have stopped. He communicates by laying
    // out shapes of cooled metal.
    'lava_aftermath_forgemaster': [
      "[The Forgemaster lies among his own cooled lumps of metal. He cannot speak — his mouth was sealed in the forge that made him. He arranges the lumps with his good hand.]",
      "[He sets out a square of iron. Then a circle. Then a triangle. He points at the square: HIM.]",
      "[The circle: HIS DAUGHTER, taken by the pyre-wraiths.]",
      "[The triangle: THE QUEEN, the one for whom he forged all his work.]",
      "[He gathers the three together. He puts thy hand upon them. He folds thy fingers around them so thou holdest all three.]",
      "[He looks at thee. His eyes carry the sentence he cannot say: thou shalt go to the Queen, and thou shalt give her these three, and thou shalt tell her that he served her in the only voice he had.]",
      "[He nods once. He closes his eyes. The iron in thy hand cools.]"
    ],

    // Cinder — Ashalan of the Cooling Words. The cinder field's tactician.
    // She is the one who has been DEFENDING the player throughout the
    // war by quietly steering the cinder-husk attacks away from civilian
    // villages. She is a traitor to her own side. She dies satisfied.
    'cinder_aftermath_ashalan': [
      "[Ashalan is the smallest of the enemy commanders thou hast faced. She does not look like a soldier. She looks like a clerk who was given a uniform once and never given the option to take it off.]",
      "ASHALAN: Hewer. I am dying. I want to be quick because thou hast somewhere to be.",
      "ASHALAN: I have been on thy side since the rains. I do not expect thee to believe me; the believing is not the point.",
      "ASHALAN: Every cinder-husk attack thou facedst was steered AROUND a village I had marked. There are nine villages still standing because of me. I will name them so thou knowest, even if no one else ever does:",
      "ASHALAN: Telver, Mirien, Asbar Low, Asbar High, Pwedra, the unnamed one south of Pwedra, Galenwood, Sweet Stones, and the place where the forest curves around the cold stream.",
      "ASHALAN: I cannot tell thee why I did this. I think I was tired. I think I was old enough to be tired and not old enough to die without doing one good thing first.",
      "ASHALAN: At the Last Door, when thou meetest Vehnmaw — do not bargain with him. He bargains in the language of those nine villages. Thou shalt understand when thou hearest it.",
      "[She smiles. It is the first smile thou hast seen on any tactician's face this war.]",
      "ASHALAN: Good. Go."
    ]
  };
  global.AFTERMATH_TRANSMISSIONS = AFTERMATH_TRANSMISSIONS;

  // ─── v1.18: COURT_ASSEMBLY_THREE — the final court ───────────────────
  // The third high-court assembly. Happens between the Ash Court and
  // the closing Epilogue. By this point Rixlor has chosen his branch
  // (Ghaur or Lamp-Below) and the court convenes one last time to
  // testify on what he chose. The Hollowing Seat is now FULL — the
  // demigod that emerged from it has a name (which Takālu, finally,
  // is willing to speak). She herself sits closer to that seat than
  // before.
  const COURT_ASSEMBLY_THREE = [
    "[The council-room is round. Six seats. All six are filled. The sixth is occupied by something that has the shape of a Bashar who climbed alone, and the name of a Supreme Bashar who could not stop.]",
    "TAKĀLU: My ward returns. The Choosing is past. The ladder is taken or it is refused. Demigod-comrades — speak.",
    "THE RECKONER: The ledger closes here. He is owed three promotions; he has taken three. He was owed one death; he has not taken it. The imbalance is preserved. It is the largest imbalance the ledger has ever carried for a single soldier.",
    "THE RECKONER: The ledger will be reopened only at one of two events: his elevation to Supreme Bashar, or his refusal of same.",
    "THE SPECTATOR: I have seen him in two hundred and seventeen lights. The number is no longer climbing.",
    "THE SPECTATOR: In two hundred and sixteen of the lights, he made the choice I expected. In one, he made the choice I did not.",
    "THE SPECTATOR: I will not say which choice was the unexpected one. I will say it pleased me.",
    "THE WITNESS: Whetstone read. Valences settled. He has chosen plainly in every recorded instance. He will choose plainly in the last instance also.",
    "THE WITNESS: The last instance is not yet. It is coming.",
    "THE SALT-LORD: He has earned the rank. He has earned more than the rank — he has earned the option to refuse it. I have seen this option offered to one other soldier in twelve hundred years.",
    "THE SALT-LORD: That soldier accepted. That soldier sits in the sixth seat.",
    "[A long silence. The thing in the sixth seat does not speak. It does not need to.]",
    "TAKĀLU: Comrade in the sixth seat. Wilt thou give us thy name, for my ward to carry into his last room?",
    "[The thing in the sixth seat inclines its head. The voice that answers is the voice of a man who knew Takālu when she was younger than Rixlor is now.]",
    "THE HOLLOWING ONE: Tell him I was called Vendarro. Tell him I do not regret the rank. Tell him I regret the WAY.",
    "THE HOLLOWING ONE: Tell him: if he chooses the rank, choose the company. The company is the difference. I had none.",
    "TAKĀLU (softly): Vendarro. I did not know I was permitted to say thy name.",
    "THE HOLLOWING ONE: Thou hast been permitted since the rains. I waited for thee to ask.",
    "[Takālu does not weep. The room understands she would if it were permitted.]",
    "TAKĀLU: Rixlor. The court has heard. I have heard. Thou hast heard. Go now to the Ash Court — to the five figures — and choose what thou wilt choose.",
    "TAKĀLU: I will not be there. The five figures do not permit demigod-witnesses. Thou shalt sit alone before them.",
    "TAKĀLU: But know: of all the wards I have stood beside, thou art the one whose choice I shall remember. That is not a small thing. It is the only thing I can give thee that the court cannot.",
    "TAKĀLU: Go."
  ];
  global.COURT_ASSEMBLY_THREE = COURT_ASSEMBLY_THREE;

  // ─── v1.20.2: Festival scene lore ─────────────────────────────────────
  // Two festivals fire on the planets BETWEEN aftermath and the next
  // Spelljammer departure (Yshan after the glass aftermath, Asru after
  // the lava aftermath). Each is a short transmission sequence —
  // 10-14 lines — with a single named festival-keeper figure and one
  // optional player choice that grants a Whetstone lore-tag.
  //
  // The Fire Festival (Miss Krissa on Jord) was the analog the user
  // asked us to extend.

  // YSHAN PANE FESTIVAL — survivors walk through the standing glass
  // panes with lanterns; each pane shows a face the festival-goer
  // wants to honor or grieve. Rixlor is presented with a pane that
  // shows HIS OWN face from a past life. The festival-keeper invites
  // him to walk through. Choice grants 'Glass-Crossed' lore tag.
  const FESTIVAL_YSHAN_PANE = [
    "[A windless evening on the sere plain. Yshan survivors — fewer than thou hadst feared — emerge from the kelp-glass shelters bearing small clay lanterns.]",
    "[A pane-keeper approaches thee. She is old enough that the war is not new to her. She wears a chain of small mirror-fragments at her wrist.]",
    "PANE-KEEPER: Hewer. The Festival of Panes opens tonight. We light the lanterns and walk between the standing glass. Each pane shows a face the walker would speak to.",
    "PANE-KEEPER: The custom is older than the war. The pane chooses the walker; the walker does not choose the pane.",
    "[She gestures. A tall, smooth pane stands a few paces away — twice thy height, with no nick or fracture upon it. The reflection in it is not thine. Not quite.]",
    "PANE-KEEPER: This pane has chosen thee.",
    "[Thou steppest forward. The face in the pane is thine — but older, and tireder, and crowned with something heavier than a Bashar's helm. The eyes are the eyes of one who has chosen alone.]",
    "PANE-KEEPER: Walk through, Hewer. We shall not look. To walk through a pane that has chosen one is to take counsel from the face one might have worn — or might yet wear.",
    "PANE-KEEPER: To decline is also custom. The pane will not be angered. It is patient.",
    "[The festival lanterns are bobbing on the path between the panes. Music — a thin reed-and-glass sound — begins very softly from somewhere south.]",
    "PANE-KEEPER: Wilt thou walk?",
    "[The choice is thine alone. Press SPACE to walk through; press [N] to decline and walk past.]"
  ];
  global.FESTIVAL_YSHAN_PANE = FESTIVAL_YSHAN_PANE;

  // Branch lines after the walk-through.
  const FESTIVAL_YSHAN_PANE_WALKED = [
    "[Thou steppest through the pane.]",
    "[The other-Rixlor in the glass does not move. Thou passest him, and he is behind thee, and thou hast not turned.]",
    "[The pane-keeper says, very softly, as thou emergest on the far side:]",
    "PANE-KEEPER: He saw thee. Thou hast seen him. Whatever passes between thee now is between thee.",
    "[The Whetstone records: GLASS-CROSSED.]",
    "[The festival continues. The lanterns bob. The Hammer-Forge waits on the orbital track.]"
  ];
  global.FESTIVAL_YSHAN_PANE_WALKED = FESTIVAL_YSHAN_PANE_WALKED;

  const FESTIVAL_YSHAN_PANE_DECLINED = [
    "[Thou doest not step through.]",
    "[The pane-keeper inclines her head once. There is neither disappointment nor relief in her face. The custom permits both choices and asks for neither.]",
    "PANE-KEEPER: Then thou shalt not. Walk on.",
    "[The other-Rixlor in the glass watches thee leave. He does not move.]",
    "[The festival continues. The Hammer-Forge waits.]"
  ];
  global.FESTIVAL_YSHAN_PANE_DECLINED = FESTIVAL_YSHAN_PANE_DECLINED;

  // ASRU COOLING FESTIVAL — survivors gather around a single warm
  // hammer-bell still ringing from the Forgemaster's gospel. The
  // festival is the ringing slowing to stillness. The bell-keeper
  // offers Rixlor the option to strike the LAST stroke. Choosing to
  // ring grants 'Last-Striker' lore-tag.
  const FESTIVAL_ASRU_COOLING = [
    "[Above the caldera's lip, a low gathering — perhaps thirty Asru-folk. They stand in a wide loose circle around a single iron bell, half thy height, suspended in a tripod of black-glass struts.]",
    "[The bell is ringing very softly. Each stroke is fainter than the last. No-one is striking it; the ringing is decay.]",
    "[The bell-keeper approaches thee. He has the Forgemaster's bearing but not his sealed mouth — he can speak.]",
    "BELL-KEEPER: Hewer. Thou hast walked the field. The Forgemaster lies among his shapes. The bell — his last work — was struck once at his fall. We are listening to it cool.",
    "BELL-KEEPER: This is the Cooling Festival. We attend the bell. When it is silent, the festival ends. We do not speak much in it. Thou wilt understand soon.",
    "[Several minutes pass. The bell's voice thins. A child near the back of the circle weeps without sound.]",
    "BELL-KEEPER: There is a custom. The last stroke — the one that will be the silence — may be given by a stranger, if the stranger is willing.",
    "BELL-KEEPER: A stranger's last stroke is held to be a kindness. It releases the bell from us, and us from the bell. We would ask thee, Hewer.",
    "BELL-KEEPER: It is not a duty. The custom permits refusal without ill-favor. The bell will simply fall silent on its own, in its own time.",
    "BELL-KEEPER: Wilt thou strike the last?",
    "[Press SPACE to strike the bell; press [N] to wait with the festival in silence.]"
  ];
  global.FESTIVAL_ASRU_COOLING = FESTIVAL_ASRU_COOLING;

  const FESTIVAL_ASRU_COOLING_STRUCK = [
    "[Thou steppest forward. The bell-keeper hands thee a heavy bronze striker, folded twice at its head.]",
    "[Thou waitest. The bell's voice is now barely a breath. Thou strikest once — not hard, but cleanly.]",
    "[The bell answers, full, clear, the way it must have first answered when the Forgemaster struck it. The note hangs.]",
    "[The note hangs and hangs. The Asru-folk do not move. The bell-keeper has closed his eyes.]",
    "[When the note is finally gone, no further sound replaces it.]",
    "BELL-KEEPER (softly): Thou hast struck the last. The bell is free. We are free of the bell.",
    "[The Whetstone records: LAST-STRIKER.]",
    "[The Hammer-Forge waits above.]"
  ];
  global.FESTIVAL_ASRU_COOLING_STRUCK = FESTIVAL_ASRU_COOLING_STRUCK;

  const FESTIVAL_ASRU_COOLING_WAITED = [
    "[Thou steppest back. The bell-keeper inclines his head.]",
    "[Thou waitest with them. The bell's voice is thinning. The festival is the waiting.]",
    "[Some long time passes. The note finally fails on its own. No-one strikes anything.]",
    "BELL-KEEPER (softly): The bell has gone of itself. As it would have. Thou hast attended its ending. That is enough.",
    "[The Hammer-Forge waits above.]"
  ];
  global.FESTIVAL_ASRU_COOLING_WAITED = FESTIVAL_ASRU_COOLING_WAITED;

  // ─── v1.20.10: walking-map festival NPC greetings ─────────────────────
  // These are spoken when Rixlor walks adjacent and presses [g]. Each
  // is a short transmission (3-5 lines). Festival-keepers and the
  // central choice still use the FESTIVAL_X_INTRO and FESTIVAL_X_WALKED
  // /STRUCK/DECLINED/WAITED keys above.

  // YSHAN PANE FESTIVAL walking-map NPCs
  global.festival_yshan_vellis_offer = [
    "[At a low folding-table at the festival's edge, a small woman in glass-cutter's gloves looks up at thee. Vellis, the pane-cutter. She has set out a row of small mirrored discs, no larger than coins.]",
    "VELLIS: Hewer. The pane-keeper's custom is the pane's; this one is mine. Take a Vellis-mirror — they are cut from the off-strips of the festival panes. Catch the rain in one, it shows thee where it falls.",
    "[She slides a small lens of Yshan-glass into thy hand.]",
    "VELLIS: Walk safe. Mind the next ground."
  ];
  global.festival_yshan_mourner_a = [
    "[An older woman in pale grey stands at a small pane, her lantern set on the ground beside her. The pane shows a face — not hers — younger.]",
    "MOURNER: My brother. He went to the Sere Legion line at sixteen. I did not know if he was at the Glass Field today. Now I know.",
    "[She does not look at thee. She is not asking thee for anything.]"
  ];
  global.festival_yshan_mourner_b = [
    "[A man in a glass-cutter's apron is sitting on a low wall, holding a small pane in his lap. The pane is fogged with his breath.]",
    "MOURNER: They say if thou breathest on a Pane Festival pane, it shows thee what thou wouldst SAY to the face thou seest. I have been here an hour. I have not said anything yet.",
    "[He returns to looking at his pane.]"
  ];
  global.festival_yshan_crystallographer = [
    "[An old woman with rings of glass thread bound around her wrists watches the festival from a sere-grass tuft. She has the bearing of a scholar at a ceremony she has seen many times.]",
    "CRYSTALLOGRAPHER: Orc-Hewer. Mark me: the panes are not a religion. They are a craft. The CHOICE of which pane chooses thee is the craft. Yshan-cutters spend years learning to pour their seeing into the glass.",
    "CRYSTALLOGRAPHER: Whatever thy pane shows thee, the maker put it there. Whether they put it there for THEE — that is what the festival asks thee to consider.",
    "[She returns to her observations.]"
  ];

  // ASRU COOLING FESTIVAL walking-map NPCs
  global.festival_asru_karak_offer = [
    "[Near the bell's tripod, a heavy-shouldered young man in a smithy-apron — Karak, the bell-foundry's assistant — has lined up small bronze pendants on a folded cloth. He looks up at thee.]",
    "KARAK: Hewer. The Forgemaster trained me. He left me — left us — the cooling-rite, and the leavings of the previous bells. Take one. It is small. It is warm even now. It will be warm tomorrow.",
    "[He places a small bronze fragment in thy palm. It is, indeed, warm.]",
    "KARAK: I do not say it brings luck. I say only it is warm."
  ];
  global.festival_asru_silent_a = [
    "[A tall figure in caldera-grey stands very still beside one of the braziers. The brazier's flame is small now, the festival's hour late.]",
    "[The figure does not speak. The figure does not need to. The Cooling Festival is a silence the participants attend together.]",
    "[Thou standest beside them for a long moment. Then thou walkest on.]"
  ];
  global.festival_asru_silent_b = [
    "[Another silent figure, smaller, the shape of an old woman in an apron-coat. She has been listening to the bell for hours longer than thou hast been here.]",
    "[She marks thee with one small nod. She does not look at thee long. The bell's voice is thinning. She is attending to that, not to thee.]"
  ];
  global.festival_asru_weeping_child = [
    "[A small child, perhaps nine, is weeping without sound. They have not stopped weeping since thou arrived. They are not making a scene of it; they are simply weeping.]",
    "[An adult kneels beside them — not embracing, not silencing, only beside. The Cooling Festival permits weeping. It is part of the cooling.]",
    "[Thou dost not interrupt.]"
  ];

  // ─── v1.20.10: DeckGreetScene NPC dialogue ───────────────────────────
  // Hammer-Forge top-deck NPCs. Walking adjacent + [g] triggers.
  global.deck_bosun_thunoss = [
    "(The bosun, a stocky half-orc, salutes thee in passing — palm flat over his breast-bone, not over his heart. The bosun's salute. He has been at sea since before thy line marched.)",
    "'Bashar. The deck holds. Lashings checked, lighters fueled, gunports cleared. If thou wouldst rest, thy hammock is the third on the port watch.'",
    "(He moves on. He does not stop to be thanked.)"
  ];
  global.deck_nav_omen = [
    "(A small thin elf with red-rimmed eyes leans over a brass star-table. She does not look up. She does not need to.)",
    "'Hewer. The crossing is true. The omen-table reads no foul currents in this stretch. The next planet — thou wilt find it where the chart shows. That is more than the chart usually permits.'",
    "(She marks a pinprick on the table with a fine brass needle. Three constellations close, in her hand-script: AS WE WALK. AS WE SAW. AS WE WERE TOLD.)"
  ];
  global.deck_gunny_thaal = [
    "(A dwarf-built gunnery sergeant, sleeves rolled to her shoulders, is teaching two recruits to swab a long-bore. She notices thee and snaps to attention.)",
    "'Bashar. The aft battery is tested. Six tubes, all firing. If we cross fleet again, thou wilt hear the longbore sing — not whine — sing.'",
    "(She returns to teaching. The recruits have gone very still in thy presence. Sergeant Thaal does not, by her bearing, share their stillness.)"
  ];
  global.deck_watchwoman_idrelis = [
    "(A tall human in court-grey watches thee from beside the navigation-chart. She does not move out of thy way. She does not need to — she is on duty.)",
    "'Hewer. I do not know thee well enough to call thee Bashar yet. The promotion is recent. The custom is recent.'",
    "'Mark me: thou art the first low-house levy to cross three planes under the Protector's seal. The court watches. The court has not yet decided what it sees.'",
    "(She lets thee pass.)"
  ];
  global.deck_quartermaster_vehn = [
    "(A heavyset goblin in a clerk's apron, the quartermaster of the fleet, is checking a manifest. He looks up at thee with the expression of a man who has been doing math he does not like.)",
    "'Bashar. The line cost forty-six men on Mire. Thou hast brought back twenty-two pets, which is not the same thing as forty-six men.'",
    "'I sign the manifests either way. I am only saying: the math is the math.'",
    "(He returns to his ledger.)"
  ];
  global.deck_reckoners_clerk = [
    "(A small figure in slate-grey court-robes sits at a folding desk near the lighter-bay. She is writing. She has been writing the whole time thou hast been aboard.)",
    "(She does not look up when thou passest. She writes whatever she is writing about thee whether or not she looks at thee.)",
    "(The Reckoner is the demigod of count and consequence. His clerk attends every fleet of the Protector's. She is not hostile. She is not friendly. She is the cosmos taking notes.)"
  ];
  global.deck_ghaur = [
    "(Decanus Ghaur Ironbond is leaning on the starboard rail, looking at the void. Thou hast known Ghaur since the third deep of the Mines. He is good company silent.)",
    "'Bashar. The next planet will be the next planet. I have been thinking about my mother, which I do when I cannot decide what to think.'",
    "(He hands thee a flask of something Asru-brewed. It is hot. The two of you stand at the rail.)"
  ];
  // v1.21.29: the LATER deck visit (Last Door approach). No repeated flask
  // beat — he finished it crossings ago; the thread carries forward.
  global.deck_ghaur_2 = [
    "(Ghaur is at the starboard rail again. The void out here is darker — they are far down the ladder now, near the Last Door.)",
    "'Bashar. I finished what was in the flask three planets back, and I have not stopped thinking about my mother since. I think this is the last of the long crossings.'",
    "(No flask this time. The two of you stand at the rail and watch the dark the way old soldiers do — without needing to fill it.)"
  ];
  global.deck_merchant_mirsk = [
    "(A wiry tiefling-merchant has set up a folding table near the mainmast. She has the unhurried bearing of one who knows every Spelljammer-fleet quartermaster by name and gets her stock through anyway.)",
    "MIRSK: Bashar. Mirsk the deck-trinketeer. I sell what the deck wants: spice for the long crossings, charms against the void-mites, dried fish for the homesick. Festival custom: an officer of the Protector's gets the first phial gratis.",
    "(She slides a small amber phial across the table — spice-extract, the Folding-Guild kind.)",
    "'Walk safe. Come back if the crossing is long.'"
  ];

  // ── v1.20.22 GORRHAST CAPITAL NPCs ──
  // Gorrhast, "the Nail," is Bargrivyek's capital world — the Orcs'
  // Kaitain, seat of the high command and the demigod-generals' court.
  // Rixlor visits it across his career: twice as a junior officer, and
  // three times at the end (promotion, the court, Takalu's farewell)
  // just before the assassin-squad chase. These greets populate the
  // GorrhastScene walking map.
  global.gorrhast_gate_sergeant = [
    "(A gate-sergeant with a clipboard of bone-leaf checks thy posting-order. He has the bored courtesy of someone who has processed ten thousand officers and will process ten thousand more.)",
    "GATE-SERGEANT: 'Cadet. First time on the Nail? Everyone's first time on the Nail. Keep left in the colonnade, don't look the Reckoner's people in the eye, and if a demigod speaks to thee, thou answerest in three words or fewer. Welcome to Gorrhast.'"
  ];
  global.gorrhast_fellow_cadet = [
    "(Another junior officer — a hobgoblin, by her jaw — leans in a doorway out of the wind, eating a fried thing on a stick.)",
    "FELLOW CADET: 'Orc. They posted thee here too? Half my class got sent to the line and the other half got sent HERE, and I cannot tell which half was punished.'",
    "(She offers thee a bite. It is salt and grease and very good.)",
    "'My name's Pesh. If thou makest general, remember the cadet who shared her stick.'"
  ];
  global.gorrhast_clerk_minor = [
    "(A clerk of the quartermaster-court is carrying a stack of ledgers taller than her head. She does not stop walking while she talks.)",
    "CLERK: 'Requisitions are three colonnades down, NOT where the sign says — the sign has been wrong for an age and no one with authority to move it has cared. If anyone asks, thou didst find it thyself.'"
  ];
  global.gorrhast_old_soldier = [
    "(An old orc with a campaign-stripe for every finger sits on a sun-warmed step, doing nothing with great competence.)",
    "OLD SOLDIER: 'Young Bashar. Thou hast the look of someone going up. Listen: the Nail holds the boards together, aye — but a nail is also the first thing the boards crush when they shift. Go up if thou must. Just know which thou art: the nail, or the hand on the hammer.'"
  ];
  global.gorrhast_promotion_herald = [
    "(A herald in court-grey unrolls a scroll sealed with Bargrivyek's cooperation-glyph. The colonnade has gone quiet to listen.)",
    "HERALD: 'By the assembled generals and the Peacemaker's will: Rixlor of the Digal Clan is raised to Acting Supreme Bashar of the Outer-Plane host. Let the Nail witness.'",
    "(Applause, the careful kind. Somewhere behind a pillar, someone is already not applauding, and thou markest where.)"
  ];
  global.gorrhast_court_general = [
    "(One of the demigod-generals receives thee in a hall with no ceiling — only the Gorrhast sky, kept clear by something old. The Reckoner's mask turns toward thee; the Spectator's does not.)",
    "THE RECKONER: 'Supreme Bashar. Thou wert a counselor's project, and counselors leave. We are what remains. We do not love thee. We do not need to. We need thee to HOLD. Dost thou understand the difference?'",
    "(Thou answerest in three words or fewer. The mask is satisfied, or pretends to be, which on the Nail is the same.)"
  ];
  global.gorrhast_takalu_farewell = [
    "(Takālu is waiting by the shuttle-colonnade, already half-turned to go. Thou hast known this was coming since the Choosing. It does not help.)",
    "TAKĀLU: 'Demigods don't need counselors, Rixlor. That is not cruelty — it is the rule. I taught thee every tactic I have, and the last lesson is the one I cannot teach in a room: I leave, and thou holdest, and thou findest out what thou art when no one is telling thee.'",
    "(She presses something into thy hand — a whetstone-chip, worn smooth.)",
    "'Thou wilt do the thing I am afraid thou wilt do. I would rather have been thy friend than right. I was both. Goodbye, Bashar.'",
    "(She walks into the colonnade light and does not look back. The OST you will never hear names this: track seven.)"
  ];
  // ── v1.20.28 OLD THALOS FINALE LORE ──
  // The fall of Old Thalos and what it leaves behind. Canon-locked to
  // the present-day ruin: ~92% of both sides die here, and Old Thalos
  // becomes a lamia-patrolled ruin (the classic DikuMUD/SlothMUD-era
  // depiction of Old Thalos as lamia ground).
  global.thalos_lamia_lore = [
    "(Why lamias? The Infernite Queen — the thing Mehet Qa'abra fused with — does not raise an army so much as BREED one. The lamia is her chosen get: serpent-bodied, woman-faced, a guardian that needs no supply train and never deserts. She seeds them by the hundreds into the cisterns of Old Thalos as the siege turns, so that even if the city falls to ruin, the ruin is HERS — walked forever by her daughters.)",
    "(This is why, ages hence, travellers find Old Thalos a broken ruin patrolled by lamia guards. They were never a garrison. They are the Queen's brood, left behind to keep the dead city dead.)"
  ];
  global.thalos_casualties_lore = [
    "(History will not call this a victory. Of every hundred who stood on either wall this day, ninety-two will not see the next dawn. The Hollow Empress is thrown down, the Midgaard host broken — but Old Thalos is broken with it.)",
    "(A small number of councillors open dimensional gates and step through to found NEW THALOS — somewhere far and sunlit, a desert country whose location no chronicle records and no map marks. It stays a secret to this day. Behind them the towers stand empty, and the lamias come up out of the cisterns.)"
  ];
  global.thalos_ugarit_lore = [
    "(Of the Thalosian council, one man walks out: UGARIT — not a soldier, a keeper of weights and water-rights, who survived because he was below in the reservoir-hall when the gate broke. His wife NIKKAL is the fighter of the two — wiry, fast, a spear-dancer who cut their path clear to the east sally-port.)",
    "(Their four sons live. Unlike the councillors who gated away to the secret New Thalos, Ugarit's family stays in this world: they take the long shore of LAKE MEM, a little north-east of the dead city, and make it theirs — fishers, millwrights, water-keepers. The line of Ugarit and Nikkal holds Lake Mem when Old Thalos is only a name the lamias guard.)"
  ];
  global.thalos_lakemem_lore = [
    "(LAKE MEM lies a short way north-east of Old Thalos: a long water, drawn out on its north-south axis, fed from the Infernite Mountains at its head and spilling at its south end into a river that runs on to the sea. Reed-shore on the shallow east, stone-shore on the steep west.)",
    "(At the lake's north head stands the WATERMILL — a small rectangular works in the Thalosian manner, drawing the mountain-water through a penstock intake to drive its wheels. Dwarves work the mill; when the Midgaard host came down the mountains, the mill-dwarves came down too, and stood the Thalosian wall.)",
    "(After the fall, the small Thalosian remnant did NOT flee through any gate. They fell back to Lake Mem, beat off the Queen's lamia-brood, and raised rough rubble-houses on the shore — Ugarit keeping the water, Nikkal keeping the spear, their four sons growing up by the reeds. Old Thalos is a lamia-walked ruin; New Thalos a secret; but Lake Mem is a living settlement of survivors. So it stands in the present day.)"
  ];

  // ── v1.20.24 GORRHAST CITY-DISTRICT (free-roam) landmarks ──
  global.gorrhast_market_orc = [
    "(A market-orc has spread a blanket of trinkets in the lee of a pylon — brass cam-latches, dream-charms, a single cracked Folding-Guild lens.)",
    "MARKET-ORC: 'Bashar! Buy nothing, look at everything, that is the Nail way. The high command up the hill thinks it runs Gorrhast. We down here know who feeds it.'"
  ];
  global.gorrhast_shrine_keeper = [
    "(A small open shrine to Bargrivyek the Peacemaker — not the war-aspect, the cooperation-aspect. A keeper tends a low blue flame.)",
    "SHRINE-KEEPER: 'The Nail holds the boards, Bashar. But hold thy palm to the flame and thou'lt feel it: even the Nail is only iron. It rusts. It bends. Pray it is driven true.'"
  ];
  global.gorrhast_dock_hand = [
    "(A dock-hand is lashing crates onto a lighter-sled by the shuttle-ramps. She works without looking up.)",
    "DOCK-HAND: 'Thou'lt want the high ramp, Bashar — the one with the lantern-string. The palace shuttle leaves from there. Everything that matters on this rock leaves from there, sooner or later.'",
    "(She nods up the hill, toward the bright gate marked for the palace and the shuttle.)"
  ];
  global.gorrhast_lost_recruit = [
    "(A very young orc in an ill-fitting uniform is turning a posting-order over and over, plainly lost.)",
    "LOST RECRUIT: 'Bashar — sir — is the muster-yard up or down? They told me Gorrhast was simple. They lied. It is a hill of gates and every gate has a rule.'",
    "(Thou pointest him up the hill. He salutes too hard and trots off the wrong way anyway.)"
  ];


  global.BARGRIVYEK_TRANSMISSIONS = BARGRIVYEK_TRANSMISSIONS;
  global.TAKALU_LINES = TAKALU_LINES;
  global.INTERLUDE_LINES = INTERLUDE_LINES;
  global.SIEGE_LINES = SIEGE_LINES;
  global.ASH_COURT_LINES = ASH_COURT_LINES;
  global.PERSONS = PERSONS;
  global.RELATIONSHIPS = RELATIONSHIPS;
  global.Whetstone = Whetstone;
  global.BARGRIVYEK_VIRTUES = BARGRIVYEK_VIRTUES;
  global.HORROR_BESTIARY = HORROR_BESTIARY;
  global.ENEMY_TACTICIANS = ENEMY_TACTICIANS;
  global.DEMIGOD_COURT = DEMIGOD_COURT;
  global.COURT_ASSEMBLY_ONE = COURT_ASSEMBLY_ONE;
})(window);
