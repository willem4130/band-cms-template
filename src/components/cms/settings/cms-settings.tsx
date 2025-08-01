/**
 * CMS Settings Component
 * Website configuration and administrative settings
 */

'use client';

import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { 
  Settings,
  Globe,
  Shield,
  Database,
  Mail,
  Zap,
  Users,
  Code,
  Search,
  Bell,
  Download,
  Upload,
  Save,
  RefreshCw,
  AlertTriangle,
  CheckCircle,
  Info,
  Eye,
  Lock
} from 'lucide-react';

export function CMSSettings() {
  const [activeTab, setActiveTab] = useState('general');
  const [settings, setSettings] = useState({
    general: {
      siteName: 'Neon Voltage',
      siteDescription: 'Electrifying the music scene with our unique sound',
      siteUrl: 'https://neonvoltage.com',
      adminEmail: 'admin@neonvoltage.com',
      timezone: 'America/New_York',
      language: 'en',
      enableMaintenanceMode: false
    },
    seo: {
      metaTitleTemplate: '%s | Neon Voltage',
      metaDescription: 'Experience the electrifying sound of Neon Voltage - electronic rock music that energizes and inspires.',
      keywords: 'electronic rock, music, band, live shows, albums',
      googleAnalyticsId: 'GA-XXXXXXXXX',
      googleTagManagerId: '',
      enableSitemap: true,
      enableRobotsTxt: true,
      enableSchema: true
    },
    security: {
      enableTwoFactor: false,
      sessionTimeout: 60,
      maxLoginAttempts: 5,
      enableCaptcha: true,
      enablePasswordPolicy: true,
      enableActivityLog: true,
      allowRegistration: false
    },
    performance: {
      enableCaching: true,
      cacheExpiration: 3600,
      enableImageOptimization: true,
      enableLazyLoading: true,
      enableMinification: true,
      enableGzip: true,
      cdnEnabled: false,
      cdnUrl: ''
    },
    email: {
      smtpHost: '',
      smtpPort: 587,
      smtpUsername: '',
      smtpPassword: '',
      fromEmail: 'noreply@neonvoltage.com',
      fromName: 'Neon Voltage',
      enableNotifications: true
    },
    social: {
      facebookUrl: 'https://facebook.com/neonvoltage',
      instagramUrl: 'https://instagram.com/neonvoltage',
      twitterUrl: 'https://twitter.com/neonvoltage',
      youtubeUrl: 'https://youtube.com/neonvoltage',
      spotifyUrl: 'https://spotify.com/artist/neonvoltage',
      appleMusicUrl: ''
    },
    integrations: {
      enableGoogleAnalytics: true,
      enableFacebookPixel: false,
      enableHotjar: false,
      enableIntercom: false,
      enableStripe: false,
      enableMailchimp: false
    }
  });

  const [isLoading, setIsLoading] = useState(false);
  const [lastSaved, setLastSaved] = useState<Date | null>(null);

  const updateSetting = (category: keyof typeof settings, key: string, value: any) => {
    setSettings(prev => ({
      ...prev,
      [category]: {
        ...prev[category],
        [key]: value
      }
    }));
  };

  const saveSettings = async () => {
    setIsLoading(true);
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      setLastSaved(new Date());
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Settings</h1>
          <p className="text-gray-600 dark:text-gray-400">
            Configure your website settings and preferences
          </p>
        </div>
        <div className="flex items-center space-x-2">
          {lastSaved && (
            <span className="text-sm text-gray-500">
              Last saved: {lastSaved.toLocaleTimeString()}
            </span>
          )}
          <Button onClick={saveSettings} disabled={isLoading}>
            <Save className="w-4 h-4 mr-2" />
            {isLoading ? 'Saving...' : 'Save Settings'}
          </Button>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-7">
          <TabsTrigger value="general">General</TabsTrigger>
          <TabsTrigger value="seo">SEO</TabsTrigger>
          <TabsTrigger value="security">Security</TabsTrigger>
          <TabsTrigger value="performance">Performance</TabsTrigger>
          <TabsTrigger value="email">Email</TabsTrigger>
          <TabsTrigger value="social">Social</TabsTrigger>
          <TabsTrigger value="integrations">Integrations</TabsTrigger>
        </TabsList>

        {/* General Settings */}
        <TabsContent value="general" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Globe className="w-5 h-5" />
                <span>Site Information</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="siteName">Site Name</Label>
                  <Input
                    id="siteName"
                    value={settings.general.siteName}
                    onChange={(e) => updateSetting('general', 'siteName', e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="siteUrl">Site URL</Label>
                  <Input
                    id="siteUrl"
                    value={settings.general.siteUrl}
                    onChange={(e) => updateSetting('general', 'siteUrl', e.target.value)}
                  />
                </div>
              </div>
              
              <div>
                <Label htmlFor="siteDescription">Site Description</Label>
                <Textarea
                  id="siteDescription"
                  value={settings.general.siteDescription}
                  onChange={(e) => updateSetting('general', 'siteDescription', e.target.value)}
                  rows={3}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="adminEmail">Admin Email</Label>
                  <Input
                    id="adminEmail"
                    type="email"
                    value={settings.general.adminEmail}
                    onChange={(e) => updateSetting('general', 'adminEmail', e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="timezone">Timezone</Label>
                  <select
                    id="timezone"
                    value={settings.general.timezone}
                    onChange={(e) => updateSetting('general', 'timezone', e.target.value)}
                    className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800"
                  >
                    <option value="America/New_York">Eastern Time</option>
                    <option value="America/Chicago">Central Time</option>
                    <option value="America/Denver">Mountain Time</option>
                    <option value="America/Los_Angeles">Pacific Time</option>
                    <option value="UTC">UTC</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <Label>Maintenance Mode</Label>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Put the site in maintenance mode for updates
                  </p>
                </div>
                <Switch
                  checked={settings.general.enableMaintenanceMode}
                  onCheckedChange={(checked) => updateSetting('general', 'enableMaintenanceMode', checked)}
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* SEO Settings */}
        <TabsContent value="seo" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Search className="w-5 h-5" />
                <span>Search Engine Optimization</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="metaTitleTemplate">Meta Title Template</Label>
                <Input
                  id="metaTitleTemplate"
                  value={settings.seo.metaTitleTemplate}
                  onChange={(e) => updateSetting('seo', 'metaTitleTemplate', e.target.value)}
                  placeholder="%s | Your Site Name"
                />
                <p className="text-xs text-gray-500 mt-1">Use %s as placeholder for page title</p>
              </div>

              <div>
                <Label htmlFor="metaDescription">Default Meta Description</Label>
                <Textarea
                  id="metaDescription"
                  value={settings.seo.metaDescription}
                  onChange={(e) => updateSetting('seo', 'metaDescription', e.target.value)}
                  rows={3}
                />
              </div>

              <div>
                <Label htmlFor="keywords">Keywords</Label>
                <Input
                  id="keywords"
                  value={settings.seo.keywords}
                  onChange={(e) => updateSetting('seo', 'keywords', e.target.value)}
                  placeholder="keyword1, keyword2, keyword3"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="googleAnalyticsId">Google Analytics ID</Label>
                  <Input
                    id="googleAnalyticsId"
                    value={settings.seo.googleAnalyticsId}
                    onChange={(e) => updateSetting('seo', 'googleAnalyticsId', e.target.value)}
                    placeholder="GA-XXXXXXXXX"
                  />
                </div>
                <div>
                  <Label htmlFor="googleTagManagerId">Google Tag Manager ID</Label>
                  <Input
                    id="googleTagManagerId"
                    value={settings.seo.googleTagManagerId}
                    onChange={(e) => updateSetting('seo', 'googleTagManagerId', e.target.value)}
                    placeholder="GTM-XXXXXXX"
                  />
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <Label>Generate Sitemap</Label>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Automatically generate XML sitemap
                    </p>
                  </div>
                  <Switch
                    checked={settings.seo.enableSitemap}
                    onCheckedChange={(checked) => updateSetting('seo', 'enableSitemap', checked)}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <Label>Generate Robots.txt</Label>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Automatically generate robots.txt file
                    </p>
                  </div>
                  <Switch
                    checked={settings.seo.enableRobotsTxt}
                    onCheckedChange={(checked) => updateSetting('seo', 'enableRobotsTxt', checked)}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <Label>Schema Markup</Label>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Add structured data markup
                    </p>
                  </div>
                  <Switch
                    checked={settings.seo.enableSchema}
                    onCheckedChange={(checked) => updateSetting('seo', 'enableSchema', checked)}
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Security Settings */}
        <TabsContent value="security" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Shield className="w-5 h-5" />
                <span>Security Settings</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="sessionTimeout">Session Timeout (minutes)</Label>
                  <Input
                    id="sessionTimeout"
                    type="number"
                    value={settings.security.sessionTimeout}
                    onChange={(e) => updateSetting('security', 'sessionTimeout', parseInt(e.target.value))}
                  />
                </div>
                <div>
                  <Label htmlFor="maxLoginAttempts">Max Login Attempts</Label>
                  <Input
                    id="maxLoginAttempts"
                    type="number"
                    value={settings.security.maxLoginAttempts}
                    onChange={(e) => updateSetting('security', 'maxLoginAttempts', parseInt(e.target.value))}
                  />
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <Label>Two-Factor Authentication</Label>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Require 2FA for admin login
                    </p>
                  </div>
                  <Switch
                    checked={settings.security.enableTwoFactor}
                    onCheckedChange={(checked) => updateSetting('security', 'enableTwoFactor', checked)}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <Label>CAPTCHA Protection</Label>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Enable CAPTCHA on forms
                    </p>
                  </div>
                  <Switch
                    checked={settings.security.enableCaptcha}
                    onCheckedChange={(checked) => updateSetting('security', 'enableCaptcha', checked)}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <Label>Password Policy</Label>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Enforce strong password requirements
                    </p>
                  </div>
                  <Switch
                    checked={settings.security.enablePasswordPolicy}
                    onCheckedChange={(checked) => updateSetting('security', 'enablePasswordPolicy', checked)}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <Label>Activity Logging</Label>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Log admin actions and changes
                    </p>
                  </div>
                  <Switch
                    checked={settings.security.enableActivityLog}
                    onCheckedChange={(checked) => updateSetting('security', 'enableActivityLog', checked)}
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Performance Settings */}
        <TabsContent value="performance" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Zap className="w-5 h-5" />
                <span>Performance Optimization</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="cacheExpiration">Cache Expiration (seconds)</Label>
                <Input
                  id="cacheExpiration"
                  type="number"
                  value={settings.performance.cacheExpiration}
                  onChange={(e) => updateSetting('performance', 'cacheExpiration', parseInt(e.target.value))}
                />
              </div>

              <div>
                <Label htmlFor="cdnUrl">CDN URL (optional)</Label>
                <Input
                  id="cdnUrl"
                  value={settings.performance.cdnUrl}
                  onChange={(e) => updateSetting('performance', 'cdnUrl', e.target.value)}
                  placeholder="https://cdn.yoursite.com"
                />
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <Label>Enable Caching</Label>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Cache pages for better performance
                    </p>
                  </div>
                  <Switch
                    checked={settings.performance.enableCaching}
                    onCheckedChange={(checked) => updateSetting('performance', 'enableCaching', checked)}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <Label>Image Optimization</Label>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Automatically optimize images
                    </p>
                  </div>
                  <Switch
                    checked={settings.performance.enableImageOptimization}
                    onCheckedChange={(checked) => updateSetting('performance', 'enableImageOptimization', checked)}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <Label>Lazy Loading</Label>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Load images when they come into view
                    </p>
                  </div>
                  <Switch
                    checked={settings.performance.enableLazyLoading}
                    onCheckedChange={(checked) => updateSetting('performance', 'enableLazyLoading', checked)}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <Label>Code Minification</Label>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Minify CSS and JavaScript
                    </p>
                  </div>
                  <Switch
                    checked={settings.performance.enableMinification}
                    onCheckedChange={(checked) => updateSetting('performance', 'enableMinification', checked)}
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Email Settings */}
        <TabsContent value="email" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Mail className="w-5 h-5" />
                <span>Email Configuration</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="smtpHost">SMTP Host</Label>
                  <Input
                    id="smtpHost"
                    value={settings.email.smtpHost}
                    onChange={(e) => updateSetting('email', 'smtpHost', e.target.value)}
                    placeholder="smtp.gmail.com"
                  />
                </div>
                <div>
                  <Label htmlFor="smtpPort">SMTP Port</Label>
                  <Input
                    id="smtpPort"
                    type="number"
                    value={settings.email.smtpPort}
                    onChange={(e) => updateSetting('email', 'smtpPort', parseInt(e.target.value))}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="smtpUsername">SMTP Username</Label>
                  <Input
                    id="smtpUsername"
                    value={settings.email.smtpUsername}
                    onChange={(e) => updateSetting('email', 'smtpUsername', e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="smtpPassword">SMTP Password</Label>
                  <Input
                    id="smtpPassword"
                    type="password"
                    value={settings.email.smtpPassword}
                    onChange={(e) => updateSetting('email', 'smtpPassword', e.target.value)}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="fromEmail">From Email</Label>
                  <Input
                    id="fromEmail"
                    type="email"
                    value={settings.email.fromEmail}
                    onChange={(e) => updateSetting('email', 'fromEmail', e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="fromName">From Name</Label>
                  <Input
                    id="fromName"
                    value={settings.email.fromName}
                    onChange={(e) => updateSetting('email', 'fromName', e.target.value)}
                  />
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <Label>Email Notifications</Label>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Send email notifications for form submissions
                  </p>
                </div>
                <Switch
                  checked={settings.email.enableNotifications}
                  onCheckedChange={(checked) => updateSetting('email', 'enableNotifications', checked)}
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Social Media Settings */}
        <TabsContent value="social" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Social Media Links</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="facebookUrl">Facebook URL</Label>
                  <Input
                    id="facebookUrl"
                    value={settings.social.facebookUrl}
                    onChange={(e) => updateSetting('social', 'facebookUrl', e.target.value)}
                    placeholder="https://facebook.com/yourband"
                  />
                </div>
                <div>
                  <Label htmlFor="instagramUrl">Instagram URL</Label>
                  <Input
                    id="instagramUrl"
                    value={settings.social.instagramUrl}
                    onChange={(e) => updateSetting('social', 'instagramUrl', e.target.value)}
                    placeholder="https://instagram.com/yourband"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="twitterUrl">Twitter URL</Label>
                  <Input
                    id="twitterUrl"
                    value={settings.social.twitterUrl}
                    onChange={(e) => updateSetting('social', 'twitterUrl', e.target.value)}
                    placeholder="https://twitter.com/yourband"
                  />
                </div>
                <div>
                  <Label htmlFor="youtubeUrl">YouTube URL</Label>
                  <Input
                    id="youtubeUrl"
                    value={settings.social.youtubeUrl}
                    onChange={(e) => updateSetting('social', 'youtubeUrl', e.target.value)}
                    placeholder="https://youtube.com/yourband"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="spotifyUrl">Spotify URL</Label>
                  <Input
                    id="spotifyUrl"
                    value={settings.social.spotifyUrl}
                    onChange={(e) => updateSetting('social', 'spotifyUrl', e.target.value)}
                    placeholder="https://spotify.com/artist/yourband"
                  />
                </div>
                <div>
                  <Label htmlFor="appleMusicUrl">Apple Music URL</Label>
                  <Input
                    id="appleMusicUrl"
                    value={settings.social.appleMusicUrl}
                    onChange={(e) => updateSetting('social', 'appleMusicUrl', e.target.value)}
                    placeholder="https://music.apple.com/artist/yourband"
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Integrations Settings */}
        <TabsContent value="integrations" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Third-Party Integrations</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <Label>Google Analytics</Label>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Track website analytics
                    </p>
                  </div>
                  <Switch
                    checked={settings.integrations.enableGoogleAnalytics}
                    onCheckedChange={(checked) => updateSetting('integrations', 'enableGoogleAnalytics', checked)}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <Label>Facebook Pixel</Label>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Track conversions and build audiences
                    </p>
                  </div>
                  <Switch
                    checked={settings.integrations.enableFacebookPixel}
                    onCheckedChange={(checked) => updateSetting('integrations', 'enableFacebookPixel', checked)}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <Label>Hotjar</Label>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Heatmaps and user recordings
                    </p>
                  </div>
                  <Switch
                    checked={settings.integrations.enableHotjar}
                    onCheckedChange={(checked) => updateSetting('integrations', 'enableHotjar', checked)}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <Label>Stripe</Label>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Payment processing
                    </p>
                  </div>
                  <Switch
                    checked={settings.integrations.enableStripe}
                    onCheckedChange={(checked) => updateSetting('integrations', 'enableStripe', checked)}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <Label>Mailchimp</Label>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Email marketing automation
                    </p>
                  </div>
                  <Switch
                    checked={settings.integrations.enableMailchimp}
                    onCheckedChange={(checked) => updateSetting('integrations', 'enableMailchimp', checked)}
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* System Status */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Database className="w-5 h-5" />
            <span>System Status</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center">
              <div className="flex items-center justify-center mb-2">
                <CheckCircle className="w-8 h-8 text-green-500" />
              </div>
              <h3 className="font-semibold text-gray-900 dark:text-white">Database</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">Connected</p>
            </div>
            <div className="text-center">
              <div className="flex items-center justify-center mb-2">
                <CheckCircle className="w-8 h-8 text-green-500" />
              </div>
              <h3 className="font-semibold text-gray-900 dark:text-white">Cache</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">Active</p>
            </div>
            <div className="text-center">
              <div className="flex items-center justify-center mb-2">
                <AlertTriangle className="w-8 h-8 text-yellow-500" />
              </div>
              <h3 className="font-semibold text-gray-900 dark:text-white">Email</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">Not Configured</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}