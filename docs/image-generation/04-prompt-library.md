# 04. Prompt library

**Reusable template, negative instructions, and full prompts used for the first 9 images.**

## 1. Reusable prompt template

```text
Photorealistic surrealist conceptual advertising photograph, [ASPECT RATIO + orientation] composition.
Main subject: [specific person, age/role, clothing, posture, natural anatomy].
Conceptual metaphor: [one clear idea the image must communicate].
Surreal elements: [impossible physical interaction, floating objects, miniature environment, multiple arms if relevant].
Physical environment: [studio/atelier/diorama, floor/reflection, depth].
Lighting: [warm key source], [cyan rim/edge light], [volumetric haze], [realistic contact shadows].
Colour treatment: deep teal, midnight blue, cyan, warm orange, golden highlights; controlled contrast; not dark-only.
Materials and textures: [skin, fabric, wood, brass, frosted glass, paper, dust motes].
Camera: [lens mm], [camera height/angle], [subject placement + compositional lead], f/5.6, crisp focus on subject, shallow depth of field.
Photorealism requirements: high-end advertising campaign quality, physically accurate reflections, shadows, fabric and anatomy.
Negative: no robots, no laptops, no computer monitors, no readable text, no logos, no watermark, no extra/fused fingers, no distorted anatomy, no cartoon style, no generic stock-photo look, no cyberpunk clutter, no dark-only exposure.
```

**Rules used when filling it**

- Every element must serve the metaphor; avoid decorative tech clutter.
- Floating interfaces use abstract glyphs/icons only; no readable words (prevents gibberish text).
- Multi-arm subjects are explicitly limited to natural, anatomically plausible arms with correct hand structure.
- Aspect ratio is stated in the first sentence and reinforced in the camera/composition line.

## 2. Shared negative prompt

```text
robots, humanoid robots, androids, laptops, computer monitors, glowing screens, office cubicles, stock-photo smiling team, generic futuristic city, neon cyberpunk clutter, circuit-board skin, holographic HUD text, readable text, typography, logos, brand marks, watermarks, signatures, deformed hands, extra fingers, fused fingers, missing fingers, asymmetrical eyes, distorted face, malformed anatomy, plastic skin, cartoon, anime, 3D render look, low resolution, blurry subject, oversaturated colors, crushed blacks.
```

## 3. Batch 1 prompts

### 3.1 AI learning — The Floating Seminar (16:9)

```text
Photorealistic surrealist conceptual advertising photograph, 16:9 widescreen horizontal composition. Main subject: a young Indian student in a simple dark teal sweater sits calmly at a vintage wooden study desk in a deep midnight-blue studio, hands resting on an open book glowing softly from within. Conceptual metaphor: learning as an orbiting seminar. Surreal element: above the book, miniature glowing lecture halls, floating glass interface cards, open notebooks, tiny geometric diagrams and a small brass globe orbit like a solar system in mid-air, connected by thin cyan light trails; no readable text, only abstract symbols and icon-like shapes. Environment: seamless deep teal-to-midnight-blue backdrop with a subtle warm orange pool of light from a brass desk lamp, faint reflections on a dark polished floor, controlled cinematic contrast. Lighting: soft golden key light from upper left, cyan rim light outlining floating objects, volumetric haze, realistic shadows and contact shadows on the desk. Materials and textures: natural skin texture, wool fabric, aged paper, brushed brass, frosted glass, subtle dust motes. Camera: 35mm commercial photography, slight low angle at desk height, subject placed right of centre, layered depth with orbiting objects leading through the frame, f/5.6, crisp focus on the student and nearest floating objects. Photorealism: high-end advertising campaign quality, physically accurate reflections and depth of field. Negative: no robots, no laptops, no computer monitors, no readable text, no logos, no watermark, no neon cyberpunk clutter, no extra fingers, no distorted anatomy, no cartoon style, no generic stock-photo look, not dark-only.
```

### 3.2 AI learning — The Knowledge Greenhouse (4:5)

```text
Photorealistic surrealist conceptual advertising photograph, 4:5 vertical editorial composition. Main subject: a young Indian woman in a midnight-blue apron stands inside a small glass greenhouse at blue hour, holding a brushed-brass watering can, calm and focused. Conceptual metaphor: skills grow like plants when tended with regular practice. Surreal elements: she waters an open notebook planted in rich dark soil on a workbench; real green stems grow out of the pages and carry small frosted-glass cards, tiny book-lanterns and miniature staircases like fruit instead of leaves; a few golden droplets float in the air, no readable text, only abstract symbols. Environment: glasshouse frame with deep teal-painted metal, condensation on panes, wet stone floor with soft reflections, midnight-blue background outside, warm orange glow from a lantern. Lighting: cool cyan dawn light through the glass roof, warm golden practical light from the plants, soft rim light on her hair and shoulders, volumetric mist, realistic contact shadows. Materials and textures: wet glass, natural skin, linen apron, thick paper, living leaves, brass watering can, dark soil. Camera: 50mm editorial photograph, eye-level, subject left of centre, the notebook plant in the foreground and tall glasshouse depth behind, vertical composition with breathing room at top, f/4, sharp focus on the face and nearest foliage. Photorealism: premium magazine advertising quality, physically accurate refraction through glass and droplets. Negative: no robots, no laptops, no computer monitors, no readable text, no logos, no watermark, no extra fingers, no distorted face or hands, no cartoon style, no generic stock-photo look, no dark-only.
```

### 3.3 AI learning — Chalk Orbit (1:1)

```text
Photorealistic surrealist conceptual advertising photograph, 1:1 square website card composition. Main subject: an Indian student in a charcoal-teal shirt sits on a low wooden stool in a deep midnight-blue studio beside an oversized dark green chalkboard, resting a notebook on one knee and looking up with quiet curiosity. Conceptual metaphor: practice topics arranged into a clear learning orbit. Surreal elements: glowing white-cyan chalk lines lift off the chalkboard into three-dimensional space and encircle the student like planetary rings; suspended along the lines are small frosted-glass tiles with abstract mathematical and compass glyphs, a tiny brass globe, and small warm lanterns; no readable text. Environment: seamless teal-to-midnight studio backdrop, dark polished floor with soft reflection, faint chalk dust in the air. Lighting: warm orange side key light, cyan glow from the chalk ring, golden dust particles, controlled contrast. Materials and textures: natural skin, cotton shirt, worn wood, slate chalkboard, translucent frosted glass, fine chalk dust. Camera: 50mm commercial photograph, slightly low three-quarter angle, student seated lower centre-left, orbit wrapping around the frame with balanced negative space, f/5.6, crisp focus on the student and nearest tiles. Photorealism: high-end campaign quality, physically plausible gravity and reflections. Negative: no robots, no laptops, no monitors, no readable text, no logos, no watermark, no extra fingers, no distorted anatomy, no cartoon, no stock-photo look, no dark-only.
```

### 3.4 AI agents — The Many-Handed Conductor (16:9)

```text
Photorealistic surrealist conceptual advertising photograph, 16:9 widescreen banner composition. Main subject: a confident Indian product manager in a tailored midnight-blue jacket stands at the centre of a cinematic deep-teal studio, calmly conducting an unseen orchestra with multiple arms—four natural, anatomically plausible arms—each hand holding or adjusting a different floating frosted-glass interface card (calendar, message bubble, checklist, magnifying glass, toggle). Conceptual metaphor: AI agents as a coordinated ensemble of tools orchestrated by one person. Surreal elements: around the conductor, a constellation of miniature application cards, soft glowing cursor arrows, thin golden threads and translucent task panels orbit in layered arcs like a mobile sculpture; abstract icons only, no readable text. Environment: deep teal backdrop fading to midnight blue, warm orange spotlight from behind creating a luminous rim, reflective dark stage floor with soft reflections. Lighting: golden key light, cyan edge light, volumetric rays, controlled contrast and crisp contact shadows. Camera: 50mm advertising photograph, eye-level, symmetrical radial composition centred on the figure, orbiting cards filling the widescreen frame, shallow depth of field. Materials and textures: fine wool suit, frosted glass, brushed gold connectors, skin pores, subtle atmospheric haze. Photorealism: luxury campaign quality, true-to-life hands and fabric. Negative: no robots, no laptops, no screens displaying readable text, no logos, no watermark, no extra or fused fingers, no distorted face, no cartoon, no cluttered cyberpunk.
```

### 3.5 AI agents — Agent Constellation (1:1)

```text
Photorealistic surrealist conceptual advertising photograph, 1:1 square website card composition. Main subject: an imaginative Indian woman explorer in a dark teal field jacket stands on a gently curved dark horizon, looking up with a calm smile and raising one hand toward a hanging constellation. Conceptual metaphor: an AI agent system as a connected map of tools and context orbiting one person. Surreal elements: a large mobile-like constellation of translucent mini-application cards, message bubbles and task tiles hangs in the midnight-blue air above her; thin golden and cyan threads connect the cards to her raised fingertips and to a glowing North Star cursor; abstract icons only, no readable text. Environment: deep teal night sky fading to midnight blue, subtle silver mist along the horizon, reflective wet ground with soft golden glints. Lighting: cool cyan starlight, warm orange glow along the horizon behind her, golden highlights on threads, controlled contrast. Materials and textures: natural skin, weathered canvas jacket, frosted translucent glass cards, fine brass threads, mist particles. Camera: 35mm commercial photograph, low hero angle, subject lower left, constellation filling the upper right and balanced square frame, f/5.6, sharp focus on subject and nearest cards. Photorealism: high-end advertising campaign, realistic fabric, hands and atmosphere. Negative: no robots, no laptops, no computer monitors, no readable text, no logos, no watermark, no extra fingers, no distorted face or hands, no cartoon, no generic sci-fi, no dark-only.
```

### 3.6 AI agents — The Lighthouse of Tasks (9:16)

```text
Photorealistic surrealist conceptual advertising photograph, 9:16 vertical social media composition. Main subject: a tall lighthouse built from stacked translucent frosted-glass interface panels and brushed brass rises from a calm midnight-blue sea; a small wooden boat carrying one person in a teal coat approaches the lighthouse across the foreground water. Conceptual metaphor: AI agents watch the noise and surface what matters. Surreal elements: twin warm golden light beams sweep across a sky filled with floating envelopes, calendar cards and checklist tiles; the cards glow where the beams touch them, forming a curved glowing path of small lights across the water toward the boat; abstract icons only, no readable text. Environment: deep midnight-blue sea with gentle ripples and cyan reflections, deep teal storm haze above, faint distant stars; vertical composition with lighthouse rising through the upper two-thirds and boat lower third. Lighting: warm orange-gold beam from the lantern room, cyan sea reflections, soft golden rim on the boat, controlled contrast and volumetric haze. Materials and textures: weathered wood boat, wool coat, frosted glass panels, brushed brass rails, wet sea surface, light mist. Camera: 35mm vertical advertising photograph, low angle from sea level, lighthouse slightly right of centre, beam cutting diagonally across the tall frame, f/5.6, crisp focus on the boat and lighthouse, distant cards softly defocused. Photorealism: premium cinematic campaign quality, believable water reflections and material detail. Negative: no robots, no modern ships, no laptops, no computer monitors, no readable text, no logos, no watermark, no extra fingers, no distorted faces, no cartoon, no neon cyberpunk, no dark-only.
```

### 3.7 AI automation — The Quiet Assembly Line (16:9)

```text
Photorealistic surrealist conceptual advertising photograph, 16:9 widescreen banner composition. Main subject: an Indian operations lead in a dark teal shirt sits at a long polished wooden workbench in a midnight-blue atelier, wearing a calm focused expression, with four natural anatomically plausible arms working in harmony—one hand feeding crumpled sticky notes into a miniature brass-and-glass clockwork press, one hand adjusting a floating dial, one hand stacking finished frosted-glass task cards, one hand guiding a small glowing gear. Conceptual metaphor: AI automation as a quiet craft assembly line turning messy inputs into orderly outputs. Surreal elements: the sticky notes enter the translucent machine and emerge as crisp floating interface cards stamped with abstract checkmarks and calendar glyphs, drifting in a neat stream along thin cyan light rails; small golden gears and paper planes hover. Environment: deep teal-to-midnight-blue studio, warm orange glow from the press, soft reflections on the workbench, controlled contrast. Lighting: warm golden practical light from the machine, cyan rim light, volumetric dust, realistic shadows. Camera: 35mm commercial photograph, slightly elevated three-quarter angle along the workbench, subject left of centre, conveyor stream leading the eye across the 16:9 frame, f/5.6. Materials and textures: aged wood, brushed brass, frosted glass, matte paper, natural skin and cloth. Photorealism: premium advertising campaign, physically accurate reflections and anatomy. Negative: no robots, no laptops, no monitors, no readable text, no logos, no watermark, no extra/mutated fingers, no cartoon, no generic stock office, no dark-only.
```

### 3.8 AI automation — The Paper Crane Machine (4:5)

```text
Photorealistic surrealist conceptual advertising photograph, 4:5 vertical editorial composition. Main subject: a compact brass-and-glass hand-cranked machine sits on a midnight-blue wooden workbench in a deep teal atelier; a person's hands enter from the right, one turning a floating brass dial and one steadying the glass hopper, natural skin and sleeves in a dark teal shirt. Conceptual metaphor: repetitive chores folded into elegant, lightweight outcomes. Surreal elements: crumpled sticky notes enter the glowing brass hopper and emerge from a curved glass chute as neatly folded golden paper cranes, each carrying a small luminous checkmark glyph; a few cranes hover upward on warm light trails, abstract symbols only, no readable text. Environment: deep teal studio backdrop fading to midnight blue, aged workbench with soft reflections, tiny gears, brass screws, drifting dust motes. Lighting: warm orange-gold glow from inside the machine, cool cyan reflections along glass edges, soft golden key on the cranes, controlled contrast. Materials and textures: frosted glass, brushed brass, matte paper, natural skin, worn wood, fine dust. Camera: 50mm macro-editorial photograph, eye-level slightly above the workbench, machine lower left and cranes rising toward the upper right of the vertical frame, f/4, crisp focus on the nearest crane and hands. Photorealism: premium magazine campaign quality, physically accurate refraction, metal and paper texture. Negative: no robots, no laptops, no monitors, no readable text, no logos, no watermark, no extra or fused fingers, no distorted hands, no cartoon, no generic office desk, no dark-only.
```

### 3.9 AI automation — The Time Weaver (9:16)

```text
Photorealistic surrealist conceptual advertising photograph, 9:16 vertical social media composition. Main subject: an oversized glass hourglass with brushed-brass caps stands in a deep midnight-blue studio; a small, poised figure of a woman in a midnight-teal outfit sits on the upper brass rim, weaving luminous threads with both hands, legs crossed, calm expression. Conceptual metaphor: automation returns time by weaving scattered tasks into one continuous flow. Surreal elements: the sand stream inside the hourglass turns into streams of tiny task cards and message glyphs; the figure ties calendar, envelope and checklist cards into a single glowing cyan-and-gold ribbon that flows out through the lower chamber and becomes a calm river of light across the dark floor; abstract icons only, no readable text. Environment: seamless deep teal-to-midnight studio backdrop, dark polished floor reflecting the ribbon, soft haze around the base. Lighting: warm orange glow from the hourglass sand, cyan ribbon light illuminating the figure from below, golden rim on brass, controlled contrast. Materials and textures: clear glass with realistic refraction, brushed brass, flowing fine sand, natural skin, matte fabric, translucent cards. Camera: 35mm vertical campaign photograph, low angle, hourglass centred and filling the tall frame, figure small in upper third, ribbon leading the eye downward, f/5.6, crisp focus on the figure and glass. Photorealism: luxury advertising quality, accurate glass reflections and believable scale. Negative: no robots, no laptops, no screens with readable text, no logos, no watermark, no extra fingers, no distorted anatomy, no cartoon, no generic sci-fi, no dark-only.
```

## 4. Reserve concepts — prompt seeds for batch 2

The remaining six concepts use the same template and negative prompt. Their scene kernels:

- **L4 The Pencil Compass:** oversized pencil becomes a brass compass tracing a luminous map; pencil shavings lift into floating flashcards; warm gold on wood, cyan line glow, deep teal background; eye-level 16:9 or 1:1.
- **L5 Staircase of Pages:** impossible floating staircase of book pages turning into glass steps; student with lantern climbs toward a miniature portfolio city; warm lantern key, cyan edge light, orange city glow; 4:5 or 9:16.
- **A4 The Briefcase Hive:** open oversized leather briefcase on midnight desk; hands adjust floating toggle; paper-diorama city of calendars and task cards rises with golden wires; warm lamp, cyan rim; 16:9.
- **A5 The Signal Gardener:** calm figure waters an orchid on a brass circuit stem; glowing tool cards as leaves; ribbons of light with tiny command glyphs; warm orange rim, cyan-green plant glow; 4:5.
- **U4 The Domino Garden:** hand taps first oversized frosted-glass domino; chain of completed-task symbols; golden flowers bloom where tiles land; warm orange glow through glass, cyan floor; 16:9 or 1:1.
- **U5 The Umbrella Conveyor:** conveyor on midnight workbench under miniature rain cloud; sticky notes fall like rain and golden umbrellas redirect them into glowing folders; hands adjust belt; cyan rain, orange umbrella interiors; 1:1 or 4:5.

## 5. Prompting notes for reference-image pass

When the four supplied reference images become available:

1. Save them untouched in `tcc-site/public/images/tcc/references/`.
2. Pass one or more references to the image tool (`images` array) with a prompt that explicitly separates **style to inherit** from **new scene to create**, for example: “Match the photographic art direction, surreal physical metaphors, lighting, colour grade and compositing of the reference image. Create a completely new scene: [concept prompt]. Do not copy the subject or composition of the reference.”
3. Generate 2–3 variations per concept, evaluate with the QC checklist in `05-workflow-and-pipeline.md`, and regenerate weak results.
