'use client';

import { useRef, useState } from 'react';

const TYPES = ['Song', 'Short Film', 'YouTube Video'];
const LANGUAGES = ['English', 'Hinglish', 'Hindi'];
const VIBES = ['Hype', 'Emotional', 'Funny', 'Cinematic'];

// Shown on first load so the page never opens empty — it matches the
// studio poster. Hitting Generate replaces it with real results.
const SAMPLE_RESULT = {
  mode: 'sample',
  titles: [
    { text: 'Monsoon Goodbye (Mumbai Rain)', image: '/images/monsoon-goodbye.jpg' },
    { text: 'Taxi to Nowhere', image: '/images/taxi-to-nowhere.jpg' },
    { text: 'Last Local, Empty Heart', image: '/images/last-local.jpg' },
  ],
  description:
    "Monsoon Goodbye (Mumbai Rain) is here — a lo-fi breakup ballad for every heart that has waited out the rain at Marine Drive.\n\nBuilt from the sounds of the city — local trains, wet streets, chai stalls at midnight — this is our most personal release yet: a slow-burn Hinglish song about two people walking in opposite directions under the same sky, one red umbrella between them.\n\n🎧 Stream it, save it, and tell us in the comments: which Mumbai corner still holds your story?\n🔔 Subscribe — a new release drops every week.",
  hashtags: [
    'rainy', 'mumbai', 'breakup', 'lofi', 'sad', 'bollywood', 'monsoon',
    'nostalgia', 'hinglish', 'heartbreak', 'nightdrive', 'acoustic',
    'indie', 'newmusic',
  ],
};

function Marquee() {
  const phrase = 'TITLES • DESCRIPTIONS • HASHTAGS • ';
  const run = phrase.repeat(6);
  return (
    <div className="overflow-hidden bg-poster py-2" aria-hidden="true">
      <div className="marquee-track flex w-max whitespace-nowrap">
        <span className="pr-2 font-display text-sm tracking-[0.15em] text-paper sm:text-base">{run}</span>
        <span className="pr-2 font-display text-sm tracking-[0.15em] text-paper sm:text-base">{run}</span>
      </div>
    </div>
  );
}

function SideTexts() {
  const base = 'pointer-events-none fixed top-1/2 z-10 hidden -translate-y-1/2 lg:block';
  const text = 'text-[11px] font-bold uppercase tracking-[0.3em] text-ink/60 [writing-mode:vertical-rl]';
  return (
    <>
      <div className={`${base} left-4`}>
        <span className={`${text} rotate-180`}>Music &amp; Film Studio — Swiss Design Print</span>
      </div>
      <div className={`${base} right-4`}>
        <span className={text}>v1.0.3 • Beta — Print Run 003</span>
      </div>
    </>
  );
}

function CopyButton({ text, label = 'Copy', copiedKey, setCopied }) {
  const id = label + ':' + text.slice(0, 40);
  const done = copiedKey === id;
  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(id);
      setTimeout(() => setCopied(null), 1500);
    } catch {
      // clipboard unavailable (older browser / permissions) — fail quietly
    }
  }
  return (
    <button
      type="button"
      onClick={copy}
      className={`shrink-0 border px-2.5 py-1 text-[11px] font-bold uppercase tracking-[0.15em] transition ${
        done
          ? 'border-poster text-poster'
          : 'border-ink/50 text-ink/70 hover:border-ink hover:text-ink'
      }`}
    >
      {done ? 'Copied ✓' : label}
    </button>
  );
}

// Split the shared hashtag list across the title rows, poster-style:
// every row carries its own short hashtag line under the title.
function tagsForRow(hashtags, index, total) {
  if (!hashtags.length || !total) return [];
  const per = Math.ceil(hashtags.length / total);
  return hashtags.slice(index * per, (index + 1) * per);
}

export default function Home() {
  const [topic, setTopic] = useState('');
  const [type, setType] = useState('Song');
  const [language, setLanguage] = useState('English');
  const [vibe, setVibe] = useState('Hype');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(SAMPLE_RESULT);
  const [error, setError] = useState('');
  const [history, setHistory] = useState([]);
  const [activeHistory, setActiveHistory] = useState(-1);
  const [copiedKey, setCopied] = useState(null);
  const [stamp, setStamp] = useState(0);
  const [hoverIdx, setHoverIdx] = useState(null);
  const [tapIdx, setTapIdx] = useState(null);
  const [cursor, setCursor] = useState({ x: 0, y: 0, w: 0 });
  const listRef = useRef(null);

  async function generate(override) {
    const input = override || { topic, type, language, vibe };
    if (!input.topic.trim() || loading) return;
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(input),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Something went wrong.');
      setResult(data);
      setHoverIdx(null);
      setTapIdx(null);
      setStamp((s) => s + 1);
      setHistory((prev) => {
        const entry = { input, result: data };
        const next = [entry, ...prev.filter((h) => h.input.topic !== input.topic || h.input.type !== input.type)];
        return next.slice(0, 5);
      });
      setActiveHistory(0);
    } catch (err) {
      setError(err.message || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  function openHistory(index) {
    const entry = history[index];
    if (!entry) return;
    setTopic(entry.input.topic);
    setType(entry.input.type);
    setLanguage(entry.input.language);
    setVibe(entry.input.vibe);
    setResult(entry.result);
    setHoverIdx(null);
    setTapIdx(null);
    setError('');
    setActiveHistory(index);
    setStamp((s) => s + 1);
  }

  function onSubmit(e) {
    e.preventDefault();
    setActiveHistory(-1);
    generate();
  }

  const isSample = result?.mode === 'sample';
  const today = new Date();
  const dateStr = `${today.getFullYear()}.${String(today.getMonth() + 1).padStart(2, '0')}.${String(today.getDate()).padStart(2, '0')}`;
  const outputCount = result ? result.titles.length : 0;

  const labelClass = 'mb-1.5 block text-xs font-bold uppercase tracking-[0.18em]';
  const fieldClass =
    'w-full border border-ink bg-transparent px-3 py-2.5 text-[15px] text-ink outline-none focus:border-poster';

  return (
    <div className="relative min-h-screen">
      <Marquee />
      <SideTexts />

      <main className="relative mx-auto w-full max-w-4xl px-4 pb-16 sm:px-8">
        <header className="pt-10 sm:pt-14">
          <h1 className="font-display uppercase leading-[0.9] text-[clamp(3.4rem,12.5vw,8.5rem)]">
            Idea Machine
          </h1>
          <div className="mt-5 flex items-baseline justify-between gap-3 border-t-2 border-ink pt-2 text-[11px] font-bold uppercase tracking-[0.2em] sm:text-xs">
            <span>Music &amp; Film Studio</span>
            <span className="hidden sm:inline">Swiss Design Print</span>
            <span>Print Run 003</span>
          </div>
          <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-ink/70">
            YouTube titles, description &amp; hashtags for your next release — in seconds.
          </p>
        </header>

        <form onSubmit={onSubmit} className="mt-10">
          <label className={labelClass} htmlFor="topic">Prompt</label>
          <input
            id="topic"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder="rainy Mumbai breakup song"
            className={`${fieldClass} py-3 text-base placeholder:text-ink/35`}
            maxLength={200}
            required
          />

          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className={labelClass} htmlFor="type">{type}</label>
              <select id="type" value={type} onChange={(e) => setType(e.target.value)} className={fieldClass}>
                {TYPES.map((t) => <option key={t}>{t}</option>)}
              </select>
            </div>
            <div>
              <label className={labelClass} htmlFor="language">{language}</label>
              <select id="language" value={language} onChange={(e) => setLanguage(e.target.value)} className={fieldClass}>
                {LANGUAGES.map((l) => <option key={l}>{l}</option>)}
              </select>
            </div>
            <div>
              <label className={labelClass} htmlFor="vibe">{vibe}</label>
              <select id="vibe" value={vibe} onChange={(e) => setVibe(e.target.value)} className={fieldClass}>
                {VIBES.map((v) => <option key={v}>{v}</option>)}
              </select>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading || !topic.trim()}
            className="mt-6 w-full rounded-full bg-ink px-10 py-3.5 text-base font-bold text-paper transition hover:bg-poster disabled:cursor-not-allowed disabled:opacity-40 sm:w-auto"
          >
            {loading ? 'Cooking ideas…' : 'Generate ideas'}
          </button>
        </form>

        {history.length > 0 && (
          <div className="mt-8 flex flex-wrap items-baseline gap-x-4 gap-y-2">
            <span className="text-xs font-bold uppercase tracking-[0.18em] text-ink/50">Recent —</span>
            {history.map((h, i) => (
              <button
                key={i}
                type="button"
                onClick={() => openHistory(i)}
                className={`max-w-[16rem] truncate text-sm underline-offset-4 transition ${
                  i === activeHistory
                    ? 'font-bold text-poster underline'
                    : 'text-ink/70 hover:text-ink hover:underline'
                }`}
              >
                {h.input.topic} · {h.input.type}
              </button>
            ))}
          </div>
        )}

        {error && (
          <div className="mt-8 border-2 border-poster px-4 py-3 text-sm font-bold uppercase tracking-[0.1em] text-poster">
            {error}
          </div>
        )}

        {result && (
          <section key={stamp} className="mt-12">
            <div className="flex flex-wrap items-baseline justify-between gap-3 border-t-[3px] border-ink pt-3">
              <h2 className="text-sm font-bold uppercase tracking-[0.2em]">
                Results — Index
              </h2>
              <div className="flex items-center gap-4">
                <span className="text-sm font-bold uppercase tracking-[0.2em]">
                  {String(outputCount).padStart(2, '0')} Outputs
                </span>
                <CopyButton
                  text={result.titles.map((t) => t.text).join('\n')}
                  label="Copy all"
                  copiedKey={copiedKey}
                  setCopied={setCopied}
                />
              </div>
            </div>

            {isSample && (
              <p className="mt-3 text-xs font-bold uppercase tracking-[0.18em] text-poster">
                Example — sample output below. Generate to make it yours.
              </p>
            )}
            {result.mode === 'demo' && (
              <p className="mt-3 text-xs font-bold uppercase tracking-[0.18em] text-poster">
                Demo mode — add a Gemini API key for live AI results.
              </p>
            )}

            <p className="mt-3 text-[11px] font-bold uppercase tracking-[0.18em] text-ink/50">
              Hover a title to see its poster — tap a title on mobile
            </p>

            <div
              ref={listRef}
              className="relative"
              onMouseMove={(e) => {
                const rect = listRef.current?.getBoundingClientRect();
                if (!rect) return;
                setCursor({ x: e.clientX - rect.left, y: e.clientY - rect.top, w: rect.width });
              }}
              onMouseLeave={() => setHoverIdx(null)}
            >
              <ol className="mt-2">
                {result.titles.map((t, i) => (
                  <li
                    key={i}
                    onMouseEnter={() => setHoverIdx(i)}
                    className="rise-in flex flex-wrap items-start gap-4 border-b border-ink/60 py-4 sm:gap-6 sm:py-5"
                    style={{ animationDelay: `${i * 70}ms` }}
                  >
                    <span className="w-12 shrink-0 font-display text-5xl leading-[0.85] text-poster sm:w-[4.5rem] sm:text-6xl">
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p
                        className="cursor-pointer text-lg font-bold leading-tight sm:text-2xl"
                        onClick={() => setTapIdx(tapIdx === i ? null : i)}
                      >
                        {t.text}
                      </p>
                      <p className="mt-1.5 text-xs leading-relaxed text-ink/55 sm:text-[13px]">
                        {tagsForRow(result.hashtags, i, result.titles.length)
                          .map((h) => `#${h}`)
                          .join(' ')}
                      </p>
                      <div className="mt-2.5">
                        <CopyButton text={t.text} copiedKey={copiedKey} setCopied={setCopied} />
                      </div>
                    </div>
                    {tapIdx === i && t.image && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={t.image}
                        alt=""
                        loading="lazy"
                        className="mt-3 h-48 w-full basis-full object-cover md:hidden"
                      />
                    )}
                  </li>
                ))}
              </ol>

              {hoverIdx !== null && result.titles[hoverIdx]?.image && (
                <div
                  className="animate-[fade-in_0.18s_ease-out_both] pointer-events-none absolute z-20 hidden md:block"
                  style={{
                    left: Math.min(cursor.x + 28, Math.max(cursor.w - 208, 0)),
                    top: Math.max(cursor.y - 110, 0),
                  }}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={result.titles[hoverIdx].image}
                    alt=""
                    className="h-[240px] w-[180px] rotate-2 border-2 border-ink object-cover shadow-[8px_8px_0_#141414]"
                  />
                </div>
              )}
            </div>

            <div className="mt-10">
              <div className="flex items-baseline justify-between gap-3 border-t-2 border-ink pt-3">
                <h2 className="text-sm font-bold uppercase tracking-[0.2em]">Description</h2>
                <CopyButton text={result.description} copiedKey={copiedKey} setCopied={setCopied} />
              </div>
              <p className="mt-4 whitespace-pre-line text-[15px] leading-relaxed text-ink/85">
                {result.description}
              </p>
            </div>

            <div className="mt-10">
              <div className="flex items-baseline justify-between gap-3 border-t-2 border-ink pt-3">
                <h2 className="text-sm font-bold uppercase tracking-[0.2em]">Hashtags</h2>
                <CopyButton
                  text={result.hashtags.map((h) => `#${h}`).join(' ')}
                  label="Copy all"
                  copiedKey={copiedKey}
                  setCopied={setCopied}
                />
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                {result.hashtags.map((h) => (
                  <span key={h} className="border border-ink/60 px-2.5 py-1 text-sm text-ink/80">
                    #{h}
                  </span>
                ))}
              </div>
            </div>

            {!isSample && (
              <button
                type="button"
                onClick={() => generate()}
                disabled={loading}
                className="mt-10 w-full border-2 border-ink py-3 text-sm font-bold uppercase tracking-[0.2em] transition hover:bg-ink hover:text-paper disabled:opacity-40 sm:w-auto sm:px-8"
              >
                {loading ? 'Cooking ideas…' : '↻ Generate again'}
              </button>
            )}
          </section>
        )}

        <footer className="mt-16 flex flex-col gap-1 border-t-2 border-ink py-3 text-[11px] font-bold uppercase tracking-[0.15em] sm:flex-row sm:items-baseline sm:justify-between">
          <span>Generated on — {dateStr}</span>
          <span>Studio: Idea Machine — Music &amp; Film</span>
          <span>Outputs: {String(outputCount).padStart(2, '0')}</span>
        </footer>
      </main>
    </div>
  );
}
