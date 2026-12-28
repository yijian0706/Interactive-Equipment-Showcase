import { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { MIN_TENSION, RACKETS, addTo, byId, feel, readBag, total, verdict, zoneAt } from './rackets.js';
import './site.css';

const HOME = import.meta.env.DEV ? import.meta.env.BASE_URL : 'https://yijian0706.github.io/Interactive-Equipment-Showcase/';
const img = name => `${import.meta.env.BASE_URL}img/${name}.webp`;
const rm = n => `RM ${n.toLocaleString('en-MY')}`;
const FLEX = ['', 'Soft', 'Medium soft', 'Medium', 'Medium stiff', 'Stiff'];
const SPOTS = { jaring: [.5, .15], tembok: [.11, .5], angin: [.5, .5], kilat: [.5, .86] };
const LABEL = { jaring: 'At the net', tembok: 'Defending', angin: 'Driving', kilat: 'Smashing' };

// Lines of one half, net at the top: 6.1 by 6.7 metres, in centimetres.
const Lines = () => <svg viewBox="-6 -6 622 682" aria-hidden="true"><path d="M0 0H610V670H0ZM46 0V670M564 0V670M0 198H610M0 594H610M305 198V285M305 395V540M305 600V670" /><path className="net" d="M-6 0H616" /></svg>;

function Court({ spot, setSpot, choose }) {
  const box = useRef(null), held = useRef(false);
  function drag(e) {
    const r = box.current.getBoundingClientRect(), f = (v, a, s) => Math.max(0, Math.min(1, (v - a) / s));
    const at = [f(e.clientX, r.left, r.width), f(e.clientY, r.top, r.height)];
    setSpot(at); choose(zoneAt(...at));
  }
  return <div className="court" ref={box}
    onPointerDown={e => { held.current = true; e.currentTarget.setPointerCapture(e.pointerId); drag(e); }}
    onPointerMove={e => held.current && drag(e)} onPointerUp={() => { held.current = false; }} onPointerCancel={() => { held.current = false; }}>
    <Lines />
    {Object.keys(SPOTS).map(id => <button key={id} type="button" className={`zone ${id}`} aria-pressed={spot && zoneAt(...spot) === id} onClick={e => { if (!e.detail) { setSpot(SPOTS[id]); choose(id); } }}><span>{LABEL[id]}</span></button>)}
    {spot && <img className="shuttle" src={img('shuttle')} alt="" width="180" height="240" draggable="false" style={{ left: `${spot[0] * 100}%`, top: `${spot[1] * 100}%` }} />}
  </div>;
}

function Hero({ racket, choose }) {
  const [spot, setSpot] = useState(SPOTS.kilat), [shown, setShown] = useState([racket.id]), hero = useRef(null);
  // The new court opens from the shuttle; the old one stays below until it is covered.
  if (shown.at(-1) !== racket.id) setShown([...shown.slice(-2).filter(id => id !== racket.id), racket.id]);
  useEffect(() => { for (const r of RACKETS) new Image().src = img(r.id); }, []);
  useEffect(() => {
    const s = hero.current.querySelector('.court .shuttle')?.getBoundingClientRect(), h = hero.current.getBoundingClientRect(); if (!s) return;
    hero.current.style.setProperty('--x', `${s.left + s.width / 2 - h.left}px`); hero.current.style.setProperty('--y', `${s.top + s.height / 2 - h.top}px`);
  }, [spot]);
  return <section className="hero" id="top" ref={hero} data-dark={racket.dark || null}>
    {shown.map((id, i) => <div key={id} className={i && i === shown.length - 1 ? 'mat grow' : 'mat'} style={{ background: byId(id).mat }}><img src={img(id)} alt={i === shown.length - 1 ? `${racket.name} racket lying on a court` : ''} width="2136" height="1024" fetchPriority="high" /></div>)}
    <div className="wrap">
      <h1>Where do you win your points?</h1>
      <p className="lead">Drag the shuttle there and we hand you the racket.</p>
      <div className="match">
        <Court spot={spot} setSpot={setSpot} choose={choose} />
        <div className="answer" aria-live="polite">
          <h2>{racket.name}</h2>
          <p><b>{racket.best}.</b> {racket.line}</p>
          <a className="btn" href="#build">Build it, {rm(racket.price)}</a>
          {racket.id !== 'mula' && <button type="button" className="link" onClick={() => { setSpot(null); choose('mula'); }}>I just started playing</button>}
        </div>
      </div>
    </div>
  </section>;
}

function Range({ racket, choose }) {
  return <section className="range" id="rackets">
    <div className="wrap head"><h2>Five rackets, one for each way to play</h2></div>
    <div className="row" tabIndex="0" role="group" aria-label="All rackets">
      {RACKETS.map(r => <a key={r.id} href="#build" className="tile" aria-current={r.id === racket.id || null} onClick={() => choose(r.id)}>
        <span className="pic"><img src={img(r.id)} alt="" width="2136" height="1024" loading="lazy" /></span>
        <h3>{r.name} <small>{r.means}</small></h3><p>{r.best}</p><p>{rm(r.price)}</p>
      </a>)}
    </div>
  </section>;
}

function Build({ racket, choose, add }) {
  const [wish, setWish] = useState(24), lb = Math.min(wish, racket.max), [done, setDone] = useState(0);
  useEffect(() => { if (!done) return; const t = setTimeout(() => setDone(0), 2200); return () => clearTimeout(t); }, [done]);
  return <section className="build" id="build" style={{ '--mat': racket.mat }} data-dark={racket.dark || null}>
    <div className="big"><img src={img(racket.id)} alt={`${racket.name} racket from above`} width="2136" height="1024" loading="lazy" /></div>
    <div className="panel">
      <div className="names" role="group" aria-label="Racket">{RACKETS.map(r => <button key={r.id} type="button" aria-pressed={r.id === racket.id} onClick={() => choose(r.id)}>{r.name}</button>)}</div>
      <h2>{racket.name}</h2>
      <p>{racket.line}</p>
      <dl>
        <div><dt>Weight</dt><dd>{racket.weight} g</dd></div><div><dt>Balance</dt><dd>{racket.balance} mm</dd></div>
        <div><dt>Shaft</dt><dd>{FLEX[racket.flex]}</dd></div><div><dt>Strings up to</dt><dd>{racket.max} lb</dd></div>
      </dl>
      <label htmlFor="lb">String tension <output>{lb} lb</output></label>
      <input id="lb" type="range" min={MIN_TENSION} max={racket.max} value={lb} onChange={e => setWish(+e.target.value)} />
      <p className="feel">{feel(lb, racket.max)}</p>
      <button type="button" className="btn" onClick={() => { add(racket.id, lb); setDone(n => n + 1); }}>{done ? 'In your bag' : `Add to bag, ${rm(racket.price)}`}</button>
    </div>
  </section>;
}

function Compare() {
  const [ids, setIds] = useState(['kilat', 'tembok']), [a, b] = ids.map(byId);
  const rows = [['Weight', r => `${r.weight} g`], ['Balance', r => `${r.balance} mm`], ['Shaft', r => FLEX[r.flex]], ['Strings up to', r => `${r.max} lb`], ['Best for', r => r.best], ['Price', r => rm(r.price)]];
  return <section className="compare" id="compare"><div className="wrap">
    <h2>Torn between two?</h2>
    <p className="lead">{verdict(a, b)}</p>
    <table>
      <thead><tr><td />{ids.map((id, i) => <th key={i} scope="col">
        <span className="pic"><img src={img(id)} alt="" width="2136" height="1024" loading="lazy" /></span>
        <select aria-label={i ? 'Second racket' : 'First racket'} value={id} onChange={e => setIds(ids.map((x, k) => k === i ? e.target.value : x))}>{RACKETS.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}</select>
      </th>)}</tr></thead>
      <tbody>{rows.map(([name, f]) => <tr key={name}><th scope="row">{name}</th><td>{f(a)}</td><td>{f(b)}</td></tr>)}</tbody>
    </table>
  </div></section>;
}

const Made = () => <section className="made"><div className="wrap">
  <figure className="wide"><img src={img('joint')} alt="The white joint where the shaft meets the red frame" width="1536" height="1024" loading="lazy" /><figcaption><h3>Head and shaft are one piece</h3><p>No plastic joint in the middle, so nothing twists when you hit off centre.</p></figcaption></figure>
  <figure><img src={img('strings')} alt="A racket head in a stringing machine, half strung" width="1536" height="1024" loading="lazy" /><figcaption><h3>Strung after you order</h3><p>You choose the tension. We pull every string to it.</p></figcaption></figure>
  <figure><img src={img('grip')} alt="A hand wrapping a grip around the handle" width="1536" height="1024" loading="lazy" /><figcaption><h3>Wrapped by hand</h3><p>Thin at the top for the net, thicker at the end for the smash.</p></figcaption></figure>
</div></section>;

const End = () => <footer className="end">
  <img src={img('smash')} alt="A player in a red shirt high in the air, about to smash" width="1536" height="1024" loading="lazy" />
  <div className="wrap"><h2>Still not sure?</h2><p>Go back to the court and move the shuttle.</p><a className="btn" href="#top">Try another spot</a></div>
  <div className="wrap legal"><p>&copy; {new Date().getFullYear()} RacketLab. A concept shop by <a href="https://my-portfolio-indol-theta-11.vercel.app/" target="_blank" rel="nofollow noopener noreferrer">Tan Yi Jian</a>. The rackets, numbers and prices are made up. Photos made with GPT.</p></div>
</footer>;

function Bag({ dialog, bag, setBag }) {
  const change = (i, by) => setBag(bag.map((x, k) => k === i ? { ...x, qty: Math.min(99, x.qty + by) } : x).filter(x => x.qty > 0));
  return <dialog className="bag" ref={dialog} aria-labelledby="bag-title" onClick={e => e.target === e.currentTarget && dialog.current.close()}><div>
    <div className="bar"><h2 id="bag-title">Your bag</h2><button type="button" className="link" onClick={() => dialog.current.close()}>Close</button></div>
    {bag.length ? <>
      <ul>{bag.map((i, k) => { const r = byId(i.id); return <li key={i.id + i.lb}>
        <span className="pic"><img src={img(r.id)} alt="" width="2136" height="1024" /></span>
        <div><h3>{r.name}</h3><p>Strung at {i.lb} lb</p><div className="qty"><button type="button" aria-label={`One ${r.name} less`} onClick={() => change(k, -1)}>−</button><span>{i.qty}</span><button type="button" aria-label={`One ${r.name} more`} onClick={() => change(k, 1)}>+</button></div></div>
        <b>{rm(r.price * i.qty)}</b></li>; })}</ul>
      <p className="sum">Total <b>{rm(total(bag))}</b></p>
      <p>This is a concept shop, so the order ends here. Nothing is charged or sent.</p>
    </> : <p>Empty for now. Drag the shuttle on the court to find your racket.</p>}
  </div></dialog>;
}

function App() {
  const [id, setId] = useState('kilat'), [bag, setBag] = useState(() => { try { return readBag(localStorage.getItem('racketlab-bag')); } catch { return []; } }), dialog = useRef(null);
  useEffect(() => { try { localStorage.setItem('racketlab-bag', JSON.stringify(bag)); } catch { /* private window: the bag lasts until the tab closes */ } }, [bag]);
  const racket = byId(id), count = bag.reduce((s, i) => s + i.qty, 0);
  return <>
    <a className="skip" href="#rackets">Skip to the rackets</a>
    <header className="top" data-dark={racket.dark || null}>
      <a className="name" href={HOME}>RacketLab</a>
      <nav aria-label="Main"><a href="#rackets">Rackets</a><a href="#build">Build</a><a href="#compare">Compare</a></nav>
    </header>
    <button type="button" className="open" onClick={() => dialog.current.showModal()}>Bag <b>{count}</b></button>
    <main><Hero racket={racket} choose={setId} /><Range racket={racket} choose={setId} /><Build racket={racket} choose={setId} add={(r, lb) => setBag(b => addTo(b, r, lb))} /><Compare /><Made /></main>
    <End />
    <Bag dialog={dialog} bag={bag} setBag={setBag} />
  </>;
}
createRoot(document.getElementById('root')).render(<App />);
