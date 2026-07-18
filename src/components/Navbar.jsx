/**
 * Navbar
 * ------
 * A simple, sticky top navigation bar.
 * It shows the project title/logo on the left and two links
 * ("Home" and "Recorder") on the right that switch the active page.
 *
 * The current page and the function to change it both live in App.jsx
 * (the parent) and are passed down as props — this keeps Navbar a plain,
 * "dumb" presentational component with no state of its own.
 */
function Navbar({ currentPage, onNavigate }) {
  // Small helper so we don't repeat the active/inactive class logic twice
  const linkClasses = (page) =>
    `px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 ${
      currentPage === page
        ? 'bg-accent-500 text-white shadow-sm shadow-accent-500/30'
        : 'text-slate-600 hover:text-accent-600 hover:bg-accent-50'
    }`;

  return (
    <header className="sticky top-0 z-30 bg-white/80 backdrop-blur-md border-b border-slate-200">
      <nav className="max-w-5xl mx-auto flex items-center justify-between px-5 py-3">
        {/* Logo + project title */}
        <button
          onClick={() => onNavigate('home')}
          className="flex items-center gap-2 font-display font-bold text-lg text-slate-800"
        >
          <span className="w-8 h-8 rounded-lg bg-accent-500 text-white flex items-center justify-center text-base">
            ●
          </span>
          ScreenCapture
        </button>

        {/* Page links */}
        <div className="flex items-center gap-1 bg-slate-100/80 p-1 rounded-full">
          <button onClick={() => onNavigate('home')} className={linkClasses('home')}>
            Home
          </button>
          <button onClick={() => onNavigate('recorder')} className={linkClasses('recorder')}>
            Recorder
          </button>
        </div>
      </nav>
    </header>
  );
}

export default Navbar;
