export type CraftKind =
  | 'satellite'
  | 'probe'
  | 'capsule'
  | 'lander'
  | 'solar-probe';
export interface MissionJourney {
  discoveryTitle: string;
  discoveryText: string;
  eventLabel: string;
  craft: CraftKind;
  seconds: number;
  source: string;
  routeSource?: string;
}

// Discovery narratives are separate from validated trajectory coverage.
// Historical state-vector windows and quality live in scripts/ephemeris-missions.json.
export const journeys = {
  sputnik: {
    discoveryTitle: 'A signal from orbit.',
    discoveryText:
      'A radio operator listening from home can hear a new sound overhead. The first artificial satellite is circling Earth.',
    eventLabel: 'FIRST SATELLITE',
    craft: 'satellite',
    seconds: 19,
    source:
      'https://www.nasa.gov/history/65-years-ago-sputnik-ushers-in-the-space-age/',
  },
  luna: {
    discoveryTitle: 'The other face of the Moon.',
    discoveryText:
      'The first photographs come back streaked with noise. Even so, they show far fewer dark volcanic plains than we see from Earth.',
    eventLabel: 'FIRST FAR-SIDE PHOTOGRAPHS',
    craft: 'probe',
    seconds: 22,
    source:
      'https://www.nasa.gov/history/60-years-ago-luna-2-makes-impact-in-moon-race/',
  },
  mariner2: {
    discoveryTitle: 'Heat behind the clouds.',
    discoveryText:
      'Microwaves escape through the clouds. Mariner 2 reads a brightness temperature of 216 °C even on the night side of Venus.',
    eventLabel: 'FIRST PLANETARY SCIENCE FLYBY',
    craft: 'probe',
    seconds: 25,
    source: 'https://science.nasa.gov/mission/mariner-2/',
  },
  mariner4: {
    discoveryTitle: 'A strip of craters.',
    discoveryText:
      'Mariner 4 sends back 21 complete frames and part of a 22nd. They cover one narrow strip of Mars, pitted with impact craters.',
    eventLabel: 'FIRST CLOSE IMAGES OF MARS',
    craft: 'probe',
    seconds: 25,
    source: 'https://science.nasa.gov/mission/mariner-4/',
  },
  apollo: {
    discoveryTitle: 'The Eagle has landed.',
    discoveryText:
      'Armstrong and Aldrin step onto the Sea of Tranquility. They will bring rocks and soil back to laboratories on Earth.',
    eventLabel: 'FIRST CREWED LUNAR LANDING',
    craft: 'capsule',
    seconds: 25,
    source: 'https://www.nasa.gov/mission/apollo-11/',
  },
  belt: {
    discoveryTitle: 'A passage to the giants.',
    discoveryText:
      'Pioneer 10 crosses 435 million kilometers of the belt and encounters fewer impacts than expected. Ahead lies Jupiter.',
    eventLabel: 'FIRST ASTEROID-BELT CROSSING',
    craft: 'probe',
    seconds: 25,
    source: 'https://science.nasa.gov/mission/pioneer-10/',
  },
  pioneer10: {
    discoveryTitle: 'A signal scrambled.',
    discoveryText:
      'Jupiter’s radiation triggers false commands aboard Pioneer 10. Its instruments also detect plasma trapped in the giant’s magnetic field.',
    eventLabel: 'FIRST JUPITER ENCOUNTER',
    craft: 'probe',
    seconds: 26,
    source: 'https://science.nasa.gov/mission/pioneer-10/',
  },
  mariner10: {
    discoveryTitle: 'A magnetic field at Mercury.',
    discoveryText:
      'The pictures show a world scarred by impacts. The magnetometers pick up something the cameras cannot see. Mercury has a weak magnetic field.',
    eventLabel: 'FIRST MERCURY ENCOUNTER',
    craft: 'probe',
    seconds: 24,
    source: 'https://science.nasa.gov/mission/mariner-10/',
  },
  pioneer11: {
    discoveryTitle: 'Another ring comes to light.',
    discoveryText:
      'Beyond the outer edge of the broad A ring, Pioneer 11 detects a narrow strand. The F ring is too fine to resolve in this view.',
    eventLabel: 'FIRST SATURN ENCOUNTER',
    craft: 'probe',
    seconds: 27,
    source: 'https://science.nasa.gov/mission/pioneer-11/',
  },
  uranus: {
    discoveryTitle: 'Ten new moons. Two new rings.',
    discoveryText:
      'Follow the tilt of the rings. The small moons orbit in much the same plane. Voyager 2 finds ten more moons and two more rings here.',
    eventLabel: 'URANUS FLYBY',
    craft: 'probe',
    seconds: 27,
    source: 'https://science.nasa.gov/mission/voyager/voyager-2/',
  },
  neptune: {
    discoveryTitle: 'A storm in the deep blue.',
    discoveryText:
      'White clouds curl around the Great Dark Spot. Even here, so far from sunlight, Voyager 2 finds winds reaching 1,100 kilometers an hour.',
    eventLabel: 'NEPTUNE FLYBY',
    craft: 'probe',
    seconds: 27,
    source: 'https://science.nasa.gov/mission/voyager/voyager-2/',
  },
  cassini: {
    discoveryTitle: 'Saturn’s first orbiter.',
    discoveryText:
      'Cassini will circle Saturn 294 times. That gives the team 127 chances to study Titan up close, and a way to send a probe through its haze.',
    eventLabel: 'SATURN ORBIT INSERTION',
    craft: 'probe',
    seconds: 27,
    source: 'https://science.nasa.gov/mission/cassini/quick-facts/',
  },
  huygens: {
    discoveryTitle: 'Pebbles made of ice.',
    discoveryText:
      'Huygens descends past branching channels and lands among rounded pebbles of water ice. Liquid has flowed across this cold ground.',
    eventLabel: 'TITAN LANDING',
    craft: 'lander',
    seconds: 24,
    source:
      'https://www.esa.int/Science_Exploration/Space_Science/Results_from_Mars_Express_and_Huygens/Highlights_of_ESA_s_Huygens_mission',
  },
  philae: {
    discoveryTitle: 'Three touchdowns on a comet.',
    discoveryText:
      'The landing gear registers contact. Then Philae lifts off again. Two rebounds carry it away from the first site before it finally settles.',
    eventLabel: 'FIRST COMET LANDING',
    craft: 'lander',
    seconds: 23,
    source:
      'https://www.esa.int/Science_Exploration/Space_Science/Rosetta/Three_touchdowns_for_Rosetta_s_lander',
    routeSource:
      'https://blogs.esa.int/rosetta/2014/11/12/rosetta-and-philae-separation-confirmed/',
  },
  horizons: {
    discoveryTitle: 'Mountains and plains of ice.',
    discoveryText:
      'The bright heart resolves into a plain of frozen nitrogen bordered by mountains of water ice. Some hills may float like icebergs.',
    eventLabel: 'FIRST PLUTO FLYBY',
    craft: 'probe',
    seconds: 29,
    source:
      'https://science.nasa.gov/photojournal/plutos-mysterious-floating-hills/',
    routeSource: 'https://science.nasa.gov/mission/new-horizons/',
  },
  parker: {
    discoveryTitle: 'Inside the Sun’s atmosphere.',
    discoveryText:
      'In 1957 we listened to a signal from Earth orbit. Now Parker sends back measurements from inside the Sun’s atmosphere, where its magnetic field still governs the flow of particles.',
    eventLabel: 'FIRST CORONA CROSSING',
    craft: 'solar-probe',
    seconds: 27,
    source:
      'https://www.nasa.gov/solar-system/nasa-enters-the-solar-atmosphere-for-the-first-time-bringing-new-discoveries/',
    routeSource:
      'https://science.nasa.gov/blogs/parker-solar-probe/2021/02/19/parker-solar-probe-primed-for-fourth-venus-flyby/',
  },
} satisfies Record<string, MissionJourney>;

// The final discovery has already received its own camera interlude.
export const DISCOVERY_DWELL_SECONDS = 2.5;
// An inter-chapter handoff only needs a dispatch beat. The final chapter keeps
// its longer closing hold, and discovery reading time lives inside each shot.
export const CHAPTER_HANDOFF_SECONDS = 0.05;
