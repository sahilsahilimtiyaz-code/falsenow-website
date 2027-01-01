/**
 * ============================================================================
 * FALSENOW (@FalseNow) — SINGLE SOURCE OF TRUTH DATA CONFIG
 * ============================================================================
 * Edit ONLY this file to update your entire website from a smartphone or desktop.
 *
 * HOW TO ADD A NEW EPISODE IN 60 SECONDS:
 * 1. Copy the first object inside `episodes: [ ... ]` below.
 * 2. Replace `id` with the 11-character YouTube video ID (from youtube.com/watch?v=ID).
 * 3. Update `code`, `title`, `category`, `duration`, `date`, `viewsLabel`, `chapters`,
 *    and `article` sections.
 * 4. Commit/save — the Hero, Episode Library, SEO JSON-LD, and Reader update automatically.
 * ============================================================================
 */

window.FALSENOW_DATA = {
  // --------------------------------------------------------------------------
  // 1. GLOBAL BRAND & MONETIZATION ENDPOINTS (Edit URLs here once)
  // --------------------------------------------------------------------------
  config: {
    brandName: 'FalseNow',
    handle: '@FalseNow',
    domain: 'https://sahilsahilimtiyaz-code.github.io/falsenow-website',
    contactEmail: 'sahilsahilimtiyaz@gmail.com',
    youtubeChannelUrl: 'https://www.youtube.com/@FalseNow',
    youtubeSubscribeUrl: 'https://www.youtube.com/@FalseNow?sub_confirmation=1',
    youtubeChannelId: 'UC4OtZ6asp80gtq1BNH82-uQ',
    youtubeSyncEndpoint: '/api/youtube',
    youtubeRemoteEndpoint: 'https://falsenow.vercel.app/api/youtube',

    // Option A (Recommended): Free instant key from https://web3forms.com (enter sahilsahilimtiyaz@gmail.com)
    web3formsAccessKey: 'c4bf4b84-bacb-4743-b0dd-6e8bf5bdc3b5',

    // Option B: Formspree endpoint (e.g. 'https://formspree.io/f/your_id')
    formspreeEndpoint: '',

    // Option C: Vercel same-origin serverless handler (uses Vercel env vars when set, otherwise graceful mailto/Gmail compose)
    vercelContactRoute: '/api/contact',

    // Real downloadable Dossier PDF
    dossierDownloadUrl: 'downloads/FalseNow-Classified-Lore-Dossier.pdf',

    // Google AdSense (Only renders inside Episode Reader when enabled: true)
    adsense: {
      enabled: false,
      clientId: 'ca-pub-0000000000000000',
      articleSlotId: '0000000000'
    }
  },

  // --------------------------------------------------------------------------
  // 2. VERIFIED CHANNEL STATS & RELEASE SCHEDULE
  // --------------------------------------------------------------------------
  channelStats: {
    subscribers: '1.49K+',
    totalViews: '439K+',
    breakoutViews: '248K+',
    episodesPublished: 8,
    cadence: 'Every 6 Days'
  },

  releaseSchedule: {
    cadenceLabel: 'New Episode Every 6 Days',
    headline: 'Premiere alerts for upcoming @FalseNow episodes',
    tease:
      'Subscribe to get an email alert when our next theoretical physics dialogue drops—plus the free Season 1 Lore & Physics Dossier PDF.'
  },

  // --------------------------------------------------------------------------
  // 3. PUBLISHED EPISODES & LONG-FORM RESEARCH DOSSIERS
  // Categories: "4D Geometry" | "Cosmology" | "Ancient Worlds" | "Lore"
  // --------------------------------------------------------------------------
  episodes: [
    {
      id: 'vhsE8f6QrL4',
      code: 'EP. 08',
      title: 'Why You Could Never Survive Meeting a 4D Human',
      category: '4D Geometry',
      duration: '6:38',
      durationISO: 'PT6M38S',
      date: '2026-12-29',
      dateLabel: 'Dec 29, 2026',
      viewsLabel: '22K+ views',
      characters: ['Octavian', 'Vera'],
      featured: true,
      excerpt:
        'If a four-dimensional observer stepped into our three-dimensional room, your skin would offer zero privacy—and gravity itself would unravel.',
      chapters: [
        { time: '00:00', seconds: 0, label: 'The Blind Spot in 3D Space' },
        { time: '01:18', seconds: 78, label: 'Flatland Analogy: Seeing Inside a Locked Room' },
        { time: '02:54', seconds: 174, label: 'Why Four Spatial Dimensions Break Biology' },
        { time: '04:32', seconds: 272, label: 'Inverse-Cube Gravity & Unstable Orbits' },
        { time: '05:48', seconds: 348, label: 'Vera’s Warning on Dimensional Anchoring' }
      ],
      article: {
        readingTime: '6 min read',
        lead:
          'Human intuition evolved to navigate three spatial dimensions: length, width, and height. Everything we call containment—a locked vault, a skull, a cell membrane—depends on a three-dimensional boundary enclosing an interior. Add a single perpendicular spatial axis, the W-axis, and every barrier in our universe becomes completely transparent.',
        calloutTitle: 'Core Physics Principle · Euclidean n-Space Topology',
        calloutBody:
          'In n spatial dimensions, an (n-1)-dimensional surface is required to enclose a volume. A 2D circle cannot hold liquid inside a 3D world, and a 3D human body cannot conceal its internal organs from an observer positioned along a fourth spatial axis.',
        sections: [
          {
            h2: 'The Anatomy of Dimensional Exposure',
            paragraphs: [
              'When Octavian presses Vera on what an encounter with a four-dimensional human would actually look like, the answer begins not with glowing portals or mysticism, but with elementary geometry. Imagine a two-dimensional creature living on an infinitely thin sheet of paper. To another flatlander, a drawn square is an impenetrable fortress. Yet a three-dimensional observer hovering a few inches above the sheet sees the center of the square effortlessly—and can reach down to touch any point inside it without ever crossing its walls.',
              'Scale that exact geometric relationship up by one dimension and our situation becomes disturbingly clear. Our skin, ribs, and cranial vault enclose us only along the X, Y, and Z axes. Along the orthogonal W-axis, we are completely open. A 4D observer standing beside Octavian would perceive his beating heart, firing neurons, and blood vessels simultaneously, not through X-ray imaging, but as directly as you read ink on a page.',
              'Even more unsettling is what happens to cross-sections. If a 4D human extended a finger into our 3D room, Octavian would not see a hand; he would see a hovering, disconnected sphere of flesh morphing in size and shape as different W-slices intersected our plane of existence—expanding, splitting into separate bone-and-tissue islands, and vanishing into thin air.'
            ]
          },
          {
            h2: 'Why Four Spatial Dimensions Cannot Support Stable Life',
            h3: 'Ehrenfest’s Orbital Collapse Theorem',
            paragraphs: [
              'In 1917, Austrian physicist Paul Ehrenfest proved a remarkable result connecting spatial dimensionality to the stability of atoms and planetary systems. In three spatial dimensions, gravitational and electrostatic forces dilute over the surface area of a sphere, yielding the familiar inverse-square law (1/r²). This delicate mathematical balance permits closed, stable elliptical orbits and quantized electron shells.',
              'Introduce a fourth macroscopic spatial dimension, and flux spreads across a 3-sphere hypersurface whose area grows as the cube of the radius. Forces immediately drop off as an inverse-cube law (1/r³). Under an inverse-cube law, Bertrand’s theorem shows that stable closed orbits disappear: planets either spiral catastrophically into their suns or fly off into interstellar darkness. Worse still, the Schrödinger equation in 4+1 spacetime yields no stable hydrogen bound states. Chemistry itself collapses.',
              'That raises an immediate question Octavian puts to Vera: if higher-dimensional spaces forbid ordinary atoms, how could a 4D observer exist at all? The answer lies in anisotropic physics—either compactified bulk geometries like those studied in braneworld cosmology, where gravity leaks into a higher-dimensional bulk while electromagnetism remains pinned to our 3D brane, or conscious architectures woven from topological defects rather than chemical bonds.'
            ]
          },
          {
            h2: 'Knot Theory, Surgical Impossibility, and Biological Vulnerability',
            h3: 'Why Every Knot Unties in Four Dimensions',
            paragraphs: [
              'Topology delivers an equally lethal surprise. In three dimensions, you can tie a loop of rope into a trefoil knot and pull the ends forever without undoing it. In four spatial dimensions, however, every one-dimensional closed loop unknots effortlessly—you simply lift one strand slightly along the W-axis, pass it around the obstruction, and set it back down.',
              'For human anatomy, this topological fact is catastrophic. Our circulatory system, neural pathways, and DNA double helices rely on spatial knotting, twisting, and membrane compartmentalization inside 3D space. A 4D visitor interacting physically with a human body wouldn’t need a scalpel to stop a heart or sever a brainstem; a mere nudge perpendicular to our reality could unhook blood vessels or pass matter straight through bone without breaking skin.',
              'Even light behaves differently across a dimensional boundary. In 3D space, you see only the exterior surface of an opaque sphere because photons bounce off its outer skin. In 4D space, photons travel freely around 3D barriers along the W-coordinate—meaning the concept of privacy, shadow, or shelter disappears completely.'
            ]
          },
          {
            h2: 'Information Overload & The Collapse of Linear Consciousness',
            paragraphs: [
              'Even if a higher-dimensional visitor bypassed orbital instability through compactified extra dimensions or localized metric engineering, a human brain encountering 4D sensory data would face immediate neurological overload. Our visual cortex reconstructs depth by projecting two 2D retinal images into an internal 3D model. We have zero neural architecture for simultaneous omni-directional depth.',
              'Attempting to perceive a true tesseract directly—not its flattened 3D shadow, but all eight bounding cubes meeting at right angles simultaneously—would flood human visual processing with contradictory spatial cues. Psychologists and mathematicians who study dimensional visualization note that our brains instinctively flatten higher geometries into time sequences rather than static shapes.',
              'In the closing exchange of Episode 08, Vera points out that what humans call “the uncanny” is merely the mind’s panic response when geometry refuses to stay flat. To survive in three dimensions, our consciousness must remain mercifully blind to the fourth. Some boundaries exist not to trap us, but to keep our minds intact.'
            ]
          }
        ]
      }
    },
    {
      id: '4fxulRaTPZo',
      code: 'EP. 07',
      title: 'What If Someone Unplugged Our Universe?',
      category: 'Cosmology',
      duration: '5:58',
      durationISO: 'PT5M58S',
      date: '2026-12-27',
      dateLabel: 'Dec 27, 2026',
      viewsLabel: '8.3K+ views',
      characters: ['Octavian', 'Vera'],
      featured: false,
      excerpt:
        'Whether via false vacuum decay or a hard reboot of simulated spacetime, would you ever notice if existence paused for ten billion years?',
      chapters: [
        { time: '00:00', seconds: 0, label: 'The Power Cord Thought Experiment' },
        { time: '01:26', seconds: 86, label: 'Metastable Higgs Field & False Vacuum' },
        { time: '03:10', seconds: 190, label: 'Light-Speed Horizon of Erasure' },
        { time: '04:40', seconds: 280, label: 'Simulation Checkpoints & Memory Continuity' }
      ],
      article: {
        readingTime: '6 min read',
        lead:
          'If reality were paused—or catastrophically rewritten from the quantum ground up—there would be no dramatic fade to black, no warning siren in the sky, and no final memory of the end. Continuity of consciousness only requires that Frame N+1 inherits the state of Frame N.',
        calloutTitle: 'Core Physics Principle · Metastable Vacuum Decay',
        calloutBody:
          'Measurements of the Higgs boson (125 GeV) and top quark mass suggest our universe’s vacuum state may be metastable—meaning a lower-energy “true vacuum” could nucleate via quantum tunneling and expand outward at the speed of light.',
        sections: [
          {
            h2: 'Two Ways to Unplug Reality',
            paragraphs: [
              'In Episode 07, Octavian confronts a deceptively simple question: if an external architect pulled the power plug on our universe for a century—or an eternity—and plugged it back in, would anyone inside notice? Within computational physics, the answer is a flat no. Subjective time is strictly internal to state transitions. Pause the clock, wait a trillion external years, and resume at the exact same register values: to every observer inside the simulation, zero time has elapsed.',
              'Yet modern physics contains an even stranger mechanism that requires no external programmer at all: False Vacuum Decay. Proposed by Sidney Coleman and Frank De Luccia in 1980, the hypothesis asks whether the quantum fields permeating empty space are truly resting at their lowest possible energy level.'
            ]
          },
          {
            h2: 'The Bubble Traveling at Light Speed',
            h3: 'Why No Telescope Could Warn Earth',
            paragraphs: [
              'If a tiny region of space somewhere in the cosmos quantum-tunneled into a deeper, lower-energy vacuum state, it would release an immense burst of energy along a spherical domain wall expanding at the speed of light. Inside that bubble, fundamental constants—electron masses, nuclear coupling strengths, the stability of carbon—would instantly change.',
              'Because the boundary travels at c, no photon, gravitational wave, or neutrino can outrun it to warn us. One instant you are reading a sentence; the next, the chemical bonds holding your atoms together cease to exist. No pain, no light flash, no aftermath.'
            ]
          },
          {
            h2: 'Glitches, Precision Limits & Vera’s Perspective',
            paragraphs: [
              'When Octavian asks whether humanity could ever detect computational limits if our reality is emulated, Vera turns the lens toward Planck-scale quantization and the cosmic speed limit c. Every real-time engine requires a finite tick rate and maximum propagation speed to prevent causal calculation loops from diverging to infinity.',
              'Whether the universe runs on quantum fields or silicon beyond our horizon, the philosophical takeaway remains identical: reality feels seamless only because our instruments are constructed from the same rules we are trying to test.'
            ]
          }
        ]
      }
    },
    {
      id: 'LWJPldzTT_8',
      code: 'EP. 06',
      title: "Humans Weren't the First Civilization on Earth",
      category: 'Ancient Worlds',
      duration: '6:36',
      durationISO: 'PT6M36S',
      date: '2026-12-25',
      dateLabel: 'Dec 25, 2026',
      viewsLabel: '248K+ views',
      characters: ['Octavian', 'Vera'],
      featured: false,
      excerpt:
        'Flagship Episode: If an industrial civilization thrived on Earth 100 million years ago, would geological time erase every trace of them?',
      chapters: [
        { time: '00:00', seconds: 0, label: 'Deep Time Erasure' },
        { time: '01:35', seconds: 95, label: 'The Silurian Hypothesis (2018)' },
        { time: '03:12', seconds: 192, label: 'Carbon Spikes & Synthetic Signatures' },
        { time: '04:55', seconds: 295, label: 'What Remains After 100 Million Years' }
      ],
      article: {
        readingTime: '7 min read',
        lead:
          'We assume that if an intelligent, industrial civilization had ever walked Earth before Homo sapiens, we would trip over their skyscrapers, buried highways, or stainless-steel relics. Deep geological time tells a far humbler—and far more haunting—story.',
        calloutTitle: 'Peer-Reviewed Basis · Schmidt & Frank (2018)',
        calloutBody:
          'In the International Journal of Astrobiology, NASA Goddard director Gavin Schmidt and astrophysicist Adam Frank modeled what traces humanity itself would leave in Earth’s geological record tens of millions of years from now.',
        sections: [
          {
            h2: 'How Quickly Earth Erases a Civilization',
            paragraphs: [
              'Earth is not a museum; it is a dynamic recycling engine. Plate tectonics continuously subducts oceanic crust into the mantle, mountain ranges uplift and erode to sea level within tens of millions of years, and biological decay devours organic structures in centuries. Even if every city humanity has built were abandoned tomorrow, surface ruins would crumble into unrecognizable sediment within a few tens of thousands of years.',
              'Across a span of 50 to 100 million years—barely a blink in Earth’s 4.5-billion-year history—direct physical artifacts like concrete, glass, or steel vanish almost completely. The fraction of Earth’s surface preserved as exposed sedimentary rock from deep eras like the Cretaceous or Paleocene is minuscule. If a prior industrial species occupied only a single continent for a few hundred thousand years, the odds of finding an intact fossilized skeleton or machine drop near zero.'
            ]
          },
          {
            h2: 'Reading the Ghost Signatures in Sediment',
            h3: 'Isotopes, Plastics, and Transuranic Dust',
            paragraphs: [
              'If physical ruins disappear, what survives? Schmidt and Frank showed that an industrial era leaves behind a razor-thin geochemical scar in ocean sediment cores. Rapid combustion of fossilized carbon shifts the ratio of Carbon-13 to Carbon-12, producing a sharp negative carbon isotope excursion indistinguishable at first glance from volcanic hyperthermal events—such as the Paleocene-Eocene Thermal Maximum (PETM) 56 million years ago.',
              'Alongside carbon anomalies, industrial agriculture spikes global nitrogen fixation, synthetic polymers degrade into persistent micro-chemical horizons, and nuclear fission leaves behind unnatural ratios of plutonium-244 or anomalous rare-earth deposits. Vera notes to Octavian that we may already be staring right at ancient industrial fingerprints in deep ice and rock cores—mistaking deliberate planetary transformation for random geological noise.'
            ]
          },
          {
            h2: 'The Anthropocene as a Two-Millimeter Stratigraphic Line',
            h3: 'Why Deep Time Outruns Steel and Concrete',
            paragraphs: [
              'To grasp the scale of the Silurian Hypothesis, picture Earth’s 4.54-billion-year timeline compressed into a single 24-hour clock. All of recorded human civilization occupies less than two tenths of a second before midnight. If an earlier industrial species rose during the Carboniferous, Permian, or Early Eocene—spanning five hundred thousand years of cities, mines, and orbital satellites—their entire rise and fall would occupy a razor-thin stratigraphic layer barely millimeters thick.',
              'Most sedimentary rocks exposed at Earth’s surface today are geologically young. Subduction zones relentlessly drag oceanic crust into the mantle, erasing anything older than roughly 200 million years, while glaciation, wind, and rain plane down continental mountain belts. Without continuous maintenance, steel bridges oxidize within centuries, reinforced concrete spalls and crumbles within millennia, and even buried subway tunnels collapse under lithostatic pressure.',
              'In short, if you look for an ancient skyscraper, you are asking the wrong question of geology. You must look instead for what civilization changed about the planet’s chemistry.'
            ]
          },
          {
            h2: 'Why Vera Returned to Earth’s Stratigraphy',
            paragraphs: [
              'In FalseNow lore, Vera’s fascination with humanity stems from a recurring pattern across habitable worlds: short, brilliant bursts of technological energy lasting mere millennia before vanishing into silence. Whether those prior Earth builders migrated off-world, collapsed through ecological overshoot, or transcended biological form remains unanswered.',
              'When Octavian asks whether humanity itself will leave a permanent monument in the stars or vanish like a footnote between limestone strata, Vera points to the Fermi Paradox: silence is the statistical default. Every biosphere faces the same test—whether technological intelligence can stabilize itself before planetary feedback loops reset the clock.',
              'The next time you look at a cliffside of layered limestone, remember that entire epochs of intelligence could fit invisibly between two millimeters of stone.'
            ]
          }
        ]
      }
    },
    {
      id: '_RP3ZYxfRs4',
      code: 'EP. 05',
      title: 'If We Find Life on Mars, Humanity Is Doomed',
      category: 'Cosmology',
      duration: '5:41',
      durationISO: 'PT5M41S',
      date: '2026-12-24',
      dateLabel: 'Dec 24, 2026',
      viewsLabel: '70K+ views',
      characters: ['Octavian', 'Vera'],
      featured: false,
      excerpt:
        'Why discovering even dead microbial fossils on Mars would mean the Great Filter lies ahead of humanity—not behind us.',
      chapters: [
        { time: '00:00', seconds: 0, label: 'The Paradox of Good News' },
        { time: '01:28', seconds: 88, label: 'Robin Hanson’s Great Filter' },
        { time: '03:05', seconds: 185, label: 'Independent Abiogenesis on Mars' },
        { time: '04:30', seconds: 270, label: 'Why a Dead Universe Is Safer' }
      ],
      article: {
        readingTime: '6 min read',
        lead:
          'Every headline imagines finding alien microbes on Mars as humanity’s greatest triumph. Philosopher Nick Bostrom and economist Robin Hanson realized why it could instead be the most terrifying confirmation in cosmic history.',
        calloutTitle: 'Core Concept · The Great Filter (Hanson, 1998)',
        calloutBody:
          'Because the observable universe appears eerily silent despite billions of habitable worlds, there must exist an extraordinarily improbable evolutionary barrier—either in our past (abiogenesis) or in our future (self-destruction).',
        sections: [
          {
            h2: 'Two Doors Behind Us, One Door Ahead',
            paragraphs: [
              'Consider the ladder from dead chemistry to an interstellar civilization: habitable planet, self-replicating molecules, complex eukaryotic cells, tool-using intelligence, and finally expansion across the stars. Somewhere along those steps, virtually every candidate world fails.',
              'If Mars turns out to be completely sterile, humanity can breathe a quiet sigh of relief—it suggests that the spark of abiogenesis itself is astronomically rare, meaning we have already cleared the hardest hurdle in the cosmos.'
            ]
          },
          {
            h2: 'The Mathematical Horror of Martian Fossils',
            paragraphs: [
              'Now flip the scenario. Suppose a rover drills into Jezero Crater and confirms life arose independently on Mars—and then died out before ever building a radio telescope. If life sparked twice in a single ordinary solar system, then the universe must be teeming with biology.',
              'And if biology is common yet the night sky remains silent, then the Great Filter cannot sit behind us in ancient chemistry. It must wait directly ahead of us—targeting every technological species right around the stage humanity occupies today.'
            ]
          }
        ]
      }
    },
    {
      id: 'R-hBUBeto-I',
      code: 'EP. 04',
      title: 'You Are a Type 0.7 Civilization. Here’s What Type 7 Looks Like.',
      category: 'Cosmology',
      duration: '5:21',
      durationISO: 'PT5M21S',
      date: '2026-12-23',
      dateLabel: 'Dec 23, 2026',
      viewsLabel: '15K+ views',
      characters: ['Octavian', 'Vera'],
      featured: false,
      excerpt:
        'From humanity’s fragile 18-terawatt footprint to Dyson swarms, galactic black hole engines, and architectures beyond spacetime.',
      chapters: [
        { time: '00:00', seconds: 0, label: 'Where Humanity Stands (K = 0.72)' },
        { time: '01:22', seconds: 82, label: 'Type I & Type II: Caging a Star' },
        { time: '02:58', seconds: 178, label: 'Type III & IV: Galactic & Cosmic Engineering' },
        { time: '04:15', seconds: 255, label: 'Type V–VII: Speculative Multiverse Tiers' }
      ],
      article: {
        readingTime: '5 min read',
        lead:
          'In 1964, Soviet astrophysicist Nikolai Kardashev realized that the easiest way to classify cosmic civilizations isn’t by culture or biology—it’s by raw power consumption.',
        calloutTitle: 'Sagan’s Formula · K = (log₁₀(P) - 6) / 10',
        calloutBody:
          'Modern Earth commands roughly 1.8 × 10¹³ Watts, placing humanity at K ≈ 0.72. Every +1.0 step requires ten billion times more energy than the tier below it.',
        sections: [
          {
            h2: 'From Planetary Fragility to Stellar Megastructures',
            paragraphs: [
              'At Type I (~10¹⁶ W), a civilization commands the full solar insolation and geothermal energy of its home world. At Type II (~10²⁶ W), it surrounds its host star in a swarm of solar collectors—a Dyson Swarm—making extinction by asteroid or local flare virtually impossible.',
              'Type III (~10³⁶ W) spans an entire galaxy of hundreds of billions of stars, tapping supermassive black holes via Penrose processes and relativistic accretion jets.'
            ]
          },
          {
            h2: 'Beyond Type IV: Where Physics Meets Narrative',
            paragraphs: [
              'While Kardashev’s original paper stopped at Type III, modern cosmology and sci-fi extrapolate upward: Type IV manipulating dark energy across cosmic filaments, Type V traversing parallel quantum branches, and Type VI–VII operating orthogonally to linear 3D+1 spacetime itself.',
              'As Vera reminds Octavian, advancing up the scale isn’t just an engineering problem—it requires surviving the adolescent phase at 0.7 without destroying our own biosphere first.'
            ]
          }
        ]
      }
    },
    {
      id: 'lKMpa74wkkI',
      code: 'EP. 03',
      title: 'An Alien Took Him to the Year 5050...',
      category: 'Lore',
      duration: '4:07',
      durationISO: 'PT4M7S',
      date: '2026-12-20',
      dateLabel: 'Dec 20, 2026',
      viewsLabel: '13K+ views',
      characters: ['Octavian', 'Vera'],
      featured: false,
      excerpt:
        'A relativistic journey three millennia forward reveals what remains of human cities, memory, and identity by the year 5050.',
      chapters: [
        { time: '00:00', seconds: 0, label: 'Relativistic Departure' },
        { time: '01:15', seconds: 75, label: 'Arrival in Earth’s 51st Century' },
        { time: '02:45', seconds: 165, label: 'Post-Biological Consciousness' }
      ],
      article: {
        readingTime: '5 min read',
        lead:
          'Backward time travel violates causality. Forward time travel, by contrast, is built directly into Einstein’s General Relativity—requiring only high velocity or proximity to extreme gravity.',
        calloutTitle: 'Relativistic Time Dilation · γ = 1 / √(1 - v²/c²)',
        calloutBody:
          'At 99.995% the speed of light, a shipboard clock ticks 100 times slower than clocks back on Earth—turning a 30-year voyage into 3,000 years of Earth history.',
        sections: [
          {
            h2: 'The One-Way Bridge to 5050',
            paragraphs: [
              'When Vera takes Octavian forward to the year 5050 via relativistic frame shifting, there is no paradox—only grief. Every person, city skyline, and spoken dialect from the 21st century has passed into deep memory.',
              'Yet the Earth of 5050 is neither wasteland nor utopia; it is quieter, post-scarcity, and strangely unfamiliar—raising the central question of whether humanity survived by transforming into something no modern human would immediately recognize as human.'
            ]
          }
        ]
      }
    },
    {
      id: 'VXV76KQW4t4',
      code: 'EP. 02',
      title: 'An Alien Explains Why Nobody Has Answered Earth',
      category: 'Cosmology',
      duration: '2:49',
      durationISO: 'PT2M49S',
      date: '2026-12-19',
      dateLabel: 'Dec 19, 2026',
      viewsLabel: '36K+ views',
      characters: ['Octavian', 'Vera'],
      featured: false,
      excerpt:
        'Humanity has been broadcasting radio waves for over a century. Vera reveals why intelligent civilizations choose absolute cosmic silence.',
      chapters: [
        { time: '00:00', seconds: 0, label: 'Earth’s Hundred-Year Broadcast' },
        { time: '01:08', seconds: 68, label: 'Chains of Suspicion Across Light-Years' },
        { time: '02:04', seconds: 124, label: 'Why Silence Is Survival' }
      ],
      article: {
        readingTime: '4 min read',
        lead:
          'For over a century, SETI and active radar have treated cosmic silence as emptiness. In the Dark Forest hypothesis, silence is the unmistakable signature of a crowded, cautious universe.',
        calloutTitle: 'Game Theory · The Chain of Suspicion',
        calloutBody:
          'Because light-speed lags turn every interstellar message into a multi-decade gamble, no civilization can ever verify whether a distant neighbor is benevolent before an orbital strike could arrive.',
        sections: [
          {
            h2: 'The Risk of Lighting a Fire in the Dark',
            paragraphs: [
              'Vera explains to Octavian that survival across cosmic timescales rewards civilizations that listen quietly while masking their own electromagnetic footprint. Broadcasting Earth’s exact coordinates into deep space is not brave diplomacy—it is shouting in an unlit forest.'
            ]
          }
        ]
      }
    },
    {
      id: 'E4_7P-yps_8',
      code: 'EP. 01',
      title: 'You Aren’t Living Your Life. You’re Watching a Replay',
      category: 'Cosmology',
      duration: '2:21',
      durationISO: 'PT2M21S',
      date: '2026-12-18',
      dateLabel: 'Dec 18, 2026',
      viewsLabel: '22K+ views',
      characters: ['Octavian', 'Vera'],
      featured: false,
      excerpt:
        'Where the series began: Einstein’s Block Universe and Roger Penrose’s Andromeda Paradox suggest your future already exists in 4D spacetime.',
      chapters: [
        { time: '00:00', seconds: 0, label: 'Does the Future Already Exist?' },
        { time: '00:52', seconds: 52, label: 'The Andromeda Paradox' },
        { time: '01:44', seconds: 104, label: 'Consciousness Scanning a Static Reel' }
      ],
      article: {
        readingTime: '5 min read',
        lead:
          'Special Relativity shattered Newton’s single cosmic clock. What feels like an unfolding present moment is actually a coordinate slice unique to your exact velocity.',
        calloutTitle: 'The Andromeda Paradox · Roger Penrose (1989)',
        calloutBody:
          'Two pedestrians passing each other on Earth at normal walking speed disagree on what is happening “right now” in the Andromeda galaxy (2.54 million light-years away) by several full days.',
        sections: [
          {
            h2: 'The Eternalist Block Universe',
            paragraphs: [
              'If an event in Andromeda can simultaneously lie in one walker’s past and another walker’s future, then the future cannot be unwritten—every moment from the Big Bang to the Heat Death exists side by side in a static four-dimensional spacetime block.',
              'In Episode 01, Vera frames human consciousness not as an author writing blank pages, but as a spotlight sliding frame-by-frame across an already completed reel.'
            ]
          }
        ]
      }
    }
  ],

  // --------------------------------------------------------------------------
  // 4. UNIVERSE CODEX (Characters, Physics Concepts, Canon Timeline)
  // --------------------------------------------------------------------------
  codex: [
    {
      id: 'octavian',
      type: 'Character',
      name: 'Octavian',
      subtitle: 'The Human Sceptic · Earth Anchor',
      firstAppearance: 'EP. 01',
      summary:
        'A sharp, grounded human observer tethered to 3D intuition and emotional stakes. Octavian refuses easy mysticism—pushing Vera to justify every cosmic claim with geometry, physics, and human consequence.',
      tags: ['Protagonist', '3D+1 Observer', 'Earth']
    },
    {
      id: 'vera',
      type: 'Character',
      name: 'Vera',
      subtitle: 'The Visitor · Extraterrestrial Perspective',
      firstAppearance: 'EP. 01',
      summary:
        'Calm, silver-haired, and ancient beyond human chronology. Vera speaks from outside linear terrestrial bias—treating block spacetime, deep evolutionary cycles, and higher dimensions as lived reality rather than chalkboard math.',
      tags: ['Visitor', 'Non-Linear Perception', 'Beyond Earth']
    },
    {
      id: 'silurian',
      type: 'Physics Concept',
      name: 'The Silurian Hypothesis',
      subtitle: 'Schmidt & Frank (2018) · EP. 06',
      firstAppearance: 'EP. 06',
      summary:
        'A rigorous astrobiological framework testing whether an industrial civilization tens of millions of years before humans would still be detectable through isotopic carbon, nitrogen, and synthetic sediment anomalies.',
      tags: ['Deep Time', 'Geology', 'Astrobiology']
    },
    {
      id: 'block-universe',
      type: 'Physics Concept',
      name: 'Einstein’s Block Universe',
      subtitle: 'Eternalism & Andromeda Paradox · EP. 01',
      firstAppearance: 'EP. 01',
      summary:
        'In Minkowski spacetime, past, present, and future coexist equally. Relativity of simultaneity proves there is no universal “now”—only observer-dependent slices across a 4D block.',
      tags: ['Relativity', 'Spacetime', 'Penrose']
    },
    {
      id: 'tesseract',
      type: 'Physics Concept',
      name: '4D Euclidean Cross-Sections',
      subtitle: 'Ehrenfest Stability & W-Axis · EP. 08',
      firstAppearance: 'EP. 08',
      summary:
        'A four-dimensional observer sees the entire interior of 3D bodies simultaneously along the orthogonal W-axis—while Ehrenfest’s theorem explains why inverse-cube gravity prevents stable 4D orbits.',
      tags: ['4D Geometry', 'Topology', 'Ehrenfest']
    },
    {
      id: 'great-filter',
      type: 'Physics Concept',
      name: 'The Great Filter & Dark Forest',
      subtitle: 'Fermi Paradox Solutions · EP. 02 & EP. 05',
      firstAppearance: 'EP. 02',
      summary:
        'Explores why the observable universe stays silent: either complex life faces a catastrophic bottleneck ahead of us (EP. 05), or surviving civilizations intentionally remain radiatively dark (EP. 02).',
      tags: ['Fermi Paradox', 'SETI', 'Survival']
    },
    {
      id: 'timeline-s1',
      type: 'Timeline',
      name: 'Season 1: First Contact Dialogues',
      subtitle: 'Dec 18 – Dec 29, 2026 · Episodes 01–08',
      firstAppearance: 'EP. 01',
      summary:
        'Begins with Vera dismantling Octavian’s perception of linear time (EP. 01), escalates through cosmic silence (EP. 02), the year 5050 (EP. 03), Kardashev Tier VII (EP. 04), Mars & Earth’s forgotten epochs (EP. 05–06), vacuum decay (EP. 07), and higher-dimensional exposure (EP. 08).',
      tags: ['Canon', 'Season 1', 'Chronology']
    }
  ],

  // --------------------------------------------------------------------------
  // 5. THE VAULT (100% Free Real Downloads — Wallpapers & Classified Dossier)
  // --------------------------------------------------------------------------
  vault: {
    freeDownloads: [
      {
        id: 'vault-wallpapers',
        badge: 'FREE DOWNLOAD · PHONE ZIP PACK',
        title: 'FalseNow Phone Wallpaper Collection',
        format: '17 High-Res PNGs · 9:16 Portrait (756×1344)',
        image: 'assets/hero-horizon.jpg',
        description:
          'All 17 Octavian & Vera portrait wallpapers free in one bundle—OLED minimal line art, cosmic cyberpunk nights, snowfall, ink wash, and diorama editions.',
        downloadUrl: 'downloads/FalseNow-Phone-Wallpapers-Pack.zip',
        downloadFilename: 'FalseNow-Phone-Wallpapers-Pack.zip',
        ctaLabel: 'Download All 17 Phone Wallpapers (.zip)',
        individualFiles: []
      },
      {
        id: 'vault-desktop-wallpapers',
        badge: 'FREE DOWNLOAD · DESKTOP ZIP PACK',
        title: 'FalseNow Widescreen Desktop Collection',
        format: '20 Widescreen PNGs · 16:9 Landscape (1344×756)',
        image: 'assets/falsenow-banner.png',
        description:
          'All 20 panoramic Octavian & Vera desktop wallpapers free in one archive—widescreen cyberpunk rain, orbital chrome, minimal OLED silhouettes, and fine-art stills.',
        downloadUrl: 'downloads/FalseNow-Desktop-Wallpapers-Pack.zip',
        downloadFilename: 'FalseNow-Desktop-Wallpapers-Pack.zip',
        ctaLabel: 'Download All 20 Desktop Wallpapers (.zip)',
        individualFiles: []
      },
      {
        id: 'vault-dossier',
        badge: 'FREE DOWNLOAD · PDF EDITION',
        title: 'The Classified Season 1 Lore & Physics Dossier',
        format: 'PDF Document · Octavian, Vera & Episodes 01–08',
        image: 'assets/vault-edition.jpg',
        description:
          'A clean printable dossier summarizing the peer-reviewed physics concepts (Silurian Hypothesis, Andromeda Paradox, 4D Topology) and character lore behind Season One.',
        downloadUrl: 'downloads/FalseNow-Classified-Lore-Dossier.pdf',
        downloadFilename: 'FalseNow-Classified-Lore-Dossier.pdf',
        ctaLabel: 'Download Free Dossier (.pdf)',
        individualFiles: []
      }
    ],
    wallpapers: {
      phones: [
        {
          id: 'wp-phone-01',
          title: 'OLED Minimal Line Art',
          resolution: '756×1344 · 9:16 PNG',
          url: 'downloads/phones/FalseNow-Phone-01-OLED-Minimal-Line-Art.png',
          filename: 'FalseNow-Phone-01-OLED-Minimal-Line-Art.png'
        },
        {
          id: 'wp-phone-02',
          title: 'Snowfall Lamplight',
          resolution: '756×1344 · 9:16 PNG',
          url: 'downloads/phones/FalseNow-Phone-02-Snowfall-Lamplight.png',
          filename: 'FalseNow-Phone-02-Snowfall-Lamplight.png'
        },
        {
          id: 'wp-phone-03',
          title: 'Laser Vector Grid',
          resolution: '756×1344 · 9:16 PNG',
          url: 'downloads/phones/FalseNow-Phone-03-Laser-Vector-Grid.png',
          filename: 'FalseNow-Phone-03-Laser-Vector-Grid.png'
        },
        {
          id: 'wp-phone-04',
          title: 'Violet Eclipse Ring',
          resolution: '756×1344 · 9:16 PNG',
          url: 'downloads/phones/FalseNow-Phone-04-Violet-Eclipse-Ring.png',
          filename: 'FalseNow-Phone-04-Violet-Eclipse-Ring.png'
        },
        {
          id: 'wp-phone-05',
          title: 'Cyber Superbike Night',
          resolution: '756×1344 · 9:16 PNG',
          url: 'downloads/phones/FalseNow-Phone-05-Cyber-Superbike-Night.png',
          filename: 'FalseNow-Phone-05-Cyber-Superbike-Night.png'
        },
        {
          id: 'wp-phone-06',
          title: 'Rain-Slick Alleyway',
          resolution: '756×1344 · 9:16 PNG',
          url: 'downloads/phones/FalseNow-Phone-06-Rain-Slick-Alleyway.png',
          filename: 'FalseNow-Phone-06-Rain-Slick-Alleyway.png'
        },
        {
          id: 'wp-phone-07',
          title: 'Rain-Streaked Coupe',
          resolution: '756×1344 · 9:16 PNG',
          url: 'downloads/phones/FalseNow-Phone-07-Rain-Streaked-Coupe.png',
          filename: 'FalseNow-Phone-07-Rain-Streaked-Coupe.png'
        },
        {
          id: 'wp-phone-08',
          title: 'Midnight Transit Platform',
          resolution: '756×1344 · 9:16 PNG',
          url: 'downloads/phones/FalseNow-Phone-08-Midnight-Transit-Platform.png',
          filename: 'FalseNow-Phone-08-Midnight-Transit-Platform.png'
        },
        {
          id: 'wp-phone-09',
          title: 'Prismatic Light Leak',
          resolution: '756×1344 · 9:16 PNG',
          url: 'downloads/phones/FalseNow-Phone-09-Prismatic-Light-Leak.png',
          filename: 'FalseNow-Phone-09-Prismatic-Light-Leak.png'
        },
        {
          id: 'wp-phone-10',
          title: 'Dune Silk Horizon',
          resolution: '756×1344 · 9:16 PNG',
          url: 'downloads/phones/FalseNow-Phone-10-Dune-Silk-Horizon.png',
          filename: 'FalseNow-Phone-10-Dune-Silk-Horizon.png'
        },
        {
          id: 'wp-phone-11',
          title: 'Ancient Stone Cloister',
          resolution: '756×1344 · 9:16 PNG',
          url: 'downloads/phones/FalseNow-Phone-11-Ancient-Stone-Cloister.png',
          filename: 'FalseNow-Phone-11-Ancient-Stone-Cloister.png'
        },
        {
          id: 'wp-phone-12',
          title: 'Golden Hour Overlook',
          resolution: '756×1344 · 9:16 PNG',
          url: 'downloads/phones/FalseNow-Phone-12-Golden-Hour-Overlook.png',
          filename: 'FalseNow-Phone-12-Golden-Hour-Overlook.png'
        },
        {
          id: 'wp-phone-13',
          title: 'Limestone Atelier',
          resolution: '756×1344 · 9:16 PNG',
          url: 'downloads/phones/FalseNow-Phone-13-Limestone-Atelier.png',
          filename: 'FalseNow-Phone-13-Limestone-Atelier.png'
        },
        {
          id: 'wp-phone-14',
          title: 'Forest & Ocean Exposure',
          resolution: '756×1344 · 9:16 PNG',
          url: 'downloads/phones/FalseNow-Phone-14-Forest-Ocean-Exposure.png',
          filename: 'FalseNow-Phone-14-Forest-Ocean-Exposure.png'
        },
        {
          id: 'wp-phone-15',
          title: 'Cobalt & Tangerine Duotone',
          resolution: '756×1344 · 9:16 PNG',
          url: 'downloads/phones/FalseNow-Phone-15-Cobalt-Tangerine-Duotone.png',
          filename: 'FalseNow-Phone-15-Cobalt-Tangerine-Duotone.png'
        },
        {
          id: 'wp-phone-16',
          title: 'Ink & Gold Wash Sketch',
          resolution: '756×1344 · 9:16 PNG',
          url: 'downloads/phones/FalseNow-Phone-16-Ink-Gold-Wash-Sketch.png',
          filename: 'FalseNow-Phone-16-Ink-Gold-Wash-Sketch.png'
        },
        {
          id: 'wp-phone-17',
          title: 'Floating Isle Diorama',
          resolution: '756×1344 · 9:16 PNG',
          url: 'downloads/phones/FalseNow-Phone-17-Floating-Isle-Diorama.png',
          filename: 'FalseNow-Phone-17-Floating-Isle-Diorama.png'
        }
      ],
      desktop: [
        {
          id: 'wp-desktop-01',
          title: 'Liquid Chrome Waves',
          resolution: '1344×756 · 16:9 PNG',
          url: 'downloads/desktop/FalseNow-Desktop-01-Liquid-Chrome-Waves.png',
          filename: 'FalseNow-Desktop-01-Liquid-Chrome-Waves.png'
        },
        {
          id: 'wp-desktop-02',
          title: 'Golden Hour Overlook',
          resolution: '1344×756 · 16:9 PNG',
          url: 'downloads/desktop/FalseNow-Desktop-02-Golden-Hour-Overlook.png',
          filename: 'FalseNow-Desktop-02-Golden-Hour-Overlook.png'
        },
        {
          id: 'wp-desktop-03',
          title: 'Ink & Gold Wash Sketch',
          resolution: '1344×756 · 16:9 PNG',
          url: 'downloads/desktop/FalseNow-Desktop-03-Ink-Gold-Wash-Sketch.png',
          filename: 'FalseNow-Desktop-03-Ink-Gold-Wash-Sketch.png'
        },
        {
          id: 'wp-desktop-04',
          title: 'Midnight Transit Platform',
          resolution: '1344×756 · 16:9 PNG',
          url: 'downloads/desktop/FalseNow-Desktop-04-Midnight-Transit-Platform.png',
          filename: 'FalseNow-Desktop-04-Midnight-Transit-Platform.png'
        },
        {
          id: 'wp-desktop-05',
          title: 'Forest & Ocean Exposure',
          resolution: '1344×756 · 16:9 PNG',
          url: 'downloads/desktop/FalseNow-Desktop-05-Forest-Ocean-Exposure.png',
          filename: 'FalseNow-Desktop-05-Forest-Ocean-Exposure.png'
        },
        {
          id: 'wp-desktop-06',
          title: 'Dune Silk Horizon',
          resolution: '1344×756 · 16:9 PNG',
          url: 'downloads/desktop/FalseNow-Desktop-06-Dune-Silk-Horizon.png',
          filename: 'FalseNow-Desktop-06-Dune-Silk-Horizon.png'
        },
        {
          id: 'wp-desktop-07',
          title: 'Violet Eclipse Ring',
          resolution: '1344×756 · 16:9 PNG',
          url: 'downloads/desktop/FalseNow-Desktop-07-Violet-Eclipse-Ring.png',
          filename: 'FalseNow-Desktop-07-Violet-Eclipse-Ring.png'
        },
        {
          id: 'wp-desktop-08',
          title: 'Floating Isle Diorama',
          resolution: '1344×756 · 16:9 PNG',
          url: 'downloads/desktop/FalseNow-Desktop-08-Floating-Isle-Diorama.png',
          filename: 'FalseNow-Desktop-08-Floating-Isle-Diorama.png'
        },
        {
          id: 'wp-desktop-09',
          title: 'Snowfall Lamplight',
          resolution: '1344×756 · 16:9 PNG',
          url: 'downloads/desktop/FalseNow-Desktop-09-Snowfall-Lamplight.png',
          filename: 'FalseNow-Desktop-09-Snowfall-Lamplight.png'
        },
        {
          id: 'wp-desktop-10',
          title: 'Rain-Slick Alleyway',
          resolution: '1344×756 · 16:9 PNG',
          url: 'downloads/desktop/FalseNow-Desktop-10-Rain-Slick-Alleyway.png',
          filename: 'FalseNow-Desktop-10-Rain-Slick-Alleyway.png'
        },
        {
          id: 'wp-desktop-11',
          title: 'Low-Angle Azure Sky',
          resolution: '1344×756 · 16:9 PNG',
          url: 'downloads/desktop/FalseNow-Desktop-11-Low-Angle-Azure-Sky.png',
          filename: 'FalseNow-Desktop-11-Low-Angle-Azure-Sky.png'
        },
        {
          id: 'wp-desktop-12',
          title: 'Rain-Streaked Coupe',
          resolution: '1344×756 · 16:9 PNG',
          url: 'downloads/desktop/FalseNow-Desktop-12-Rain-Streaked-Coupe.png',
          filename: 'FalseNow-Desktop-12-Rain-Streaked-Coupe.png'
        },
        {
          id: 'wp-desktop-13',
          title: 'Venetian Blinds Chiaroscuro',
          resolution: '1344×756 · 16:9 PNG',
          url: 'downloads/desktop/FalseNow-Desktop-13-Venetian-Blinds-Chiaroscuro.png',
          filename: 'FalseNow-Desktop-13-Venetian-Blinds-Chiaroscuro.png'
        },
        {
          id: 'wp-desktop-14',
          title: 'OLED Horizon Profiles',
          resolution: '1344×756 · 16:9 PNG',
          url: 'downloads/desktop/FalseNow-Desktop-14-OLED-Horizon-Profiles.png',
          filename: 'FalseNow-Desktop-14-OLED-Horizon-Profiles.png'
        },
        {
          id: 'wp-desktop-15',
          title: 'Future Citadel Papercraft',
          resolution: '1344×756 · 16:9 PNG',
          url: 'downloads/desktop/FalseNow-Desktop-15-Future-Citadel-Papercraft.png',
          filename: 'FalseNow-Desktop-15-Future-Citadel-Papercraft.png'
        },
        {
          id: 'wp-desktop-16',
          title: 'Ancient Stone Cloister',
          resolution: '1344×756 · 16:9 PNG',
          url: 'downloads/desktop/FalseNow-Desktop-16-Ancient-Stone-Cloister.png',
          filename: 'FalseNow-Desktop-16-Ancient-Stone-Cloister.png'
        },
        {
          id: 'wp-desktop-17',
          title: 'Cyber Superbike Night',
          resolution: '1344×756 · 16:9 PNG',
          url: 'downloads/desktop/FalseNow-Desktop-17-Cyber-Superbike-Night.png',
          filename: 'FalseNow-Desktop-17-Cyber-Superbike-Night.png'
        },
        {
          id: 'wp-desktop-18',
          title: 'OLED Red Thread of Fate',
          resolution: '1344×756 · 16:9 PNG',
          url: 'downloads/desktop/FalseNow-Desktop-18-OLED-Red-Thread.png',
          filename: 'FalseNow-Desktop-18-OLED-Red-Thread.png'
        },
        {
          id: 'wp-desktop-19',
          title: 'Prismatic Light Leak',
          resolution: '1344×756 · 16:9 PNG',
          url: 'downloads/desktop/FalseNow-Desktop-19-Prismatic-Light-Leak.png',
          filename: 'FalseNow-Desktop-19-Prismatic-Light-Leak.png'
        },
        {
          id: 'wp-desktop-20',
          title: 'Limestone Atelier',
          resolution: '1344×756 · 16:9 PNG',
          url: 'downloads/desktop/FalseNow-Desktop-20-Limestone-Atelier.png',
          filename: 'FalseNow-Desktop-20-Limestone-Atelier.png'
        }
      ]
    },
    supportNote: {
      title: 'Support @FalseNow Directly',
      description:
        'Everything in The Vault is completely free. The best way to support new episodes every 6 days is subscribing on YouTube or partnering with the studio.',
      subscribeLabel: 'Subscribe on YouTube (@FalseNow)',
      partnerLabel: 'Sponsor an Episode'
    }
  },

  // --------------------------------------------------------------------------
  // 6. STUDIO STACK (Real Reading List & Tools Behind @FalseNow)
  // --------------------------------------------------------------------------
  studioStack: [
    {
      category: 'Theoretical Physics Reading',
      name: 'The Emperor’s New Mind — Roger Penrose',
      why: 'Explores the Andromeda Paradox and non-computable consciousness referenced in EP. 01.',
      cta: 'Read About Book',
      url: 'https://en.wikipedia.org/wiki/The_Emperor%27s_New_Mind'
    },
    {
      category: 'Theoretical Physics Reading',
      name: 'Flatland — Edwin A. Abbott',
      why: 'The classic 1884 dimensional thought experiment behind EP. 08’s 4D cross-sections.',
      cta: 'Read About Book',
      url: 'https://en.wikipedia.org/wiki/Flatland'
    },
    {
      category: 'Theoretical Physics Reading',
      name: 'The Silurian Hypothesis — Schmidt & Frank (2018)',
      why: 'Peer-reviewed International Journal of Astrobiology paper behind EP. 06.',
      cta: 'Read Paper Summary',
      url: 'https://en.wikipedia.org/wiki/Silurian_hypothesis'
    },
    {
      category: 'Audio & Narration',
      name: 'Shure SM7dB Dynamic Vocal Microphone',
      why: 'Clean, room-rejecting dynamic vocal capture for narrative sci-fi dialogue.',
      cta: 'Official Specs',
      url: 'https://www.shure.com/en-US/products/microphones/sm7db'
    },
    {
      category: 'Color Grading & Post',
      name: 'DaVinci Resolve Studio',
      why: 'Used for OLED contrast grading, halation, and cinema sound mixing.',
      cta: 'Official Site',
      url: 'https://www.blackmagicdesign.com/products/davinciresolve'
    },
    {
      category: '3D Cosmology Previz',
      name: 'Blender Open Source 3D Suite',
      why: 'Open-source 3D toolset for spatial geometry, planetary horizons, and camera blocking.',
      cta: 'Official Site',
      url: 'https://www.blender.org/'
    }
  ],

  // --------------------------------------------------------------------------
  // 7. PARTNERS & SPONSORSHIP MEDIA KIT (Zero ads on this page)
  // --------------------------------------------------------------------------
  partners: {
    metrics: [
      { key: 'totalViews', label: 'Total Channel Views', value: '439K+' },
      { key: 'breakoutViews', label: 'Breakout Episode Views', value: '248K+' },
      { key: 'subscribers', label: 'Channel Subscribers', value: '1.49K+' },
      { key: 'cadence', label: 'Release Velocity', value: 'Every 6 Days' }
    ],
    audienceProfile: [
      'Scientifically curious creators, software engineers, physics enthusiasts, and sci-fi film fans.',
      'High-intent viewers watching 2–7 minute narrative dialogues exploring real peer-reviewed theories.',
      'Ideal brand fit: developer tools, AI platforms, cloud hosting, privacy/VPN, STEM education, hardware, and publishing.'
    ],
    packages: [
      {
        tier: 'TIER 01',
        name: 'Site & Dispatch Feature',
        featured: false,
        summary: 'Brand placement across our website dossiers and episode notification dispatches.',
        deliverables: [
          'Sponsor mention inside the @FalseNow email dispatch',
          'Dedicated companion mention inside Episode Research Dossiers',
          'Direct UTM link tracking'
        ]
      },
      {
        tier: 'TIER 02 · RECOMMENDED',
        name: 'Mid-Roll Episode Integration',
        featured: true,
        summary: '45–60 second bespoke integration woven cleanly into a @FalseNow YouTube episode.',
        deliverables: [
          'Custom-scripted integration matched to the episode’s tone',
          'Pinned top comment + primary description link on YouTube',
          'Companion feature inside the episode’s dossier page'
        ]
      },
      {
        tier: 'TIER 03',
        name: 'Dedicated Episode Partner',
        featured: false,
        summary: 'Full episode co-presentation for flagship AI, tech, or science launches.',
        deliverables: [
          'Title-card “Presented by” placement + conceptual tie-in',
          'YouTube integration + pinned comment + site feature',
          'Category exclusivity across the episode’s release cycle'
        ]
      }
    ],
    askAnything: {
      kicker: 'Open Studio Inbox',
      title: 'Ask Anything — Message @FalseNow Directly',
      description:
        'Not looking for a sponsorship package? Ask a physics question, suggest an episode topic for Octavian & Vera, pitch a collaboration, or just tell me what you think.',
      ctaLabel: 'Open Ask Anything Form',
      topics: [
        'Physics or Episode Question',
        'Suggest an Episode Topic',
        'Creator Collaboration',
        'Feedback or General Note'
      ]
    }
  },

  // --------------------------------------------------------------------------
  // 8. TRUST, DISCLOSURE & LEGAL SUITE (AdSense Compliance)
  // --------------------------------------------------------------------------
  policies: {
    effectiveDate: 'December 31, 2026',
    aiAndAffiliateDisclosure:
      'Creative Disclosure: Visuals and characters on @FalseNow (including Octavian and Vera) are original AI-assisted cinematic creations crafted to bring peer-reviewed scientific theories and philosophical paradoxes to life.',
    about: {
      title: 'About @FalseNow',
      paragraphs: [
        'Launched in December 2026, @FalseNow is an independent sci-fi and theoretical physics storytelling studio dedicated to exploring cosmology, higher-dimensional geometry, deep time, and consciousness.',
        'Rather than relying on dry textbook lectures or recycled stock footage, every episode stages a grounded, cinematic dialogue between Octavian—a curious human sceptic—and Vera—an enigmatic visitor from beyond our world.',
        'To date, @FalseNow has generated over 439,000 views across eight original episodes, led by its flagship Silurian Hypothesis breakdown (“Humans Weren’t the First Civilization on Earth”). New episodes premiere every 6 days on YouTube.'
      ]
    },
    privacy: {
      title: 'Privacy Policy',
      paragraphs: [
        'FalseNow (@FalseNow) respects your privacy. We collect only the information you voluntarily submit through our dossier signup, premiere alert, Ask Anything, contact, or sponsorship forms.',
        'Form submissions are sent directly to sahilsahilimtiyaz@gmail.com (via our configured delivery endpoint or your chosen email client) solely to deliver requested resources or reply to your message. We never sell or rent personal data.',
        'Clicking a YouTube Facade player loads YouTube’s official embed iframe, which is subject to Google/YouTube’s privacy and cookie policies. If Google AdSense is enabled in Research Dossiers, standard advertising cookies may apply.',
        'For privacy inquiries or data removal requests, email sahilsahilimtiyaz@gmail.com.'
      ]
    },
    terms: {
      title: 'Terms of Service',
      paragraphs: [
        'All original scripts, lore dossiers, character depictions (Octavian and Vera), visual compositions, and brand assets published on this website are the intellectual property of FalseNow (@FalseNow).',
        'Scientific discussions reference published theoretical physics literature for educational and entertainment purposes. Free wallpapers and PDF dossiers in The Vault are provided for personal, non-commercial use.',
        'We reserve the right to update episode schedules and site policies at any time.'
      ]
    },
    cookies: {
      title: 'Cookie Policy',
      paragraphs: [
        'This website prioritizes zero-bloat performance and does not run invasive analytics or tracking cookies by default.',
        'Clicking a YouTube Facade player loads YouTube’s official embed iframe, which operates under Google/YouTube’s cookie policy. When Google AdSense is active within Research Dossier articles, third-party advertising cookies may be used in accordance with regional consent requirements.'
      ]
    }
  }
};

