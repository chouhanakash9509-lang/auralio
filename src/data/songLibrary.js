// Song library with royalty-free and demo tracks
// Note: Replace with actual licensed instrumental tracks in production

export const songLibrary = {
  hindi: [
    {
      id: 'hindi-romantic-1',
      title: 'Dil Ki Baat',
      artist: 'Demo Artist',
      language: 'hindi',
      mood: 'romantic',
      duration: 240, // 4 minutes
      tempo: 120,
      key: 'C',
      audioUrl: '/audio/songs/hindi-romantic-1.mp3',
      coverImage: '/images/songs/hindi-romantic-1.jpg',
      lyrics: [
        { time: 0, text: 'दिल की बात कहना चाहता हूँ', translation: 'I want to express my heart\'s feelings' },
        { time: 4, text: 'तुमसे प्यार करता हूँ', translation: 'I love you' },
        { time: 8, text: 'हर पल तुम्हारे साथ', translation: 'Every moment with you' },
        { time: 12, text: 'जीना चाहता हूँ', translation: 'I want to live' },
        { time: 16, text: 'दिल की बात...', translation: 'Heart\'s feelings...' }
      ],
      isRoyaltyFree: true,
      uploadedBy: 'system'
    },
    {
      id: 'hindi-party-1',
      title: 'Naach Le',
      artist: 'Demo Artist',
      language: 'hindi',
      mood: 'party',
      duration: 180,
      tempo: 140,
      key: 'G',
      audioUrl: '/audio/songs/hindi-party-1.mp3',
      coverImage: '/images/songs/hindi-party-1.jpg',
      lyrics: [
        { time: 0, text: 'नाच ले, गा ले', translation: 'Dance, sing' },
        { time: 3, text: 'खुशी मना ले', translation: 'Celebrate happiness' },
        { time: 6, text: 'आज का दिन है खास', translation: 'Today is special' },
        { time: 9, text: 'सबके साथ नाच ले', translation: 'Dance with everyone' }
      ],
      isRoyaltyFree: true,
      uploadedBy: 'system'
    },
    {
      id: 'hindi-devotional-1',
      title: 'Om Namah',
      artist: 'Demo Artist',
      language: 'hindi',
      mood: 'devotional',
      duration: 300,
      tempo: 80,
      key: 'D',
      audioUrl: '/audio/songs/hindi-devotional-1.mp3',
      coverImage: '/images/songs/hindi-devotional-1.jpg',
      lyrics: [
        { time: 0, text: 'ॐ नमः शिवाय', translation: 'Om Namah Shivaya' },
        { time: 6, text: 'हर हर महादेव', translation: 'Har Har Mahadev' },
        { time: 12, text: 'शिव शंकर भोले', translation: 'Shiv Shankar Bhole' },
        { time: 18, text: 'ॐ नमः शिवाय', translation: 'Om Namah Shivaya' }
      ],
      isRoyaltyFree: true,
      uploadedBy: 'system'
    }
  ],
  english: [
    {
      id: 'english-romantic-1',
      title: 'Love in the Air',
      artist: 'Demo Artist',
      language: 'english',
      mood: 'romantic',
      duration: 220,
      tempo: 110,
      key: 'F',
      audioUrl: '/audio/songs/english-romantic-1.mp3',
      coverImage: '/images/songs/english-romantic-1.jpg',
      lyrics: [
        { time: 0, text: 'Love is in the air tonight' },
        { time: 4, text: 'Stars are shining bright' },
        { time: 8, text: 'Hold me close and tight' },
        { time: 12, text: 'Everything feels right' },
        { time: 16, text: 'Love is in the air...' }
      ],
      isRoyaltyFree: true,
      uploadedBy: 'system'
    },
    {
      id: 'english-party-1',
      title: 'Dance All Night',
      artist: 'Demo Artist',
      language: 'english',
      mood: 'party',
      duration: 200,
      tempo: 128,
      key: 'A',
      audioUrl: '/audio/songs/english-party-1.mp3',
      coverImage: '/images/songs/english-party-1.jpg',
      lyrics: [
        { time: 0, text: 'Dance all night long' },
        { time: 3, text: 'Feel the beat so strong' },
        { time: 6, text: 'Move your body free' },
        { time: 9, text: 'This is where we\'re meant to be' }
      ],
      isRoyaltyFree: true,
      uploadedBy: 'system'
    },
    {
      id: 'english-lofi-1',
      title: 'Midnight Dreams',
      artist: 'Demo Artist',
      language: 'english',
      mood: 'lofi',
      duration: 180,
      tempo: 85,
      key: 'Em',
      audioUrl: '/audio/songs/english-lofi-1.mp3',
      coverImage: '/images/songs/english-lofi-1.jpg',
      lyrics: [
        { time: 0, text: 'Midnight dreams are calling' },
        { time: 5, text: 'Softly through the night' },
        { time: 10, text: 'Peaceful thoughts are falling' },
        { time: 15, text: 'Everything\'s alright' }
      ],
      isRoyaltyFree: true,
      uploadedBy: 'system'
    }
  ],
  punjabi: [
    {
      id: 'punjabi-party-1',
      title: 'Bhangra Time',
      artist: 'Demo Artist',
      language: 'punjabi',
      mood: 'party',
      duration: 210,
      tempo: 150,
      key: 'B',
      audioUrl: '/audio/songs/punjabi-party-1.mp3',
      coverImage: '/images/songs/punjabi-party-1.jpg',
      lyrics: [
        { time: 0, text: 'ਭੰਗੜਾ ਪਾਓ ਨੀ', romanized: 'Bhangra paao ni', translation: 'Let\'s do Bhangra' },
        { time: 3, text: 'ਨੱਚ ਕੇ ਦਿਖਾਓ ਨੀ', romanized: 'Nach ke dikhaao ni', translation: 'Show us your dance' },
        { time: 6, text: 'ਖੁਸ਼ੀ ਮਨਾਓ ਨੀ', romanized: 'Khushi manaao ni', translation: 'Celebrate happiness' },
        { time: 9, text: 'ਸਾਰੇ ਮਿਲ ਜਾਓ ਨੀ', romanized: 'Saare mil jaao ni', translation: 'Everyone come together' }
      ],
      isRoyaltyFree: true,
      uploadedBy: 'system'
    },
    {
      id: 'punjabi-romantic-1',
      title: 'Ishq Wala',
      artist: 'Demo Artist',
      language: 'punjabi',
      mood: 'romantic',
      duration: 250,
      tempo: 100,
      key: 'E',
      audioUrl: '/audio/songs/punjabi-romantic-1.mp3',
      coverImage: '/images/songs/punjabi-romantic-1.jpg',
      lyrics: [
        { time: 0, text: 'ਇਸ਼ਕ ਵਾਲਾ ਪਿਆਰ', romanized: 'Ishq wala pyaar', translation: 'Love filled with passion' },
        { time: 5, text: 'ਤੇਰੇ ਨਾਲ ਕਰਨਾ', romanized: 'Tere naal karna', translation: 'Want to do with you' },
        { time: 10, text: 'ਦਿਲ ਦੀ ਗੱਲ ਕਹਿਣੀ', romanized: 'Dil di gall kehni', translation: 'Want to express heart\'s feelings' },
        { time: 15, text: 'ਤੇਰੇ ਨਾਲ ਰਹਿਣਾ', romanized: 'Tere naal rehna', translation: 'Want to stay with you' }
      ],
      isRoyaltyFree: true,
      uploadedBy: 'system'
    }
  ]
};

export const moods = [
  { id: 'romantic', name: 'Romantic', icon: '💕', color: 'bg-pink-500' },
  { id: 'party', name: 'Party', icon: '🎉', color: 'bg-purple-500' },
  { id: 'sad', name: 'Sad', icon: '😢', color: 'bg-blue-500' },
  { id: 'lofi', name: 'Lo-fi', icon: '🌙', color: 'bg-indigo-500' },
  { id: 'devotional', name: 'Devotional', icon: '🙏', color: 'bg-orange-500' }
];

export const languages = [
  { id: 'hindi', name: 'Hindi', flag: '🇮🇳', script: 'Devanagari' },
  { id: 'english', name: 'English', flag: '🇺🇸', script: 'Latin' },
  { id: 'punjabi', name: 'Punjabi', flag: '🇮🇳', script: 'Gurmukhi' }
];

// Helper functions
export const getSongsByLanguage = (language) => {
  return songLibrary[language] || [];
};

export const getSongsByMood = (mood, language = null) => {
  let songs = [];
  if (language) {
    songs = songLibrary[language] || [];
  } else {
    songs = Object.values(songLibrary).flat();
  }
  return songs.filter(song => song.mood === mood);
};

export const searchSongs = (query, language = null) => {
  let songs = [];
  if (language) {
    songs = songLibrary[language] || [];
  } else {
    songs = Object.values(songLibrary).flat();
  }
  
  const lowerQuery = query.toLowerCase();
  return songs.filter(song => 
    song.title.toLowerCase().includes(lowerQuery) ||
    song.artist.toLowerCase().includes(lowerQuery) ||
    song.mood.toLowerCase().includes(lowerQuery)
  );
};

export const getSongById = (songId) => {
  const allSongs = Object.values(songLibrary).flat();
  return allSongs.find(song => song.id === songId);
};