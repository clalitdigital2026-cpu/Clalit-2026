"""Dry Land - The Vision Bones: rebuilt storyboard (1080p, follows the original 4:30 cut)."""

LOOK = ("Cinematic photoreal 35mm film still, warm sepia and amber apocalyptic palette, dusty haze, "
        "dramatic volumetric light, high detail, 16:9 widescreen, no text, no letters, no logos.")

REFS = {
    "band": "stills/band_ref.jpg",
    "world": "stills/world_ref.png",
    "serpent": "stills/serpent_ref.png",
    "dragon": "stills/dragon_ref.png",
}

# reference stills generated first (no refs except where noted)
BASE = [
    ("world", [], "A scorched drought-stricken farm at the end of the world: an abandoned weathered wooden farmhouse, "
     "a huge dead leafless tree, a burning rusted 1970s car wreck, a bent rusty octagonal road stop sign with blank faded red face, "
     "a battered drum kit and wooden barrels scattered on deeply cracked dry earth, a dust storm rolling in, smoke columns. " + LOOK),
    ("serpent", ["band"], "A colossal brown scaly desert serpent, as thick as a truck, glowing yellow reptile eyes, "
     "rearing out of cracked dry earth on a scorched farm with dead trees; the two musicians from the reference image sit astride "
     "its back holding their guitars. " + LOOK),
    ("dragon", [], "A majestic dragon made of living fire and glowing molten amber scales, huge bat-like wings spread wide, "
     "long serpentine neck, roaring upward, rising from flames above a burning wooden farmhouse at night, embers swirling. " + LOOK),
]

# id, duration, refs, still prompt, motion prompt
SHOTS = [
    ("s01", 10, ["world", "band"],
     "The scorched farm from the reference world image, wide establishing shot: burning car wreck, rusty stop sign, battered drum kit, "
     "abandoned farmhouse and dead tree, dust storm behind; the long-haired bearded musician in black t-shirt from the band reference "
     "runs across the foreground. " + LOOK,
     "Slow cinematic push-in across the scorched farm. Flames lick the car wreck, smoke billows, the dust storm rolls closer. "
     "The long-haired man sprints past the stop sign, glancing back in fear."),
    ("s02", 6, ["band", "world"],
     "The two musicians from the band reference scramble through the wreckage of the farm; the curly-haired one in plaid crouches and "
     "pounds a battered drum kit, the long-haired one hunches beside him, smoke and dust swirling. " + LOOK,
     "Energetic handheld camera. The curly-haired man smashes the dusty drums, dust bursting off the cymbals; the long-haired man "
     "stomps and shouts. Wind and debris whip past."),
    ("s03", 5, [],
     "Top-down drone view of vast cracked dry earth, a deep crater beginning to split open in the center. " + LOOK,
     "The drone slowly descends as the dry ground fractures, cracks race outward and the crater collapses inward, sand pouring in."),
    ("s04", 8, ["band"], None, None),  # already generated
    ("s05", 6, ["band"],
     "The two musicians from the band reference are lifted into the air by a giant dust tornado, flying limbs spread, guitars swinging "
     "on their straps, rocks and debris around them, mushroom-shaped dust column behind. " + LOOK,
     "Both men are swept up and spin through the air in slow motion, guitars flailing, rocks orbiting around them; "
     "the camera tilts up following them into the dust."),
    ("s06", 6, ["band"],
     "Wide shot: the two musicians from the band reference land hard at the edge of a giant crater and play their guitars, "
     "a towering mushroom-shaped dust cloud behind them. " + LOOK,
     "They land in a burst of dust, recover and immediately rip into their guitars, headbanging. Camera slowly pulls back."),
    ("s07", 5, [],
     "Close low view of the sandy rim of a giant crater in cracked earth; the sand surface bulges as if something enormous moves beneath. " + LOOK,
     "The sand ripples and heaves, a long ridge pushes up under the surface and slides away; grains cascade down the crater slope."),
    ("s08", 5, ["band", "world"],
     "The two musicians from the band reference crouch beside a battered drum kit on the scorched farm, staring wide-eyed at the "
     "shaking cracked ground. " + LOOK,
     "The ground trembles, the cymbals rattle, dust jumps off the drum skins. The men exchange a frightened look and back away."),
    ("s09", 10, ["world", "band"],
     "The scorched farm from the reference world image: the curly-haired musician in red plaid flannel from the band reference runs "
     "away from camera toward the abandoned farmhouse, past the rusty stop sign, the car wreck burning. " + LOOK,
     "Tracking shot following him as he runs toward the farmhouse; fire roars from the car, smoke drifts, the dead tree sways."),
    ("s10", 12, ["world"],
     "Low wide shot across the scorched farm from the reference world image at golden hour: a broken acoustic guitar and wooden barrels "
     "in the foreground on cracked earth, the abandoned farmhouse and dead tree beyond, fires smoldering. " + LOOK,
     "Very slow dolly forward over the broken guitar toward the farmhouse; embers drift, heat haze shimmers, smoke curls."),
    ("s11", 8, ["serpent", "band"],
     "The two musicians from the band reference ride on the back of the colossal brown scaly serpent from the serpent reference as it "
     "bursts out of the ground next to the abandoned farmhouse, they play guitars, dead trees around. " + LOOK,
     "The serpent erupts from the earth and surges forward, dirt exploding; the two men hold on and keep shredding their guitars, "
     "shouting with joy."),
    ("s12", 5, ["serpent", "band"],
     "The colossal serpent from the serpent reference diving headfirst into a dark burrow hole in a dry field, the two musicians "
     "from the band reference clinging to its back. " + LOOK,
     "The serpent plunges into the hole dragging the men down with it; the camera follows into the darkness."),
    ("s13", 6, ["serpent"],
     "A vast underground earthen tunnel lit by shafts of amber light, giant beetles, spiders and huge insects crawling on the walls, "
     "the colossal scaly serpent's body sliding through. " + LOOK,
     "Camera glides forward through the tunnel; giant insects scurry along the walls as the serpent's scaly body slithers past."),
    ("s14", 5, ["serpent"],
     "An underground cavern pool of murky water reflecting light, the head of the colossal serpent rising from the water, "
     "giant insects on the rocky rim. " + LOOK,
     "The serpent's head slowly rises out of the water, droplets falling, ripples spreading; insects freeze and watch."),
    ("s15", 7, [],
     "Flat cracked desert plain under a hazy sky, a massive water geyser exploding straight up out of the dry earth. " + LOOK,
     "The ground bursts open and a towering geyser of water shoots into the sky, water flooding across the cracks in rings."),
    ("s16", 10, [],
     "The dry plain flooded into a wild stormy sea, an old wooden rowboat tossed on churning brown waves, lightning bolts in dark clouds. " + LOOK,
     "Waves heave the empty wooden boat up and down, spray flies, lightning strikes the sea; camera rocks with the swell."),
    ("s17", 6, ["band"],
     "The long-haired bearded musician from the band reference plays an intense guitar solo standing on a rocky shore in a storm, "
     "soaked, lightning behind him over the sea. " + LOOK,
     "He bends the strings with eyes closed, rain lashing, hair whipping in the wind, lightning flashing across the sky."),
    ("s18", 10, ["serpent"],
     "The colossal scaly serpent rising out of a stormy sea, about to crash down onto a small wooden rowboat, lightning in the sky. " + LOOK,
     "The serpent surges up from the waves and smashes down onto the boat, splintering it into pieces in a huge explosion of water."),
    ("s19", 8, [],
     "A giant whirlpool spiraling in brown storm water, seen from above, a collapsing water geyser at its center. " + LOOK,
     "The whirlpool spins faster and faster, the geyser collapses into it, foam spiraling into the dark center."),
    ("s20", 7, ["serpent"],
     "Inside an underground tunnel, a wall of muddy water crashing through, the colossal serpent pushing through the spray. " + LOOK,
     "Water explodes into the tunnel in huge splashing arcs as the serpent's body bursts through the torrent toward camera."),
    ("s21", 6, [],
     "A dim underground tunnel with giant beetles and spiders on the walls, a long smooth trail carved in wet sand on the tunnel floor. " + LOOK,
     "The insects scatter in panic as a rumble shakes the tunnel; sand trickles from the ceiling; camera drifts along the trail."),
    ("s22", 5, [],
     "Aerial view of a dry brown field where a long curving ridge of the serpent's scaly back breaks the surface like a dune. " + LOOK,
     "The scaly ridge glides through the dirt in a long S-curve, soil peeling aside like a wake."),
    ("s23", 8, ["serpent", "band"],
     "The two musicians from the band reference ride the colossal serpent from the serpent reference across a scorched farm at a fiery "
     "sunset, dead trees silhouetted, the curly-haired one in plaid shouting, the long-haired one playing guitar. " + LOOK,
     "The serpent charges across the field toward camera, the men rock with its movement, guitar raised high, dust trailing behind."),
    ("s24", 8, ["serpent", "band", "world"],
     "The colossal serpent from the serpent reference coils around the abandoned farmhouse from the world reference, its head rearing "
     "high, the two musicians running away past the rusty stop sign. " + LOOK,
     "The serpent tightens its coils, the farmhouse creaks and splinters, the men sprint toward camera."),
    ("s25", 8, ["serpent", "world"],
     "The colossal serpent towers over the scorched farm, sky turning blood red and dark, meteors appearing as streaks of fire in the clouds. " + LOOK,
     "The serpent raises its head and hisses at the sky as burning meteors streak down through dark red clouds."),
    ("s26", 8, ["world"],
     "Meteors of fire slam into the scorched farm, a massive fireball engulfing the battered drum kit, an electric guitar and the "
     "rusty stop sign. " + LOOK,
     "Meteors crash down one after another, explosions of fire and debris, the guitar is flung through the air in the blast."),
    ("s27", 10, ["world"],
     "The abandoned farmhouse from the world reference completely engulfed in roaring flames at dusk, burning debris and drum kit in "
     "the foreground, dead tree burning. " + LOOK,
     "Flames roar higher, the roof collapses in a shower of sparks, burning debris drifts across the frame."),
    ("s28", 8, ["dragon", "world"],
     "The dragon of living fire from the dragon reference forming out of the flames above the burning farmhouse, wings spreading. " + LOOK,
     "Flames twist and rise into the shape of the dragon; it unfurls its burning wings and lifts its head with a roar."),
    ("s29", 10, ["dragon"],
     "The dragon of living fire from the dragon reference soaring up into a deep starry space, glowing blue comets streaking past. " + LOOK,
     "The dragon beats its wings and climbs past the camera into space, blue comets streaking diagonally across the stars."),
    ("s30", 6, ["dragon"],
     "The dragon of living fire diving straight down out of the sky toward a vast cracked desert. " + LOOK,
     "The dragon folds its wings and plummets, slamming into the cracked earth in a huge burst of fire and dust."),
    ("s31", 12, [],
     "A colossal mushroom cloud of fire and dust rising from an impact in a vast cracked desert, glowing orange cap. " + LOOK,
     "The mushroom cloud billows and rises higher, its burning cap rolling outward, a shockwave ring racing across the ground."),
    ("s32", 10, [],
     "A shockwave of fire and dust sweeping over a small village of wooden houses in the desert, a towering mushroom cloud behind. " + LOOK,
     "The shockwave rushes over the village, every roof catching fire, debris flying, the camera shakes."),
    ("s33", 8, [],
     "A whole wooden village burning at night under a towering dark mushroom cloud column, embers filling the sky. " + LOOK,
     "Slow pan across the burning village, flames flickering, embers rising into the smoky sky."),
    ("s34", 6, ["dragon"],
     "The dragon of living fire from the dragon reference standing on cracked desert earth, wings spread low, head lowered. " + LOOK,
     "The dragon slowly raises its long neck and spreads its blazing wings, heat haze rippling around it."),
    ("s35", 7, ["dragon"],
     "Close-up of the dragon of living fire roaring in deep space, blue comets streaking around it, stars behind. " + LOOK,
     "The dragon lets out a huge roar toward the camera as blue comets streak past on both sides."),
    ("s36", 5, ["dragon"],
     "The dragon of living fire glowing above a smoky dark wasteland, its body beginning to dissolve into embers. " + LOOK,
     "The dragon slowly disintegrates into thousands of glowing embers that drift away into darkness."),
]

assert sum(s[1] for s in SHOTS) == 270, sum(s[1] for s in SHOTS)
