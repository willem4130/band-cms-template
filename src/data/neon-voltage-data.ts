/**
 * Neon Voltage Band Data
 * 
 * Complete band information for the fictional electronic/synthwave band
 * This data powers the entire website and can be easily customized for real bands
 */

export interface BandMember {
  id: string;
  name: string;
  stageName: string;
  role: string;
  age: number;
  background: string;
  signature: string;
  style: string;
  social: {
    platform: string;
    handle: string;
    followers: string;
  };
  image: string;
}

export interface Album {
  id: string;
  title: string;
  year: number;
  trackCount: number;
  duration: string;
  description: string;
  hitSingles: string[];
  albumArt: string;
  streamingLinks: {
    spotify: string;
    appleMusic: string;
    youtubeMusic: string;
    bandcamp: string;
  };
}

export interface TourDate {
  id: string;
  date: string;
  venue: string;
  city: string;
  country: string;
  ticketUrl: string;
  soldOut: boolean;
  phase: string;
}

export interface SocialMedia {
  platform: string;
  handle: string;
  followers: string;
  url: string;
  description: string;
}

// Band Basic Information
export const bandInfo = {
  name: "Neon Voltage",
  tagline: "Electrifying the future with the soul of the past",
  genre: "Electronic/Synthwave",
  formed: 2019,
  location: "Neo-Angeles",
  description: "Born from the digital underground of Neo-Angeles' tech district, Neon Voltage emerged when four electronic music producers discovered their shared obsession with merging vintage synthesizer sounds with cutting-edge production techniques. What started as late-night jam sessions in an abandoned arcade became the soundtrack for a new generation of digital rebels.",
  mission: "Creating sonic experiences that bridge decades and define tomorrow",
  website: "https://neonvoltage.com",
  email: "contact@neonvoltage.com",
  booking: "booking@neonvoltage.com"
};

// Band Members
export const bandMembers: BandMember[] = [
  {
    id: "alex-synth",
    name: "Alex Rodriguez",
    stageName: "Synth",
    role: "Lead Producer/Synthesizer",
    age: 28,
    background: "Former video game music composer",
    signature: "Vintage Roland Jupiter-8, custom LED light shows",
    style: "Master of melodic hooks and atmospheric textures",
    social: {
      platform: "Instagram",
      handle: "@AlexSynthNV",
      followers: "45K"
    },
    image: "/images/artists/alex-synth.jpg"
  },
  {
    id: "maya-pulse",
    name: "Maya Chen",
    stageName: "Pulse",
    role: "Drummer/Electronic Percussion",
    age: 26,
    background: "Classically trained percussionist turned electronic artist",
    signature: "Hybrid acoustic/electronic drum kit with holographic displays",
    style: "Driving rhythms that bridge organic and synthetic",
    social: {
      platform: "TikTok",
      handle: "@MayaPulseBeats",
      followers: "120K"
    },
    image: "/images/artists/maya-pulse.jpg"
  },
  {
    id: "jordan-circuit",
    name: "Jordan Williams",
    stageName: "Circuit",
    role: "Bass/Sound Design",
    age: 30,
    background: "Audio engineer and circuit-bending artist",
    signature: "Custom-built modular bass synthesizers",
    style: "Deep, pulsing basslines with innovative sound manipulation",
    social: {
      platform: "YouTube",
      handle: "@CircuitJordan",
      followers: "80K"
    },
    image: "/images/artists/jordan-circuit.jpg"
  },
  {
    id: "sam-neon",
    name: "Sam Kim",
    stageName: "Neon",
    role: "Vocals/Visual Artist",
    age: 25,
    background: "Digital artist and vocalist from K-pop underground",
    signature: "Holographic stage costumes, auto-tuned harmonies",
    style: "Ethereal vocals with cyberpunk visual aesthetics",
    social: {
      platform: "Instagram",
      handle: "@NeonSamKim",
      followers: "95K"
    },
    image: "/images/artists/sam-neon.jpg"
  }
];

// Discography
export const discography: Album[] = [
  {
    id: "electric-nights",
    title: "Electric Nights",
    year: 2021,
    trackCount: 12,
    duration: "45 minutes",
    description: "Debut album exploring themes of digital love and urban isolation",
    hitSingles: ["Neon Dreams", "City Pulse", "Digital Heart"],
    albumArt: "/images/albums/electric-nights.jpg",
    streamingLinks: {
      spotify: "https://open.spotify.com/album/electric-nights",
      appleMusic: "https://music.apple.com/album/electric-nights",
      youtubeMusic: "https://music.youtube.com/album/electric-nights",
      bandcamp: "https://neonvoltage.bandcamp.com/album/electric-nights"
    }
  },
  {
    id: "cyberpunk-hearts",
    title: "Cyberpunk Hearts",
    year: 2023,
    trackCount: 14,
    duration: "52 minutes",
    description: "Concept album about human connection in the digital age",
    hitSingles: ["Digital Soul", "Midnight Data", "Synthetic Love"],
    albumArt: "/images/albums/cyberpunk-hearts.jpg",
    streamingLinks: {
      spotify: "https://open.spotify.com/album/cyberpunk-hearts",
      appleMusic: "https://music.apple.com/album/cyberpunk-hearts",
      youtubeMusic: "https://music.youtube.com/album/cyberpunk-hearts",
      bandcamp: "https://neonvoltage.bandcamp.com/album/cyberpunk-hearts"
    }
  },
  {
    id: "voltage-rising",
    title: "Voltage Rising",
    year: 2024,
    trackCount: 10,
    duration: "38 minutes",
    description: "High-energy anthems for the post-pandemic party era",
    hitSingles: ["Electric Thunder", "Pulse Drive", "Neon Storm"],
    albumArt: "/images/albums/voltage-rising.jpg",
    streamingLinks: {
      spotify: "https://open.spotify.com/album/voltage-rising",
      appleMusic: "https://music.apple.com/album/voltage-rising",
      youtubeMusic: "https://music.youtube.com/album/voltage-rising",
      bandcamp: "https://neonvoltage.bandcamp.com/album/voltage-rising"
    }
  }
];

// Notable Singles & Collaborations
export const notableTracks = [
  {
    title: "Synthwave Summer",
    year: 2022,
    featuring: "RetroWave Legends",
    description: "Summer anthem collaboration with synthwave pioneers"
  },
  {
    title: "Gaming All Night",
    year: 2023,
    featuring: "Official soundtrack for CyberRacing 2077",
    description: "High-octane gaming soundtrack that reached #1 on gaming charts"
  },
  {
    title: "Digital Rebellion",
    year: 2024,
    featuring: null,
    description: "Anti-establishment anthem that became a protest movement soundtrack"
  },
  {
    title: "Neon Pulse",
    year: 2024,
    featuring: null,
    description: "TikTok viral hit with 50M+ videos created"
  }
];

// Tour Dates
export const tourDates: TourDate[] = [
  // Phase 1 - North America (Oct-Dec 2024)
  {
    id: "neo-angeles-1",
    date: "2024-10-15",
    venue: "Neo-Angeles Arena",
    city: "Neo-Angeles",
    country: "USA",
    ticketUrl: "https://tickets.com/neon-voltage-neo-angeles",
    soldOut: true,
    phase: "North America"
  },
  {
    id: "cyber-city-1",
    date: "2024-10-22",
    venue: "Cyber City Convention Center",
    city: "Cyber City",
    country: "USA",
    ticketUrl: "https://tickets.com/neon-voltage-cyber-city",
    soldOut: false,
    phase: "North America"
  },
  {
    id: "miami-1",
    date: "2024-11-05",
    venue: "Electric Gardens",
    city: "Miami",
    country: "USA",
    ticketUrl: "https://tickets.com/neon-voltage-miami",
    soldOut: false,
    phase: "North America"
  },
  {
    id: "vegas-1",
    date: "2024-11-12",
    venue: "Neon Nights Festival",
    city: "Las Vegas",
    country: "USA",
    ticketUrl: "https://tickets.com/neon-voltage-vegas",
    soldOut: false,
    phase: "North America"
  },
  {
    id: "san-francisco-1",
    date: "2024-12-03",
    venue: "Holographic Hall",
    city: "San Francisco",
    country: "USA",
    ticketUrl: "https://tickets.com/neon-voltage-sf",
    soldOut: false,
    phase: "North America"
  },
  // Phase 2 - Europe (Jan-Mar 2025)
  {
    id: "london-1",
    date: "2025-01-15",
    venue: "Digital Dome",
    city: "London",
    country: "UK",
    ticketUrl: "https://tickets.com/neon-voltage-london",
    soldOut: false,
    phase: "Europe"
  },
  {
    id: "berlin-1",
    date: "2025-01-28",
    venue: "Synthwave Palace",
    city: "Berlin",
    country: "Germany",
    ticketUrl: "https://tickets.com/neon-voltage-berlin",
    soldOut: false,
    phase: "Europe"
  },
  {
    id: "paris-1",
    date: "2025-02-10",
    venue: "Electric Opera House",
    city: "Paris",
    country: "France",
    ticketUrl: "https://tickets.com/neon-voltage-paris",
    soldOut: false,
    phase: "Europe"
  },
  {
    id: "amsterdam-1",
    date: "2025-02-24",
    venue: "Neon Cathedral",
    city: "Amsterdam",
    country: "Netherlands",
    ticketUrl: "https://tickets.com/neon-voltage-amsterdam",
    soldOut: false,
    phase: "Europe"
  },
  {
    id: "stockholm-1",
    date: "2025-03-08",
    venue: "Cyberpunk Arena",
    city: "Stockholm",
    country: "Sweden",
    ticketUrl: "https://tickets.com/neon-voltage-stockholm",
    soldOut: false,
    phase: "Europe"
  },
  // Phase 3 - Asia-Pacific (Apr-Jun 2025)
  {
    id: "tokyo-1",
    date: "2025-04-12",
    venue: "Future Sound Festival",
    city: "Tokyo",
    country: "Japan",
    ticketUrl: "https://tickets.com/neon-voltage-tokyo",
    soldOut: false,
    phase: "Asia-Pacific"
  },
  {
    id: "seoul-1",
    date: "2025-04-26",
    venue: "Electric Dreams Center",
    city: "Seoul",
    country: "South Korea",
    ticketUrl: "https://tickets.com/neon-voltage-seoul",
    soldOut: false,
    phase: "Asia-Pacific"
  },
  {
    id: "sydney-1",
    date: "2025-05-10",
    venue: "Neon Nights",
    city: "Sydney",
    country: "Australia",
    ticketUrl: "https://tickets.com/neon-voltage-sydney",
    soldOut: false,
    phase: "Asia-Pacific"
  },
  {
    id: "singapore-1",
    date: "2025-05-24",
    venue: "Digital Pulse Arena",
    city: "Singapore",
    country: "Singapore",
    ticketUrl: "https://tickets.com/neon-voltage-singapore",
    soldOut: false,
    phase: "Asia-Pacific"
  },
  {
    id: "bangkok-1",
    date: "2025-06-07",
    venue: "Cyberpunk Paradise",
    city: "Bangkok",
    country: "Thailand",
    ticketUrl: "https://tickets.com/neon-voltage-bangkok",
    soldOut: false,
    phase: "Asia-Pacific"
  }
];

// Social Media Presence
export const socialMedia: SocialMedia[] = [
  {
    platform: "TikTok",
    handle: "@NeonVoltageOfficial",
    followers: "890K",
    url: "https://tiktok.com/@neonvoltageofficial",
    description: "Daily short-form content, behind-the-scenes, dance challenges"
  },
  {
    platform: "Instagram",
    handle: "@NeonVoltage",
    followers: "650K",
    url: "https://instagram.com/neonvoltage",
    description: "High-quality cyberpunk aesthetics, member spotlights, tour content"
  },
  {
    platform: "YouTube",
    handle: "@NeonVoltageMusic",
    followers: "420K",
    url: "https://youtube.com/@neonvoltagemusic",
    description: "Music videos, 'Voltage Vault' tutorials, tour vlogs"
  },
  {
    platform: "Twitter/X",
    handle: "@NeonVoltage",
    followers: "280K",
    url: "https://x.com/neonvoltage",
    description: "Real-time updates, industry commentary, fan interaction"
  },
  {
    platform: "Spotify",
    handle: "Neon Voltage",
    followers: "520K",
    url: "https://open.spotify.com/artist/neonvoltage",
    description: "Monthly listeners, playlists, exclusive content"
  },
  {
    platform: "Discord",
    handle: "Neon Voltage Official",
    followers: "15K",
    url: "https://discord.gg/neonvoltage",
    description: "Fan community, exclusive previews, direct member interaction"
  }
];

// Brand Colors (Neon Voltage specific)
export const brandColors = {
  primary: {
    neonPink: "#FF0080",
    electricCyan: "#00FFFF",
    voltPurple: "#8A2BE2",
    neonGreen: "#39FF14"
  },
  neutral: {
    midnightBlack: "#0A0A0A",
    carbonGray: "#1A1A1A",
    electricWhite: "#FFFFFF",
    ghostGray: "#B0B0B0"
  },
  accent: {
    synthBlue: "#0066FF",
    retroOrange: "#FF6600",
    techYellow: "#FFFF00",
    cyberRed: "#FF3300"
  }
};

// Merchandise
export const merchandise = [
  {
    category: "Apparel",
    items: [
      {
        name: "Electric Nights Hoodie",
        price: 65,
        description: "Black hoodie with holographic logo",
        image: "/images/merch/electric-nights-hoodie.jpg"
      },
      {
        name: "Voltage LED T-Shirt",
        price: 45,
        description: "Interactive EL-wire design that lights up",
        image: "/images/merch/voltage-led-tshirt.jpg"
      },
      {
        name: "Cyberpunk Bomber Jacket",
        price: 120,
        description: "Reflective materials, limited edition",
        image: "/images/merch/cyberpunk-bomber.jpg"
      },
      {
        name: "Neon Grid Snapback",
        price: 35,
        description: "Glow-in-the-dark embroidery",
        image: "/images/merch/neon-grid-snapback.jpg"
      }
    ]
  },
  {
    category: "Tech Accessories",
    items: [
      {
        name: "Circuit Wireless Earbuds",
        price: 89,
        description: "Custom Neon Voltage branding with premium sound",
        image: "/images/merch/circuit-earbuds.jpg"
      },
      {
        name: "Holographic Phone Cases",
        price: 25,
        description: "Available for major devices with band artwork",
        image: "/images/merch/holo-phone-cases.jpg"
      },
      {
        name: "RGB Gaming Mouse Pad",
        price: 30,
        description: "Large format with reactive LED lighting",
        image: "/images/merch/rgb-mousepad.jpg"
      },
      {
        name: "Pulse Bluetooth Speaker",
        price: 150,
        description: "Premium audio with synchronized neon lighting",
        image: "/images/merch/pulse-speaker.jpg"
      }
    ]
  },
  {
    category: "Collectibles",
    items: [
      {
        name: "Limited Edition Vinyl",
        price: 40,
        description: "Glow-in-the-dark pressing of latest album",
        image: "/images/merch/limited-vinyl.jpg"
      },
      {
        name: "Band Member Action Figures",
        price: 25,
        description: "Set of four collectible figures with LED accessories",
        image: "/images/merch/action-figures.jpg"
      },
      {
        name: "Synthesizer Keycaps",
        price: 60,
        description: "Custom mechanical keyboard keys with band branding",
        image: "/images/merch/synth-keycaps.jpg"
      }
    ]
  }
];

// News & Updates
export const news = [
  {
    id: "voltage-rising-announcement",
    date: "2024-09-15",
    title: "New Album 'Voltage Rising' Drops October 1st!",
    excerpt: "Our most energetic album yet features 10 high-octane tracks that will electrify dance floors worldwide.",
    content: "After months of studio sessions and creative collaboration, we're thrilled to announce that 'Voltage Rising' will be available on all streaming platforms October 1st. This album represents our evolution as artists and our commitment to pushing the boundaries of electronic music.",
    image: "/images/news/voltage-rising-announcement.jpg",
    category: "Album Release"
  },
  {
    id: "world-tour-announcement",
    date: "2024-08-22",
    title: "Voltage Rising World Tour - Tickets On Sale Now!",
    excerpt: "Experience our most ambitious live show yet across three continents with cutting-edge visuals and immersive audio.",
    content: "The Voltage Rising World Tour will feature our largest production to date, including holographic stage elements, interactive lighting synchronized to our music, and exclusive live arrangements of fan favorites. Pre-sale starts August 25th for fan club members.",
    image: "/images/news/world-tour-announcement.jpg",
    category: "Tour"
  },
  {
    id: "netflix-documentary",
    date: "2024-07-10",
    title: "Behind the Voltage: Netflix Documentary Now Streaming",
    excerpt: "Go behind the scenes of our creative process in this intimate documentary exploring the intersection of technology and music.",
    content: "Director Sarah Chen follows our journey from underground club performances to international recognition, featuring exclusive studio footage, member interviews, and never-before-seen concert clips. The documentary explores how we blend vintage synthesizer culture with modern production techniques.",
    image: "/images/news/netflix-documentary.jpg",
    category: "Media"
  }
];

// Voice & Tone Guidelines
export const voiceAndTone = {
  energetic: {
    keywords: ["Electrifying", "Pulsing", "Amplified", "Charged", "High-voltage"],
    style: "High-energy language with strategic use of exclamation points and action-oriented verbs"
  },
  techSavy: {
    keywords: ["Synthesizers", "Digital", "Circuit", "Frequency", "Waveform", "Modular"],
    style: "References to specific music technology and production techniques"
  },
  inclusive: {
    keywords: ["Family", "Community", "Unity", "Together", "Everyone"],
    style: "Welcoming language that celebrates diversity in electronic music"
  },
  futuristic: {
    keywords: ["Neo", "Cyber", "Digital", "Holographic", "Synthetic", "Virtual"],
    style: "Forward-thinking language with cyberpunk and sci-fi influences"
  }
};

export default {
  bandInfo,
  bandMembers,
  discography,
  notableTracks,
  tourDates,
  socialMedia,
  brandColors,
  merchandise,
  news,
  voiceAndTone
};