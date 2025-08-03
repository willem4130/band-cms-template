# 🚨 Next.js Hanging Issue - Complete Debugging Guide

## Problem Summary
Your Next.js server responds with HTTP 200 but pages hang indefinitely. This indicates a **runtime React issue** causing infinite loops or SSR/hydration problems.

## 🎯 Root Cause (Most Likely)
**ThemeProvider SSR/Hydration Issues** - Multiple useEffect hooks accessing localStorage and DOM during server-side rendering.

## 🔍 Step-by-Step Debugging

### Step 1: Test the Debug Page
```bash
npm run dev
# Navigate to: http://localhost:3000/debug
```

**What to look for:**
- If **Test 3** (localStorage) hangs → SSR issue confirmed
- If **Test 5** (Theme simulation) hangs → ThemeProvider problem
- If **Test 6** (Supabase) hangs → Data fetching loops

### Step 2: Quick Fix - Replace ThemeProvider
```bash
# Backup current layout
cp src/app/layout.tsx src/app/layout.backup.tsx

# Replace with fixed version
cp src/components/layout/theme-provider-fixed.tsx src/components/layout/theme-provider.tsx
```

### Step 3: Test Minimal Layout (If Step 2 Doesn't Work)
Replace `src/app/layout.tsx` with:
```tsx
import type { Metadata } from "next";
import { allFontVariables } from "@/lib/fonts";
import "./globals.css";

export const metadata: Metadata = {
  title: "Music Industry Website Template",
  description: "Professional, customizable website template",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${allFontVariables} antialiased theme-neonVoltage dark`}>
        {children}
      </body>
    </html>
  );
}
```

## 🛠️ Specific Fixes Applied

### Fixed ThemeProvider Issues:
1. **SSR-Safe Initialization**: Added `isHydrated` state to prevent SSR access
2. **Batched DOM Updates**: Combined all DOM manipulations into single operation
3. **Safe localStorage Access**: Added try/catch with undefined checks
4. **RequestAnimationFrame**: Ensures DOM is ready before theme application
5. **Memoized Callbacks**: Prevents unnecessary re-renders

### Key Changes:
```tsx
// OLD (Causes Hanging)
useEffect(() => {
  const stored = localStorage.getItem(storageKey); // ❌ SSR unsafe
  // ... immediate DOM manipulation
}, [storageKey, defaultTheme]); // ❌ Multiple dependencies

// NEW (SSR-Safe)
useEffect(() => {
  setIsHydrated(true); // ✅ Mark hydrated first
  const stored = getStoredTheme(); // ✅ Safe accessor
}, []); // ✅ Run once

useEffect(() => {
  if (!isHydrated) return; // ✅ Wait for hydration
  const rafId = requestAnimationFrame(applyTheme); // ✅ Batched updates
  return () => cancelAnimationFrame(rafId);
}, [themeId, isDark, isHydrated]); // ✅ Clear dependencies
```

## 🧪 Testing Your Fix

### Test 1: Debug Page
```bash
# All tests should pass without hanging
http://localhost:3000/debug
```

### Test 2: Main Page
```bash
# Should load without hanging
http://localhost:3000
```

### Test 3: Theme Switching
```bash
# Should switch themes smoothly
# Click theme switcher multiple times rapidly
```

## 🚨 If Still Hanging

### Check Console Errors:
```bash
# Run with verbose logging
npm run dev -- --turbo=false

# Look for these errors:
# - "ReferenceError: localStorage is not defined"
# - "Hydration failed"
# - "Maximum update depth exceeded"
```

### Alternative Suspects:

1. **GSAP Animations**: Check if animations run before DOM ready
2. **Supabase Client**: Verify connection doesn't cause loops
3. **Font Loading**: Large font files might cause timeouts

### Nuclear Option - Disable All Dynamic Features:
```tsx
// In src/app/page.tsx, replace useFutureNostalgiaData with:
const bandData = {
  bandInfo: { name: 'Test Band', tagline: 'Static Data' },
  bandMembers: [],
  discography: [],
  tourDates: [],
  socialMedia: [],
  mediaGallery: [],
  newsPosts: []
};
const loading = false;
const error = null;
```

## 📋 Prevention Checklist

- [ ] ✅ All localStorage access wrapped in `typeof window !== 'undefined'`
- [ ] ✅ DOM manipulation only after `useEffect(() => {}, [])`
- [ ] ✅ `suppressHydrationWarning` used for dynamic content
- [ ] ✅ Loading states prevent premature rendering
- [ ] ✅ Cleanup functions in all useEffect hooks
- [ ] ✅ Memoized callbacks to prevent re-render loops

## 🔄 Recovery Steps

If you need to restore working state:
```bash
# Restore backup
cp src/app/layout.backup.tsx src/app/layout.tsx

# Use minimal theme (no provider)
# Add static theme classes to body in layout.tsx
```

## 📞 Success Indicators

✅ **Fixed when:**
- Debug page loads all tests successfully
- Main page loads within 3 seconds
- Theme switching works smoothly
- No console errors related to hydration
- Server logs show normal request/response cycle

This guide should resolve your hanging issue. The ThemeProvider SSR fix is the most likely solution.