import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";

import mirrorSmile from "@/assets/pranssi-mirror-smile.png.asset.json";
import goldenShawl from "@/assets/pranssi-golden-shawl.png.asset.json";
import cuteSelfie from "@/assets/pranssi-cute-selfie.png.asset.json";
import happyMirror from "@/assets/pranssi-happy-mirror.png.asset.json";
import { isMomentsPasscode, sanitizePasscode } from "@/lib/moments";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Happy Birthday Pranssi 🎂" },
      { name: "description", content: "A little birthday surprise for my best friend Pranssi." },
    ],
  }),
  component: Index,
});

const COLORS = ["#ff4d8d", "#ffd166", "#06d6a0", "#4cc9f0", "#c77dff", "#ff8fab", "#f9844a"];

/* ---------------- Fireworks canvas ---------------- */
type P = { x: number; y: number; vx: number; vy: number; life: number; c: string; tx?: number; ty?: number; s: number };

function Fireworks({ text, active }: { text?: string; active: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (!active) return;
    const cv = ref.current!;
    const ctx = cv.getContext("2d")!;
    let w = (cv.width = window.innerWidth);
    let h = (cv.height = window.innerHeight);
    let parts: P[] = [];
    let rockets: P[] = [];
    let targets: { x: number; y: number }[] = [];
    const buildTargets = () => {
      targets = [];
      if (!text) return;
      const off = document.createElement("canvas");
      off.width = w; off.height = h;
      const o = off.getContext("2d")!;
      const lines = text.split("\n");
      const size = Math.min(w / 7.5, 130);
      o.font = `900 ${size}px Pacifico, cursive`;
      o.textAlign = "center"; o.fillStyle = "#fff";
      lines.forEach((l, i) => o.fillText(l, w / 2, h * 0.32 + i * size * 1.25));
      const d = o.getImageData(0, 0, w, h).data;
      const step = w < 700 ? 5 : 7;
      for (let y = 0; y < h; y += step) for (let x = 0; x < w; x += step) if ((d[(y * w + x) * 4 + 3] ?? 0) > 128) targets.push({ x, y });
    };
    buildTargets();
    let textShown = false;
    const burst = (x: number, y: number, n = 90) => {
      const c = COLORS[(Math.random() * COLORS.length) | 0] ?? "#fff";
      for (let i = 0; i < n; i++) {
        const a = Math.random() * Math.PI * 2, sp = Math.random() * 5 + 1;
        parts.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 1, c, s: 2 });
      }
    };
    const textBurst = () => {
      targets.forEach((t, i) => {
        parts.push({ x: w / 2, y: h * 0.9, vx: 0, vy: 0, life: 1, c: COLORS[i % COLORS.length] ?? "#fff", tx: t.x, ty: t.y, s: 2.4 });
      });
    };
    const launch = () => rockets.push({ x: Math.random() * w * 0.8 + w * 0.1, y: h, vx: (Math.random() - 0.5) * 2, vy: -(Math.random() * 4 + 9), life: 1, c: "#fff", s: 3 });
    let t = 0, raf = 0;
    const loop = () => {
      t++;
      ctx.globalCompositeOperation = "destination-out";
      ctx.fillStyle = "rgba(0,0,0,0.22)";
      ctx.fillRect(0, 0, w, h);
      ctx.globalCompositeOperation = "lighter";
      if (t % 28 === 0) launch();
      if (text && !textShown && t > 70) { textShown = true; textBurst(); burst(w / 2, h * 0.3, 200); }
      rockets = rockets.filter((r) => {
        r.x += r.vx; r.y += r.vy; r.vy += 0.15;
        ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(r.x, r.y, 2.5, 0, 7); ctx.fill();
        if (r.vy >= -1) { burst(r.x, r.y); return false; }
        return true;
      });
      parts = parts.filter((p) => {
        if (p.tx !== undefined) {
          p.x += (p.tx - p.x) * 0.06; p.y += (p.ty! - p.y) * 0.06;
          const tw = 0.6 + Math.random() * 0.4;
          ctx.fillStyle = p.c; ctx.globalAlpha = tw;
          ctx.beginPath(); ctx.arc(p.x, p.y, p.s, 0, 7); ctx.fill(); ctx.globalAlpha = 1;
          return true;
        }
        p.x += p.vx; p.y += p.vy; p.vy += 0.05; p.vx *= 0.98; p.vy *= 0.98; p.life -= 0.012;
        ctx.globalAlpha = Math.max(p.life, 0); ctx.fillStyle = p.c;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.s, 0, 7); ctx.fill(); ctx.globalAlpha = 1;
        return p.life > 0;
      });
      raf = requestAnimationFrame(loop);
    };
    loop();
    const onResize = () => {
      w = cv.width = window.innerWidth; h = cv.height = window.innerHeight;
      parts = parts.filter((p) => p.tx === undefined);
      buildTargets(); if (textShown) textBurst();
    };
    window.addEventListener("resize", onResize);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("resize", onResize); };
  }, [text, active]);
  return <canvas ref={ref} className="pointer-events-none fixed inset-0 z-10" />;
}

/* ---------------- Music (Happy Birthday tune) ---------------- */
function playSong() {
  const AC = window.AudioContext;
  const ac = new AC();
  const N: Record<string, number> = { G4: 392, A4: 440, B4: 493.9, C5: 523.3, D5: 587.3, E5: 659.3, F5: 698.5, G5: 784 };
  const song: [string, number][] = [["G4",.75],["G4",.25],["A4",1],["G4",1],["C5",1],["B4",2],["G4",.75],["G4",.25],["A4",1],["G4",1],["D5",1],["C5",2],["G4",.75],["G4",.25],["G5",1],["E5",1],["C5",1],["B4",1],["A4",2],["F5",.75],["F5",.25],["E5",1],["C5",1],["D5",1],["C5",3]];
  const beat = 0.42;
  const play = (start: number) => {
    let t = start;
    for (const [n, d] of song) {
      const o = ac.createOscillator(), g = ac.createGain();
      o.type = "triangle"; o.frequency.value = N[n] ?? 440;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.18, t + 0.03); g.gain.exponentialRampToValueAtTime(0.001, t + d * beat);
      o.connect(g).connect(ac.destination); o.start(t); o.stop(t + d * beat);
      t += d * beat;
    }
    return t;
  };
  let end = play(ac.currentTime + 0.1);
  const id = setInterval(() => { if (ac.currentTime > end - 1) end = play(end + 1.5); }, 500);
  return () => { clearInterval(id); ac.close(); };
}

/* ---------------- Sparkle cursor ---------------- */
function Sparkles() {
  useEffect(() => {
    const move = (e: PointerEvent) => {
      const el = document.createElement("span");
      el.className = "sparkle"; el.textContent = ["✨","💖","⭐","💫"][(Math.random()*4)|0] ?? "✨";
      el.style.left = e.clientX + "px"; el.style.top = e.clientY + "px";
      document.body.appendChild(el); setTimeout(() => el.remove(), 900);
    };
    let last = 0;
    const h = (e: PointerEvent) => { const n = Date.now(); if (n - last > 60) { last = n; move(e); } };
    window.addEventListener("pointermove", h);
    return () => window.removeEventListener("pointermove", h);
  }, []);
  return null;
}

/* ---------------- Balloons ---------------- */
function Balloons({ count = 16 }: { count?: number }) {
  const [list] = useState(() =>
    Array.from({ length: count }, (_, i) => ({
      left: Math.random() * 95, delay: Math.random() * 8, dur: 9 + Math.random() * 8,
      c: COLORS[i % COLORS.length], size: 50 + Math.random() * 40, sway: 3 + Math.random() * 3,
    })),
  );
  const [popped, setPopped] = useState<Record<number, number>>({});
  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      {list.map((b, i) => (
        <div key={`${i}-${popped[i] ?? 0}`} onClick={() => setPopped((p) => ({ ...p, [i]: (p[i] ?? 0) + 1 }))} className="balloon-rise pointer-events-auto absolute bottom-0 cursor-pointer" style={{ left: `${b.left}%`, animationDelay: `${b.delay}s`, animationDuration: `${b.dur}s` }}>
          <div className="balloon-sway" style={{ animationDuration: `${b.sway}s` }}>
            <div className="balloon" style={{ width: b.size, height: b.size * 1.2, background: `radial-gradient(circle at 30% 30%, #ffffffaa, ${b.c} 40%)` }} />
            <div className="mx-auto h-16 w-px bg-white/50" />
          </div>
        </div>
      ))}
    </div>
  );
}

function Hearts() {
  const [h] = useState(() => Array.from({ length: 30 }, () => ({ l: Math.random() * 100, d: Math.random() * 6, du: 5 + Math.random() * 5, s: 16 + Math.random() * 26 })));
  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      {h.map((b, i) => <span key={i} className="heart-fall" style={{ left: `${b.l}%`, fontSize: b.s, animationDelay: `${b.d}s`, animationDuration: `${b.du}s` }}>💖</span>)}
    </div>
  );
}

function Countdown({ onDone }: { onDone: () => void }) {
  const [n, setN] = useState(3);
  useEffect(() => {
    if (n === 0) { onDone(); return; }
    const id = setTimeout(() => setN(n - 1), 900);
    return () => clearTimeout(id);
  }, [n, onDone]);
  return (
    <section className="relative z-20 flex min-h-screen items-center justify-center">
      <span key={n} className="count font-script text-pink-glow">{n || "🎉"}</span>
    </section>
  );
}

function Typewriter({ text }: { text: string }) {
  const [i, setI] = useState(0);
  useEffect(() => { if (i < text.length) { const id = setTimeout(() => setI(i + 1), 35); return () => clearTimeout(id); } return undefined; }, [i, text]);
  return <>{text.slice(0, i)}<span className="caret">{i < text.length ? "|" : ""}</span></>;
}

function Confetti() {
  const [bits] = useState(() => Array.from({ length: 60 }, (_, i) => ({ l: Math.random() * 100, d: Math.random() * 6, du: 4 + Math.random() * 5, c: COLORS[i % COLORS.length] })));
  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      {bits.map((b, i) => (
        <span key={i} className="confetti" style={{ left: `${b.l}%`, background: b.c, animationDelay: `${b.d}s`, animationDuration: `${b.du}s` }} />
      ))}
    </div>
  );
}

/* ---------------- Pages ---------------- */
const THOUGHTS = [
  "Some people make the world brighter just by being in it — you are one of them, Pranssi. ✨",
  "Thank you for every laugh, every silly talk, and every moment you stood by me.",
  "Your smile is my favourite kind of sunshine. Never stop smiling. 😊",
  "May this year bring you endless happiness, big dreams coming true, and lots of chocolate cake. 🍫",
  "No matter where life takes us, you will always be my best friend. Always. 💖",
];

function NextBtn({ onClick, children }: { onClick: () => void; children: React.ReactNode }) {
  return (
    <button onClick={onClick} className="btn-glow relative z-30 mt-8 rounded-full px-8 py-3 text-lg font-bold">
      {children}
    </button>
  );
}

function MomentsLock({ onUnlock }: { onUnlock: () => void }) {
  const [code, setCode] = useState("");
  const [error, setError] = useState(false);
  const [unlocking, setUnlocking] = useState(false);

  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!isMomentsPasscode(code)) {
      setError(true);
      setCode("");
      return;
    }
    setError(false);
    setUnlocking(true);
    window.setTimeout(onUnlock, 700);
  };

  return (
    <section className="page-in relative z-20 flex min-h-screen flex-col items-center justify-center px-6 py-16 text-center">
      <form onSubmit={submit} className={`lock-card thought w-full max-w-md rounded-3xl p-7 md:p-10 ${error ? "passcode-error" : ""}`}>
        <div className={`lock-icon text-7xl ${unlocking ? "lock-open" : ""}`} aria-hidden="true">
          {unlocking ? "🔓" : "🔐"}
        </div>
        <p className="mt-5 text-sm font-semibold uppercase tracking-[0.25em] opacity-70">Only for Pranssi</p>
        <h2 className="font-script mt-3 text-4xl text-pink-glow md:text-5xl">
          {unlocking ? "Unlocked with love!" : "Our special moments"}
        </h2>
        <p className="mx-auto mt-4 max-w-sm text-base leading-relaxed opacity-90">
          {unlocking ? "Get ready to relive some beautiful memories... 💖" : "This little album is locked with a special number. Enter the 4-digit password to open it."}
        </p>
        {!unlocking && (
          <>
            <label htmlFor="moments-password" className="sr-only">Four digit moments password</label>
            <input
              id="moments-password"
              name="password"
              type="password"
              inputMode="numeric"
              autoComplete="off"
              autoFocus
              maxLength={4}
              value={code}
              onChange={(event) => {
                setCode(sanitizePasscode(event.target.value));
                setError(false);
              }}
              className="passcode-input mt-7"
              placeholder="••••"
              aria-describedby="password-message"
              aria-invalid={error}
            />
            <div id="password-message" aria-live="polite" className="mt-3 min-h-6 text-sm">
              {error ? <p className="error-text">Oops! That's not our special number. Try again 💕</p> : <p className="opacity-60">Four digits, one lovely surprise ✨</p>}
            </div>
            <button type="submit" disabled={code.length !== 4} className="btn-glow mt-5 rounded-full px-8 py-3 text-lg font-bold disabled:cursor-not-allowed disabled:opacity-50">
              Unlock our moments 💝
            </button>
          </>
        )}
      </form>
    </section>
  );
}

type Moment = { src: string; alt: string; caption: string; note: string; landscape?: boolean };

const MOMENTS: Moment[] = [
  { src: mirrorSmile.url, alt: "Pranssi taking a mirror selfie", caption: "That sweet little smile", note: "You make even an ordinary mirror selfie look adorable. 💕" },
  { src: goldenShawl.url, alt: "Pranssi smiling in a golden and black shawl", caption: "Beautiful, inside and out", note: "Your smile has its own kind of magic, birthday girl. ✨" },
  { src: cuteSelfie.url, alt: "Pranssi smiling in a cute close-up selfie", caption: "Cutest in the whole world", note: "One look at that smile and every day feels brighter. 😊", landscape: true },
  { src: happyMirror.url, alt: "Pranssi smiling happily in a mirror selfie", caption: "Happiness looks good on you", note: "May you always have a million reasons to smile like this. 💖" },
  { src: "/pranssi1.jpeg", alt: "Pranssi smiling", caption: "My favourite sunshine", note: "Some people are simply unforgettable — you are one of them. 🌸" },
  { src: "/pranssi2.jpeg", alt: "Pranssi taking a selfie", caption: "Forever my best friend", note: "So many memories, and so many more still waiting for us. 🥂" },
];

function MomentsAlbum({ index, onChange, onDone }: { index: number; onChange: (index: number) => void; onDone: () => void }) {
  const current = MOMENTS[index] ?? MOMENTS[0]!;
  const isLast = index === MOMENTS.length - 1;

  return (
    <section className="relative z-20 flex min-h-screen flex-col items-center justify-center px-5 py-12 text-center">
      <p className="text-sm font-semibold uppercase tracking-[0.25em] opacity-70">Memory {index + 1} of {MOMENTS.length}</p>
      <h2 className="font-script mt-2 text-4xl text-pink-glow md:text-5xl">Our little moments 💕</h2>
      <div key={current.src} className={`moment-frame mt-7 ${current.landscape ? "moment-landscape" : ""}`}>
        <img
          src={current.src}
          alt={current.alt}
          className="moment-photo"
          onError={(event) => {
            // Lovable-hosted asset URLs may not resolve in the local VS Code preview.
            // Fall back to the two photos stored in the project's public folder.
            const image = event.currentTarget;
            image.onerror = null;
            image.src = index % 2 === 0 ? "/pranssi1.jpeg" : "/pranssi2.jpeg";
          }}
        />
        <p className="moment-caption font-script">{current.caption}</p>
      </div>
      <p key={current.note} className="page-in mt-5 max-w-lg text-base leading-relaxed opacity-90 md:text-lg">{current.note}</p>
      <div className="moment-dots mt-5" aria-label="Choose a memory">
        {MOMENTS.map((moment, momentIndex) => (
          <button
            key={moment.src}
            type="button"
            className={`moment-dot ${momentIndex === index ? "moment-dot-active" : ""}`}
            onClick={() => onChange(momentIndex)}
            aria-label={`Open memory ${momentIndex + 1}`}
            aria-current={momentIndex === index ? "step" : undefined}
          />
        ))}
      </div>
      <div className="relative z-30 flex flex-wrap items-center justify-center gap-4">
        {index > 0 && (
          <button type="button" onClick={() => onChange(index - 1)} className="moment-back mt-8 rounded-full px-6 py-3 font-semibold">
            ← Previous
          </button>
        )}
        <NextBtn onClick={isLast ? onDone : () => onChange(index + 1)}>
          {isLast ? "Make a wish 🎂" : "Next memory ➜"}
        </NextBtn>
      </div>
    </section>
  );
}

function Index() {
  const [page, setPage] = useState(0);
  const [blown, setBlown] = useState(false);
  const [momentIndex, setMomentIndex] = useState(0);
  const [ti, setTi] = useState(0);
  const [counting, setCounting] = useState(true);
  const [music, setMusic] = useState(true);
  const stopRef = useRef<null | (() => void)>(null);
  const next = () => setPage((p) => p + 1);
  const start = () => { if (music && !stopRef.current) stopRef.current = playSong(); setPage(1); };
  const toggleMusic = () => {
    if (stopRef.current) { stopRef.current(); stopRef.current = null; setMusic(false); }
    else { stopRef.current = playSong(); setMusic(true); }
  };
  useEffect(() => () => stopRef.current?.(), []);

  useEffect(() => {
    if (page !== 2) return;
    setTi(0);
    const id = setInterval(() => setTi((x) => (x < THOUGHTS.length ? x + 1 : x)), 1800);
    return () => clearInterval(id);
  }, [page]);

  return (
    <main className="bday relative min-h-screen overflow-hidden">
      <div className="stars" />
      {page >= 1 && <Balloons />}
      {page >= 2 && <Confetti />}
      {page === 6 && <Hearts />}
      <Sparkles />
      {page > 0 && (
        <button onClick={toggleMusic} className="fixed right-4 top-4 z-40 rounded-full bg-white/15 px-4 py-2 text-sm backdrop-blur" aria-label="Toggle music">
          {stopRef.current ? "🔊 Music on" : "🔇 Music off"}
        </button>
      )}
      {page === 0 && counting && <Countdown onDone={() => setCounting(false)} />}

      {page === 0 && !counting && (
        <section key="p0" className="page-in relative z-20 flex min-h-screen flex-col items-center justify-center px-6 text-center">
          <div className="gift text-8xl">🎁</div>
          <h1 className="font-script mt-6 text-4xl text-pink-glow md:text-6xl">Hey Pranssi...</h1>
          <p className="mt-4 max-w-md text-lg opacity-90">Someone special made a little surprise just for you. Ready?</p>
          <NextBtn onClick={start}>Open your surprise 💝</NextBtn>
          <p className="mt-4 text-sm opacity-70">🔊 Turn your sound on</p>
        </section>
      )}

      {page === 1 && (
        <section key="p1" className="relative min-h-screen">
          <Fireworks active text={"Happy Birthday\nPranssi"} />
          <div className="page-in absolute inset-x-0 bottom-16 z-20 flex flex-col items-center px-6 text-center">
            <p className="text-xl font-semibold">🎉 Today is all about you, birthday girl! 🎉</p>
            <p className="mt-2 text-sm opacity-70">Psst... tap the balloons 🎈</p>
            <NextBtn onClick={next}>Next ➜</NextBtn>
          </div>
        </section>
      )}

      {page === 2 && (
        <section key="p2" className="page-in relative z-20 flex min-h-screen flex-col items-center justify-center gap-10 px-6 py-16 md:flex-row md:gap-16">
          <div className="relative h-80 w-64 shrink-0 md:h-[26rem] md:w-80">
            <img src="/pranssi1.jpeg" alt="Pranssi smiling" className="polaroid absolute left-0 top-0 h-64 w-52 -rotate-6 object-cover md:h-80 md:w-64" />
            <img src="/pranssi2.jpeg" alt="Pranssi selfie" className="polaroid absolute bottom-0 right-0 h-64 w-48 rotate-6 object-cover md:h-80 md:w-56" />
            <span className="absolute -right-4 -top-4 text-5xl heart-beat">💖</span>
          </div>
          <div className="max-w-xl">
            <h2 className="font-script text-4xl text-pink-glow md:text-5xl">Dear Pranssi,</h2>
            <ul className="mt-6 space-y-4">
              {THOUGHTS.slice(0, ti).map((t) => (
                <li key={t} className="thought rounded-2xl px-5 py-3 text-lg">{t}</li>
              ))}
            </ul>
            {ti >= THOUGHTS.length && <NextBtn onClick={next}>Unlock our moments 🔐</NextBtn>}
          </div>
        </section>
      )}

      {page === 3 && <MomentsLock onUnlock={() => { setMomentIndex(0); setPage(4); }} />}

      {page === 4 && <MomentsAlbum index={momentIndex} onChange={setMomentIndex} onDone={next} />}

      {page === 5 && (
        <section key="p5" className="page-in relative z-20 flex min-h-screen flex-col items-center justify-center px-6 text-center">
          {blown && <Fireworks active />}
          <h2 className="font-script text-4xl text-pink-glow md:text-6xl">{blown ? "Yaaay! 🎉" : "Make a wish..."}</h2>
          <p className="mt-3 text-lg opacity-90">{blown ? "May every wish you made come true, Pranssi!" : "Close your eyes, make a wish, and tap the cake to blow the candles 🕯️"}</p>
          <button onClick={() => setBlown(true)} className="cake relative z-20 mt-12" aria-label="Blow the candles">
            <div className="flex justify-center gap-6">
              {[0, 1, 2].map((i) => (
                <div key={i} className="relative">
                  {!blown && <div className="flame" style={{ animationDelay: `${i * 0.2}s` }} />}
                  {blown && <div className="smoke" />}
                  <div className="candle" />
                </div>
              ))}
            </div>
            <div className="tier tier-top" />
            <div className="tier tier-bottom" />
            <div className="plate" />
          </button>
          {blown && <NextBtn onClick={next}>Last page 💌</NextBtn>}
        </section>
      )}

      {page === 6 && (
        <section key="p6" className="relative z-20 flex min-h-screen flex-col items-center justify-center px-6 text-center">
          <Fireworks active />
          <div className="page-in relative z-20 max-w-xl rounded-3xl p-8 thought">
            <h2 className="font-script text-4xl text-pink-glow md:text-5xl">Happy Birthday, Bestie! 💖</h2>
            <p className="mt-5 text-lg leading-relaxed">
              <Typewriter text="You are kind, funny, beautiful and one of a kind. Thank you for being my best friend. Keep shining, keep smiling, and never forget how loved you are. Here's to many more birthdays, adventures and memories together! 🥂" />
            </p>
            <p className="font-script mt-6 text-2xl">— With love, your best friend</p>
            <button onClick={() => { setBlown(false); setPage(1); }} className="mt-6 underline opacity-80">Replay ↺</button>
          </div>
        </section>
      )}
    </main>
  );
}
