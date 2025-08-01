/**
 * Neon Voltage - Fictional Electronic Band Data
 * 
 * Complete band information including biography, discography, tour dates,
 * social media, and all content needed for a professional band website.
 */

export const bandInfo = {
  name: "Neon Voltage",
  tagline: "Electric Dreams. Digital Reality.",
  genre: "Electronic / Synthwave / EDM",
  location: "Los Angeles, CA",
  established: "2021",
  
  // Bio and Story
  bio: {
    short: "Neon Voltage creates immersive electronic experiences that blur the lines between digital dreams and electric reality. Since 2021, their signature blend of synthwave nostalgia and cutting-edge EDM has captivated audiences worldwide.",
    
    full: `Neon Voltage emerged from the neon-lit streets of Los Angeles in 2021, when producers Alex "Circuit" Chen and Maya "Pulse" Rodriguez joined forces to create something entirely new. What started as late-night studio sessions exploring the intersection of nostalgic synthwave and modern electronic dance music has evolved into one of the most exciting acts in the electronic music scene.

Their sound is a carefully crafted journey through digital landscapes - where vintage synthesizers meet state-of-the-art production, where nostalgic 80s aesthetics collide with futuristic soundscapes. Each track is designed to transport listeners into a world where electric dreams become reality.

The duo's breakthrough came with their debut single "Digital Horizons," which garnered over 2 million streams in its first month and caught the attention of major festival organizers. Their live performances are immersive experiences featuring synchronized LED installations, custom visuals, and interactive elements that respond to the music in real-time.

With their upcoming album "Voltage Dreams" set to release this year, Neon Voltage continues to push the boundaries of electronic music, creating soundtracks for a generation living between the analog past and digital future.`,
    
    highlights: [
      "2+ million streams on debut single 'Digital Horizons'",
      "Featured at Electric Dreams Festival 2023",
      "Collaborated with renowned visual artists for live shows",
      "Upcoming album 'Voltage Dreams' - 2024",
      "Custom LED installations for immersive performances"
    ]
  },

  // Band Members
  members: [
    {
      name: "Alex 'Circuit' Chen",
      role: "Producer / Synthesizer",
      bio: "Electronics engineer turned music producer, Alex brings technical precision to Neon Voltage's sound. His background in audio engineering and love for vintage synthesizers creates the foundation of their unique sonic palette.",
      image: "/images/artists/alex-circuit.jpg",
      social: {
        instagram: "@circuit_alex",
        twitter: "@alex_circuit"
      }
    },
    {
      name: "Maya 'Pulse' Rodriguez",
      role: "Producer / Live Performance",
      bio: "Former DJ and visual artist, Maya specializes in live performance and the visual aspects of Neon Voltage. Her understanding of crowd dynamics and visual storytelling brings their studio creations to life on stage.",
      image: "/images/artists/maya-pulse.jpg",
      social: {
        instagram: "@pulse_maya",
        twitter: "@maya_pulse"
      }
    }
  ],

  // Discography
  discography: [
    {
      title: "Voltage Dreams",
      type: "Album",
      releaseDate: "2024-03-15",
      status: "upcoming",
      coverArt: "/images/albums/voltage-dreams.jpg",
      description: "The highly anticipated debut album featuring 12 tracks of immersive electronic soundscapes.",
      tracks: [
        "Digital Awakening",
        "Neon Nights",
        "Circuit Breaker",
        "Electric Dreams",
        "Voltage Storm",
        "Synthetic Love",
        "Binary Sunset",
        "Pulse Drive",
        "Cyber Paradise",
        "Digital Horizons (Album Version)",
        "Electric Soul",
        "Voltage Dreams"
      ],
      streamingLinks: {
        spotify: "#",
        apple: "#",
        youtube: "#",
        soundcloud: "#"
      }
    },
    {
      title: "Electric Nights EP",
      type: "EP",
      releaseDate: "2023-08-20",
      status: "released",
      coverArt: "/images/albums/electric-nights-ep.jpg",
      description: "A 5-track exploration of nighttime electronic landscapes.",
      tracks: [
        "Midnight Circuit",
        "Neon Pulse",
        "Electric Nights",
        "Digital Rain",
        "Voltage Flow"
      ],
      streamingLinks: {
        spotify: "https://open.spotify.com/album/neonvoltage",
        apple: "https://music.apple.com/album/neonvoltage",
        youtube: "https://music.youtube.com/playlist?list=neonvoltage",
        soundcloud: "https://soundcloud.com/neonvoltage/sets/electric-nights"
      }
    },
    {
      title: "Digital Horizons",
      type: "Single",
      releaseDate: "2022-11-10",
      status: "released",
      coverArt: "/images/albums/digital-horizons-single.jpg",
      description: "The breakthrough single that launched Neon Voltage into the spotlight.",
      tracks: ["Digital Horizons"],
      streamingLinks: {
        spotify: "https://open.spotify.com/track/neonvoltage-digital",
        apple: "https://music.apple.com/song/neonvoltage-digital",
        youtube: "https://music.youtube.com/watch?v=neonvoltage",
        soundcloud: "https://soundcloud.com/neonvoltage/digital-horizons"
      }
    }
  ],

  // Tour Dates & Events
  tourDates: [
    {
      date: "2024-02-15",
      venue: "Electric Dreams Festival",
      city: "Las Vegas, NV",
      country: "USA",
      type: "Festival",
      status: "upcoming",
      ticketLink: "https://electricdreamsfest.com/tickets",
      description: "Main stage performance at the premier electronic music festival"
    },
    {
      date: "2024-02-28",
      venue: "The Shrine Auditorium",
      city: "Los Angeles, CA", 
      country: "USA",
      type: "Headline Show",
      status: "upcoming",
      ticketLink: "https://ticketmaster.com/neonvoltage-la",
      description: "Album release show with full LED installation"
    },
    {
      date: "2024-03-08",
      venue: "Bill Graham Civic Auditorium",
      city: "San Francisco, CA",
      country: "USA", 
      type: "Headline Show",
      status: "upcoming",
      ticketLink: "https://ticketmaster.com/neonvoltage-sf",
      description: "Northern California debut performance"
    },
    {
      date: "2024-03-22",
      venue: "Red Rocks Amphitheatre",
      city: "Morrison, CO",
      country: "USA",
      type: "Special Event",
      status: "upcoming",
      ticketLink: "https://redrocks.com/neonvoltage",
      description: "Exclusive Red Rocks performance under the stars"
    },
    {
      date: "2023-12-31",
      venue: "Countdown NYE",
      city: "San Bernardino, CA",
      country: "USA",
      type: "Festival",
      status: "past",
      description: "New Year's Eve festival performance"
    },
    {
      date: "2023-10-14",
      venue: "Beyond Wonderland",
      city: "San Bernardino, CA",
      country: "USA",
      type: "Festival", 
      status: "past",
      description: "Festival debut performance"
    }
  ],

  // Social Media & Contact
  social: {
    instagram: "https://instagram.com/neonvoltagemusic",
    twitter: "https://twitter.com/neonvoltage",
    facebook: "https://facebook.com/neonvoltagemusic",
    youtube: "https://youtube.com/@neonvoltage",
    tiktok: "https://tiktok.com/@neonvoltage",
    soundcloud: "https://soundcloud.com/neonvoltage",
    spotify: "https://open.spotify.com/artist/neonvoltage",
    apple: "https://music.apple.com/artist/neonvoltage"
  },

  // Contact Information
  contact: {
    booking: {
      email: "booking@neonvoltage.com",
      phone: "+1 (555) 123-4567",
      agent: "Sarah Chen - Voltage Artists Management"
    },
    press: {
      email: "press@neonvoltage.com",
      contact: "Marcus Thompson - Electric PR"
    },
    general: {
      email: "hello@neonvoltage.com",
      website: "https://neonvoltage.com"
    },
    label: {
      name: "Digital Dreams Records",
      contact: "info@digitaldreamsrecords.com"
    }
  },

  // Media Assets
  media: {
    pressPhotos: [
      {
        url: "/images/press/neon-voltage-press-1.jpg",
        caption: "Neon Voltage - Official Press Photo 2024",
        photographer: "Elena Rodriguez",
        resolution: "300dpi",
        usage: "Press use approved"
      },
      {
        url: "/images/press/neon-voltage-press-2.jpg", 
        caption: "Neon Voltage Live Performance",
        photographer: "Marcus Chen",
        resolution: "300dpi",
        usage: "Press use approved"
      }
    ],
    videos: [
      {
        title: "Digital Horizons - Official Music Video",
        url: "/videos/hero/hero-video-1.mp4",
        type: "Music Video",
        duration: "3:45"
      },
      {
        title: "Neon Voltage Live - Electric Dreams Festival",
        url: "/videos/hero/hero-video-2.mp4", 
        type: "Live Performance",
        duration: "5:20"
      }
    ],
    logos: [
      {
        type: "Primary Logo",
        url: "/images/brand/neon-voltage-logo-primary.svg",
        usage: "Main brand applications"
      },
      {
        type: "Symbol Only",
        url: "/images/brand/neon-voltage-symbol.svg", 
        usage: "Social media, small applications"
      }
    ]
  },

  // Newsletter & Fan Engagement
  newsletter: {
    title: "Voltage Updates",
    description: "Get exclusive access to new music, tour dates, and behind-the-scenes content",
    incentive: "Subscribe now and get early access to 'Voltage Dreams' album pre-order"
  },

  // Merchandise 
  merchandise: [
    {
      name: "Neon Voltage Logo Tee",
      price: "$25",
      image: "/images/merch/logo-tee.jpg",
      description: "Premium cotton t-shirt with glow-in-the-dark logo print"
    },
    {
      name: "Digital Dreams Hoodie", 
      price: "$45",
      image: "/images/merch/digital-dreams-hoodie.jpg",
      description: "Comfortable hoodie featuring album artwork"
    },
    {
      name: "Electric Nights Vinyl",
      price: "$30",
      image: "/images/merch/electric-nights-vinyl.jpg",
      description: "Limited edition colored vinyl EP with exclusive tracks"
    }
  ],

  // SEO & Meta Information
  seo: {
    title: "Neon Voltage - Official Website | Electronic Music | Synthwave | EDM",
    description: "Official website of Neon Voltage, the electronic music duo creating immersive synthwave and EDM experiences. Listen to 'Digital Horizons' and upcoming album 'Voltage Dreams'.",
    keywords: ["Neon Voltage", "electronic music", "synthwave", "EDM", "Los Angeles", "Digital Horizons", "Voltage Dreams", "electronic duo"],
    ogImage: "/images/og/neon-voltage-og.jpg"
  }
} as const;

// Utility functions for accessing band data
export function getUpcomingShows(limit?: number) {
  const upcoming = bandInfo.tourDates
    .filter(show => show.status === 'upcoming')
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  
  return limit ? upcoming.slice(0, limit) : upcoming;
}

export function getLatestRelease() {
  return bandInfo.discography
    .filter(release => release.status === 'released')
    .sort((a, b) => new Date(b.releaseDate).getTime() - new Date(a.releaseDate).getTime())[0];
}

export function getUpcomingRelease() {
  return bandInfo.discography
    .filter(release => release.status === 'upcoming')
    .sort((a, b) => new Date(a.releaseDate).getTime() - new Date(b.releaseDate).getTime())[0];
}

export function getStreamingLinks(releaseTitle: string) {
  const release = bandInfo.discography.find(r => r.title === releaseTitle);
  return release?.streamingLinks;
}