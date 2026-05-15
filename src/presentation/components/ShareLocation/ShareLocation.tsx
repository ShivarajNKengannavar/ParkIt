import React, { useState } from 'react';
import { Share } from '@capacitor/share';
import { useParkContext } from '../../../core/hooks/useParkContext';
import './ShareLocation.css';

export const ShareLocation: React.FC = () => {
  const { state } = useParkContext();
  const { session } = state;
  const [copied, setCopied] = useState(false);

  if (!session.coordinates) return null;

  const { lat, lon } = session.coordinates;
  const googleMapsUrl = `https://www.google.com/maps/search/?api=1&query=${lat},${lon}`;
  
  const shareMessage = `📍 Find my car here: ${googleMapsUrl}\nFloor: ${session.floor || '–'}  Zone: ${session.zone || '–'}`;
  const waLink = `https://wa.me/?text=${encodeURIComponent(shareMessage)}`;

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(googleMapsUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
  };

  const nativeShare = async () => {
    try {
      await Share.share({
        title: 'My Parking Location',
        text: `I parked here — Floor: ${session.floor || '–'}, Zone: ${session.zone || '–'}`,
        url: googleMapsUrl,
        dialogTitle: 'Share Parking Location',
      });
    } catch (err) {
      console.error('Share failed:', err);
    }
  };

  return (
    <div className="share glass animate-in">
      <div className="share__header">
        <div className="share__label">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none">
            <circle cx="18" cy="5" r="3" stroke="currentColor" strokeWidth="2"/>
            <circle cx="6" cy="12" r="3" stroke="currentColor" strokeWidth="2"/>
            <circle cx="18" cy="19" r="3" stroke="currentColor" strokeWidth="2"/>
            <path d="M8.59 13.51l6.83 3.98M15.41 6.51l-6.82 3.98" stroke="currentColor" strokeWidth="2"/>
          </svg>
          Share Location
        </div>
      </div>

      <div className="share__actions">
        <button className="share__btn share__btn--copy" onClick={copyLink}>
          {copied ? (
            <><svg width="14" height="14" viewBox="0 0 24 24" fill="none"><path d="M20 6L9 17l-5-5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>Copied!</>
          ) : (
            <><svg width="14" height="14" viewBox="0 0 24 24" fill="none"><rect x="9" y="9" width="13" height="13" rx="2" stroke="currentColor" strokeWidth="2"/><path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1" stroke="currentColor" strokeWidth="2"/></svg>Copy Link</>
          )}
        </button>

        <a className="share__btn share__btn--wa" href={waLink} target="_blank" rel="noopener noreferrer">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z"/>
            <path d="M12 0C5.373 0 0 5.373 0 12c0 2.125.558 4.12 1.529 5.845L0 24l6.335-1.505A11.942 11.942 0 0012 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 21.818a9.818 9.818 0 01-5.007-1.37l-.36-.214-3.76.893.948-3.668-.235-.375A9.818 9.818 0 012.182 12C2.182 6.578 6.578 2.182 12 2.182S21.818 6.578 21.818 12 17.422 21.818 12 21.818z"/>
          </svg>
          WhatsApp
        </a>

        <button className="share__btn share__btn--native" onClick={nativeShare}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
            <path d="M4 12v8a2 2 0 002 2h12a2 2 0 002-2v-8M16 6l-4-4-4 4M12 2v13" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          Share
        </button>
      </div>
    </div>
  );
};
