'use client';

import { useState } from 'react';
import { useTheme } from '@/components/theme/theme-provider';
import { ThemeSwitcher, AdminThemeSwitcher } from '@/components/theme/theme-switcher';
import { Play, Pause, Music } from 'lucide-react';

export function ThemeShowcase() {
  const { themeDefinition, availableThemes } = useTheme();
  const [isPlaying, setIsPlaying] = useState(false);

  if (!themeDefinition) return null;

  const mockBandData = {
    name: `${themeDefinition.name} Band`,
    genre: themeDefinition.genre,
    description: themeDefinition.description,
    targetAudience: themeDefinition.targetAudience.join(', '),
    mood: themeDefinition.mood.join(' • '),
  };

  return (
    <div className="min-h-screen bg-bg-primary transition-theme">
      {/* Header */}
      <header className="nav-theme px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <Music className="w-8 h-8 text-primary" />
            <h1 className="text-xl font-display font-bold text-text-primary">
              {mockBandData.name}
            </h1>
          </div>
          
          <nav className="hidden md:flex items-center space-x-6">
            <a href="#" className="nav-link-theme">Home</a>
            <a href="#" className="nav-link-theme">Music</a>
            <a href="#" className="nav-link-theme">Tours</a>
            <a href="#" className="nav-link-theme">About</a>
            <a href="#" className="nav-link-theme">Contact</a>
          </nav>
          
          <div className="flex items-center space-x-4">
            <ThemeSwitcher className="w-64" />
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="px-6 py-16 bg-gradient-theme">
        <div className="max-w-7xl mx-auto text-center">
          <h2 className="text-5xl md:text-7xl font-display font-bold text-text-primary mb-6">
            {mockBandData.name}
          </h2>
          <p className="text-xl md:text-2xl text-text-secondary mb-8 max-w-3xl mx-auto">
            {mockBandData.description}
          </p>
          <div className="flex flex-wrap justify-center gap-4 mb-12">
            <button 
              onClick={() => setIsPlaying(!isPlaying)}
              className="btn-theme-primary px-8 py-4 rounded-lg flex items-center space-x-2"
            >
              {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
              <span>{isPlaying ? 'Pause' : 'Play'} Latest Track</span>
            </button>
            <button className="btn-theme-secondary px-8 py-4 rounded-lg">
              View Tour Dates
            </button>
          </div>
        </div>
      </section>

      {/* Content Grid */}
      <section className="px-6 py-16">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            
            {/* Latest Album Card */}
            <div className="card-theme p-6 rounded-lg">
              <div className="w-full h-48 bg-gradient-theme rounded-lg mb-4 flex items-center justify-center">
                <Music className="w-16 h-16 text-white/80" />
              </div>
              <h3 className="text-xl font-display font-bold text-text-primary mb-2">
                Latest Album
              </h3>
              <p className="text-text-secondary mb-4">
                Our newest collection featuring {themeDefinition.genre} influences
              </p>
              <button className="btn-theme-ghost px-4 py-2 rounded">
                Listen Now
              </button>
            </div>

            {/* Tour Dates Card */}
            <div className="card-theme p-6 rounded-lg">
              <h3 className="text-xl font-display font-bold text-text-primary mb-4">
                Upcoming Shows
              </h3>
              <div className="space-y-3">
                {['New York', 'Los Angeles', 'Chicago'].map((city) => (
                  <div key={city} className="flex justify-between items-center py-2 border-b border-text-secondary/20">
                    <span className="text-text-primary">{city}</span>
                    <span className="text-text-secondary text-sm">Feb 2025</span>
                  </div>
                ))}
              </div>
              <button className="btn-theme-ghost px-4 py-2 rounded mt-4 w-full">
                View All Dates
              </button>
            </div>

            {/* About Card */}
            <div className="card-theme p-6 rounded-lg">
              <h3 className="text-xl font-display font-bold text-text-primary mb-4">
                About Us
              </h3>
              <p className="text-text-secondary mb-4">
                Genre: <span className="text-text-accent capitalize">{mockBandData.genre}</span>
              </p>
              <p className="text-text-secondary mb-4">
                Mood: {mockBandData.mood}
              </p>
              <p className="text-text-secondary mb-4">
                Audience: {mockBandData.targetAudience}
              </p>
              <button className="btn-theme-ghost px-4 py-2 rounded">
                Read More
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Newsletter Section */}
      <section className="px-6 py-16 bg-bg-secondary">
        <div className="max-w-4xl mx-auto text-center">
          <h3 className="text-3xl font-display font-bold text-text-primary mb-4">
            Stay Updated
          </h3>
          <p className="text-text-secondary mb-8">
            Get the latest news, tour dates, and exclusive content
          </p>
          <form className="flex flex-col sm:flex-row gap-4 max-w-md mx-auto">
            <input
              type="email"
              placeholder="Enter your email"
              className="input-theme px-4 py-3 rounded-lg flex-1"
            />
            <button className="btn-theme-primary px-6 py-3 rounded-lg">
              Subscribe
            </button>
          </form>
        </div>
      </section>

      {/* Admin Panel (Demo) */}
      <section className="px-6 py-16 bg-bg-tertiary">
        <div className="max-w-4xl mx-auto">
          <div className="bg-bg-secondary rounded-lg p-6 border border-text-secondary/20">
            <h3 className="text-2xl font-display font-bold text-text-primary mb-6">
              Theme Management (Admin Demo)
            </h3>
            <AdminThemeSwitcher />
            
            <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-primary">{availableThemes.length}</div>
                <div className="text-sm text-text-secondary">Total Themes</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-accent">7</div>
                <div className="text-sm text-text-secondary">Music Genres</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-secondary">100%</div>
                <div className="text-sm text-text-secondary">WCAG Compliant</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="px-6 py-8 bg-bg-primary border-t border-text-secondary/20">
        <div className="max-w-7xl mx-auto text-center">
          <p className="text-text-secondary">
            © 2025 {mockBandData.name}. Powered by Music CMS Platform.
          </p>
          <p className="text-sm text-text-secondary/70 mt-2">
            Theme: {themeDefinition.name} • Genre: {themeDefinition.genre} • 
            Market: {themeDefinition.marketSegment}
          </p>
        </div>
      </footer>
    </div>
  );
}