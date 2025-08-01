'use client';

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  TrendingUp, 
  Users, 
  Eye, 
  Music, 
  Calendar,
  Image,
  FileText,
  BarChart3,
  Plus,
  ArrowUpRight,
  Play,
  Heart,
  Share2,
  Download,
  Clock,
  Globe,
  Zap
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface AnalyticsCard {
  title: string;
  value: string | number;
  change: number;
  changeLabel: string;
  icon: React.ComponentType<{ className?: string }>;
  color: string;
  trend: 'up' | 'down' | 'neutral';
}

interface QuickAction {
  title: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  href: string;
  badge?: string;
  color: string;
}

interface RecentActivity {
  id: string;
  type: 'content' | 'media' | 'analytics' | 'user';
  title: string;
  description: string;
  timestamp: Date;
  icon: React.ComponentType<{ className?: string }>;
}

export function CmsDashboard() {
  const [timeRange, setTimeRange] = useState<'24h' | '7d' | '30d' | '90d'>('7d');
  const [isLoading, setIsLoading] = useState(true);

  // Simulate loading
  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 1500);
    return () => clearTimeout(timer);
  }, []);

  const analyticsData: AnalyticsCard[] = [
    {
      title: 'Total Visitors',
      value: '12,847',
      change: 12.5,
      changeLabel: 'vs last week',
      icon: Eye,
      color: 'var(--neon-blue)',
      trend: 'up'
    },
    {
      title: 'Fan Engagement',
      value: '94.2%',
      change: 8.3,
      changeLabel: 'engagement rate',
      icon: Heart,
      color: 'var(--neon-primary)',
      trend: 'up'
    },
    {
      title: 'Music Streams',
      value: '45.6K',
      change: -2.1,
      changeLabel: 'this week',
      icon: Play,
      color: 'var(--neon-green)',
      trend: 'down'
    },
    {
      title: 'Social Shares',
      value: '2,394',
      change: 15.7,
      changeLabel: 'new shares',
      icon: Share2,
      color: 'var(--neon-purple)',
      trend: 'up'
    }
  ];

  const quickActions: QuickAction[] = [
    {
      title: 'Create New Page',
      description: 'Add a new page to your website',
      icon: FileText,
      href: '/cms/content/pages/new',
      color: 'var(--neon-blue)'
    },
    {
      title: 'Upload Media',
      description: 'Add photos, videos, or audio files',
      icon: Image,
      href: '/cms/media/upload',
      badge: 'Drag & Drop',
      color: 'var(--neon-green)'
    },
    {
      title: 'Schedule Event',
      description: 'Add upcoming shows or events',
      icon: Calendar,
      href: '/cms/content/events/new',
      color: 'var(--neon-purple)'
    },
    {
      title: 'Customize Theme',
      description: 'Modify colors, fonts, and layout',
      icon: Zap,
      href: '/cms/design/customizer',
      badge: 'New',
      color: 'var(--neon-primary)'
    }
  ];

  const recentActivity: RecentActivity[] = [
    {
      id: '1',
      type: 'content',
      title: 'New blog post published',
      description: '"Summer Tour 2024 Announcement" went live',
      timestamp: new Date(Date.now() - 15 * 60 * 1000),
      icon: FileText
    },
    {
      id: '2',
      type: 'media',
      title: 'Media uploaded',
      description: '12 new concert photos added to gallery',
      timestamp: new Date(Date.now() - 45 * 60 * 1000),
      icon: Image
    },
    {
      id: '3',
      type: 'analytics',
      title: 'Traffic spike detected',
      description: '300% increase in homepage views',
      timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000),
      icon: TrendingUp
    },
    {
      id: '4',
      type: 'user',
      title: 'New fan signup',
      description: '47 new newsletter subscriptions today',
      timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000),
      icon: Users
    }
  ];

  const formatTimeAgo = (date: Date) => {
    const now = new Date();
    const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60));
    
    if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
    if (diffInMinutes < 1440) return `${Math.floor(diffInMinutes / 60)}h ago`;
    return `${Math.floor(diffInMinutes / 1440)}d ago`;
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        {/* Loading Skeleton */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="cms-card loading-shimmer h-32"></div>
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 cms-card loading-shimmer h-64"></div>
          <div className="cms-card loading-shimmer h-64"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="cms-card bg-gradient-to-r from-[var(--neon-primary)]/10 to-[var(--neon-blue)]/10 border-[var(--neon-primary)]/20"
      >
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-[var(--text-primary)] mb-2">
              Welcome back, Admin
            </h1>
            <p className="text-[var(--text-secondary)]">
              Here's what's happening with your band website today.
            </p>
          </div>
          <div className="hidden md:flex items-center space-x-2">
            <div className="text-right">
              <div className="text-sm text-[var(--text-secondary)]">Last updated</div>
              <div className="text-sm font-medium text-[var(--text-primary)]">
                {new Date().toLocaleTimeString()}
              </div>
            </div>
            <div className="w-8 h-8 bg-gradient-to-br from-[var(--neon-primary)] to-[var(--neon-blue)] rounded-full flex items-center justify-center neon-glow">
              <Zap className="w-4 h-4 text-black" />
            </div>
          </div>
        </div>
      </motion.div>

      {/* Analytics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {analyticsData.map((card, index) => (
          <motion.div
            key={card.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="cms-card group cursor-pointer hover:scale-105 transition-transform duration-200"
          >
            <div className="flex items-center justify-between mb-4">
              <div className={`p-2 rounded-lg bg-[${card.color}]/10 border border-[${card.color}]/20`}>
                <card.icon 
                  className="w-5 h-5" 
                  style={{ color: card.color }}
                />
              </div>
              <ArrowUpRight className="w-4 h-4 text-[var(--text-tertiary)] group-hover:text-[var(--neon-primary)] transition-colors" />
            </div>
            
            <div className="space-y-1">
              <h3 className="text-sm font-medium text-[var(--text-secondary)]">
                {card.title}
              </h3>
              <div className="text-2xl font-bold text-[var(--text-primary)]">
                {card.value}
              </div>
              <div className="flex items-center space-x-1 text-xs">
                <TrendingUp 
                  className={cn(
                    "w-3 h-3",
                    card.trend === 'up' ? "text-[var(--neon-green)]" : 
                    card.trend === 'down' ? "text-[var(--neon-red)] rotate-180" : 
                    "text-[var(--text-tertiary)]"
                  )}
                />
                <span 
                  className={cn(
                    "font-medium",
                    card.trend === 'up' ? "text-[var(--neon-green)]" : 
                    card.trend === 'down' ? "text-[var(--neon-red)]" : 
                    "text-[var(--text-tertiary)]"
                  )}
                >
                  {card.change > 0 ? '+' : ''}{card.change}%
                </span>
                <span className="text-[var(--text-tertiary)]">
                  {card.changeLabel}
                </span>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Quick Actions */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3 }}
          className="lg:col-span-2"
        >
          <div className="cms-card">
            <div className="cms-card-header">
              <h2 className="cms-card-title">Quick Actions</h2>
              <button className="text-sm text-[var(--neon-primary)] hover:underline">
                View all
              </button>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {quickActions.map((action, index) => (
                <motion.a
                  key={action.title}
                  href={action.href}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4 + index * 0.1 }}
                  className="glass-card p-4 group hover:scale-105 transition-all duration-200 relative overflow-hidden"
                >
                  {/* Background gradient */}
                  <div 
                    className="absolute inset-0 opacity-5"
                    style={{ background: `linear-gradient(135deg, ${action.color}, transparent)` }}
                  />
                  
                  <div className="relative z-10">
                    <div className="flex items-center justify-between mb-3">
                      <div 
                        className="p-2 rounded-lg bg-white/5 border border-white/10"
                        style={{ borderColor: `${action.color}20` }}
                      >
                        <action.icon 
                          className="w-5 h-5" 
                          style={{ color: action.color }}
                        />
                      </div>
                      {action.badge && (
                        <span className="text-xs px-2 py-1 bg-[var(--neon-primary)] text-black rounded-full font-bold neon-glow">
                          {action.badge}
                        </span>
                      )}
                    </div>
                    
                    <h3 className="font-semibold text-[var(--text-primary)] mb-1 group-hover:text-[var(--neon-primary)] transition-colors">
                      {action.title}
                    </h3>
                    <p className="text-sm text-[var(--text-secondary)]">
                      {action.description}
                    </p>
                  </div>
                </motion.a>
              ))}
            </div>
          </div>
        </motion.div>

        {/* Recent Activity */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.4 }}
          className="cms-card"
        >
          <div className="cms-card-header">
            <h2 className="cms-card-title">Recent Activity</h2>
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-[var(--neon-green)] rounded-full neon-glow"></div>
              <span className="text-xs text-[var(--text-secondary)]">Live</span>
            </div>
          </div>
          
          <div className="space-y-4 max-h-80 overflow-y-auto cms-scrollbar">
            {recentActivity.map((activity, index) => (
              <motion.div
                key={activity.id}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.5 + index * 0.1 }}
                className="flex items-start space-x-3 p-3 rounded-lg hover:bg-white/2 transition-colors group"
              >
                <div className="p-1.5 rounded-lg bg-white/5 border border-white/10 group-hover:border-[var(--neon-primary)]/20 transition-colors">
                  <activity.icon className="w-4 h-4 text-[var(--text-secondary)] group-hover:text-[var(--neon-primary)] transition-colors" />
                </div>
                
                <div className="flex-1 min-w-0">
                  <h4 className="text-sm font-medium text-[var(--text-primary)] truncate">
                    {activity.title}
                  </h4>
                  <p className="text-xs text-[var(--text-secondary)] mt-1">
                    {activity.description}
                  </p>
                  <div className="flex items-center space-x-1 mt-2">
                    <Clock className="w-3 h-3 text-[var(--text-tertiary)]" />
                    <span className="text-xs text-[var(--text-tertiary)]">
                      {formatTimeAgo(activity.timestamp)}
                    </span>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
          
          <div className="mt-4 pt-4 border-t border-white/10">
            <button className="w-full text-center text-sm text-[var(--neon-primary)] hover:underline">
              View all activity
            </button>
          </div>
        </motion.div>
      </div>

      {/* Performance Chart Placeholder */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
        className="cms-card"
      >
        <div className="cms-card-header">
          <h2 className="cms-card-title">Website Performance</h2>
          <div className="flex items-center space-x-2">
            <select 
              value={timeRange}
              onChange={(e) => setTimeRange(e.target.value as any)}
              className="text-sm glass-input py-1 px-2"
            >
              <option value="24h">Last 24 hours</option>
              <option value="7d">Last 7 days</option>
              <option value="30d">Last 30 days</option>
              <option value="90d">Last 90 days</option>
            </select>
          </div>
        </div>
        
        <div className="h-64 flex items-center justify-center border-2 border-dashed border-white/20 rounded-lg">
          <div className="text-center">
            <BarChart3 className="w-12 h-12 text-[var(--text-tertiary)] mx-auto mb-4" />
            <p className="text-[var(--text-secondary)] mb-2">Performance Chart</p>
            <p className="text-sm text-[var(--text-tertiary)]">
              Integration with analytics library needed
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
}