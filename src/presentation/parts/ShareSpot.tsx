import React, { useState } from 'react';
import { Share } from '@capacitor/share';
import { Check, Copy, Share2 } from 'lucide-react';
import { useParkContext } from '../../core/hooks/useParkContext';

/** Send the spot to someone who is picking up the car. */
export const ShareSpot: React.FC = () => {
  const { state: { session } } = useParkContext();
  const [copied, setCopied] = useState(false);
  const car = session.coordinates;
  const link = car ? `https://www.google.com/maps/search/?api=1&query=${car.lat},${car.lon}` : '';
  const text = [
    `The car is parked${session.place ? ` on ${session.place}` : ''}.`,
    session.floor && `Level ${session.floor}`,
    session.zone && `Bay ${session.zone}`,
    session.note,
  ].filter(Boolean).join('\n');
  const all = [text, link].filter(Boolean).join('\n');

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(all);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {}
  };
  const share = async () => {
    try { await Share.share({ title: 'Where the car is parked', text, url: link || undefined }); }
    catch (e: any) { if (!/cancel|abort/i.test(e?.message ?? '')) copy(); }
  };

  return (
    <section className="block">
      <h2>Send this spot to someone</h2>
      <div className="row row--even">
        <button type="button" className="button button--line" onClick={share}><Share2 size={20} /> Share</button>
        <button type="button" className="button button--line" onClick={copy}>
          {copied ? <><Check size={20} /> Copied</> : <><Copy size={20} /> Copy</>}
        </button>
      </div>
      <a className="link" target="_blank" rel="noopener noreferrer" href={`https://wa.me/?text=${encodeURIComponent(all)}`}>Send on WhatsApp</a>
    </section>
  );
};
