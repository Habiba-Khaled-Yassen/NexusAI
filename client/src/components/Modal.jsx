import { useEffect } from 'react';

export default function Modal({ isOpen, onClose, title, children }) {
  useEffect(() => {
    const handler = (e) => { if (e.key === 'Escape') onClose(); };
    if (isOpen) document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
        onClick={onClose}
      />
      {/* Dialog */}
      <div
        className="relative rounded-2xl shadow-xl w-full max-w-md mx-4 p-6 z-10"
        style={{
          backgroundColor: '#FAF5EE',
          border: '1px solid #D0BBA0',
        }}
      >
        <div className="flex items-center justify-between mb-4">
          <h2
            className="text-lg font-bold"
            style={{ color: '#3A0912', fontFamily: 'Cormorant Garamond, serif' }}
          >
            {title}
          </h2>
          <button
            onClick={onClose}
            className="text-xl leading-none transition-colors"
            style={{ color: '#B09A80' }}
            onMouseEnter={e => e.target.style.color = '#560E1B'}
            onMouseLeave={e => e.target.style.color = '#B09A80'}
          >
            ✕
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}