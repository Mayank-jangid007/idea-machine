// Per-title cover images.
//
// Every generated title gets an `image` URL from a small local pool in
// public/images. The match is keyword-based: the title text is scored
// against each pool entry's keyword list and the best-scoring image wins.
// If nothing matches, images rotate by position so a result set still
// feels varied. To use different artwork, either replace the files in
// public/images (keep the names) or edit the URLs / keywords below —
// the URL travels with the title in the API response, so the UI never
// hard-codes it.

const POOL = [
  {
    url: '/images/monsoon-goodbye.jpg',
    keywords: [
      'rain', 'monsoon', 'baarish', 'barsaat', 'barish', 'goodbye', 'alvida',
      'judai', 'judaai', 'sea', 'marine', 'beach', 'umbrella', 'wet',
      'bheegi', 'bheega', 'saawan', 'sawan',
    ],
  },
  {
    url: '/images/taxi-to-nowhere.jpg',
    keywords: [
      'taxi', 'car', 'road', 'drive', 'driving', 'journey', 'trip',
      'safar', 'raasta', 'rasta', 'highway', 'ride', 'nowhere', 'travel',
      'musafir', 'chalo', 'nikal',
    ],
  },
  {
    url: '/images/last-local.jpg',
    keywords: [
      'train', 'local', 'platform', 'station', 'railway', 'metro',
      'night', 'midnight', 'raat', 'last', 'empty', 'khaali', 'khali',
      'akela', 'akeli', 'alone',
    ],
  },
];

export function imageForTitle(title, index = 0) {
  const text = ` ${String(title).toLowerCase()} `;
  let best = null;
  let bestScore = 0;
  for (const entry of POOL) {
    let score = 0;
    for (const kw of entry.keywords) {
      if (text.includes(kw)) score += 1;
    }
    if (score > bestScore) {
      bestScore = score;
      best = entry;
    }
  }
  if (best) return best.url;
  return POOL[index % POOL.length].url;
}

// Turn an array of title strings into [{ text, image }] objects.
export function attachImages(titles) {
  return titles.map((t, i) => {
    const text = typeof t === 'string' ? t : String(t?.text ?? t);
    return { text, image: imageForTitle(text, i) };
  });
}
