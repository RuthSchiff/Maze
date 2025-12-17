import React, { useState, useEffect, useRef } from 'react';
import { generateMaze } from './utils/mazeEngine';
import MazeGrid from './components/MazeGrid';

// Sound Assets
const AMBIENT_SOUND = "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-15.mp3"; 
const MOVE_SOUND = "https://assets.mixkit.co/active_storage/sfx/2571/2571-preview.mp3"; 
const WIN_SOUND = "https://assets.mixkit.co/active_storage/sfx/2019/2019-preview.mp3"; 

function App() {
  const [size, setSize] = useState(31); 
  const [seed, setSeed] = useState(Math.floor(Math.random() * 10000));
  const [maze, setMaze] = useState([]);
  const [playerPos, setPlayerPos] = useState({ x: 1, y: 1 });
  const [direction, setDirection] = useState('right'); // הוספת State לכיוון
  const [steps, setSteps] = useState(0);
  const [time, setTime] = useState(0);
  const [isWon, setIsWon] = useState(false);
  const [hasInteracted, setHasInteracted] = useState(false);
  const [isMuted, setIsMuted] = useState(false);

  const ambientRef = useRef(null);
  const moveRef = useRef(null);
  const winRef = useRef(null);
  const winTimerRef = useRef(null);

  useEffect(() => {
    ambientRef.current = new Audio(AMBIENT_SOUND);
    moveRef.current = new Audio(MOVE_SOUND);
    winRef.current = new Audio(WIN_SOUND);

    ambientRef.current.loop = true;
    ambientRef.current.volume = 0.15;
    winRef.current.volume = 0.6;
    moveRef.current.volume = 0.3;

    return () => stopAllSounds();
  }, []);

  useEffect(() => {
    if (ambientRef.current) ambientRef.current.muted = isMuted;
    if (moveRef.current) moveRef.current.muted = isMuted;
    if (winRef.current) winRef.current.muted = isMuted;
  }, [isMuted]);

  const stopAllSounds = () => {
    if (ambientRef.current) { ambientRef.current.pause(); ambientRef.current.currentTime = 0; }
    if (winRef.current) { winRef.current.pause(); winRef.current.currentTime = 0; }
    if (winTimerRef.current) {
      clearTimeout(winTimerRef.current);
      winTimerRef.current = null;
    }
  };

  useEffect(() => {
    if (hasInteracted && !isWon) {
      ambientRef.current?.play().catch(() => {});
    } else {
      ambientRef.current?.pause();
    }
  }, [hasInteracted, isWon]);

  const handleNewGame = () => {
    stopAllSounds();
    setSeed(Math.random());
    setPlayerPos({ x: 1, y: 1 });
    setDirection('right'); // איפוס כיוון
    setSteps(0);
    setTime(0);
    setIsWon(false);
    setHasInteracted(false);
  };

  useEffect(() => {
    const newMaze = generateMaze(size, size, seed);
    setMaze(newMaze);
  }, [size, seed]);

  useEffect(() => {
    if (isWon || !hasInteracted) return;
    const interval = setInterval(() => setTime(prev => prev + 1), 1000);
    return () => clearInterval(interval);
  }, [isWon, hasInteracted]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      const keysToBlock = ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " "];
      if (keysToBlock.includes(e.key)) e.preventDefault();
      
      if (isWon) return;

      if (!hasInteracted) setHasInteracted(true);

      // עדכון המיפוי כך שיכלול את שם הכיוון
      const moves = { 
        ArrowUp: [0, -1, 'up'], ArrowDown: [0, 1, 'down'], 
        ArrowLeft: [-1, 0, 'left'], ArrowRight: [1, 0, 'right'],
        w: [0, -1, 'up'], s: [0, 1, 'down'], a: [-1, 0, 'left'], d: [1, 0, 'right'],
        W: [0, -1, 'up'], S: [0, 1, 'down'], A: [-1, 0, 'left'], D: [1, 0, 'right']
      };
      
      const move = moves[e.key];
      if (!move) return;

      const [dx, dy, dir] = move;
      
      // תמיד נעדכן את הכיוון (גם אם נתקע בקיר, מריו יסתובב לכיוון הלחיצה)
      setDirection(dir);

      const nextX = playerPos.x + dx;
      const nextY = playerPos.y + dy;

      if (maze[nextY] && maze[nextY][nextX] === 0) {
        setPlayerPos({ x: nextX, y: nextY });
        setSteps(prev => prev + 1);
        
        if (moveRef.current && !isMuted) {
          moveRef.current.currentTime = 0;
          moveRef.current.play().catch(() => {});
        }
        
        if (nextX === size - 2 && nextY === size - 2) {
          setIsWon(true);
          if (winRef.current && !isMuted) {
            winRef.current.currentTime = 0;
            winRef.current.play().catch(() => {});
            winTimerRef.current = setTimeout(() => {
              winRef.current.pause();
              winRef.current.currentTime = 0;
            }, 5000);
          }
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown, { passive: false });
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [playerPos, maze, isWon, size, hasInteracted, isMuted]);

  return (
    <div className="game-container">
      {/* Small circular mute toggle at bottom-right */}
      <button
        onClick={() => setIsMuted(!isMuted)}
        aria-label={isMuted ? 'Unmute audio' : 'Mute audio'}
        aria-pressed={!isMuted}
        title={isMuted ? 'הפעל שמע' : 'כבה שמע'}
        className={`mute-toggle ${isMuted ? 'muted' : 'playing'}`}
      >
        <span className="icon" aria-hidden="true">{isMuted ? '🔇' : '🔊'}</span>
      </button>

      <div className="spotlights-layer">
        <div className="spotlight spot-1"></div>
        <div className="spotlight spot-2"></div>
        <div className="spotlight spot-3"></div>
      </div>

      {isWon && (
        <div className="confetti-container">
          {[...Array(150)].map((_, i) => {
            const isStar = Math.random() > 0.7;
            const color = ['#ff0055', '#00fbff', '#ff00ff', '#55ff00', '#ffaa00', '#ffffff'][i % 6];
            const sizeBase = isStar ? Math.random() * 12 + 8 : Math.random() * 8 + 7;
            return (
              <div 
                key={i} 
                className={isStar ? "confetti-star" : "confetti-piece"} 
                style={{
                  left: `${Math.random() * 100}%`,
                  backgroundColor: color,
                  animationDelay: `${Math.random() * 4}s`,
                  animationDuration: `${2 + Math.random() * 3}s`,
                  width: `${sizeBase}px`,
                  height: `${isStar ? sizeBase : sizeBase * 0.7}px`,
                  borderRadius: isStar ? '0' : '2px',
                  boxShadow: `0 0 10px ${color}88`,
                }}
              />
            );
          })}
        </div>
      )}

      <div className="lights-layer">
        {[
          { left: '10%', h: 80, d: '0s' },
          { left: '30%', h: 110, d: '0.5s' },
          { left: '50%', h: 70, d: '0.2s' },
          { left: '70%', h: 100, d: '0.8s' },
          { left: '90%', h: 60, d: '0.3s' }
        ].map((config, i) => (
          <div key={i} className={`lamp ${i % 2 === 0 ? 'swing-right' : 'swing-left'}`} style={{ left: config.left, animationDelay: config.d }}>
            <svg width="20" height={config.h} viewBox={`0 0 20 ${config.h}`} fill="none">
              <path 
                d={`M10 0 ${Array.from({length: Math.ceil(config.h/25)}).map((_, j) => {
                  const y = (j + 1) * 25;
                  const x = j % 2 === 0 ? 12 : 8;
                  return `Q ${x} ${y - 12.5}, 10 ${Math.min(y, config.h)}`;
                }).join(' ')}`} 
                stroke="#475569" strokeWidth="1.2" strokeLinecap="round"
              />
            </svg>
            <div className="bulb"></div>
            <div className="light-beam"></div>
          </div>
        ))}
      </div>

      <header className="game-header">
        <h1 className="title">Neuro<span className="highlight">Maze</span></h1>
        <div className="stats-row">
          <div className="stat-card">
            <span className="stat-label">TIME</span>
            <span className="stat-value">{Math.floor(time / 60)}:{(time % 60).toString().padStart(2, '0')}</span>
          </div>
          <div className="stat-card">
            <span className="stat-label">STEPS</span>
            <span className="stat-value">{steps}</span>
          </div>
        </div>
      </header>

      <main className="game-main">
        {/* העברת הפרופ direction לרכיב המבוך */}
        <MazeGrid 
          maze={maze} 
          playerPos={playerPos} 
          size={size} 
          end={{x: size-2, y: size-2}} 
          direction={direction} 
          steps={steps}
          isWon={isWon}
        />
      </main>

      <footer className="game-footer">
        <div className="controls-bar">
          <select value={size} onChange={(e) => setSize(Number(e.target.value))} className="difficulty-select">
            <option value={21}>Easy</option>
            <option value={31}>Medium</option>
            <option value={51}>Hard</option>
            <option value={75}>Expert</option>
            <option value={101}>Insane</option>
          </select>
          <button onClick={handleNewGame} className="reset-button">New Maze</button>
        </div>
      </footer>

      {isWon && (
        <div className="victory-modal">
          <div className="victory-card">
            <div className="victory-emoji">🎉</div>
            <h2 className="victory-title">Victory!</h2>
            <p className="victory-subtitle">You solved the maze!</p>
            <div className="victory-stats">
              <div className="victory-stat">
                <span className="victory-stat-label">steps</span>
                <span className="victory-stat-value">{steps}</span>
              </div>
              <div className="victory-stat">
                <span className="victory-stat-label">time</span>
                <span className="victory-stat-value">{Math.floor(time / 60)}:{(time % 60).toString().padStart(2, '0')}</span>
              </div>
            </div>
            <p className="victory-message">You're a champion! 👑 </p>
            <button onClick={handleNewGame} className="reset-button" style={{ padding: '15px 40px', marginTop: '25px', fontSize: '1.1rem' }}>משחק חדש</button>
          </div>
        </div>
      )}

      <style>{`
        html, body { margin: 0; padding: 0; overflow: hidden; height: 100%; background: #020617; }
        .game-container { height: 100vh; width: 100vw; color: white; display: flex; flex-direction: column; overflow: hidden; position: relative; font-family: sans-serif; }
        .mute-toggle { position: fixed; left: 20px; bottom: 20px; width: 56px; height: 56px; display: flex; align-items: center; justify-content: center; background: linear-gradient(180deg, rgba(59,130,246,0.95), rgba(30,64,175,0.95)); color: white; font-size: 1.25rem; padding: 0; border-radius: 9999px; cursor: pointer; z-index: 2000; transition: transform 160ms ease, box-shadow 160ms ease, background 160ms ease; box-shadow: 0 6px 18px rgba(14, 165, 233, 0.15), inset 0 -2px 6px rgba(0,0,0,0.25); border: 1px solid rgba(255,255,255,0.06); backdrop-filter: blur(6px); }
        .mute-toggle:hover { transform: translateY(-3px) scale(1.04); box-shadow: 0 10px 22px rgba(14, 165, 233, 0.18); }
        .mute-toggle:active { transform: translateY(0) scale(0.98); }
        .mute-toggle:focus { outline: none; box-shadow: 0 0 0 6px rgba(59,130,246,0.12); }
        .mute-toggle .icon { display: inline-block; transition: transform 160ms ease; font-size: 1.15rem; }
        .mute-toggle.playing .icon { transform: scale(1); }
        .mute-toggle.muted { background: linear-gradient(180deg, rgba(148,163,184,0.12), rgba(2,6,23,0.6)); color: #cbd5e1; box-shadow: 0 6px 14px rgba(2,6,23,0.6); border: 1px solid rgba(255,255,255,0.04); }
        .mute-toggle.muted .icon { transform: rotate(-8deg) scale(0.98); }
        .spotlights-layer { position: absolute; inset: 0; pointer-events: none; z-index: 1; opacity: 0.4; }
        .spotlight { position: absolute; top: 50%; left: 50%; width: 200vw; height: 100px; background: conic-gradient(from 0deg, transparent 0deg, rgba(59, 130, 246, 0.2) 20deg, transparent 40deg); transform-origin: 0% 0%; }
        .spot-1 { animation: rotateSpot 15s linear infinite; }
        .spot-2 { animation: rotateSpot 20s linear infinite reverse; background: conic-gradient(from 0deg, transparent 0deg, rgba(16, 185, 129, 0.15) 25deg, transparent 50deg); }
        .spot-3 { animation: rotateSpot 25s linear infinite; background: conic-gradient(from 0deg, transparent 0deg, rgba(139, 92, 246, 0.15) 15deg, transparent 30deg); }
        @keyframes rotateSpot { from { transform: translate(-50%, -50%) rotate(0deg); } to { transform: translate(-50%, -50%) rotate(360deg); } }
        .confetti-container { position: fixed; inset: 0; pointer-events: none; z-index: 5000; overflow: hidden; perspective: 1200px; }
        .confetti-piece { position: absolute; top: -20px; animation: fall-complex linear infinite; transform-style: preserve-3d; }
        .confetti-star { position: absolute; top: -20px; clip-path: polygon(50% 0%, 61% 35%, 98% 35%, 68% 57%, 79% 91%, 50% 70%, 21% 91%, 32% 57%, 2% 35%, 39% 35%); animation: fall-star linear infinite; }
        @keyframes fall-complex {
          0% { transform: translateY(0) rotateX(0deg) rotateY(0deg) rotateZ(0deg) scaleX(1); opacity: 0; }
          10% { opacity: 1; }
          50% { transform: translateY(50vh) rotateX(360deg) rotateY(180deg) rotateZ(90deg) translateX(-30px) scaleX(0.4); filter: brightness(1.2); }
          100% { transform: translateY(105vh) rotateX(720deg) rotateY(360deg) rotateZ(180deg) translateX(0) scaleX(1); opacity: 0; }
        }
        @keyframes fall-star {
          0% { transform: translateY(0) rotateZ(0deg) scale(1); opacity: 0; }
          10% { opacity: 1; }
          100% { transform: translateY(105vh) rotateZ(360deg) scale(1); opacity: 0; }
        }
        .lights-layer { position: absolute; inset: 0; pointer-events: none; z-index: 50; }
        .game-header { height: 15vh; display: flex; flex-direction: column; align-items: center; justify-content: center; z-index: 10; }
        .title { font-size: 2.2rem; font-weight: 900; margin: 0; text-shadow: 0 0 15px rgba(59, 130, 246, 0.6); letter-spacing: 2px; }
        .highlight { color: #3b82f6; }
        .stats-row { display: flex; gap: 15px; margin-top: 5px; }
        .stat-card { background: rgba(15, 23, 42, 0.8); padding: 5px 15px; border-radius: 10px; border: 1px solid #1e293b; display: flex; flex-direction: column; align-items: center; min-width: 80px; }
        .stat-label { font-size: 10px; font-weight: bold; color: #3b82f6; }
        .game-main { flex: 1; display: flex; align-items: center; justify-content: center; z-index: 5; padding: 10px; }
        .game-footer { height: 10vh; display: flex; align-items: center; justify-content: center; z-index: 10; }
        .controls-bar { background: rgba(15, 23, 42, 0.9); padding: 10px 20px; border-radius: 15px; border: 1px solid #334155; display: flex; gap: 15px; backdrop-filter: blur(10px); }
        .difficulty-select { background: #0f172a; color: white; border: 1px solid #3b82f6; padding: 8px; border-radius: 8px; cursor: pointer; font-weight: bold; }
        .reset-button { background: #3b82f6; color: white; border: none; padding: 8px 25px; border-radius: 8px; font-weight: bold; cursor: pointer; }
        .lamp { position: absolute; top: 0; transform-origin: top center; display: flex; flex-direction: column; align-items: center; }
        .bulb { width: 14px; height: 14px; background: #fde047; border-radius: 50%; box-shadow: 0 0 20px 8px rgba(253, 224, 71, 0.5); }
        .light-beam { width: 160px; height: 450px; background: radial-gradient(circle at top, rgba(253, 224, 71, 0.12) 0%, transparent 70%); clip-path: polygon(45% 0, 55% 0, 100% 100%, 0 100%); }
        .swing-right { animation: swing 5s infinite ease-in-out; }
        .swing-left { animation: swing 5.5s infinite ease-in-out reverse; }
        @keyframes swing { 0%, 100% { transform: rotate(3deg); } 50% { transform: rotate(-3deg); } }
        .victory-modal { position: fixed; inset: 0; background: rgba(2,6,23,0.92); display: flex; align-items: center; justify-content: center; z-index: 1000; backdrop-filter: blur(12px); animation: fadeIn 300ms ease-out; }
        @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
        .victory-card { background: linear-gradient(135deg, #1e293b 0%, #0f172a 100%); padding: 50px 45px; border-radius: 30px; text-align: center; border: 2px solid #10b981; box-shadow: 0 0 50px rgba(16, 185, 129, 0.3), inset 0 0 30px rgba(16, 185, 129, 0.05); animation: scaleIn 400ms cubic-bezier(0.34, 1.56, 0.64, 1); }
        @keyframes scaleIn { from { transform: scale(0.85) translateY(20px); opacity: 0; } to { transform: scale(1) translateY(0); opacity: 1; } }
        .victory-emoji { font-size: 4rem; margin-bottom: 15px; animation: bounce 600ms cubic-bezier(0.68, -0.55, 0.265, 1.55) infinite; }
        @keyframes bounce { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-20px); } }
        .victory-title { font-size: 3.5rem; color: #10b981; margin: 0 0 10px 0; font-weight: 900; letter-spacing: 1px; text-shadow: 0 0 20px rgba(16, 185, 129, 0.4); }
        .victory-subtitle { font-size: 1.3rem; color: #cbd5e1; margin: 0 0 25px 0; font-weight: 500; }
        .victory-stats { display: flex; gap: 30px; justify-content: center; margin: 30px 0; }
        .victory-stat { background: rgba(16, 185, 129, 0.08); padding: 20px 25px; border-radius: 15px; border: 1px solid rgba(16, 185, 129, 0.2); }
        .victory-stat-label { display: block; font-size: 0.9rem; color: #10b981; font-weight: bold; margin-bottom: 8px; text-transform: uppercase; letter-spacing: 1px; }
        .victory-stat-value { display: block; font-size: 2rem; color: #ffffff; font-weight: 900; }
        .victory-message { font-size: 1.4rem; color: #fde047; margin: 20px 0; font-weight: bold; animation: pulse 2s infinite; }
        @keyframes pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.7; } }
      `}</style>
    </div>
  );
}

export default App;