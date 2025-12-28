import React, { useEffect, useRef, useState } from 'react';

const GRAPHICS = {
  player: `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 50 100">
    <defs><linearGradient id="bodyGrad" x1="0%" y1="0%" x2="100%" y2="0%"><stop offset="0%" style="stop-color:%23ff4b2b"/><stop offset="100%" style="stop-color:%23ff416c"/></linearGradient></defs>
    <rect x="8" y="15" width="34" height="75" rx="8" fill="url(%23bodyGrad)" stroke="%23333" stroke-width="1"/>
    <path d="M12 35 Q25 25 38 35 L36 55 Q25 50 14 55 Z" fill="%23222" opacity="0.8"/>
    <rect x="10" y="15" width="8" height="4" rx="1" fill="%23fff" />
    <rect x="32" y="15" width="8" height="4" rx="1" fill="%23fff" />
  </svg>`,
  enemy: `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 50 100">
    <rect x="8" y="15" width="34" height="75" rx="8" fill="%23334d50" stroke="%23111" stroke-width="1"/>
    <path d="M12 35 Q25 25 38 35 L36 55 Q25 50 14 55 Z" fill="%23000" opacity="0.7"/>
    <rect x="10" y="15" width="8" height="4" rx="1" fill="%23ffcc00" />
    <rect x="32" y="15" width="8" height="4" rx="1" fill="%23ffcc00" />
  </svg>`,
  fuel: `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 50 50">
    <rect x="12" y="14" width="26" height="32" rx="2" fill="%23d00000" />
    <rect x="18" y="8" width="6" height="6" fill="%23d00000" />
    <path d="M28 14 L28 8 Q35 8 35 14" stroke="%23d00000" stroke-width="4" fill="none" />
  </svg>`,
  repair: `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 50 50">
    <path d="M15 35 L35 15" stroke="%23bdc3c7" stroke-width="6" stroke-linecap="round" />
    <path d="M32 12 L38 18 M35 10 L41 16" stroke="%23bdc3c7" stroke-width="3" />
    <path d="M15 15 L35 35" stroke="%237f8c8d" stroke-width="5" stroke-linecap="round" />
    <rect x="12" y="12" width="8" height="8" rx="1" fill="%23e74c3c" transform="rotate(-45 16 16)" />
  </svg>`,
  hazard: `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 50 50">
    <path d="M10 45 L15 15 M40 45 L35 15" stroke="%23666" stroke-width="4" />
    <rect x="5" y="15" width="40" height="10" fill="%23ffcc00" />
    <path d="M5 15 L15 25 M15 15 L25 25 M25 15 L35 25 M35 15 L45 25" stroke="black" stroke-width="3" />
    <rect x="5" y="28" width="40" height="10" fill="%23ffcc00" />
    <path d="M5 28 L15 38 M15 28 L25 38 M25 28 L35 38 M35 28 L45 38" stroke="black" stroke-width="3" />
  </svg>`,
  pothole: `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 50 50">
    <ellipse cx="25" cy="25" rx="22" ry="14" fill="rgba(0,0,0,0.6)" />
    <path d="M12 22 Q25 32 38 22" stroke="%23111" stroke-width="3" fill="none"/>
  </svg>`
};

const CarRacing = () => {
  const canvasRef = useRef(null);
  const [gameOver, setGameOver] = useState(false);
  const [reason, setReason] = useState('');
  const [score, setScore] = useState(0);
  const [fuelUI, setFuelUI] = useState(100);
  const [hpUI, setHpUI] = useState(100);
  const [highScore, setHighScore] = useState(parseInt(localStorage.getItem('carRacerHighScore')) || 0);
  const [scale, setScale] = useState(1);

  const ROAD_WIDTH = 300;
  const ROAD_HEIGHT = 500;
  const CAR_W = 42; 
  const CAR_H = 82;

  const gameStats = useRef({
    playerX: ROAD_WIDTH / 2 - CAR_W / 2,
    playerY: ROAD_HEIGHT - CAR_H - 30,
    objects: [],
    effects: [], 
    frame: 0,
    spawnCounter: 0,
    repairCounter: 0,
    baseSpeed: 6.0,
    fuel: 100,
    hp: 100,
    keys: {},
    images: {},
    lastCycle: -1
  });

  // Handle auto-zoom for mobile screens
  useEffect(() => {
    const handleResize = () => {
      const isMobile = window.innerHeight < 850;
      setScale(isMobile ? 0.85 : 1);
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    Object.entries(GRAPHICS).forEach(([key, src]) => {
      const img = new Image();
      img.src = src;
      gameStats.current.images[key] = img;
    });
  }, []);

  useEffect(() => {
    const uiInterval = setInterval(() => {
      if (!gameOver) {
        setFuelUI(Math.max(0, gameStats.current.fuel));
        setHpUI(Math.max(0, gameStats.current.hp));
        
        if (score > highScore) {
          setHighScore(score);
          localStorage.setItem('carRacerHighScore', score.toString());
        }
      }
    }, 100);
    return () => clearInterval(uiInterval);
  }, [gameOver, score, highScore]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    let animationFrameId;

    const getTheme = (s) => {
      const cycle = Math.floor(s / 100) % 3;
      if (cycle === 0) return { id: 0, road: '#222', lines: '#fff', name: 'DAY' };
      if (cycle === 1) return { id: 1, road: '#3b1a30', lines: '#ff6b35', name: 'SUNSET' };
      return { id: 2, road: '#050510', lines: '#333', name: 'NIGHT', night: true };
    };

    const update = () => {
      if (gameOver) return;
      const stats = gameStats.current;
      stats.fuel -= 0.13;

      const currentTheme = getTheme(score);
      if (stats.lastCycle !== currentTheme.id) {
        stats.effects.push({ x: ROAD_WIDTH/2, y: ROAD_HEIGHT/2, text: currentTheme.name, life: 60, color: '255, 255, 255', size: 40 });
        stats.lastCycle = currentTheme.id;
      }

      if (stats.fuel <= 0 || stats.hp <= 0) {
        setReason(stats.fuel <= 0 ? 'OUT OF GAS!' : 'ENGINE FAILED!');
        setGameOver(true);
      }

      const moveSpeed = 7.5;
      const up = stats.keys['ArrowUp'] || stats.keys['w'] || stats.keys['W'];
      const down = stats.keys['ArrowDown'] || stats.keys['s'] || stats.keys['S'];
      const left = stats.keys['ArrowLeft'] || stats.keys['a'] || stats.keys['A'];
      const right = stats.keys['ArrowRight'] || stats.keys['d'] || stats.keys['D'];

      if (left && stats.playerX > 5) stats.playerX -= moveSpeed;
      if (right && stats.playerX < ROAD_WIDTH - CAR_W - 5) stats.playerX += moveSpeed;
      if (up && stats.playerY > 10) stats.playerY -= moveSpeed;
      if (down && stats.playerY < ROAD_HEIGHT - CAR_H - 10) stats.playerY += moveSpeed;

      if (stats.frame % 30 === 0) {
        stats.spawnCounter++;
        stats.repairCounter++;
        let type;
        if (stats.repairCounter >= 40) { type = 'repair'; stats.repairCounter = 0; } 
        else if (stats.spawnCounter >= 8) { type = 'fuel'; stats.spawnCounter = 0; } 
        else {
          const rand = Math.random();
          if (rand > 0.75) type = 'pothole';
          else if (rand > 0.5) type = 'hazard';
          else type = 'enemy';
        }
        const randomX = Math.floor(Math.random() * (ROAD_WIDTH - 60)) + 10;
        stats.objects.push({ x: randomX, y: -120, type, w: (type==='enemy') ? CAR_W : 45, h: type==='enemy' ? CAR_H : 45 });
      }

      stats.objects = stats.objects.filter(obj => {
        obj.y += stats.baseSpeed;
        const hit = stats.playerX < obj.x + obj.w - 8 && stats.playerX + CAR_W > obj.x + 8 &&
                    stats.playerY < obj.y + obj.h - 10 && stats.playerY + CAR_H > obj.y + 10;
        
        if (hit) {
          if (obj.type === 'fuel') { 
            stats.fuel = Math.min(100, stats.fuel + 35); 
            stats.effects.push({ x: stats.playerX, y: stats.playerY, text: '+FUEL', life: 30, color: '0, 255, 0', size: 20 });
            return false; 
          }
          if (obj.type === 'repair') {
            stats.hp = Math.min(100, stats.hp + 40);
            stats.effects.push({ x: stats.playerX, y: stats.playerY, text: 'FIXED', life: 30, color: '200, 200, 200', size: 20 });
            return false;
          }
          if (obj.type === 'pothole') {
            stats.hp -= 20;
            stats.effects.push({ x: stats.playerX, y: stats.playerY, text: 'IMPACT', life: 30, color: '255, 80, 80', size: 20 });
            return false;
          }
          else { setReason('WRECKED!'); setGameOver(true); }
        }
        
        if (obj.y > ROAD_HEIGHT + 10) { 
          if(obj.type === 'enemy') { 
            setScore(s => s + 10); 
            stats.effects.push({ x: stats.playerX + 10, y: stats.playerY - 20, text: '+10', life: 25, color: '180, 180, 180', size: 16 });
          }
          return false; 
        }
        return true;
      });

      stats.effects = stats.effects.filter(fx => { if(fx.size < 40) fx.y -= 2; fx.life -= 1; return fx.life > 0; });
      stats.frame++;
      stats.baseSpeed += 0.0008;
    };

    const draw = () => {
      const stats = gameStats.current;
      const theme = getTheme(score);
      ctx.fillStyle = theme.road;
      ctx.fillRect(0, 0, ROAD_WIDTH, ROAD_HEIGHT);
      ctx.strokeStyle = theme.lines;
      ctx.setLineDash([40, 40]);
      ctx.lineDashOffset = -stats.frame * stats.baseSpeed;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(ROAD_WIDTH/3, 0); ctx.lineTo(ROAD_WIDTH/3, ROAD_HEIGHT);
      ctx.moveTo(ROAD_WIDTH*2/3, 0); ctx.lineTo(ROAD_WIDTH*2/3, ROAD_HEIGHT);
      ctx.stroke();

      if (theme.night) {
        const grad = ctx.createRadialGradient(stats.playerX + CAR_W/2, stats.playerY, 10, stats.playerX + CAR_W/2, stats.playerY - 140, 160);
        grad.addColorStop(0, 'rgba(255, 255, 220, 0.3)'); grad.addColorStop(1, 'rgba(255, 255, 220, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(stats.playerX - 30, stats.playerY); ctx.lineTo(stats.playerX + CAR_W + 30, stats.playerY);
        ctx.lineTo(stats.playerX + CAR_W + 110, stats.playerY - 240); ctx.lineTo(stats.playerX - 110, stats.playerY - 240);
        ctx.fill();
      }

      stats.objects.forEach(obj => {
        const img = stats.images[obj.type];
        if (img) ctx.drawImage(img, obj.x, obj.y, obj.w, obj.h);
      });

      if (stats.hp <= 40 && stats.frame % 5 === 0) {
        stats.effects.push({ x: stats.playerX + 15, y: stats.playerY + 10, text: '◌', life: 20, color: '150, 150, 150', size: 10 + Math.random()*10 });
      }

      const playerImg = stats.images.player;
      if (playerImg) ctx.drawImage(playerImg, stats.playerX, stats.playerY, CAR_W, CAR_H);

      stats.effects.forEach(fx => {
        ctx.font = `bold ${fx.size || 20}px monospace`;
        ctx.textAlign = fx.size >= 40 ? "center" : "left";
        ctx.fillStyle = `rgba(${fx.color}, ${fx.life / 30})`;
        ctx.fillText(fx.text, fx.size >= 40 ? ROAD_WIDTH/2 : fx.x, fx.y);
      });
      
      update();
      animationFrameId = requestAnimationFrame(draw);
    };

    const handleKey = (e, val) => { 
        if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'w', 'W', 'a', 'A', 's', 'S', 'd', 'D'].includes(e.key)) {
            gameStats.current.keys[e.key] = val;
            e.preventDefault(); 
        }
    };
    window.addEventListener('keydown', (e) => handleKey(e, true));
    window.addEventListener('keyup', (e) => handleKey(e, false));
    draw();
    return () => { cancelAnimationFrame(animationFrameId); window.removeEventListener('keydown', handleKey); window.removeEventListener('keyup', handleKey); };
  }, [gameOver, score, highScore]);

  const resetGame = () => {
    const stats = gameStats.current;
    Object.assign(stats, { objects: [], effects: [], fuel: 100, hp: 100, baseSpeed: 6.0, spawnCounter: 0, repairCounter: 0, lastCycle: -1 });
    stats.playerX = ROAD_WIDTH / 2 - CAR_W / 2; stats.playerY = ROAD_HEIGHT - CAR_H - 30;
    setFuelUI(100); setHpUI(100); setScore(0); setGameOver(false);
  };

  return (
    <div style={containerStyle}>
      <div style={{ ...mainWrapper, transform: `scale(${scale})` }}>
        <div style={topUI}>
            <div style={{ flex: 1.5 }}>
            <div style={barLabel}>⛽ FUEL</div>
            <div style={barBG}><div style={{ ...barFill, width: `${fuelUI}%`, backgroundColor: fuelUI < 25 ? '#f44' : '#0f0' }} /></div>
            <div style={{...barLabel, marginTop: '8px'}}>🔧 CONDITION</div>
            <div style={barBG}><div style={{ ...barFill, width: `${hpUI}%`, backgroundColor: hpUI <= 20 ? (Date.now() % 400 < 200 ? '#ff3333' : '#880000') : (hpUI <= 40 ? '#ff8c00' : '#888') }} /></div>
            </div>
            <div style={scoreSide}>
            <div style={{fontSize: '24px', color: '#fff'}}>🏁 {score}</div>
            <div style={{color: '#888', fontSize: '12px'}}>BEST: {highScore}</div>
            </div>
        </div>
        
        <div style={stage}>
            <canvas ref={canvasRef} width={300} height={500} style={{display: 'block'}} />
            {gameOver && (
            <div style={modal}>
                <h1 style={{color: '#f44', textAlign: 'center'}}>{reason}</h1>
                <p style={{fontSize: '20px'}}>SCORE: {score}</p>
                <button onClick={resetGame} style={resetBtn}>RESTART</button>
            </div>
            )}
        </div>

        <div style={desktopHint}>ARROWS / WASD TO DRIVE</div>

        <div style={controlsArea}>
            <div style={dpadWrapper}>
            <div /> <button onPointerDown={() => gameStats.current.keys['ArrowUp'] = true} onPointerUp={() => gameStats.current.keys['ArrowUp'] = false} onPointerLeave={() => gameStats.current.keys['ArrowUp'] = false} style={btn}>▲</button> <div />
            <button onPointerDown={() => gameStats.current.keys['ArrowLeft'] = true} onPointerUp={() => gameStats.current.keys['ArrowLeft'] = false} onPointerLeave={() => gameStats.current.keys['ArrowLeft'] = false} style={btn}>◀</button>
            <button onPointerDown={() => gameStats.current.keys['ArrowDown'] = true} onPointerUp={() => gameStats.current.keys['ArrowDown'] = false} onPointerLeave={() => gameStats.current.keys['ArrowDown'] = false} style={btn}>▼</button>
            <button onPointerDown={() => gameStats.current.keys['ArrowRight'] = true} onPointerUp={() => gameStats.current.keys['ArrowRight'] = false} onPointerLeave={() => gameStats.current.keys['ArrowRight'] = false} style={btn}>▶</button>
            </div>
        </div>
      </div>
    </div>
  );
};

const containerStyle = { display: 'flex', justifyContent: 'center', alignItems: 'center', backgroundColor: '#050505', minHeight: '100vh', width: '100vw', touchAction: 'none', userSelect: 'none', overflow: 'hidden' };
const mainWrapper = { display: 'flex', flexDirection: 'column', alignItems: 'center', width: '320px', transition: 'transform 0.3s ease' };
const topUI = { display: 'flex', width: '300px', marginBottom: '15px', fontFamily: 'monospace', alignItems: 'center' };
const barLabel = { fontSize: '11px', fontWeight: 'bold', color: '#666', marginBottom: '2px' };
const barBG = { width: '120px', height: '8px', backgroundColor: '#111', borderRadius: '4px', overflow: 'hidden', border: '1px solid #222' };
const barFill = { height: '100%', transition: 'width 0.2s ease-out' };
const scoreSide = { textAlign: 'right', flex: 1 };
const stage = { position: 'relative', border: '4px solid #222', borderRadius: '20px', overflow: 'hidden', boxShadow: '0 0 50px rgba(0,255,100,0.05)' };
const desktopHint = { color: '#333', fontSize: '10px', marginTop: '12px', letterSpacing: '1px', fontFamily: 'monospace' };
const controlsArea = { marginTop: '10px' };
const dpadWrapper = { display: 'grid', gridTemplateColumns: 'repeat(3, 65px)', gridGap: '8px' };
const btn = { width: '65px', height: '65px', backgroundColor: '#111', color: '#444', border: '1px solid #222', borderRadius: '50%', fontSize: '20px', display: 'flex', justifyContent: 'center', alignItems: 'center', outline: 'none', touchAction: 'none', WebkitTapHighlightColor: 'transparent' };
const modal = { position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', backgroundColor: 'rgba(0,0,0,0.95)', color: '#fff', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', zIndex: 100, fontFamily: 'monospace' };
const resetBtn = { padding: '12px 24px', backgroundColor: '#111', color: '#0f0', border: '1px solid #0f0', borderRadius: '30px', fontWeight: 'bold', marginTop: '20px', cursor: 'pointer' };

export default CarRacing;