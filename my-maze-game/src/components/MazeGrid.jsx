import React, { useState, useEffect } from 'react';

export default function MazeGrid({ maze, playerPos, size, end, direction, steps }) {
  const [isLit, setIsLit] = useState(false);
  const [isMoving, setIsMoving] = useState(false);

  useEffect(() => {
    if (steps > 0) {
      setIsMoving(true);
      const timer = setTimeout(() => setIsMoving(false), 150);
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

  if (!maze || maze.length === 0) return <div className="text-white">Loading Maze...</div>;

  const cellSize = `calc(var(--maze-size) / ${maze.length})`;

  // חישוב הטרנספורמציה לפי כיוון
  const getCharacterTransform = () => {
    let rotation = 0;
    let scaleX = 1;

    switch (direction) {
      case 'up':    rotation = -10; break; // הטיה קלה קדימה
      case 'down':  rotation = 10; break; 
      case 'left':  scaleX = -1; break;    // היפוך מראה לשמאל
      case 'right': scaleX = 1; break;     // פונה לימין
      default:      scaleX = 1;
    }

    const moveScale = isMoving ? 1.1 : 1;
    return `scaleX(${scaleX}) rotate(${rotation}deg) scale(${moveScale})`;
  };

  const PlayerCharacter = () => (
    <svg
      width="100%"
      height="100%"
      viewBox="0 0 50 60" // הגבהתי מעט את ה-viewBox כדי שיהיה מקום לרגליים
      style={{
        transform: getCharacterTransform(),
        transition: 'transform 0.1s ease-out',
        filter: 'drop-shadow(0 0 5px #ff6b6b)',
      }}
    >
      {/* Hat */}
      <path d="M15 15 Q25 5 35 15 Z" fill="#e63946" />
      <rect x="12" y="15" width="26" height="4" rx="2" fill="#e63946" />
      
      {/* Face */}
      <circle cx="25" cy="25" r="10" fill="#f4a261" />
      
      {/* Eyes */}
      <circle cx="21" cy="24" r="1.5" fill="black" />
      <circle cx="29" cy="24" r="1.5" fill="black" />
      
      {/* Mustache */}
      <rect x="20" y="28" width="10" height="2" rx="1" fill="#3d2b1f" />
      
      {/* Body */}
      <rect x="17" y="35" width="16" height="12" rx="3" fill="#e63946" />
      <rect x="17" y="38" width="16" height="9" rx="1" fill="#1d3557" /> {/* Overalls */}
      
      {/* Buttons */}
      <circle cx="21" cy="41" r="1.2" fill="#ffd60a" />
      <circle cx="29" cy="41" r="1.2" fill="#ffd60a" />

      {/* Left Leg */}
      <g style={{ 
        animation: isMoving ? 'legSwingMario 0.3s infinite alternate' : 'none',
        transformOrigin: '21px 47px'
      }}>
        <rect x="18" y="47" width="5" height="8" rx="2" fill="#1d3557" />
        <rect x="16" y="53" width="7" height="3" rx="1.5" fill="#4a2c2a" />
      </g>
      
      {/* Right Leg */}
      <g style={{ 
        animation: isMoving ? 'legSwingMario 0.3s infinite alternate-reverse' : 'none',
        transformOrigin: '29px 47px'
      }}>
        <rect x="27" y="47" width="5" height="8" rx="2" fill="#1d3557" />
        <rect x="27" y="53" width="7" height="3" rx="1.5" fill="#4a2c2a" />
      </g>
    </svg>
  );

  return (
    <div className="maze-wrapper">
      <div className="maze-board">
        <div className={`maze-overlay ${isLit ? 'lit' : ''}`} />

        <div
          className="maze-grid"
          style={{
            gridTemplateColumns: `repeat(${maze[0].length}, ${cellSize})`,
            gap: size > 40 ? '0px' : '1px',
          }}
        >
          {maze.map((row, y) => row.map((cell, x) => {
            const isPlayer = playerPos.x === x && playerPos.y === y;
            const isEnd = end.x === x && end.y === y;

            return (
              <div
                key={`${x}-${y}`}
                className="maze-cell"
                style={{
                  width: cellSize,
                  height: cellSize,
                  backgroundColor: cell === 1 ? '#1e293b' : '#0f172a',
                }}
              >
                {isPlayer && (
                  <div className="player-cell">
                    <PlayerCharacter />
                  </div>
                )}
                {isEnd && (
                  <div className="end-flag" style={{ fontSize: `calc(var(--maze-size) / ${maze.length} * 0.7)` }}>
                    🚩
                  </div>
                )}
              </div>
            );
          }))}
        </div>
      </div>

      <style>{`
        @keyframes pulse { from { transform: scale(0.9); } to { transform: scale(1.1); } }
        @keyframes legSwingMario { 
          from { transform: rotate(-25deg); } 
          to { transform: rotate(25deg); } 
        }
      `}</style>
    </div>
  );
}