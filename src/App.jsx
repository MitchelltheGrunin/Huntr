import { useState } from 'react';
import './App.css';

function App() {
  const [view, setView] = useState('home');

  return (
    <div className="app">
      <header className="app-header">
        <h1 className="logo">Huntr</h1>
        <p className="tagline">Jobs at companies you already love.</p>
      </header>

      <main className="app-main">
        {view === 'home' && (
          <div className="home">
            <p>Connect your interests and get alerted when your favorite companies are hiring.</p>
            <button className="btn-primary" onClick={() => setView('interests')}>
              Get Started
            </button>
          </div>
        )}

        {view === 'interests' && (
          <div className="interests">
            <h2>Your Interests</h2>
            <p>Coming soon: link your Steam, Spotify, and more to find your dream job.</p>
            <button className="btn-secondary" onClick={() => setView('home')}>
              Back
            </button>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
