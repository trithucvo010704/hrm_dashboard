import React from 'react';

export function PublicFooter() {
  return (
    <footer className="w-full px-10 py-8 bg-bg-public dark:bg-bg-dashboard flex flex-col md:flex-row justify-between items-center gap-4 border-t border-glass-border">
      <div className="flex flex-col items-center md:items-start gap-2">
        <div className="text-2xl font-bold text-on-surface">VTT Careers</div>
        <p className="text-xs font-medium text-text-muted">© 2024 VTT Careers. AI-Powered Precision.</p>
      </div>
      <div className="flex gap-8">
        <a className="text-xs font-medium text-text-muted hover:text-primary-container transition-colors duration-300" href="#">Privacy Policy</a>
        <a className="text-xs font-medium text-text-muted hover:text-primary-container transition-colors duration-300" href="#">Terms of Service</a>
        <a className="text-xs font-medium text-text-muted hover:text-primary-container transition-colors duration-300" href="#">Help Center</a>
      </div>
    </footer>
  );
}
