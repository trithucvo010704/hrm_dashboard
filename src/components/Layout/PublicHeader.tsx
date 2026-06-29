import React from 'react';

export function PublicHeader() {
  return (
    <header className="fixed top-0 w-full z-50 flex justify-between items-center px-10 h-16 max-w-[1440px] left-1/2 -translate-x-1/2 bg-surface/70 backdrop-blur-md border-b border-glass-border shadow-lg">
      <div className="text-3xl font-bold tracking-tight text-primary-container">VTT Careers</div>
      <nav className="hidden md:flex items-center gap-8">
        <a className="text-sm font-semibold tracking-wide text-on-surface-variant hover:bg-white/10 transition-all duration-300 px-4 py-2 rounded-lg" href="#">Jobs</a>
        <a className="text-sm font-semibold tracking-wide text-on-surface-variant hover:bg-white/10 transition-all duration-300 px-4 py-2 rounded-lg" href="#">Resources</a>
        <a className="text-sm font-semibold tracking-wide text-on-surface-variant hover:bg-white/10 transition-all duration-300 px-4 py-2 rounded-lg" href="#">About</a>
      </nav>
      <div className="flex items-center gap-4">
        <button className="text-sm font-semibold tracking-wide px-6 py-2 rounded-full border border-primary-container text-primary-container hover:bg-primary-container/5 transition-all">Log In</button>
        <button className="text-sm font-semibold tracking-wide px-6 py-2 rounded-full bg-primary-container text-white pulse-primary">Sign Up</button>
      </div>
    </header>
  );
}
