import type { journeys } from './mission-journeys';

export interface ArchiveRecord {
  title: string;
  date: string;
  caption: string;
  credit: string;
  source: string;
  image?: { src: string; alt: string };
}

// Dates describe the record itself. The simulation clock belongs to the flight.
const records: Partial<Record<keyof typeof journeys, ArchiveRecord>> = {
  sputnik: {
    title: 'A model of Sputnik 1',
    date: 'Model photograph · date unknown',
    caption:
      'Four long antennas trail behind the polished sphere. This photograph shows a model on display, with the satellite assembled as it would have appeared in orbit.',
    credit: 'NASA History',
    source:
      'https://www.nasa.gov/history/65-years-ago-sputnik-ushers-in-the-space-age/',
    image: {
      src: '/archive/sputnik.webp',
      alt: 'A model of the spherical satellite suspended indoors, with long antennas extending to the left.',
    },
  },
  luna: {
    title: 'The first far-side photographs',
    date: '7 October 1959',
    caption:
      'Look through the bands of noise for a pale disk with just a few dark patches. The familiar face of the Moon has much larger expanses of dark volcanic plains. The original photograph appears beside a model of Luna 3 in the mission history.',
    credit: 'Memorial Museum of Astronautics, RKK Energiya',
    source:
      'https://www.nasa.gov/history/60-years-ago-luna-2-makes-impact-in-moon-race/',
  },
  mariner4: {
    title: 'Mars, colored by hand',
    date: 'Image data · July 1965',
    caption:
      'Each number on these paper strips encodes brightness. The team colored in the values by hand, revealing the curved edge of Mars. The colors belong to the drawing.',
    credit: 'NASA/JPL-Caltech/Dan Goods · PIA14033',
    source: 'https://images.nasa.gov/details/PIA14033',
    image: {
      src: '/archive/mariner4.webp',
      alt: 'Rows of hand-colored numbers form a pale band above a curved rust-colored horizon.',
    },
  },
  apollo: {
    title: 'On the Sea of Tranquility',
    date: '20 July 1969 · mission archive date',
    caption:
      'Neil Armstrong photographed Buzz Aldrin near the lunar module Eagle. Look for Armstrong and the lander reflected in Aldrin’s visor.',
    credit: 'NASA/Neil Armstrong · AS11-40-5903',
    source: 'https://images.nasa.gov/details/as11-40-5903',
    image: {
      src: '/archive/apollo.webp',
      alt: 'Buzz Aldrin in a white spacesuit casts a long shadow across dusty bootprints.',
    },
  },
  pioneer11: {
    title: 'The F ring seen by Cassini',
    date: 'Later observation · 10 May 2008',
    caption:
      'Nearly three decades after Pioneer 11’s discovery, Cassini photographed the sunlit F ring from below the ring plane. Faint strands spiral around the brilliant central strand.',
    credit: 'NASA/JPL/Space Science Institute · PIA09919',
    source: 'https://science.nasa.gov/photojournal/f-ring-close-up/',
    image: {
      src: '/archive/pioneer11.webp',
      alt: 'A narrow white diagonal line flanked on both sides by fainter, nearly parallel strands.',
    },
  },
  neptune: {
    title: 'The Great Dark Spot',
    date: 'August 1989 · 45 hours before closest approach',
    caption:
      'From 2.8 million kilometers away, Voyager 2 resolved wisps of white cloud curling along the edge of a storm. The spiral suggests a counterclockwise rotation.',
    credit: 'NASA/JPL · PIA00052',
    source: 'https://images.nasa.gov/details/PIA00052',
    image: {
      src: '/archive/neptune.webp',
      alt: 'Feathery white clouds curl around the dark blue oval of a storm on Neptune.',
    },
  },
  huygens: {
    title: 'The surface of Titan',
    date: '14 January 2005 · published 15 January',
    caption:
      'The two rounded objects below the middle of the frame measure about 15 cm across on the left and 4 cm in the center. The imaging team used reflected light spectra to estimate the colors. The white border has been cropped.',
    credit: 'NASA/JPL/ESA/University of Arizona · PIA07232',
    source:
      'https://science.nasa.gov/photojournal/first-color-view-of-titans-surface/',
    image: {
      src: '/archive/huygens.webp',
      alt: 'Rounded pebbles on an orange plain fade into the haze at Titan’s horizon.',
    },
  },
  philae: {
    title: 'A cliff beside Philae',
    date: 'After landing · November 2014',
    caption:
      'After its final bounce, the lander photographed a wall of rock at its resting place. Open the original view of Perihelion Cliff to compare the craggy surface with the illustrated nucleus.',
    credit: '© ESA/Rosetta/Philae/CIVA · PIA19095',
    source: 'https://images.nasa.gov/details/PIA19095',
  },
  horizons: {
    title: 'Looking back at Pluto',
    date: '14 July 2015 · 15 minutes after closest approach',
    caption:
      'New Horizons turned back toward the Sun. Low light picked out ridges in the ice, a smooth plain and more than a dozen layers of haze above the horizon.',
    credit:
      'NASA/Johns Hopkins University Applied Physics Laboratory/Southwest Research Institute · PIA19948',
    source:
      'https://science.nasa.gov/photojournal/plutos-majestic-mountains-frozen-plains-and-foggy-hazes/',
    image: {
      src: '/archive/horizons.webp',
      alt: 'A pale backlit arc above mountains and a smooth plain at the edge of Pluto.',
    },
  },
};

export function archiveFor(id: string): ArchiveRecord | undefined {
  return Object.hasOwn(records, id)
    ? records[id as keyof typeof records]
    : undefined;
}
