import React, { ChangeEvent, useRef } from 'react';
import { Camera } from 'lucide-react';
import { useParkContext } from '../../core/hooks/useParkContext';

/** Shrink a photo so twenty of them still fit in the phone's storage. */
function shrink(file: File, side = 1000): Promise<string> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const k = Math.min(1, side / Math.max(img.width, img.height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(img.width * k);
      canvas.height = Math.round(img.height * k);
      canvas.getContext('2d')?.drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL('image/jpeg', 0.62));
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('Not a photo')); };
    img.src = url;
  });
}

/** Level, bay, a note and a photo: what GPS cannot tell you inside a building. */
export const Details: React.FC = () => {
  const { state: { session }, dispatch } = useParkContext();
  const file = useRef<HTMLInputElement>(null);

  const onPhoto = async (e: ChangeEvent<HTMLInputElement>) => {
    const picked = e.target.files?.[0];
    e.target.value = '';
    if (!picked) return;
    try { dispatch({ type: 'SET_PHOTO', payload: await shrink(picked) }); } catch {}
  };

  return (
    <section className="block">
      <h2>Where exactly?</h2>
      <div className="row row--even">
        <label className="field">
          <span>Level</span>
          <input value={session.floor} maxLength={6} placeholder="B2" autoCapitalize="characters"
            onChange={(e) => dispatch({ type: 'SET_FLOOR', payload: e.target.value })} />
        </label>
        <label className="field">
          <span>Bay</span>
          <input value={session.zone} maxLength={10} placeholder="A14" autoCapitalize="characters"
            onChange={(e) => dispatch({ type: 'SET_ZONE', payload: e.target.value })} />
        </label>
      </div>
      <label className="field">
        <span>Note</span>
        <input value={session.note} maxLength={80} placeholder="Next to the lift, blue pillar"
          onChange={(e) => dispatch({ type: 'SET_NOTE', payload: e.target.value })} />
      </label>

      {session.photoPath ? (
        <figure className="photo">
          <img src={session.photoPath} alt="Where the car is parked" />
          <figcaption>
            <button type="button" className="link" onClick={() => file.current?.click()}>Take again</button>
            <button type="button" className="link link--red" onClick={() => dispatch({ type: 'SET_PHOTO', payload: null })}>Remove</button>
          </figcaption>
        </figure>
      ) : (
        <button type="button" className="button button--line" onClick={() => file.current?.click()}>
          <Camera size={20} /> Take a photo of the spot
        </button>
      )}
      <input ref={file} type="file" accept="image/*" capture="environment" onChange={onPhoto} hidden />
    </section>
  );
};
