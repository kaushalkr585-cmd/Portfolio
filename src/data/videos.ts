export const ironManVideos = [
  { id: 'qaeHKoq_CLM', title: 'Iron Man | Best Suit Ups' },
  { id: 'oDUa1Bw-hok', title: 'Infinity War | Nanotech Suit Up' },
  { id: 'f_h95mEd4TI', title: 'Iron Man 3 | Official Trailer' },
  { id: 'XqzPe--I9OE', title: 'Iron Man 2 | Monaco Grand Prix vs. Whiplash' },
  { id: 'Fg-FXVnp5KY', title: 'Iron Man 3 | Tony and Rhodey’s Rescue' },
  { id: '-hQqdCWQ0IM', title: 'Age of Ultron | Hulkbuster' },
  { id: '5fUQkLdJ2kE', title: 'Iron Man 2 | IMAX Trailer' },
  { id: 'dDMBa2eU68U', title: 'Iron Man 3 | Tony Challenges the Mandarin' },
  { id: 'YLorLVa95Xo', title: 'Iron Man 3 | Second Trailer' },
  { id: '-bx4O7Ub1GY', title: 'Iron Man | 15 Years Later with Jon Favreau and Kevin Feige' },
];

// The first three uploads credit CC0 music. The classical uploads credit public-domain recordings.
export const musicVideos = [
  { id: 'unNu26Q3NSk', title: 'Alex McCulloch | 80s Synth Wave' },
  { id: 'PNRAzZNCLOU', title: 'Holizna | Lazy Summer Lofi' },
  { id: 'gbWZDDDHIBw', title: 'Holizna | Chills' },
  { id: 'SibeBRVJAp8', title: 'Beethoven | Moonlight Sonata' },
  { id: 'tQQs4X9JL7g', title: 'Chopin | Minute Waltz' },
  { id: 'cVdo1RTxx-U', title: 'Bach | Cello Suite No. 1' },
  { id: '0ncenUPDeAQ', title: 'Debussy | Clair de Lune' },
];

export const playlists = { 'Iron Man': ironManVideos, 'Music Videos': musicVideos };
export type VideoPlaylist = keyof typeof playlists;
