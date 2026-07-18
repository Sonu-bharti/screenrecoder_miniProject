import { useState } from 'react';
import Navbar from './components/Navbar.jsx';
import Recorder from './components/Recorder.jsx';

/**
 * App
 * ---
 * Top-level component. Owns the only piece of "routing" state this
 * small app needs: which page is currently visible ('home' | 'recorder').
 * A full router (react-router) would be overkill for two static pages,
 * so a simple useState + conditional render keeps things easy to follow.
 */
function App() {
  const [page, setPage] = useState('home');

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <Navbar currentPage={page} onNavigate={setPage} />

      <main className="flex-1">
        {page === 'home' ? <HomePage onGetStarted={() => setPage('recorder')} /> : <Recorder />}
      </main>

      <footer className="text-center text-xs text-slate-400 py-6">
        Built with React, Vite & the MediaRecorder API.
      </footer>
    </div>
  );
}

/**
 * HomePage
 * --------
 * A lightweight landing page introducing the app and pointing the
 * user toward the Recorder page. Kept inside App.jsx since it's a
 * single simple section rather than a reusable component.
 */
function HomePage({ onGetStarted }) {
  const features = [
    { icon: '🖥️', title: 'Full-screen capture', text: 'Record your entire screen, a window, or a single tab.' },
    { icon: '⏱️', title: 'Live timer', text: 'Always know exactly how long your recording has run.' },
    { icon: '⬇️', title: 'One-click download', text: 'Save your finished recording as a .webm file instantly.' },
  ];

  return (
    <div className="max-w-5xl mx-auto px-5">
      {/* Hero */}
      <section className="text-center pt-20 pb-16 animate-fadeIn">
        <span className="inline-block px-3 py-1 rounded-full bg-accent-50 text-accent-600 text-xs font-medium mb-5">
          No installs. No sign-up. Just your browser.
        </span>
        <h1 className="font-display text-4xl sm:text-5xl font-extrabold text-slate-800 leading-tight">
          Record your screen,
          <br />
          right from the browser.
        </h1>
        <p className="mt-5 text-slate-500 max-w-md mx-auto">
          ScreenCapture uses your browser's native recording tools to capture,
          preview, and download screen recordings in seconds.
        </p>
        <button
          onClick={onGetStarted}
          className="mt-8 px-7 py-3 rounded-full bg-accent-500 text-white font-medium shadow-md shadow-accent-500/30 hover:bg-accent-600 active:scale-95 transition-all duration-150"
        >
          Start Recording →
        </button>
      </section>

      {/* Feature cards */}
      <section className="grid sm:grid-cols-3 gap-5 pb-24">
        {features.map((f) => (
          <div
            key={f.title}
            className="bg-white border border-slate-200 rounded-2xl p-6 text-center hover:-translate-y-1 hover:shadow-md transition-all duration-200 animate-fadeIn"
          >
            <div className="text-3xl mb-3">{f.icon}</div>
            <h3 className="font-display font-semibold text-slate-800">{f.title}</h3>
            <p className="text-sm text-slate-500 mt-2">{f.text}</p>
          </div>
        ))}
      </section>
    </div>
  );
}

export default App;
