/**
 * Band Components Library - Music Industry Specific Components
 * Professional components tailored for bands, artists, DJs, and venues
 */

'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  Play,
  Pause,
  Calendar,
  MapPin,
  Users,
  Music,
  Star,
  Heart,
  ExternalLink,
  Mail,
  Phone,
  Instagram,
  Twitter,
  Facebook,
  Youtube,
  Spotify,
  Apple,
  SoundCloud,
  Volume2,
  SkipBack,
  SkipForward,
  Clock,
  Ticket,
  ArrowRight
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';

// Hero Section Component
export function BandHeroSection({
  title = "Welcome to Our Band",
  subtitle = "Experience the music like never before",
  backgroundImage = "/images/hero-bg.jpg",
  buttonText = "Listen Now",
  buttonAction = () => {},
  showVideo = false,
  videoUrl = "",
  className = ""
}: {
  title?: string;
  subtitle?: string;
  backgroundImage?: string;
  buttonText?: string;
  buttonAction?: () => void;
  showVideo?: boolean;
  videoUrl?: string;
  className?: string;
}) {
  return (
    <motion.section
      className={`relative h-screen flex items-center justify-center text-white overflow-hidden ${className}`}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 1 }}
      data-testid="band-hero-section"
    >
      {/* Background */}
      <div 
        className="absolute inset-0 bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: `url(${backgroundImage})` }}
      />
      <div className="absolute inset-0 bg-black/50" />
      
      {/* Background Video */}
      {showVideo && videoUrl && (
        <video
          className="absolute inset-0 w-full h-full object-cover"
          autoPlay
          muted
          loop
          playsInline
        >
          <source src={videoUrl} type="video/mp4" />
        </video>
      )}

      {/* Content */}
      <div className="relative z-10 text-center max-w-4xl mx-auto px-4">
        <motion.h1 
          className="text-5xl md:text-7xl font-bold mb-6 bg-gradient-to-r from-white to-orange-400 bg-clip-text text-transparent"
          initial={{ y: 30, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.3, duration: 0.8 }}
        >
          {title}
        </motion.h1>
        
        <motion.p 
          className="text-xl md:text-2xl mb-8 text-gray-200"
          initial={{ y: 30, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.5, duration: 0.8 }}
        >
          {subtitle}
        </motion.p>
        
        <motion.div
          initial={{ y: 30, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.7, duration: 0.8 }}
        >
          <Button
            onClick={buttonAction}
            size="lg"
            className="bg-orange-500 hover:bg-orange-600 text-white px-8 py-4 text-lg font-semibold"
          >
            <Play className="w-5 h-5 mr-2" />
            {buttonText}
          </Button>
        </motion.div>
      </div>

      {/* Scroll Indicator */}
      <motion.div
        className="absolute bottom-8 left-1/2 transform -translate-x-1/2"
        animate={{ y: [0, 10, 0] }}
        transition={{ duration: 2, repeat: Infinity }}
      >
        <div className="w-6 h-10 border-2 border-white/50 rounded-full flex justify-center">
          <div className="w-1 h-3 bg-white/50 rounded-full mt-2" />
        </div>
      </motion.div>
    </motion.section>
  );
}

// Music Player Component
export function MusicPlayer({
  tracks = [
    { title: "Electric Dreams", duration: "3:42", src: "/audio/track1.mp3" },
    { title: "Neon Nights", duration: "4:15", src: "/audio/track2.mp3" },
    { title: "City Lights", duration: "3:28", src: "/audio/track3.mp3" }
  ],
  albumArt = "/images/album-cover.jpg",
  albumTitle = "Latest Album",
  className = ""
}: {
  tracks?: Array<{ title: string; duration: string; src: string }>;
  albumArt?: string;
  albumTitle?: string;
  className?: string;
}) {
  const [currentTrack, setCurrentTrack] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState("0:00");

  return (
    <motion.div 
      className={`bg-gray-900 rounded-2xl p-6 text-white max-w-md mx-auto ${className}`}
      initial={{ scale: 0.9, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ duration: 0.5 }}
      data-testid="music-player"
    >
      {/* Album Art */}
      <div className="relative mb-6">
        <motion.img
          src={albumArt}
          alt={albumTitle}
          className="w-full aspect-square object-cover rounded-xl"
          animate={{ rotate: isPlaying ? 360 : 0 }}
          transition={{ duration: 10, repeat: isPlaying ? Infinity : 0, ease: "linear" }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent rounded-xl" />
      </div>

      {/* Track Info */}
      <div className="text-center mb-6">
        <h3 className="text-xl font-bold mb-2">{tracks[currentTrack]?.title}</h3>
        <p className="text-gray-400">{albumTitle}</p>
      </div>

      {/* Progress Bar */}
      <div className="mb-6">
        <div className="flex justify-between text-xs text-gray-400 mb-2">
          <span>{currentTime}</span>
          <span>{tracks[currentTrack]?.duration}</span>
        </div>
        <div className="w-full bg-gray-700 rounded-full h-1">
          <div className="bg-orange-500 h-1 rounded-full w-1/3"></div>
        </div>
      </div>

      {/* Controls */}
      <div className="flex items-center justify-center space-x-4 mb-6">
        <Button
          onClick={() => setCurrentTrack(Math.max(0, currentTrack - 1))}
          variant="ghost"
          size="sm"
          className="text-white hover:text-orange-400"
        >
          <SkipBack className="w-5 h-5" />
        </Button>
        
        <Button
          onClick={() => setIsPlaying(!isPlaying)}
          className="w-12 h-12 rounded-full bg-orange-500 hover:bg-orange-600"
        >
          {isPlaying ? <Pause className="w-6 h-6" /> : <Play className="w-6 h-6" />}
        </Button>
        
        <Button
          onClick={() => setCurrentTrack(Math.min(tracks.length - 1, currentTrack + 1))}
          variant="ghost"
          size="sm"
          className="text-white hover:text-orange-400"
        >
          <SkipForward className="w-5 h-5" />
        </Button>

        <Button
          variant="ghost"
          size="sm"
          className="text-white hover:text-orange-400"
        >
          <Volume2 className="w-5 h-5" />
        </Button>
      </div>

      {/* Track List */}
      <div className="space-y-2">
        {tracks.map((track, index) => (
          <motion.div
            key={index}
            onClick={() => setCurrentTrack(index)}
            className={`flex items-center justify-between p-2 rounded-lg cursor-pointer ${
              index === currentTrack ? 'bg-orange-500/20' : 'hover:bg-gray-800'
            }`}
            whileHover={{ scale: 1.02 }}
            transition={{ duration: 0.2 }}
          >
            <div className="flex items-center space-x-3">
              <span className="text-sm text-gray-400">{index + 1}</span>
              <span className={`text-sm ${index === currentTrack ? 'text-orange-400' : 'text-white'}`}>
                {track.title}
              </span>
            </div>
            <span className="text-xs text-gray-400">{track.duration}</span>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}

// Tour Dates Component
export function TourDates({
  events = [
    { date: "2024-02-15", venue: "The Observatory", city: "Los Angeles, CA", status: "on-sale", ticketUrl: "#" },
    { date: "2024-02-18", venue: "The Fillmore", city: "San Francisco, CA", status: "sold-out", ticketUrl: "#" },
    { date: "2024-02-22", venue: "Paradise Rock Club", city: "Boston, MA", status: "on-sale", ticketUrl: "#" },
    { date: "2024-02-25", venue: "9:30 Club", city: "Washington, DC", status: "few-left", ticketUrl: "#" }
  ],
  className = ""
}: {
  events?: Array<{
    date: string;
    venue: string;
    city: string;
    status: 'on-sale' | 'sold-out' | 'few-left';
    ticketUrl: string;
  }>;
  className?: string;
}) {
  return (
    <motion.section 
      className={`py-16 ${className}`}
      initial={{ opacity: 0, y: 50 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8 }}
      data-testid="tour-dates"
    >
      <div className="max-w-4xl mx-auto px-4">
        <motion.h2 
          className="text-4xl font-bold text-center mb-12 text-white"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.6 }}
        >
          Upcoming Shows
        </motion.h2>

        <div className="space-y-4">
          {events.map((event, index) => (
            <motion.div
              key={index}
              className="bg-gray-900 rounded-lg p-6 hover:bg-gray-800 transition-colors border border-gray-800"
              initial={{ opacity: 0, x: -50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1, duration: 0.5 }}
              whileHover={{ scale: 1.02 }}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-6">
                  {/* Date */}
                  <div className="text-center min-w-[80px]">
                    <div className="text-2xl font-bold text-orange-400">
                      {new Date(event.date).getDate()}
                    </div>
                    <div className="text-sm text-gray-400 uppercase">
                      {new Date(event.date).toLocaleDateString('en-US', { month: 'short' })}
                    </div>
                  </div>

                  {/* Venue Info */}
                  <div>
                    <h3 className="text-lg font-semibold text-white mb-1">{event.venue}</h3>
                    <div className="flex items-center text-gray-400">
                      <MapPin className="w-4 h-4 mr-1" />
                      <span className="text-sm">{event.city}</span>
                    </div>
                  </div>
                </div>

                {/* Ticket Status & Button */}
                <div className="flex items-center space-x-4">
                  <Badge 
                    variant={event.status === 'sold-out' ? 'destructive' : 'default'}
                    className={
                      event.status === 'sold-out' ? 'bg-red-500/20 text-red-400' :
                      event.status === 'few-left' ? 'bg-orange-500/20 text-orange-400' :
                      'bg-green-500/20 text-green-400'
                    }
                  >
                    {event.status === 'sold-out' ? 'Sold Out' :
                     event.status === 'few-left' ? 'Few Tickets Left' :
                     'On Sale'}
                  </Badge>

                  {event.status !== 'sold-out' && (
                    <Button
                      className="bg-orange-500 hover:bg-orange-600"
                      onClick={() => window.open(event.ticketUrl, '_blank')}
                    >
                      <Ticket className="w-4 h-4 mr-2" />
                      Buy Tickets
                    </Button>
                  )}
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        <motion.div 
          className="text-center mt-12"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6, duration: 0.6 }}
        >
          <Button variant="outline" className="border-orange-500 text-orange-400 hover:bg-orange-500/10">
            View All Dates
            <ArrowRight className="w-4 h-4 ml-2" />
          </Button>
        </motion.div>
      </div>
    </motion.section>
  );
}

// Band Members Component
export function BandMembers({
  members = [
    { name: "Alex Rodriguez", role: "Lead Vocals & Guitar", image: "/images/member1.jpg", bio: "Founding member with 10+ years experience" },
    { name: "Sam Chen", role: "Bass Guitar", image: "/images/member2.jpg", bio: "Classically trained musician" },
    { name: "Jordan Taylor", role: "Drums & Percussion", image: "/images/member3.jpg", bio: "Session drummer for major artists" },
    { name: "Casey Morgan", role: "Keyboards & Synth", image: "/images/member4.jpg", bio: "Electronic music producer" }
  ],
  className = ""
}: {
  members?: Array<{
    name: string;
    role: string;
    image: string;
    bio: string;
  }>;
  className?: string;
}) {
  return (
    <motion.section 
      className={`py-16 bg-gray-900 ${className}`}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.8 }}
      data-testid="band-members"
    >
      <div className="max-w-6xl mx-auto px-4">
        <motion.h2 
          className="text-4xl font-bold text-center mb-12 text-white"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.6 }}
        >
          Meet the Band
        </motion.h2>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {members.map((member, index) => (
            <motion.div
              key={index}
              className="text-center group"
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.2, duration: 0.6 }}
              whileHover={{ scale: 1.05 }}
            >
              <div className="relative mb-6 overflow-hidden rounded-2xl">
                <img
                  src={member.image}
                  alt={member.name}
                  className="w-full aspect-square object-cover transition-transform duration-300 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              </div>
              
              <h3 className="text-xl font-bold text-white mb-2">{member.name}</h3>
              <p className="text-orange-400 font-medium mb-3">{member.role}</p>
              <p className="text-gray-400 text-sm">{member.bio}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </motion.section>
  );
}

// Newsletter Signup Component
export function NewsletterSignup({
  title = "Stay in the Loop",
  subtitle = "Get the latest news, tour dates, and exclusive content delivered to your inbox.",
  buttonText = "Subscribe",
  className = ""
}: {
  title?: string;
  subtitle?: string;
  buttonText?: string;
  className?: string;
}) {
  const [email, setEmail] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (email) {
      setIsSubmitted(true);
    }
  };

  return (
    <motion.section 
      className={`py-16 bg-gradient-to-r from-orange-600 to-orange-500 ${className}`}
      initial={{ opacity: 0, y: 50 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8 }}
      data-testid="newsletter-signup"
    >
      <div className="max-w-4xl mx-auto px-4 text-center">
        <motion.h2 
          className="text-4xl font-bold text-white mb-4"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.6 }}
        >
          {title}
        </motion.h2>
        
        <motion.p 
          className="text-orange-100 text-lg mb-8 max-w-2xl mx-auto"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.6 }}
        >
          {subtitle}
        </motion.p>

        {!isSubmitted ? (
          <motion.form 
            onSubmit={handleSubmit}
            className="flex flex-col sm:flex-row gap-4 max-w-md mx-auto"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6, duration: 0.6 }}
          >
            <Input
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="flex-1 bg-white/10 border-white/20 text-white placeholder:text-white/60"
              required
            />
            <Button
              type="submit"
              className="bg-white text-orange-600 hover:bg-gray-100 font-semibold"
            >
              <Mail className="w-4 h-4 mr-2" />
              {buttonText}
            </Button>
          </motion.form>
        ) : (
          <motion.div
            className="text-center"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
          >
            <div className="inline-flex items-center justify-center w-16 h-16 bg-white/20 rounded-full mb-4">
              <Heart className="w-8 h-8 text-white" />
            </div>
            <h3 className="text-2xl font-bold text-white mb-2">Thanks for subscribing!</h3>
            <p className="text-orange-100">You'll hear from us soon with the latest updates.</p>
          </motion.div>
        )}
      </div>
    </motion.section>
  );
}

// Social Links Component
export function SocialLinks({
  links = {
    spotify: "https://spotify.com/artist/band",
    apple: "https://music.apple.com/artist/band",
    youtube: "https://youtube.com/band",
    instagram: "https://instagram.com/band",
    twitter: "https://twitter.com/band",
    facebook: "https://facebook.com/band",
    soundcloud: "https://soundcloud.com/band"
  },
  showLabels = false,
  className = ""
}: {
  links?: Record<string, string>;
  showLabels?: boolean;
  className?: string;
}) {
  const socialIcons = {
    spotify: { icon: Spotify, color: 'text-green-400', label: 'Spotify' },
    apple: { icon: Apple, color: 'text-gray-300', label: 'Apple Music' },
    youtube: { icon: Youtube, color: 'text-red-400', label: 'YouTube' },
    instagram: { icon: Instagram, color: 'text-pink-400', label: 'Instagram' },
    twitter: { icon: Twitter, color: 'text-blue-400', label: 'Twitter' },
    facebook: { icon: Facebook, color: 'text-blue-500', label: 'Facebook' },
    soundcloud: { icon: SoundCloud, color: 'text-orange-400', label: 'SoundCloud' }
  };

  return (
    <motion.div 
      className={`flex flex-wrap items-center justify-center gap-4 ${className}`}
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      data-testid="social-links"
    >
      {Object.entries(links).map(([platform, url], index) => {
        const social = socialIcons[platform as keyof typeof socialIcons];
        if (!social) return null;

        const Icon = social.icon;

        return (
          <motion.a
            key={platform}
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className={`flex items-center space-x-2 p-3 rounded-full bg-gray-800 hover:bg-gray-700 transition-colors ${social.color} hover:scale-110`}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: index * 0.1, duration: 0.3 }}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.95 }}
          >
            <Icon className="w-5 h-5" />
            {showLabels && <span className="text-sm font-medium">{social.label}</span>}
          </motion.a>
        );
      })}
    </motion.div>
  );
}

// Photo Gallery Component
export function PhotoGallery({
  images = [
    { src: "/images/gallery1.jpg", alt: "Live performance", caption: "Electric night at The Venue" },
    { src: "/images/gallery2.jpg", alt: "Studio session", caption: "Recording our latest album" },
    { src: "/images/gallery3.jpg", alt: "Band backstage", caption: "Behind the scenes" },
    { src: "/images/gallery4.jpg", alt: "Fan interaction", caption: "Meeting our amazing fans" },
    { src: "/images/gallery5.jpg", alt: "Sound check", caption: "Getting ready for the show" },
    { src: "/images/gallery6.jpg", alt: "Band together", caption: "The team that rocks together" }
  ],
  columns = 3,
  className = ""
}: {
  images?: Array<{ src: string; alt: string; caption: string }>;
  columns?: number;
  className?: string;
}) {
  const [selectedImage, setSelectedImage] = useState<number | null>(null);

  return (
    <motion.section 
      className={`py-16 ${className}`}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.8 }}
      data-testid="photo-gallery"
    >
      <div className="max-w-6xl mx-auto px-4">
        <motion.h2 
          className="text-4xl font-bold text-center mb-12 text-white"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.6 }}
        >
          Photo Gallery
        </motion.h2>

        <div className={`grid grid-cols-1 md:grid-cols-${columns} gap-4`}>
          {images.map((image, index) => (
            <motion.div
              key={index}
              className="relative group cursor-pointer overflow-hidden rounded-lg"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: index * 0.1, duration: 0.5 }}
              whileHover={{ scale: 1.05 }}
              onClick={() => setSelectedImage(index)}
            >
              <img
                src={image.src}
                alt={image.alt}
                className="w-full h-64 object-cover transition-transform duration-300 group-hover:scale-110"
              />
              <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                <div className="text-center text-white">
                  <p className="text-sm font-medium">{image.caption}</p>
                  <Button variant="ghost" size="sm" className="mt-2 text-white hover:text-orange-400">
                    <ExternalLink className="w-4 h-4 mr-2" />
                    View Full Size
                  </Button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Lightbox Modal would go here */}
    </motion.section>
  );
}