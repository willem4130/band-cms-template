/**
 * Minimal debug page to isolate hanging issues
 * Test each layer incrementally
 */

'use client';

import { useState } from 'react';

// Test 1: Completely minimal page
function Test1() {
  return <div>Test 1: Basic React component works</div>;
}

// Test 2: With client-side state
function Test2() {
  const [count, setCount] = useState(0);
  return (
    <div>
      <p>Test 2: State works - Count: {count}</p>
      <button onClick={() => setCount(c => c + 1)}>Increment</button>
    </div>
  );
}

// Test 3: With localStorage (common hanging cause)
function Test3() {
  const [stored, setStored] = useState<string>('');
  
  const handleStorage = () => {
    try {
      localStorage.setItem('test', 'value');
      const value = localStorage.getItem('test');
      setStored(value || 'null');
    } catch (error) {
      setStored(`Error: ${error}`);
    }
  };

  return (
    <div>
      <p>Test 3: localStorage - {stored}</p>
      <button onClick={handleStorage}>Test Storage</button>
    </div>
  );
}

// Test 4: With theme context (without provider)
function Test4() {
  return (
    <div className="bg-black text-white p-4">
      <p>Test 4: Basic styling works</p>
    </div>
  );
}

export default function DebugPage() {
  const [currentTest, setCurrentTest] = useState(1);

  const renderTest = () => {
    switch (currentTest) {
      case 1: return <Test1 />;
      case 2: return <Test2 />;
      case 3: return <Test3 />;
      case 4: return <Test4 />;
      default: return <Test1 />;
    }
  };

  return (
    <div style={{ padding: '20px', fontFamily: 'monospace' }}>
      <h1>Debug Page - Isolating Hanging Issues</h1>
      
      <div style={{ marginBottom: '20px' }}>
        {[1, 2, 3, 4].map(num => (
          <button
            key={num}
            onClick={() => setCurrentTest(num)}
            style={{
              margin: '5px',
              padding: '10px',
              backgroundColor: currentTest === num ? '#0066cc' : '#ccc',
              color: currentTest === num ? 'white' : 'black',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer'
            }}
          >
            Test {num}
          </button>
        ))}
      </div>

      <div style={{ border: '1px solid #ccc', padding: '20px', minHeight: '100px' }}>
        {renderTest()}
      </div>

      <div style={{ marginTop: '20px', fontSize: '12px', color: '#666' }}>
        <p>Instructions:</p>
        <ul>
          <li>Test 1: Basic React rendering</li>
          <li>Test 2: Client-side state management</li>
          <li>Test 3: localStorage access (common hang cause)</li>
          <li>Test 4: CSS styling without theme provider</li>
        </ul>
        <p>If any test hangs, that's your culprit area.</p>
      </div>
    </div>
  );
}