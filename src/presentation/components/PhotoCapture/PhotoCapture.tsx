import React, { useRef, ChangeEvent } from 'react';
import { useParkContext } from '../../../core/hooks/useParkContext';
import './PhotoCapture.css';

export const PhotoCapture: React.FC = () => {
  const { state, dispatch } = useParkContext();
  const { session } = state;
  const fileRef = useRef<HTMLInputElement>(null);

  const handleCapture = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      dispatch({ type: 'SET_PHOTO', payload: reader.result as string });
    };
    reader.readAsDataURL(file);
  };

  const clearPhoto = () => {
    dispatch({ type: 'SET_PHOTO', payload: null });
    if (fileRef.current) fileRef.current.value = '';
  };

  return (
    <div className="photo-capture-mini">
      <div className="photo-capture-mini__header">
        <div className="photo-capture-mini__label">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
            <path d="M23 19a2 2 0 01-2 2H3a2 2 0 01-2-2V8a2 2 0 012-2h4l2-3h6l2 3h4a2 2 0 012 2z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            <circle cx="12" cy="13" r="4" stroke="currentColor" strokeWidth="2"/>
          </svg>
          Visual Evidence (Pillar Photo)
        </div>
        {session.photoPath && (
          <button className="photo-capture-mini__clear" onClick={clearPhoto}>Delete</button>
        )}
      </div>

      {session.photoPath ? (
        <div className="photo-capture-mini__preview">
          <img src={session.photoPath} alt="Parking pillar" className="photo-capture-mini__img" />
          <button
            className="photo-capture-mini__retake"
            onClick={() => fileRef.current?.click()}
          >
            Retake Photo
          </button>
        </div>
      ) : (
        <button
          className="photo-capture-mini__zone"
          onClick={() => fileRef.current?.click()}
        >
          <div className="photo-capture-mini__viewfinder" />
          <div className="photo-capture-mini__zone-inner">
            <span className="photo-capture-mini__icon">📸</span>
            <span>Initialize Camera</span>
            <span className="photo-capture-mini__hint">Capture pillar, floor number, or landmark</span>
          </div>
        </button>
      )}

      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        capture="environment"
        onChange={handleCapture}
        style={{ display: 'none' }}
      />
    </div>
  );
};
