export function generateMaze(width, height, seed) {
  // אנחנו מכריחים צפיפות גבוהה על ידי וידוא מימדים אי-זוגיים
  const w = width % 2 === 0 ? width + 1 : width;
  const h = height % 2 === 0 ? height + 1 : height;
  const maze = Array(h).fill(null).map(() => Array(w).fill(1));

  function seededRandom(s) {
    const x = Math.sin(s) * 10000;
    return x - Math.floor(x);
  }

  let currentSeed = seed || 123;
  const random = () => {
    currentSeed += 1;
    return seededRandom(currentSeed);
  };

  // אלגוריתם Hunt-and-Kill משולב עם DFS ליצירת מקסימום פיצולים
  const stack = [[1, 1]];
  maze[1][1] = 0;

  while (stack.length > 0) {
    // טריק התעתוע: ב-30% מהזמן, בחר נקודה אקראית מהעבר כדי להתפצל
    const index = random() < 0.3 ? Math.floor(random() * stack.length) : stack.length - 1;
    const [x, y] = stack[index];
    
    let directions = [[0, -2], [0, 2], [-2, 0], [2, 0]];
    directions.sort(() => random() - 0.5);

    let carved = false;
    for (const [dx, dy] of directions) {
      const nx = x + dx;
      const ny = y + dy;

      if (nx > 0 && nx < w - 1 && ny > 0 && ny < h - 1 && maze[ny][nx] === 1) {
        maze[y + dy / 2][x + dx / 2] = 0;
        maze[ny][nx] = 0;
        stack.push([nx, ny]);
        carved = true;
        break;
      }
    }
    if (!carved) stack.splice(index, 1);
  }

  // תוספת "רעל": פתיחת קירות אקראיים ליצירת לולאות (Loops)
  // זה הדבר הכי מתעתע כי אפשר ללכת במעגלים בלי לדעת
  const loopCount = Math.floor((w * h) / 40); 
  for (let i = 0; i < loopCount; i++) {
    const rx = Math.floor(random() * (w - 2)) + 1;
    const ry = Math.floor(random() * (h - 2)) + 1;
    if (maze[ry][rx] === 1) maze[ry][rx] = 0;
  }

  maze[1][1] = 0;
  maze[h - 2][w - 2] = 0;
  return maze;
}