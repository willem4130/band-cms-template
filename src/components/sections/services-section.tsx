'use client';

import React from 'react';
import { GSAPTextSection, GSAPFeaturesSection, GSAPMusicCard } from '@/components/animations/gsap-section';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useTheme } from '@/components/layout/theme-provider';
import { 
  Music, 
  Headphones, 
  Mic, 
  Volume2, 
  Radio, 
  Disc3, 
  Calendar,
  Users,
  Camera,
  Video,
  Guitar,
  Piano,
  ArrowRight,
  Star,
  Clock,
  DollarSign
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface Service {
  id: string;
  title: string;
  description: string;
  icon: React.ReactNode;
  price?: string;
  duration?: string;
  features: string[];
  popular?: boolean;
  category: 'recording' | 'performance' | 'production' | 'lessons' | 'events';
}

interface ServicesSectionProps {
  title?: string;
  subtitle?: string;
  services?: Service[];
  showPricing?: boolean;
  className?: string;
}

const defaultServices: Service[] = [
  {
    id: 'recording',
    title: 'Studio Recording',
    description: 'Professional recording sessions in state-of-the-art facilities with experienced engineers.',
    icon: <Mic className="h-6 w-6" />,
    price: '$150/hour',
    duration: '4-8 hours',
    category: 'recording',
    features: [
      'Professional mixing & mastering',
      'Multi-track recording',
      'Live room & isolation booths',
      'High-end microphones & preamps',
      'Digital & analog equipment'
    ]
  },
  {
    id: 'production',
    title: 'Music Production',
    description: 'Complete production services from concept to final master, including arrangement and sound design.',
    icon: <Headphones className="h-6 w-6" />,
    price: '$500/track',
    duration: '1-3 weeks',
    category: 'production',
    popular: true,
    features: [
      'Song arrangement & composition',
      'Sound design & synthesis',
      'MIDI programming',
      'Vocal production & tuning',
      'Final mixing & mastering'
    ]
  },
  {
    id: 'live-performance',
    title: 'Live Performances',
    description: 'Energetic live shows for festivals, venues, and private events with full technical support.',
    icon: <Volume2 className="h-6 w-6" />,
    price: 'Contact for quote',
    duration: '2-4 hours',
    category: 'performance',
    features: [
      'Full band setup',
      'Professional sound system',
      'Stage lighting design',
      'Technical crew included',
      'Custom setlist curation'
    ]
  },
  {
    id: 'music-lessons',
    title: 'Music Lessons',
    description: 'One-on-one instruction for various instruments and music theory from experienced musicians.',
    icon: <Piano className="h-6 w-6" />,
    price: '$80/lesson',
    duration: '1 hour',
    category: 'lessons',
    features: [
      'Beginner to advanced levels',
      'Multiple instrument options',
      'Music theory & composition',
      'Performance techniques',
      'Flexible scheduling'
    ]
  },
  {
    id: 'event-planning',
    title: 'Music Events',
    description: 'Complete event planning and coordination for concerts, festivals, and music showcases.',
    icon: <Calendar className="h-6 w-6" />,
    price: 'Custom pricing',
    duration: 'Project-based',
    category: 'events',
    features: [
      'Venue booking & coordination',
      'Artist booking & management',
      'Sound & lighting setup',
      'Marketing & promotion',
      'On-site event management'
    ]
  },
  {
    id: 'video-production',
    title: 'Music Videos',
    description: 'Professional music video production from concept development to final edit.',
    icon: <Video className="h-6 w-6" />,
    price: '$2000/video',
    duration: '2-4 weeks',
    category: 'production',
    features: [
      'Concept development',
      '4K video production',
      'Professional editing',
      'Color grading & effects',
      'Multi-location shooting'
    ]
  }
];

export function ServicesSection({
  title = "Our Services",
  subtitle = "Professional music services tailored to your needs",
  services = defaultServices,
  showPricing = true,
  className,
}: ServicesSectionProps) {
  const { genre, themeConfig } = useTheme();

  const getCategoryColor = (category: Service['category']) => {
    const colors = {
      recording: 'bg-blue-500',
      performance: 'bg-red-500',
      production: 'bg-purple-500',
      lessons: 'bg-green-500',
      events: 'bg-orange-500',
    };
    return colors[category];
  };

  const getCategoryIcon = (category: Service['category']) => {
    const icons = {
      recording: <Mic className="h-4 w-4" />,
      performance: <Volume2 className="h-4 w-4" />,
      production: <Headphones className="h-4 w-4" />,
      lessons: <Guitar className="h-4 w-4" />,
      events: <Calendar className="h-4 w-4" />,
    };
    return icons[category];
  };

  return (
    <section className={cn('py-20 bg-muted/30', className)}>
      <div className="container">
        {/* Section Header */}
        <GSAPTextSection>
          <div className="text-center mb-16">
            <h2 className="text-3xl font-heading font-bold tracking-tighter sm:text-4xl mb-4">
              {title}
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              {subtitle}
            </p>
          </div>
        </GSAPTextSection>

        {/* Services Grid */}
        <GSAPFeaturesSection className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          {services.map((service, index) => (
            <GSAPMusicCard key={service.id}>
              <Card className={cn(
                'h-full hover:shadow-xl transition-all duration-300 relative overflow-hidden',
                service.popular && 'ring-2 ring-primary'
              )}>
                {/* Popular Badge */}
                {service.popular && (
                  <div className="absolute top-4 right-4 z-10">
                    <Badge className="bg-primary text-primary-foreground">
                      <Star className="h-3 w-3 mr-1" />
                      Popular
                    </Badge>
                  </div>
                )}

                {/* Category Badge */}
                <div className="absolute top-4 left-4 z-10">
                  <Badge 
                    variant="secondary" 
                    className={cn(
                      'text-white',
                      getCategoryColor(service.category)
                    )}
                  >
                    {getCategoryIcon(service.category)}
                    <span className="ml-1 capitalize">{service.category}</span>
                  </Badge>
                </div>

                <CardHeader className="pt-12">
                  <div className={cn(
                    'w-12 h-12 rounded-full flex items-center justify-center mb-4',
                    getCategoryColor(service.category),
                    'text-white'
                  )}>
                    {service.icon}
                  </div>
                  
                  <CardTitle className="text-xl mb-2">{service.title}</CardTitle>
                  
                  {showPricing && (
                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                      <div className="flex items-center gap-1">
                        <DollarSign className="h-4 w-4" />
                        <span>{service.price}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Clock className="h-4 w-4" />
                        <span>{service.duration}</span>
                      </div>
                    </div>
                  )}
                </CardHeader>

                <CardContent className="pt-0">
                  <p className="text-muted-foreground mb-6">
                    {service.description}
                  </p>

                  {/* Features List */}
                  <div className="space-y-3 mb-6">
                    {service.features.map((feature, featureIndex) => (
                      <div key={featureIndex} className="flex items-center gap-2 text-sm">
                        <div className="w-1.5 h-1.5 rounded-full bg-primary flex-shrink-0" />
                        <span>{feature}</span>
                      </div>
                    ))}
                  </div>

                  {/* CTA Button */}
                  <Button 
                    className={cn(
                      'w-full',
                      genre === 'rock' && 'bg-red-600 hover:bg-red-700',
                      genre === 'electronic' && 'bg-gradient-to-r from-cyan-500 to-purple-500 hover:from-cyan-600 hover:to-purple-600',
                      genre === 'jazz' && 'bg-amber-600 hover:bg-amber-700',
                      genre === 'classical' && 'bg-purple-600 hover:bg-purple-700',
                      genre === 'pop' && 'bg-gradient-to-r from-pink-500 to-yellow-500 hover:from-pink-600 hover:to-yellow-600'
                    )}
                  >
                    Learn More
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </CardContent>
              </Card>
            </GSAPMusicCard>
          ))}
        </GSAPFeaturesSection>

        {/* Call to Action */}
        <GSAPTextSection delay={0.5}>
          <div className="text-center mt-16">
            <h3 className="text-2xl font-heading font-bold mb-4">
              Ready to Start Your Musical Journey?
            </h3>
            <p className="text-muted-foreground mb-8 max-w-xl mx-auto">
              Get in touch with us to discuss your project requirements and let's create something amazing together.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button 
                size="lg"
                className={cn(
                  'px-8',
                  genre === 'rock' && 'bg-red-600 hover:bg-red-700',
                  genre === 'electronic' && 'bg-gradient-to-r from-cyan-500 to-purple-500 hover:from-cyan-600 hover:to-purple-600',
                  genre === 'jazz' && 'bg-amber-600 hover:bg-amber-700',
                  genre === 'classical' && 'bg-purple-600 hover:bg-purple-700',
                  genre === 'pop' && 'bg-gradient-to-r from-pink-500 to-yellow-500 hover:from-pink-600 hover:to-yellow-600'
                )}
              >
                Book Consultation
                <Calendar className="ml-2 h-5 w-5" />
              </Button>
              <Button variant="outline" size="lg" className="px-8">
                View Portfolio
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </div>
          </div>
        </GSAPTextSection>
      </div>
    </section>
  );
}

// Genre-specific service variants
export function RockServicesSection(props: Partial<ServicesSectionProps>) {
  const rockServices: Service[] = [
    {
      id: 'rock-recording',
      title: 'Rock Recording',
      description: 'High-energy recording sessions designed for rock bands with powerful drum rooms and guitar amps.',
      icon: <Guitar className="h-6 w-6" />,
      price: '$200/hour',
      duration: '6-10 hours',
      category: 'recording',
      popular: true,
      features: [
        'Large live room for full band',
        'Vintage & modern guitar amps',
        'Professional drum recording',
        'Analog mixing console',
        'Rock-focused production'
      ]
    },
    {
      id: 'live-rock-shows',
      title: 'Live Rock Concerts',
      description: 'Explosive live performances that bring the house down with professional sound and lighting.',
      icon: <Volume2 className="h-6 w-6" />,
      price: 'From $3000',
      duration: '3-5 hours',
      category: 'performance',
      features: [
        'High-power sound system',
        'Dynamic stage lighting',
        'Pyrotechnics available',
        'Multi-camera recording',
        'Merchandise booth setup'
      ]
    }
  ];

  return (
    <ServicesSection
      title="Rock Music Services"
      subtitle="Unleash the power of rock with our professional services"
      services={rockServices}
      {...props}
    />
  );
}

export function ElectronicServicesSection(props: Partial<ServicesSectionProps>) {
  const electronicServices: Service[] = [
    {
      id: 'electronic-production',
      title: 'Electronic Production',
      description: 'Cutting-edge electronic music production with the latest software and hardware.',
      icon: <Disc3 className="h-6 w-6" />,
      price: '$300/track',
      duration: '1-2 weeks',
      category: 'production',
      popular: true,
      features: [
        'Advanced synthesizer collection',
        'Digital & analog processing',
        'Beat programming & sequencing',
        'Sound design & sampling',
        'Club-ready mastering'
      ]
    },
    {
      id: 'dj-events',
      title: 'DJ Performances',
      description: 'Professional DJ services for clubs, festivals, and private events.',
      icon: <Radio className="h-6 w-6" />,
      price: 'From $1500',
      duration: '2-8 hours',
      category: 'performance',
      features: [
        'Professional DJ equipment',
        'Custom light shows',
        'Crowd-reading expertise',
        'Multi-genre mixing',
        'Live streaming setup'
      ]
    }
  ];

  return (
    <ServicesSection
      title="Electronic Music Services"
      subtitle="Innovative electronic music production and performance"
      services={electronicServices}
      {...props}
    />
  );
}

export function JazzServicesSection(props: Partial<ServicesSectionProps>) {
  const jazzServices: Service[] = [
    {
      id: 'jazz-recording',
      title: 'Jazz Recording',
      description: 'Intimate recording sessions that capture the nuance and improvisation of jazz music.',
      icon: <Piano className="h-6 w-6" />,
      price: '$180/hour',
      duration: '4-8 hours',
      category: 'recording',
      popular: true,
      features: [
        'Acoustic-optimized studio',
        'Vintage microphone collection',
        'Live ensemble recording',
        'Minimal overdubbing approach',
        'Jazz-specialized mixing'
      ]
    },
    {
      id: 'jazz-lessons',
      title: 'Jazz Instruction',
      description: 'Master the art of jazz with lessons from experienced professionals.',
      icon: <Users className="h-6 w-6" />,
      price: '$100/lesson',
      duration: '1-2 hours',
      category: 'lessons',
      features: [
        'Improvisation techniques',
        'Jazz theory & harmony',
        'Standard repertoire',
        'Ensemble playing',
        'Performance coaching'
      ]
    }
  ];

  return (
    <ServicesSection
      title="Jazz Music Services"
      subtitle="Preserving and advancing the art of jazz music"
      services={jazzServices}
      {...props}
    />
  );
}