'use client';

import { useEffect, useRef, useState } from 'react';
import { CATALOG, SAMPLE_MODELS, formatRp } from '../lib/catalog';

const LS_KEY = 'cdb-outfits-v1';
const MAX_UPLOAD_BYTES = 4 * 1024 * 1024; // Clothsy limit: 4 MB per image

function downscale(dataUrl, maxDim = 320) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
      resolve(canvas.toDataURL('image/jpeg', 0.8));
    };
    img.onerror = () => resolve(dataUrl);
    img.src = dataUrl;
  });
}

export default function Home() {
  const [person, setPerson] = useState(null); // { src, label }
  const [consent, setConsent] = useState(false);
  const [selected, setSelected] = useState(null); // catalog item
  const [guideOpen, setGuideOpen] = useState(null); // item id
  const [status, setStatus] = useState(null); // { kind, text }
  const [trying, setTrying] = useState(false);
  const [slider, setSlider] = useState(50);
  const [outfits, setOutfits] = useState([]);
  const fileRef = useRef(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(LS_KEY);
      if (raw) setOutfits(JSON.parse(raw));
    } catch {}
  }, []);

  function saveOutfits(list) {
    setOutfits(list);
    try { localStorage.setItem(LS_KEY, JSON.stringify(list)); } catch {}
  }

  function onUpload(e) {
    const f = e.target.files && e.target.files[0];
    if (!f) return;
    if (!f.type.startsWith('image/')) {
      setStatus({ kind: 'err', text: 'Please choose an image file (JPEG or PNG).' });
      return;
    }
    if (f.size > MAX_UPLOAD_BYTES) {
      setStatus({ kind: 'err', text: 'Photo is over 4 MB. Please choose a smaller photo (Clothsy limit is 4 MB).' });
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setPerson({ src: reader.result, label: 'Your photo' });
      setStatus(null);
    };
    reader.readAsDataURL(f);
  }

  function useSampleModel(m) {
    setPerson({ src: m.image, label: m.name });
    setStatus(null);
  }

  async function runTryOn() {
    if (!person || !selected || !consent) return;
    setTrying(true);
    setStatus(null);
    try {
      const res = await fetch('/api/tryon', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ garmentId: selected.id, garmentTitle: selected.title }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatus({ kind: 'warn', text: data.message || 'Try-on is not available yet.' });
      } else {
        setStatus({ kind: 'ok', text: 'Try-on complete. Result is labeled “Made with AI”.' });
      }
    } catch {
      setStatus({ kind: 'err', text: 'Could not reach the try-on service. Please try again.' });
    } finally {
      setTrying(false);
    }
  }

  async function saveOutfit() {
    if (!person || !selected) return;
    const thumb = person.src.startsWith('data:') ? await downscale(person.src) : person.src;
    const item = {
      id: Date.now(),
      date: new Date().toLocaleString('en-GB'),
      personLabel: person.label,
      personThumb: thumb,
      garmentId: selected.id,
      garmentTitle: selected.title,
      garmentImage: selected.image,
      priceRp: selected.priceRp,
      priceUsd: selected.priceUsd,
    };
    saveOutfits([item, ...outfits]);
    setStatus({ kind: 'ok', text: `Saved “${selected.title}” to My Outfits.` });
  }

  function removeOutfit(id) {
    saveOutfits(outfits.filter((o) => o.id !== id));
  }

  const canTryOn = person && selected && consent && !trying;

  return (
    <div>
      <header className="hero">
        <span className="badge">HackTheFashion Global &rsquo;26 · Try-On Commerce</span>
        <h1>Coba Dulu, Baru Beli</h1>
        <p>
          Try on clothes virtually before you buy. Upload your photo, pick an
          outfit, and see it on you — no more guessing, fewer returns.
        </p>
        <p><span className="ai-label">Made with AI</span></p>
      </header>

      <main className="container">
        {/* STEP 1 */}
        <section className="step">
          <h2><span className="stepnum">1</span>Your photo</h2>
          <p className="hint">
            Upload a clear, front-facing photo of yourself (adults only, 18+).
            Your photo is processed on our server only when you run try-on — it is
            never shared. Or try instantly with a sample model.
          </p>
          <div className="row">
            <div className="col">
              <div className="photo-box">
                {person ? (
                  <img src={person.src} alt={person.label} />
                ) : (
                  <div className="empty">
                    No photo yet.<br />Upload your photo or pick a sample model.
                  </div>
                )}
              </div>
              <input ref={fileRef} type="file" accept="image/jpeg,image/png" onChange={onUpload} style={{ display: 'none' }} />
              <button className="upload-btn" onClick={() => fileRef.current && fileRef.current.click()}>
                Upload my photo
              </button>{' '}
              <button className="upload-btn secondary" onClick={() => useSampleModel(SAMPLE_MODELS[0])}>
                Try sample: Maya
              </button>{' '}
              <button className="upload-btn secondary" onClick={() => useSampleModel(SAMPLE_MODELS[1])}>
                Try sample: Arka
              </button>
              {person && <p style={{ color: '#6b5d4f', margin: '10px 0 0' }}>Using: {person.label}</p>}
            </div>
            <div className="col">
              <label className="consent">
                <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
                <span>
                  <b>Consent (required).</b> I confirm I am 18 years or older and
                  I consent to my photo being processed for virtual try-on.
                  Do not upload photos of children or photos of other people
                  without their permission.
                </span>
              </label>
              <p style={{ color: '#6b5d4f', lineHeight: 1.6 }}>
                Sample models are licensed stock photos of adults, used with
                permission via the Unsplash License. Uploaded photos stay in your
                browser until you run try-on.
              </p>
            </div>
          </div>
        </section>

        {/* STEP 2 */}
        <section className="step">
          <h2><span className="stepnum">2</span>Pick an outfit</h2>
          <p className="hint">
            14 pieces from the catalog. Tap a card to select it, and open its
            size guide to check the fit before you try it on.
          </p>
          <div className="grid">
            {CATALOG.map((item) => (
              <article key={item.id} className={'card' + (selected && selected.id === item.id ? ' selected' : '')}>
                <img src={item.image} alt={item.title} loading="lazy" />
                <div className="card-body">
                  <span className="cat">{item.category}</span>
                  <h3>{item.title}</h3>
                  <div className="price">{formatRp(item.priceRp)} <span>≈ ${item.priceUsd}</span></div>
                  <p className="fit">{item.fit}</p>
                  <div className="card-actions">
                    <button
                      className="btn primary"
                      onClick={() => { setSelected(item); setStatus(null); }}
                    >
                      {selected && selected.id === item.id ? '✓ Selected' : 'Select'}
                    </button>
                    <button className="btn ghost" onClick={() => setGuideOpen(guideOpen === item.id ? null : item.id)}>
                      Size guide
                    </button>
                  </div>
                  {guideOpen === item.id && (
                    <div className="size-guide">
                      <b>Size guide — {item.title}</b>
                      Sizes: {item.sizes.join(' · ')}<br />
                      Chest: {item.sizeGuide.chest}<br />
                      Length: {item.sizeGuide.length}<br />
                      {item.sizeGuide.note}
                    </div>
                  )}
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* STEP 3 */}
        <section className="step">
          <h2><span className="stepnum">3</span>Try it on</h2>
          <p className="hint">
            One tap runs the virtual try-on. The result is AI-generated and is
            always labeled <span className="ai-label">Made with AI</span>.
            Drag the slider to compare before and after.
          </p>
          <button className="tryon-btn" disabled={!canTryOn} onClick={runTryOn}>
            {trying ? 'Trying on…' : 'Try on ' + (selected ? `“${selected.title}”` : '')}
          </button>
          {!person && <p style={{ color: '#b91c1c' }}>Add your photo (step 1) to enable try-on.</p>}
          {person && !selected && <p style={{ color: '#b91c1c' }}>Pick an outfit (step 2) to enable try-on.</p>}
          {person && selected && !consent && <p style={{ color: '#b91c1c' }}>Tick the consent checkbox (step 1) to enable try-on.</p>}

          {status && <div className={'status ' + status.kind}>{status.text}</div>}

          <div className="compare">
            <div className="panel">
              <h3>Before — you</h3>
              <div className="photo-box">
                {person ? <img src={person.src} alt="Before try-on" /> : <div className="empty">Your photo appears here.</div>}
              </div>
            </div>
            <div className="panel">
              <h3>After — AI try-on <span className="ai-label">Made with AI</span></h3>
              <div className="photo-box">
                <div className="empty">
                  {selected ? (
                    <span>
                      <b>{selected.title}</b> is ready to try on.<br />
                      The AI result will appear here once the Clothsy API key is
                      connected. Nothing here is a fake result — this panel stays
                      empty until a real try-on runs.
                    </span>
                  ) : (
                    <span>Select an outfit to see the AI try-on result here.</span>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="slider-row">
            <span>Before</span>
            <input type="range" min="0" max="100" value={slider} onChange={(e) => setSlider(Number(e.target.value))} aria-label="Before-after comparison slider" />
            <span>After</span>
          </div>
          <p style={{ color: '#6b5d4f', margin: '8px 0 0' }}>
            Comparison slider is set to {slider}% — it controls the before/after
            split once the AI result exists.
          </p>

          <div style={{ marginTop: 16 }}>
            <button className="btn primary" disabled={!person || !selected} onClick={saveOutfit} style={{ padding: '12px 22px' }}>
              ♥ Save this outfit
            </button>
          </div>
        </section>

        {/* MY OUTFITS */}
        <section className="step">
          <h2>My Outfits</h2>
          <p className="hint">Outfits you saved on this device. Saved in your browser only.</p>
          {outfits.length === 0 ? (
            <p style={{ color: '#6b5d4f' }}>No saved outfits yet — run a try-on and tap “Save this outfit”.</p>
          ) : (
            outfits.map((o) => (
              <div key={o.id} className="outfit">
                <img src={o.personThumb} alt={o.personLabel} />
                <img src={o.garmentImage} alt={o.garmentTitle} />
                <div className="meta">
                  <b>{o.garmentTitle}</b>
                  <span>{formatRp(o.priceRp)} ≈ ${o.priceUsd} · {o.personLabel} · {o.date}</span>
                </div>
                <button className="remove" onClick={() => removeOutfit(o.id)}>Remove</button>
              </div>
            ))
          )}
        </section>

        <footer>
          Coba Dulu, Baru Beli — Virtual Fitting Room · HackTheFashion Global &rsquo;26 · Track: Try-On Commerce<br />
          Try-on powered by Clothsy AI (integration pending API key). All try-on results are AI-generated and labeled “Made with AI”.<br />
          Catalog photos: Unsplash License. Sample models: licensed stock photos of adults. Never upload photos of minors.<br />
          Built by Team Abah234 · MIT License
        </footer>
      </main>
    </div>
  );
}
