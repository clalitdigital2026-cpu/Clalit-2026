#!/usr/bin/env python3
"""Broken People (Acoustic) v2 - director's shot list.

Each shot: id, start, end (song seconds), refs (identity/technique images), art (keyframe prompt),
motion (Grok video direction), trans (transition INTO the shot), plus render options.
Phases drive the grey story: P1 hard split black/white -> P2 first greys -> P3 greys flood -> P4 rich silver greys.
Shots marked src="sample:..." or "art:..." reuse already-paid material.
"""
import json, os
HERE = os.path.dirname(os.path.abspath(__file__))

TECH = ("Raw mixed-media drawing for an underground animated art film and a 1990s grunge album sleeve: heavy charcoal smudged by "
        "fingers, scratchy graphite, india-ink blots, dry-brush strokes, eraser marks cutting light out of the charcoal, visible "
        "unfinished pencil construction lines, torn and stained rough paper, photocopy grit. Monochrome black, white and charcoal "
        "greys only. Match the raw charcoal-and-ink technique of the reference drawing of the alley exactly; do not copy its "
        "composition. People are ordinary, human, vulnerable and restrained: tired faces, natural proportions, quiet expressions; "
        "nothing monstrous, no horror, no zombie look. No panel border, no text except where stated. ")
P1 = " Brutal contrast: pure black and paper white, hard-edged, almost no grey at all."
P2 = " Hard black and white, with the first soft grey washes appearing only where stated."
P3 = " Black and white invaded by flowing grey washes, ink bleeding into water."
P4 = " A rich range of soft charcoal greys and silver light; blacks and whites now rare and gentle."
ANCHOR = "v2/art/v2b_alley.jpg"
B = "refs/char-blindfold.jpg"; G = "refs/char-greyman.jpg"; C = "refs/char-crowd.jpg"; GU = "refs/prop-guitar.jpg"; MO = "refs/prop-moth.jpg"
YM = "the young man from the character reference (thin, short messy dark hair, plain grey t-shirt, worn jeans, sneakers, a dirty cloth blindfold over his eyes, no markings on his skin)"
YMO = "the young man from the character reference, now without blindfold: the wet cloth hangs loose around his neck, his tired human eyes open"
GM = "the man from the character reference (light trench coat over dark sweater, short dark hair greying at the temples, black numeral 1 on his forehead, right palm stained black)"

S = []
def shot(i, a, b, refs, art, motion, trans="cut", **o):
    S.append(dict(id=i, start=a, end=b, refs=refs, art=art, motion=motion, trans=trans, **o))

# ---------------------------------------------------------------- INTRO (quiet guitar)
shot("intro", 0.0, 6.0, [], None, None, src="code:pencil")  # charcoal lines draw the city out of black
shot("b01", 6.0, 12.2, [], None,
     "Very slow crane descent into the canyon of leaning concrete towers; the towers creak inward a little more, like a hand slowly closing; "
     "far below the two rivers of tiny black and white figures keep flowing in opposite directions without touching; ink drips from the building edges.",
     src="art:v2/art/v2a_city.jpg", twos=False)
# ---------------------------------------------------------------- VERSE 1  (It's just another day... tattooed into their minds)
shot("b02", 12.2, 15.2, [C], "Extreme close-up of a forehead seen slightly from below: black ink rises up from under the skin like a bruise and forms a crude numeral 1; the eyes below stare without blinking." + P1,
     "Black ink slowly seeps up from beneath the skin and darkens into a crude numeral 1; the eyes stay fixed, unblinking; the camera creeps closer.")
shot("b03", 15.2, 18.2, [], "Straight top-down view onto the square at noon: tiny people walk in two separated lines; their long hard shadows on the paving are not human shapes but huge black numerals 1 and 0." + P1,
     "Top-down: the people walk in two separated lines; their shadows, shaped like the numerals 1 and 0, slide across the paving with them; locked camera.")
shot("b04", 18.2, 21.3, [C], "Low tilted angle on the pavement: two passers-by walk past each other without looking; between their feet a crack splits the ground into a pure black half and a pure white half." + P1,
     "The two people walk past each other without turning their heads; the crack between them widens a little; dutch angle, slow lateral camera.")
shot("b05", 21.3, 24.6, [B], f"Over-the-shoulder from behind {YM} at the mouth of a dark alley, shouting toward a bright crowded square; his shout leaves his mouth as faint chalk-white lines that crumble and fall to the ground as dust before reaching anyone." + P1,
     "He shouts with all his strength toward the square; the chalk-white lines of his voice crumble and fall as dust a few steps from him; nobody in the square turns; handheld camera behind his shoulder.")
shot("b06", 24.6, 27.7, [], None,
     "Long fingers of dripping ink creep along the walls toward him and the alley walls stretch slowly upward; he presses his hand against the wall and tries to cry out but no sound comes; very slow push in.",
     src="art:v2/art/v2b_alley.jpg")
shot("b07", 27.7, 30.3, [B], f"Close-up of the single outstretched hand of {YM} reaching from total black ink darkness toward a thin strip of light; only the hand and wrist are visible." + P1,
     "The trembling hand reaches toward the light, fingers spreading; slowly the black ink rises over the wrist and swallows the hand; locked camera.")
# ---------------------------------------------------------------- the breath before 'Stop the world' (dip in the music)
shot("b08", 30.3, 33.3, [G], f"Macro close-up in near darkness: a single raindrop hangs above the open black-inked palm of {GM}; only the palm and the drop catch a sliver of light." + P2,
     "In total silence the single raindrop falls in slow motion and lands on the black palm; where it lands, the black ink softens into the first small circle of grey; macro, locked camera.", twos=False, trans="black")
# ---------------------------------------------------------------- PRE-CHORUS  (Stop the world - it needs a reset)
shot("b09", 33.3, 40.3, [], None, None, src="sample:v2/samples/s1_freeze.mp4", freeze_mask=[0.36, 0.60], trans="white", trans_dur=0.25)
shot("b10", 40.3, 44.3, [], "Extreme macro inside frozen time: a corridor of motionless raindrops hanging in the air; inside each drop a different tiny upside-down face of a frozen person is reflected." + P2,
     "CODE", twos=False, code_cam="push_slow")  # truly frozen: camera-only move done in code
shot("b11", 44.3, 48.3, [B], f"In the frozen dark alley, {YM} stands among motionless ink shadow-hands that were grabbing him, now frozen in mid-air; he lifts his head as if sensing the silence." + P2,
     "Everything is frozen except him: he slowly turns his head, listens, then carefully slips out between the frozen ink hands and steps toward the light; camera drifts backward in front of him.")
shot("b12", 48.3, 53.3, [G], f"{GM} presses his black palm flat on a bare white concrete wall and drags it sideways; the black handprint turns into a soft grey watercolor wash that spreads across the wall." + P2 + " The grey wash is the only soft tone.",
     "He drags his black palm across the white wall; the ink blooms into a soft grey wash that spreads and lifts off the wall like a flock of grey birds flying away; slow push in.")
# ---------------------------------------------------------------- CHORUS  (So what's wrong with you, Broken people?)
shot("b13", 53.3, 56.3, [], "Extreme high wide shot of the whole square at the instant frozen time breaks: millions of suspended drops fall at once, the square erupts in white spray and diagonal rain." + P3,
     "All the hanging raindrops fall at once; the square explodes in white spray; heavy diagonal rain sweeps across; fast crane down.", twos=False, trans="white", trans_dur=0.15)
shot("b14", 56.3, 63.3, [], None, None, src="sample:v2/samples/s2_rain.mp4", clip_speed=0.95)
shot("b15", 63.3, 66.8, [C], "Extreme close-up of the elderly man's wet forehead (the one with YES inked on it): the letters Y, E, S detach from his skin as tiny ink fish that swim down his cheek in the rain." + P3,
     "The inked letters loosen and become tiny ink fish that swim slowly down his wet cheek and away; he closes his eyes; slow push in.")
shot("b16", 66.8, 70.3, [], "Extreme low angle up the face of a brutalist apartment tower in the rain: its black windows weep long streams of ink down the facade like mascara tears." + P3,
     "Rain pours; the ink streams from the windows down the facade, the hard black edges of the building softening into grey; slow tilt up.", twos=False)
shot("b17", 70.3, 73.8, [C], "Two people face to face in the rain, the bald man and the woman with the bob haircut; between their mouths hangs a tangled black ink scribble of their shouting." + P3,
     "The tangled ink scribble between them unravels in the rain into a single grey thread that sinks to the ground; they fall silent and look at each other; slow orbit.")
shot("b18", 73.8, 77.3, [], "Ground level on wet cobblestones: a black ink river and a white ink river meet in a puddle and spiral together into grey." + P3,
     "The black and white ink rivers swirl together into grey; the camera sinks down and dives straight into the puddle.", twos=False)
shot("b19", 77.3, 81.3, [], "Underwater-mirror world inside the puddle: the square seen upside down as a reflection; the reflected people are whole and soft grey, standing close together, unlike the divided people above." + P3,
     "Slow rotation inside the mirrored world; ripples pass through it; the reflected grey people turn toward one another.", trans="dissolve", trans_dur=0.6, twos=False)
shot("b20", 81.3, 85.3, [B, C], f"Tracking shot from behind at shoulder height: {YM} walks into the rain-soaked crowd for the first time; people step aside, some turn their heads toward him." + P3,
     "He walks slowly through the crowd in the rain; people step aside and turn their heads; the camera follows close behind his shoulder.")
shot("b21", 85.3, 89.3, [B, C], f"Straight top-down view: {YM} stands still in the middle of the square in the rain with his face raised; the crowd has formed a loose silent circle around him." + P3,
     "Top-down: he lifts his face to the rain; the circle of people slowly draws a little closer; the camera rises slowly.", twos=False)
shot("b22", 89.3, 93.6, [B], f"Extreme close-up from behind of the wet knot of the cloth blindfold on the back of the head of {YM}, rainwater running through his messy dark hair." + P3,
     "Rainwater soaks the knot and it slowly loosens, the cloth ends slipping apart; a drop runs down his neck; locked macro camera.")
# ---------------------------------------------------------------- the silence, then the solo: the eyes open
shot("b23", 93.6, 103.6, [], None, None, src="sample:v2/samples/s3_blindfold.mp4", trans="black", ramp=[[0, 0], [2.9, 0], [6.0, 1.0], [10.0, 5.0]])
shot("b24", 103.6, 107.6, [C], "Point of view through newly opened eyes: a blurred world of rough charcoal smudges in which faces are only beginning to form, looking toward the camera." + P4,
     "The blurred charcoal smudges slowly sharpen into detailed soft grey faces of people looking at him with quiet curiosity; very slow push in.")
shot("b25", 107.6, 111.6, [GU], "Extreme close-up of fingers pressing the strings of a worn acoustic guitar; around the vibrating strings the air ripples in visible soft grey rings." + P4,
     "The fingers change a chord slowly; the strings vibrate and send soft grey ripples through the air; macro, slow lateral move.")
shot("b26", 111.6, 115.6, [C], "Slow lateral dolly shot past faces in the crowd in soft rain: an elderly man lowering his fist, a woman pulling back her wet hood, a young woman whose cheek still shows a faded NO, all listening." + P4,
     "The camera glides sideways past the faces; the old man slowly lowers his fist, the woman pulls back her hood, they listen.")
shot("b27", 115.6, 119.6, [GU], "A musician in silhouette sits on a low step under an old concrete awning in the rain, playing an acoustic guitar; seen from a low angle across the wet pavement." + P4,
     "He plays gently; rain drips from the awning edge in strings of light; the camera arcs slowly around him.")
shot("b28", 119.6, 124.6, [B, C], f"Over-the-shoulder shot from behind a listener's wet shoulder in the foreground, out of focus: across from him {YMO}, seen in three-quarter profile, speaks softly; his words drift from his lips as delicate pencil lines and fall like soft grey ash onto the listeners' shoulders." + P4,
     "He speaks softly; delicate pencil lines float from his lips and settle like grey ash on the listeners' shoulders; they lean in; steady camera.")
shot("b29", 124.6, 129.0, [], "Extreme wide view of the brutalist city from above: a soft grey watercolor stain spreads across the hard black and white facades like a slow fog, block after block." + P4,
     "The grey wash spreads slowly from building to building, softening every hard black and white facade; slow aerial drift.", twos=False)
shot("b30", 129.0, 133.0, [GU], "Close-up of the wet wooden body of the acoustic guitar near the sound hole, reflected street lights in the varnish, a tiny skull-moth sticker near the bridge; a drop of water forming at the top of the frame." + P4,
     "The drop falls onto the wood and splashes; the reflections in the wet varnish ripple; macro, locked.", twos=False)
shot("b31", 133.0, 137.0, [], "Close-up of a small puddle between cobblestones receiving a falling drop; concentric ripples spreading." + P4,
     "The drop lands and soft concentric ripples spread across the puddle, overlapping; locked.", trans="dissolve", trans_dur=0.5, twos=False)
shot("b32", 137.0, 141.0, [], "Top-down view of the square: the two separated lines of people have begun to braid together into one slow grey current." + P4,
     "The two lines of people slowly weave together into one current; top-down camera rotates very slowly.", twos=False)
shot("b33", 141.0, 145.0, [C], "Tender close-up: a small child's thumb gently rubbing away the inked 0 on her mother's forearm (the woman with the bob haircut) in the rain." + P4,
     "The child's thumb gently rubs the 0 and it fades into a soft grey smudge; the mother's hand turns to hold the child's; slow push in.")
shot("b34", 145.0, 149.0, [MO, B], f"Close shot: {YMO} lays his palm on a faded graffiti of a death's-head hawkmoth with a skull on its thorax painted on a cracked wall, rain washing over it." + P4,
     "Rainwater runs over the moth graffiti; he rests his palm on it and lowers his head; slow push in.")
shot("b35", 149.0, 153.0, [GU], "Close-up of the picking hand strumming the acoustic guitar over the sound hole, strings blurred with vibration, rain beyond." + P4,
     "The hand strums with growing intensity, the strings blurring; macro, slight handheld.")
shot("b36", 153.0, 157.5, [B, G], f"Low wide angle across wet cobblestones: {YMO} and {GM} stand facing each other in the middle of the square in profile, small against the grey buildings." + P4,
     "The two men look at each other; the older man gives a slight nod; slow lateral camera.")
shot("b37", 157.5, 162.0, [], "Extreme upward view from the middle of the square: the tall concrete towers that leaned inward like a closing fist now slowly lean back and open, revealing a wide silver sky." + P4,
     "The towers slowly lean back and open outward like a hand unclenching; silver light floods down; slow rotation.", twos=False)
shot("b38", 162.0, 166.5, [GU], "The guitarist under the concrete awning lets the last chord ring and looks up at the sky; the rain is thinning." + P4,
     "He lets the chord ring and slowly lifts his head toward the sky; the rain thins to a few drops; very slow push in.")
# ---------------------------------------------------------------- OUTRO  (Give us back the shades of listening / before there's nothing left of us)
shot("b39", 166.5, 171.0, [], "High wide view of the same canyon square as the opening, now in soft silver greys and mist: people no longer flow in two rivers but stand in small groups, some talking, some listening, some alone." + P4,
     "Very slow crane descent through drifting silver mist toward the people in small groups.", trans="lines", trans_dur=1.2, twos=False)
shot("b40", 171.0, 174.0, [], "Top-down onto wet cobblestones: washed-away black and white ink stains blended into one soft grey pattern; impossible to tell which stain came from which side." + P4,
     "CODE", trans="dissolve", trans_dur=0.8, twos=False, code_cam="rise")
shot("b41", 174.0, 176.3, [], "Close-up of a small puddle on the cobblestones, perfectly still; one last raindrop about to fall into it." + P4,
     None, twos=False, src="reuse:b31", noart=True)  # same drop-into-puddle take, its quiet first seconds
shot("logo", 175.6, 177.88, [], None, None, src="code:logo")

for s in S:
    if s.get("noart"): s["art"] = None
    if s.get("art") is not None:
        s["art"] = TECH + s["art"]
        s["refs"] = list(dict.fromkeys(s["refs"] + [ANCHOR]))
new_img = sum(1 for s in S if s.get("art")); import math
for s in S:
    if s.get("motion") and s["motion"] != "CODE" and not str(s.get("src", "")).startswith("sample"):
        s["gen_dur"] = min(15, max(2, math.ceil(s["end"] - s["start"] - 0.2)))
new_vid = [s for s in S if s.get("gen_dur")]
secs = sum(s["gen_dur"] for s in new_vid)
print(f"{len(S)} shots, {new_img} new keyframes (${new_img*0.06:.2f}), {len(new_vid)} new clips {secs}s (${secs*0.08:.2f})")
json.dump(S, open(os.path.join(HERE, "shots.json"), "w"), indent=1, ensure_ascii=False)
