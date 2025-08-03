/**
 * Debug route to isolate hanging issues
 * Access via http://localhost:3000/debug
 */

'use client';

import { useState, useEffect } from 'react';

// Test 1: Completely minimal page
function Test1() {
  return <div>✅ Test 1: Basic React component works</div>;
}

// Test 2: With client-side state
function Test2() {
  const [count, setCount] = useState(0);
  return (
    <div>
      <p>✅ Test 2: State works - Count: {count}</p>
      <button onClick={() => setCount(c => c + 1)}>Increment</button>
    </div>
  );
}

// Test 3: With localStorage (common hanging cause in SSR)
function Test3() {
  const [stored, setStored] = useState<string>('Not tested');
  const [mounted, setMounted] = useState(false);
  
  useEffect(() => {
    setMounted(true);
  }, []);

  const handleStorage = () => {
    if (!mounted) return;
    
    try {
      localStorage.setItem('debug-test', 'value');
      const value = localStorage.getItem('debug-test');
      setStored(value || 'null');
    } catch (error) {
      setStored(`❌ Error: ${error}`);
    }
  };

  return (
    <div>
      <p>Test 3: localStorage - {stored}</p>
      <button onClick={handleStorage} disabled={!mounted}>
        {mounted ? 'Test Storage' : 'Waiting for hydration...'}
      </button>
      <p><small>Mounted: {mounted ? '✅' : '❌'}</small></p>
    </div>
  );
}

// Test 4: With document access (SSR issue)
function Test4() {
  const [docReady, setDocReady] = useState(false);
  const [error, setError] = useState<string>('');

  useEffect(() => {
    try {
      // This will fail during SSR
      const title = document.title;
      setDocReady(true);
    } catch (err) {
      setError(`❌ Document error: ${err}`);
    }
  }, []);

  return (
    <div>
      <p>Test 4: Document access</p>
      <p>Document ready: {docReady ? '✅' : '❌'}</p>
      {error && <p style={{ color: 'red' }}>{error}</p>}
    </div>
  );
}

// Test 5: Theme Provider Simulation (main suspect)
function Test5() {
  const [themeLoading, setThemeLoading] = useState(true);
  const [currentTheme, setCurrentTheme] = useState('neonVoltage');
  const [error, setError] = useState<string>('');

  // Simulate the problematic theme loading pattern
  useEffect(() => {
    const simulateThemeLoad = async () => {
      try {
        // This simulates what your ThemeProvider does
        const stored = localStorage.getItem('music-theme');
        if (stored) {
          const parsed = JSON.parse(stored);
          setCurrentTheme(parsed.themeId || 'neonVoltage');
        }
        
        // Simulate CSS injection (safe version)
        console.log('Theme loaded:', currentTheme);
        setThemeLoading(false);
      } catch (err) {
        setError(`❌ Theme loading error: ${err}`);
        setThemeLoading(false);
      }
    };

    simulateThemeLoad();
  }, []); // Only run once

  return (
    <div>
      <p>Test 5: Theme Provider simulation</p>
      <p>Loading: {themeLoading ? '⏳ Yes' : '✅ No'}</p>
      <p>Current theme: {currentTheme}</p>
      {error && <p style={{ color: 'red' }}>{error}</p>}
      <button 
        onClick={() => {
          setCurrentTheme(currentTheme === 'neonVoltage' ? 'classicRock' : 'neonVoltage');
          localStorage.setItem('music-theme', JSON.stringify({ themeId: currentTheme }));
        }}
        disabled={themeLoading}
      >
        Switch Theme
      </button>
    </div>
  );
}

// Test 6: Supabase Hook Simulation
function Test6() {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<any>(null);
  const [error, setError] = useState<string>('');

  useEffect(() => {
    let mounted = true;

    const simulateSupabaseCall = async () => {
      try {
        // Simulate the async data fetching your hook does
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        if (!mounted) return;

        const mockData = {
          bandInfo: { name: 'Future Nostalgia', tagline: 'Test Band' },
          bandMembers: [],
          discography: [],
          tourDates: [],
          socialMedia: [],
          mediaGallery: [],
          newsPosts: []
        };

        setData(mockData);
        setLoading(false);
      } catch (err) {
        if (mounted) {
          setError(`❌ Supabase simulation error: ${err}`);
          setLoading(false);
        }
      }
    };

    simulateSupabaseCall();

    return () => {
      mounted = false;
    };
  }, []);

  return (
    <div>
      <p>Test 6: Supabase hook simulation</p>
      <p>Loading: {loading ? '⏳ Yes' : '✅ No'}</p>
      <p>Data loaded: {data ? '✅ Yes' : '❌ No'}</p>
      {error && <p style={{ color: 'red' }}>{error}</p>}
      {data && <p>Band: {data.bandInfo.name}</p>}
    </div>
  );
}

export default function DebugPage() {
  const [currentTest, setCurrentTest] = useState(1);
  const [startTime] = useState(Date.now());
  const [renderTime, setRenderTime] = useState(0);

  useEffect(() => {
    setRenderTime(Date.now() - startTime);
  }, [currentTest, startTime]);

  const renderTest = () => {
    switch (currentTest) {
      case 1: return <Test1 />;
      case 2: return <Test2 />;
      case 3: return <Test3 />;
      case 4: return <Test4 />;
      case 5: return <Test5 />;
      case 6: return <Test6 />;
      default: return <Test1 />;
    }
  };

  return (
    <div style={{ padding: '20px', fontFamily: 'monospace', maxWidth: '800px' }}>
      <h1>🔍 Debug Page - Isolating Hanging Issues</h1>
      <p>Render time: {renderTime}ms</p>
      
      <div style={{ marginBottom: '20px' }}>
        {[1, 2, 3, 4, 5, 6].map(num => (
          <button
            key={num}
            onClick={() => setCurrentTest(num)}
            style={{
              margin: '5px',
              padding: '10px 15px',
              backgroundColor: currentTest === num ? '#0066cc' : '#f0f0f0',
              color: currentTest === num ? 'white' : 'black',
              border: '1px solid #ccc',
              borderRadius: '4px',
              cursor: 'pointer',
              fontWeight: currentTest === num ? 'bold' : 'normal'
            }}
          >
            Test {num}
          </button>
        ))}
      </div>

      <div style={{ 
        border: '2px solid #ddd', 
        padding: '20px', 
        minHeight: '150px',
        backgroundColor: '#fafafa',
        borderRadius: '8px'
      }}>
        {renderTest()}
      </div>

      <div style={{ marginTop: '20px', fontSize: '14px', color: '#666' }}>
        <h3>🧪 Test Instructions:</h3>
        <ul style={{ lineHeight: '1.6' }}>
          <li><strong>Test 1:</strong> Basic React rendering (should always work)</li>
          <li><strong>Test 2:</strong> Client-side state management</li>
          <li><strong>Test 3:</strong> localStorage access (common SSR hang cause)</li>
          <li><strong>Test 4:</strong> Document access (SSR/hydration issues)</li>
          <li><strong>Test 5:</strong> Theme Provider simulation (main suspect)</li>
          <li><strong>Test 6:</strong> Supabase data fetching simulation</li>
        </ul>
        
        <h3>🚨 If Tests Hang:</h3>
        <ul style={{ lineHeight: '1.6' }}>
          <li><strong>Test 1 hangs:</strong> Basic React/Next.js setup issue</li>
          <li><strong>Test 2 hangs:</strong> useState/rendering problem</li>
          <li><strong>Test 3 hangs:</strong> SSR localStorage issue (most common)</li>
          <li><strong>Test 4 hangs:</strong> Document access during SSR</li>
          <li><strong>Test 5 hangs:</strong> ThemeProvider causing infinite loops (LIKELY CULPRIT)</li>
          <li><strong>Test 6 hangs:</strong> Supabase hook causing re-render loops</li>
        </ul>

        <div style={{ 
          marginTop: '20px', 
          padding: '15px', 
          backgroundColor: '#fff3cd', 
          border: '1px solid #ffeaa7',
          borderRadius: '4px'
        }}>
          <strong>💡 Next Steps:</strong>
          <ol>
            <li>Try accessing <code>http://localhost:3000/debug</code></li>
            <li>Check browser console for errors</li>
            <li>Test each component incrementally</li>
            <li>Identify which test hangs to isolate the issue</li>
          </ol>
        </div>
      </div>
    </div>
  );
}