import React, { useState, useEffect } from 'react';

export default function MazeGrid({ maze, playerPos, size, end, direction, steps }) {
  const [isLit, setIsLit] = useState(false);
  const [isMoving, setIsMoving] = useState(false);

  useEffect(() => {
    if (steps > 0) {
      setIsMoving(true);
      const timer = setTimeout(() => setIsMoving(false), 160);
      return () => clearTimeout(timer);
    }
  }, [steps]);

  useEffect(() => {
    let timeoutId;
    const manageLight = () => {
      setIsLit(prev => {
        const nextState = !prev;
        const nextInterval = nextState ? 1800 : (Math.random() * 3000 + 4000);
        timeoutId = setTimeout(manageLight, nextInterval);
        return nextState;
      });
    };
    timeoutId = setTimeout(manageLight, 2000);
    return () => clearTimeout(timeoutId);
  }, []);

  if (!maze || maze.length === 0) return <div className="text-white">Loading...</div>;

  const cellSize = `calc(65vmin / ${maze.length})`;

  const PlayerCharacter = () => {
    const isVertical = direction === 'up' || direction === 'down';
    const isLeft = direction === 'left';

    // --- מבט חזיתי (למעלה/למטה) ---
    if (isVertical) {
      return (
        <svg viewBox="0 0 100 120" style={{ width: '100%', height: '100%', display: 'block' }}>
          <g className={isMoving ? 'walking-v' : ''} style={{ transformOrigin: '50px 90px' }}>
             <rect x="30" y="90" width="15" height="15" rx="4" fill="#1d3557" />
             <rect x="55" y="90" width="15" height="15" rx="4" fill="#1d3557" />
             <rect x="25" y="102" width="20" height="10" rx="5" fill="#4a2c2a" />
             <rect x="55" y="102" width="20" height="10" rx="5" fill="#4a2c2a" />
          </g>
          <rect x="30" y="55" width="40" height="35" rx="10" fill="#e63946" />
          <rect x="30" y="70" width="40" height="20" rx="5" fill="#1d3557" />
          <circle cx="38" cy="78" r="3.5" fill="#ffd60a" />
          <circle cx="62" cy="78" r="3.5" fill="#ffd60a" />
          <circle cx="25" cy="75" r="7" fill="#fff" stroke="#ccc" className={isMoving ? 'hand-v-l' : ''} />
          <circle cx="75" cy="75" r="7" fill="#fff" stroke="#ccc" className={isMoving ? 'hand-v-r' : ''} />
          
          <g transform="translate(0,2)">
            {/* הפנים */}
            <circle cx="50" cy="40" r="22" fill="#f4a261" />
            
            {/* כובע - מכסה את כל החלק העליון של הראש */}
            <path d="M28 35 A 22 22 0 0 1 72 35 Z" fill="#e63946" /> {/* כיפת הכובע */}
            <rect x="22" y="30" width="56" height="8" rx="4" fill="#e63946" /> {/* המצחייה */}
            <circle cx="50" cy="22" r="7" fill="white" />
            <text x="50" y="25" fontSize="10" fontWeight="bold" fill="#e63946" textAnchor="middle" fontFamily="Arial">M</text>
            
            {/* תווי פנים - מחוברים */}
            <circle cx="42" cy="40" r="2.5" fill="#000" />
            <circle cx="58" cy="40" r="2.5" fill="#000" />
            <circle cx="50" cy="47" r="6.5" fill="#f4a261" stroke="#d68a50" strokeWidth="0.5" /> {/* אף */}
            <path d="M38 52 Q50 50 62 52 Q62 56 50 56 Q38 56 38 52" fill="#3d2b1f" /> {/* שפם מעוגל */}
            <path d="M44 59 Q50 63 56 59" fill="none" stroke="#3d2b1f" strokeWidth="1.5" strokeLinecap="round" /> {/* פה */}
          </g>
        </svg>
      );
    }

    // --- מבט צד (ימינה/שמאלה) ---
    return (
      <svg viewBox="0 0 100 120" style={{ 
        width: '100%', height: '100%', display: 'block',
        transform: `scaleX(${isLeft ? -1 : 1})`, transition: 'transform 0.1s' 
      }}>
        <g className={isMoving ? 'walking-back' : ''} style={{ transformOrigin: '40px 65px' }}>
          <rect x="34" y="58" width="10" height="18" rx="5" fill="#c1272d" />
          <circle cx="38" cy="76" r="6" fill="#fff" stroke="#ccc" strokeWidth="0.5" />
        </g>
        <rect x="32" y="52" width="36" height="32" rx="8" fill="#e63946" />
        <path d="M32 65 H68 V82 Q50 88 32 82 Z" fill="#1d3557" />
        <circle cx="42" cy="72" r="3" fill="#ffd60a" />
        <circle cx="58" cy="72" r="3" fill="#ffd60a" />
        
        <g transform="translate(0,4)">
          <circle cx="45" cy="35" r="18" fill="#3d2b1f" /> {/* שיער */}
          <circle cx="50" cy="38" r="19" fill="#f4a261" /> {/* פנים */}
          <path d="M30 32 A 20 20 0 0 1 70 32 Z" fill="#e63946" /> {/* כובע */}
          <path d="M30 32 H80 V25 Q80 22 75 22 H32 Z" fill="#e63946" /> {/* מצחייה */}
          <circle cx="52" cy="20" r="7" fill="white" />
          <text x="52" y="23" fontSize="9" fontWeight="bold" fill="#e63946" textAnchor="middle" fontFamily="Arial">M</text>
          
          <ellipse cx="62" cy="35" rx="2.5" ry="4" fill="#000" />
          <circle cx="70" cy="43" r="7.5" fill="#f4a261" stroke="#d68a50" strokeWidth="0.5" /> {/* אף */}
          <path d="M60 48 Q70 46 78 48 Q78 52 70 52 Q60 52 60 48" fill="#3d2b1f" /> {/* שפם */}
          <path d="M64 55 Q70 58 75 55" fill="none" stroke="#3d2b1f" strokeWidth="1.2" strokeLinecap="round" />
        </g>

        <g className={isMoving ? 'walking-front' : ''} style={{ transformOrigin: '60px 65px' }}>
          <rect x="56" y="58" width="11" height="19" rx="5" fill="#e63946" />
          <circle cx="62" cy="77" r="7" fill="#fff" stroke="#ccc" strokeWidth="0.5" />
        </g>
        <g className={isMoving ? 'walking-back' : ''} style={{ transformOrigin: '50px 90px' }}>
          <rect x="36" y="85" width="12" height="15" rx="3" fill="#1d3557" />
          <rect x="34" y="98" width="18" height="8" rx="4" fill="#4a2c2a" />
        </g>
        <g className={isMoving ? 'walking-front' : ''} style={{ transformOrigin: '50px 90px' }}>
          <rect x="52" y="85" width="12" height="15" rx="3" fill="#1d3557" />
          <rect x="50" y="98" width="18" height="8" rx="4" fill="#4a2c2a" />
        </g>
      </svg>
    );
  };

  return (
    <div style={{ position: 'relative', display: 'flex', justifyContent: 'center' }}>
      <div style={{ position: 'relative', backgroundColor: '#020617', padding: '4px', border: '1px solid #3b82f6', borderRadius: '4px' }}>
        <div style={{ position: 'absolute', inset: 0, backgroundColor: '#000', opacity: isLit ? 0 : 0.88, transition: 'opacity 0.4s', zIndex: 40, pointerEvents: 'none' }} />
        <div style={{ display: 'grid', gridTemplateColumns: `repeat(${maze[0].length}, ${cellSize})`, gap: size > 40 ? '0px' : '1px' }}>
          {maze.map((row, y) => row.map((cell, x) => (
            <div key={`${x}-${y}`} style={{ width: cellSize, height: cellSize, backgroundColor: cell === 1 ? '#1e293b' : '#0f172a', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
              {playerPos.x === x && playerPos.y === y && <div style={{ width: '90%', height: '90%', zIndex: 100 }}><PlayerCharacter /></div>}
              {end.x === x && end.y === y && <div style={{ fontSize: `calc(${cellSize} * 0.7)`, animation: 'pulse 1s infinite alternate' }}>🚩</div>}
            </div>
          )))}
        </div>
      </div>
      <style>{`
        @keyframes pulse { from { transform: scale(0.9); } to { transform: scale(1.1); } }
        .walking-front { animation: mario-run 0.12s infinite alternate ease-in-out; }
        .walking-back { animation: mario-run 0.12s infinite alternate-reverse ease-in-out; }
        @keyframes mario-run { from { transform: rotate(-20deg); } to { transform: rotate(20deg); } }
        .walking-v { animation: mario-v-bounce 0.15s infinite alternate; }
        @keyframes mario-v-bounce { from { transform: translateY(0); } to { transform: translateY(-3px); } }
        .hand-v-l { animation: hand-v 0.15s infinite alternate; }
        .hand-v-r { animation: hand-v 0.15s infinite alternate-reverse; }
        @keyframes hand-v { from { transform: translateY(-2px); } to { transform: translateY(2px); } }
      `}</style>
    </div>
  );
}