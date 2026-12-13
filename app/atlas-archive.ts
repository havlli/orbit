import type { BodyId } from './solar-data';
import type { ArchiveRecord } from './mission-archive';

// These are individual views, unsuitable for wrapping around an ellipsoid.
const flyby = 'Voyager 2 · 24 January 1986';
export const atlasArchive: Partial<Record<BodyId, ArchiveRecord>> = {
  deimos: {
    title: 'Two views of Deimos',
    date: 'Mars Reconnaissance Orbiter · 21 February 2009',
    caption:
      'A layer of broken rock softens the surface of Deimos. These enhanced colors combine near-infrared, red and blue-green exposures. The scale bar spans two kilometers.',
    credit: 'NASA/JPL-Caltech/University of Arizona · PIA11826',
    source:
      'https://science.nasa.gov/photojournal/martian-moon-deimos-in-high-resolution/',
    image: {
      src: '/archive/deimos.webp',
      alt: 'Two enhanced-color views of a small, irregular moon with pale patches around craters.',
    },
  },
  miranda: {
    title: 'Miranda’s south pole',
    date: flyby,
    caption:
      'Nine frames form this polar mosaic. The central ridges and grooves are sharpest because Voyager was closest then. More distant views fill in the edges.',
    credit: 'NASA/JPL/USGS · PIA01490',
    source:
      'https://science.nasa.gov/photojournal/south-polar-view-of-miranda/',
    image: {
      src: '/archive/miranda.webp',
      alt: 'A chevron of bright grooves and broad, banded regions interrupt the cratered surface of Miranda.',
    },
  },
  ariel: {
    title: 'Valleys on Ariel',
    date: flyby,
    caption:
      'Follow the grooves across the illuminated face. The craters and intersecting valleys preserve signs of different processes that shaped Ariel.',
    credit: 'NASA/JPL · PIA00037',
    source: 'https://images.nasa.gov/details/PIA00037',
    image: {
      src: '/archive/ariel.webp',
      alt: 'Long valleys cross a partially lit, cratered region on Ariel.',
    },
  },
  umbriel: {
    title: 'The craters of Umbriel',
    date: flyby,
    caption:
      'Sunlight reaches the southern hemisphere in this view. The low light near the boundary with night picks out crater rims on the darkest of the five major moons.',
    credit: 'NASA/JPL · PIA00040',
    source: 'https://images.nasa.gov/details/PIA00040',
    image: {
      src: '/archive/umbriel.webp',
      alt: 'Craters cover a dark gray half-disk with one bright patch near the upper edge.',
    },
  },
  titania: {
    title: 'Fault valleys on Titania',
    date: flyby,
    caption:
      'The slanting light reveals a chain of deep fault valleys among craters of many sizes. This was Voyager’s sharpest view of Uranus’s largest moon.',
    credit: 'NASA/JPL · PIA00039',
    source: 'https://images.nasa.gov/details/PIA00039',
    image: {
      src: '/archive/titania.webp',
      alt: 'A long jagged valley cuts across the cratered day side of Titania near the shadow line.',
    },
  },
  oberon: {
    title: 'Bright rays on Oberon',
    date: flyby,
    caption:
      'Look for pale rays spreading out from the larger impact craters. The portrait captures one sunlit face of this icy moon.',
    credit: 'NASA/JPL · PIA00034',
    source: 'https://images.nasa.gov/details/PIA00034',
    image: {
      src: '/archive/oberon.webp',
      alt: 'Bright streaks extend from impact craters across the pink-gray disk of Oberon.',
    },
  },
};
