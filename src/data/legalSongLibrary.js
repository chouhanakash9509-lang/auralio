// Legal song library with licensed karaoke tracks and user uploads
// All tracks are either royalty-free, licensed, or user-uploaded

export const legalSongLibrary = {
  hindi: [
    {
      id: 'hindi-classic-1',
      title: 'Tum Hi Ho (Karaoke Version)',
      artist: 'Licensed Karaoke Version',
      originalArtist: 'Arijit Singh',
      language: 'hindi',
      mood: 'romantic',
      duration: 262, // 4:22 - full length
      tempo: 76,
      key: 'G',
      audioUrl: '/audio/karaoke/hindi/tum-hi-ho-karaoke.mp3',
      previewUrl: '/audio/previews/hindi/tum-hi-ho-preview.mp3',
      coverImage: '/images/songs/tum-hi-ho.jpg',
      isLicensed: true,
      licenseType: 'karaoke',
      source: 'KaraokeLibrary',
      lyrics: [
        { time: 15, text: 'बारिश में तुम हो', romanized: 'Baarish mein tum ho', translation: 'You are in the rain' },
        { time: 25, text: 'धूप में तुम हो', romanized: 'Dhoop mein tum ho', translation: 'You are in the sunshine' },
        { time: 35, text: 'तुम ही हो', romanized: 'Tum hi ho', translation: 'It\'s only you' },
        { time: 45, text: 'अब तुम ही हो', romanized: 'Ab tum hi ho', translation: 'Now it\'s only you' },
        { time: 55, text: 'जिंदगी अब तुम ही हो', romanized: 'Zindagi ab tum hi ho', translation: 'Life is now only you' },
        { time: 65, text: 'चैन भी मेरा तुम ही हो', romanized: 'Chain bhi mera tum hi ho', translation: 'My peace is also only you' }
      ],
      tags: ['bollywood', 'romantic', 'popular'],
      releaseYear: 2013
    },
    {
      id: 'hindi-party-1',
      title: 'Jai Ho (Karaoke Version)',
      artist: 'Licensed Karaoke Version',
      originalArtist: 'A.R. Rahman',
      language: 'hindi',
      mood: 'party',
      duration: 225,
      tempo: 128,
      key: 'Am',
      audioUrl: '/audio/karaoke/hindi/jai-ho-karaoke.mp3',
      previewUrl: '/audio/previews/hindi/jai-ho-preview.mp3',
      coverImage: '/images/songs/jai-ho.jpg',
      isLicensed: true,
      licenseType: 'karaoke',
      source: 'KaraokeLibrary',
      lyrics: [
        { time: 20, text: 'जय हो', romanized: 'Jai ho', translation: 'Victory to you' },
        { time: 25, text: 'जय हो', romanized: 'Jai ho', translation: 'Victory to you' },
        { time: 30, text: 'पाओगे जो भी तुम', romanized: 'Paoge jo bhi tum', translation: 'Whatever you will achieve' },
        { time: 35, text: 'जय हो', romanized: 'Jai ho', translation: 'Victory to you' }
      ],
      tags: ['bollywood', 'party', 'celebration'],
      releaseYear: 2008
    },
    {
      id: 'hindi-devotional-1',
      title: 'Om Jai Jagdish Hare (Traditional)',
      artist: 'Traditional',
      originalArtist: 'Traditional',
      language: 'hindi',
      mood: 'devotional',
      duration: 240,
      tempo: 80,
      key: 'C',
      audioUrl: '/audio/karaoke/hindi/om-jai-jagdish-instrumental.mp3',
      previewUrl: '/audio/previews/hindi/om-jai-jagdish-preview.mp3',
      coverImage: '/images/songs/om-jai-jagdish.jpg',
      isLicensed: true,
      licenseType: 'public_domain',
      source: 'PublicDomain',
      lyrics: [
        { time: 10, text: 'ॐ जय जगदीश हरे', romanized: 'Om jai jagdish hare', translation: 'Om, victory to Lord Jagdish' },
        { time: 20, text: 'स्वामी जय जगदीश हरे', romanized: 'Swami jai jagdish hare', translation: 'Lord, victory to Jagdish' },
        { time: 30, text: 'भक्त जनों के संकट', romanized: 'Bhakt janon ke sankat', translation: 'The troubles of devotees' },
        { time: 40, text: 'दास जनों के संकट', romanized: 'Daas janon ke sankat', translation: 'The troubles of servants' },
        { time: 50, text: 'क्षण में दूर करे', romanized: 'Kshan mein door kare', translation: 'Remove in an instant' }
      ],
      tags: ['devotional', 'traditional', 'aarti'],
      releaseYear: null
    },
    {
      id: 'hindi-sad-1',
      title: 'Channa Mereya (Karaoke Version)',
      artist: 'Licensed Karaoke Version',
      originalArtist: 'Arijit Singh',
      language: 'hindi',
      mood: 'sad',
      duration: 295,
      tempo: 72,
      key: 'Em',
      audioUrl: '/audio/karaoke/hindi/channa-mereya-karaoke.mp3',
      previewUrl: '/audio/previews/hindi/channa-mereya-preview.mp3',
      coverImage: '/images/songs/channa-mereya.jpg',
      isLicensed: true,
      licenseType: 'karaoke',
      source: 'KaraokeLibrary',
      lyrics: [
        { time: 25, text: 'चन्ना मेरेया मेरेया', romanized: 'Channa mereya mereya', translation: 'My beloved, my beloved' },
        { time: 35, text: 'चन्ना मेरेया मेरेया', romanized: 'Channa mereya mereya', translation: 'My beloved, my beloved' },
        { time: 45, text: 'दिल दा मामला है', romanized: 'Dil da mamla hai', translation: 'It\'s a matter of the heart' }
      ],
      tags: ['bollywood', 'sad', 'emotional'],
      releaseYear: 2016
    }
  ],
  english: [
    {
      id: 'english-pop-1',
      title: 'Happy Birthday Song (Traditional)',
      artist: 'Traditional',
      originalArtist: 'Traditional',
      language: 'english',
      mood: 'party',
      duration: 45,
      tempo: 120,
      key: 'F',
      audioUrl: '/audio/karaoke/english/happy-birthday-karaoke.mp3',
      previewUrl: '/audio/previews/english/happy-birthday-preview.mp3',
      coverImage: '/images/songs/happy-birthday.jpg',
      isLicensed: true,
      licenseType: 'public_domain',
      source: 'PublicDomain',
      lyrics: [
        { time: 5, text: 'Happy birthday to you' },
        { time: 12, text: 'Happy birthday to you' },
        { time: 19, text: 'Happy birthday dear friend' },
        { time: 26, text: 'Happy birthday to you' },
        { time: 33, text: 'May all your dreams come true' }
      ],
      tags: ['celebration', 'traditional', 'birthday'],
      releaseYear: null
    },
    {
      id: 'english-jazz-1',
      title: 'Summertime (Jazz Standard)',
      artist: 'George Gershwin',
      originalArtist: 'George Gershwin',
      language: 'english',
      mood: 'lofi',
      duration: 240,
      tempo: 85,
      key: 'Am',
      audioUrl: '/audio/karaoke/english/summertime-jazz-karaoke.mp3',
      previewUrl: '/audio/previews/english/summertime-preview.mp3',
      coverImage: '/images/songs/summertime.jpg',
      isLicensed: true,
      licenseType: 'public_domain',
      source: 'PublicDomain',
      lyrics: [
        { time: 20, text: 'Summertime, and the livin\' is easy' },
        { time: 30, text: 'Fish are jumpin\' and the cotton is high' },
        { time: 40, text: 'Your daddy\'s rich and your ma is good-lookin\'' },
        { time: 50, text: 'So hush little baby, don\'t you cry' },
        { time: 70, text: 'One of these mornings you\'re gonna rise up singing' },
        { time: 80, text: 'Then you\'ll spread your wings and you\'ll take to the sky' }
      ],
      tags: ['jazz', 'classic', 'standard'],
      releaseYear: 1935
    },
    {
      id: 'english-folk-1',
      title: 'Amazing Grace (Traditional)',
      artist: 'Traditional',
      originalArtist: 'John Newton',
      language: 'english',
      mood: 'devotional',
      duration: 210,
      tempo: 70,
      key: 'G',
      audioUrl: '/audio/karaoke/english/amazing-grace-karaoke.mp3',
      previewUrl: '/audio/previews/english/amazing-grace-preview.mp3',
      coverImage: '/images/songs/amazing-grace.jpg',
      isLicensed: true,
      licenseType: 'public_domain',
      source: 'PublicDomain',
      lyrics: [
        { time: 15, text: 'Amazing grace, how sweet the sound' },
        { time: 25, text: 'That saved a wretch like me' },
        { time: 35, text: 'I once was lost, but now am found' },
        { time: 45, text: 'Was blind, but now I see' }
      ],
      tags: ['traditional', 'spiritual', 'classic'],
      releaseYear: 1779
    },
    {
      id: 'english-christmas-1',
      title: 'Jingle Bells (Traditional)',
      artist: 'Traditional',
      originalArtist: 'James Lord Pierpont',
      language: 'english',
      mood: 'party',
      duration: 120,
      tempo: 140,
      key: 'G',
      audioUrl: '/audio/karaoke/english/jingle-bells-karaoke.mp3',
      previewUrl: '/audio/previews/english/jingle-bells-preview.mp3',
      coverImage: '/images/songs/jingle-bells.jpg',
      isLicensed: true,
      licenseType: 'public_domain',
      source: 'PublicDomain',
      lyrics: [
        { time: 10, text: 'Jingle bells, jingle bells' },
        { time: 15, text: 'Jingle all the way' },
        { time: 20, text: 'Oh what fun it is to ride' },
        { time: 25, text: 'In a one-horse open sleigh' }
      ],
      tags: ['christmas', 'traditional', 'celebration'],
      releaseYear: 1857
    }
  ],
  punjabi: [
    {
      id: 'punjabi-folk-1',
      title: 'Heer Ranjha (Traditional Folk)',
      artist: 'Traditional',
      originalArtist: 'Traditional',
      language: 'punjabi',
      mood: 'romantic',
      duration: 280,
      tempo: 90,
      key: 'D',
      audioUrl: '/audio/karaoke/punjabi/heer-ranjha-folk-karaoke.mp3',
      previewUrl: '/audio/previews/punjabi/heer-ranjha-preview.mp3',
      coverImage: '/images/songs/heer-ranjha.jpg',
      isLicensed: true,
      licenseType: 'public_domain',
      source: 'PublicDomain',
      lyrics: [
        { time: 20, text: 'ਹੀਰ ਰਾਂਝਾ ਦੀ ਕਹਾਣੀ', romanized: 'Heer Ranjha di kahani', translation: 'The story of Heer Ranjha' },
        { time: 30, text: 'ਪਿਆਰ ਦੀ ਨਿਸ਼ਾਨੀ', romanized: 'Pyaar di nishani', translation: 'A symbol of love' },
        { time: 40, text: 'ਸੱਚਾ ਪਿਆਰ ਕਦੇ ਨਹੀਂ ਮਰਦਾ', romanized: 'Sachha pyaar kade nahin marda', translation: 'True love never dies' },
        { time: 50, text: 'ਇਹ ਕਹਾਣੀ ਸਦਾ ਰਹਿੰਦੀ', romanized: 'Eh kahani sada rehindi', translation: 'This story lives forever' }
      ],
      tags: ['folk', 'traditional', 'romantic'],
      releaseYear: null
    },
    {
      id: 'punjabi-bhangra-1',
      title: 'Mundian To Bach Ke (Karaoke Version)',
      artist: 'Licensed Karaoke Version',
      originalArtist: 'Panjabi MC',
      language: 'punjabi',
      mood: 'party',
      duration: 195,
      tempo: 130,
      key: 'Em',
      audioUrl: '/audio/karaoke/punjabi/mundian-to-bach-ke-karaoke.mp3',
      previewUrl: '/audio/previews/punjabi/mundian-to-bach-ke-preview.mp3',
      coverImage: '/images/songs/mundian-to-bach-ke.jpg',
      isLicensed: true,
      licenseType: 'karaoke',
      source: 'KaraokeLibrary',
      lyrics: [
        { time: 15, text: 'ਮੁੰਡਿਆਂ ਤੋਂ ਬੱਚ ਕੇ ਰਹੀ', romanized: 'Mundian ton bach ke rahi', translation: 'Stay away from boys' },
        { time: 25, text: 'ਮੁੰਡਿਆਂ ਤੋਂ ਬੱਚ ਕੇ', romanized: 'Mundian ton bach ke', translation: 'Stay away from boys' },
        { time: 35, text: 'ਨੀ ਤੂੰ ਇਸ਼ਕ ਵਿੱਚ ਨਾ ਪੈ', romanized: 'Ni toon ishq vich na pai', translation: 'Don\'t fall in love' }
      ],
      tags: ['bhangra', 'party', 'dance'],
      releaseYear: 1998
    },
    {
      id: 'punjabi-devotional-1',
      title: 'Waheguru Simran (Traditional)',
      artist: 'Traditional',
      originalArtist: 'Traditional',
      language: 'punjabi',
      mood: 'devotional',
      duration: 300,
      tempo: 75,
      key: 'C',
      audioUrl: '/audio/karaoke/punjabi/waheguru-simran-karaoke.mp3',
      previewUrl: '/audio/previews/punjabi/waheguru-simran-preview.mp3',
      coverImage: '/images/songs/waheguru-simran.jpg',
      isLicensed: true,
      licenseType: 'public_domain',
      source: 'PublicDomain',
      lyrics: [
        { time: 20, text: 'ਵਾਹਿਗੁਰੂ ਵਾਹਿਗੁਰੂ', romanized: 'Waheguru Waheguru', translation: 'Wonderful Lord, Wonderful Lord' },
        { time: 30, text: 'ਵਾਹਿਗੁਰੂ ਜੀ ਕਾ ਖਾਲਸਾ', romanized: 'Waheguru ji ka khalsa', translation: 'The Khalsa belongs to God' },
        { time: 40, text: 'ਵਾਹਿਗੁਰੂ ਜੀ ਕੀ ਫਤਿਹ', romanized: 'Waheguru ji ki fateh', translation: 'Victory belongs to God' }
      ],
      tags: ['devotional', 'spiritual', 'traditional'],
      releaseYear: null
    }
  ],
  userUploads: [] // User-uploaded instrumental tracks
};

// Legal audio sources configuration
export const audioSources = {
  karaoke: {
    name: 'Licensed Karaoke Tracks',
    description: 'Professional karaoke versions licensed for public use',
    legal: true,
    quality: 'high'
  },
  publicDomain: {
    name: 'Public Domain Songs',
    description: 'Traditional and classical songs in public domain',
    legal: true,
    quality: 'high'
  },
  userUpload: {
    name: 'User Uploaded Instrumentals',
    description: 'User-provided instrumental tracks (user responsibility for rights)',
    legal: true, // User responsibility
    quality: 'variable'
  },
  royaltyFree: {
    name: 'Royalty-Free Music',
    description: 'Licensed royalty-free instrumental tracks',
    legal: true,
    quality: 'high'
  }
};

// Song categories and filters
export const songCategories = {
  byLanguage: {
    hindi: { name: 'Hindi', flag: '🇮🇳', count: 0 },
    english: { name: 'English', flag: '🇺🇸', count: 0 },
    punjabi: { name: 'Punjabi', flag: '🇮🇳', count: 0 }
  },
  byMood: {
    romantic: { name: 'Romantic', icon: '💕', color: 'bg-pink-500' },
    party: { name: 'Party', icon: '🎉', color: 'bg-purple-500' },
    sad: { name: 'Sad', icon: '😢', color: 'bg-blue-500' },
    lofi: { name: 'Lo-fi', icon: '🌙', color: 'bg-indigo-500' },
    devotional: { name: 'Devotional', icon: '🙏', color: 'bg-orange-500' }
  },
  bySource: {
    licensed: { name: 'Licensed Tracks', icon: '✅', description: 'Professionally licensed' },
    publicDomain: { name: 'Public Domain', icon: '🌍', description: 'Free to use' },
    userUpload: { name: 'User Uploads', icon: '📤', description: 'Community contributed' }
  }
};

// Helper functions for legal compliance
export const getLegalSongs = (language = null, mood = null, source = null) => {
  let songs = [];
  
  if (language) {
    songs = legalSongLibrary[language] || [];
  } else {
    songs = Object.values(legalSongLibrary).flat();
  }
  
  if (mood) {
    songs = songs.filter(song => song.mood === mood);
  }
  
  if (source) {
    songs = songs.filter(song => song.licenseType === source);
  }
  
  return songs.filter(song => song.isLicensed); // Only return licensed content
};

export const searchLegalSongs = (query, language = null) => {
  const songs = getLegalSongs(language);
  const lowerQuery = query.toLowerCase();
  
  return songs.filter(song => 
    song.title.toLowerCase().includes(lowerQuery) ||
    song.artist.toLowerCase().includes(lowerQuery) ||
    song.tags.some(tag => tag.toLowerCase().includes(lowerQuery))
  );
};

export const getSongById = (songId) => {
  const allSongs = Object.values(legalSongLibrary).flat();
  return allSongs.find(song => song.id === songId && song.isLicensed);
};

export const validateSongLicense = (song) => {
  return {
    isLegal: song.isLicensed,
    licenseType: song.licenseType,
    source: song.source,
    canPlay: song.isLicensed,
    restrictions: song.licenseType === 'userUpload' ? 'User responsibility for rights' : 'None'
  };
};

// User upload validation
export const validateUserUpload = (file, metadata) => {
  const allowedFormats = ['mp3', 'wav', 'ogg'];
  const maxSize = 50 * 1024 * 1024; // 50MB
  
  const fileExtension = file.name.split('.').pop().toLowerCase();
  
  return {
    isValid: allowedFormats.includes(fileExtension) && file.size <= maxSize,
    format: fileExtension,
    size: file.size,
    requirements: {
      mustBeInstrumental: true,
      userOwnsRights: true,
      noVocals: true,
      qualityGuidelines: 'Minimum 128kbps, preferably 320kbps'
    }
  };
};

export default legalSongLibrary;