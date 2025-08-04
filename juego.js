# Crear el archivo juego.js con el código base proporcionado (resumido y corregido hitbox)
# Nota: Este es solo el comienzo, incluirá el código base corregido y puede expandirse con más ajustes del usuario.

codigo_base = """
// Epic Mini Game by CamiloTri 💙
(function(){
  if (!window.runnerGameEnemies) {
    window.runnerGameEnemies = [];
    window.enemySize = 40;
    window.enemySpeed = 1.0;
    window.gamePaused = false;
    window.isMultiplayer = false;
    window.player1Dead = false;
    window.player2Dead = false;
  }

  function createStyles() {
    let style = document.createElement("style");
    style.textContent = \`
      .runner-btn {
        position: fixed;
        font-size: 14px;
        padding: 8px 14px;
        margin: 5px;
        background: white;
        color: black;
        border-radius: 10px;
        z-index: 100000000;
        border: none;
        cursor: pointer;
        box-shadow: 0 0 10px rgba(0, 0, 0, 0.2);
        transition: transform 0.2s;
      }
      .runner-btn:hover {
        transform: scale(1.05);
      }
      .runner-glow::after {
        content: "✨";
        position: absolute;
        top: -5px;
        right: -5px;
        animation: twinkle 1s infinite;
      }
      @keyframes twinkle {
        0%,100% { opacity: 1; }
        50% { opacity: 0.2; }
      }
    \`;
    document.head.appendChild(style);
  }

  function makeButton(text, top, onclick, extraClass = "") {
    let btn = document.createElement("button");
    btn.textContent = text;
    btn.className = "runner-btn " + extraClass;
    btn.style.top = top + "px";
    btn.style.left = "10px";
    btn.onclick = onclick;
    document.body.appendChild(btn);
    return btn;
  }

  function initUI() {
    if (window.runnerGameUI) return;
    window.runnerGameUI = true;

    createStyles();
    makeButton("Créditos", 10, () => alert("Creado por CamiloTri 💙"), "runner-glow");
    makeButton("Subir Dificultad", 50, () => {
      window.enemySpeed += 0.5;
      alert("¡Dificultad aumentada! Velocidad x" + window.enemySpeed.toFixed(1));
    });

    let pauseBtn = makeButton("Presione aquí o toque espacio para pausar y esconder", 90, () => {
      window.gamePaused = !window.gamePaused;
      pauseBtn.textContent = window.gamePaused
        ? "(Pausado) Toca para reanudar"
        : "Presione aquí o toque espacio para pausar y esconder";
      if (!window.gamePaused && !window.looping) startLoop();
    });

    window.addEventListener("keydown", e => {
      if (e.code === "Space") {
        e.preventDefault();
        pauseBtn.click();
      }
    });

    let multiBtn = makeButton("Multiplayer OFF", 130, () => {
      window.isMultiplayer = !window.isMultiplayer;
      multiBtn.textContent = window.isMultiplayer ? "Multiplayer ON" : "Multiplayer OFF";
      if (window.isMultiplayer) {
        window.player1Dead = false;
        window.player2Dead = false;
      }
    });
  }

  function initGame() {
    if (window.runnerGameInit) return;
    window.runnerGameInit = true;

    const player1 = document.createElement("div");
    const player2 = document.createElement("div");
    const gameOverMsg = document.createElement("div");
    const deadMark1 = document.createElement("div");
    const deadMark2 = document.createElement("div");

    Object.assign(player1.style, { position:"fixed", width:"40px", height:"40px", background:"#3498db", borderRadius:"8px", zIndex:9999999 });
    Object.assign(player2.style, { position:"fixed", width:"40px", height:"40px", background:"#2ecc71", borderRadius:"8px", zIndex:9999999, display:"none" });
    Object.assign(gameOverMsg.style, { position:"fixed", top:"40%", left:"30%", fontSize:"40px", fontWeight:"bold", color:"white", background:"black", padding:"20px", borderRadius:"15px", zIndex:10000000, display:"none" });
    gameOverMsg.textContent = "💀 GAME OVER 💀";
    Object.assign(deadMark1.style, { position:"fixed", width:"40px", height:"40px", fontSize:"32px", textAlign:"center", lineHeight:"40px", pointerEvents:"none", color:"red", zIndex:99999999, display:"none" });
    Object.assign(deadMark2.style, { ...deadMark1.style });
    deadMark1.textContent = deadMark2.textContent = "💀";

    document.body.append(player1, player2, gameOverMsg, deadMark1, deadMark2);

    let p1x = 50, p1y = 50, p2x = 100, p2y = 100, speed = 4, gameOver = false, keys = {};
    window.looping = false;

    function loop() {
      if (gameOver) return;
      if (window.gamePaused) return requestAnimationFrame(loop);

      if (window.isMultiplayer) {
        player2.style.display = "block";
      } else {
        player2.style.display = "none";
        window.player1Dead = false;
        window.player2Dead = false;
        deadMark1.style.display = "none";
        deadMark2.style.display = "none";
      }

      // Movimiento
      if (keys["w"] && !window.player1Dead) p1y -= speed;
      if (keys["a"] && !window.player1Dead) p1x -= speed;
      if (keys["s"] && !window.player1Dead) p1y += speed;
      if (keys["d"] && !window.player1Dead) p1x += speed;
      if (keys["arrowup"] && !window.player2Dead) p2y -= speed;
      if (keys["arrowleft"] && !window.player2Dead) p2x -= speed;
      if (keys["arrowdown"] && !window.player2Dead) p2y += speed;
      if (keys["arrowright"] && !window.player2Dead) p2x += speed;

      // Límite pantalla
      p1x = Math.max(0, Math.min(window.innerWidth - 40, p1x));
      p1y = Math.max(0, Math.min(window.innerHeight - 40, p1y));
      p2x = Math.max(0, Math.min(window.innerWidth - 40, p2x));
      p2y = Math.max(0, Math.min(window.innerHeight - 40, p2y));

      player1.style.left = p1x + "px";
      player1.style.top = p1y + "px";
      player2.style.left = p2x + "px";
      player2.style.top = p2y + "px";

      deadMark1.style.left = p1x + "px";
      deadMark1.style.top = (p1y - 40) + "px";
      deadMark2.style.left = p2x + "px";
      deadMark2.style.top = (p2y - 40) + "px";

      deadMark1.style.display = window.player1Dead ? "block" : "none";
      deadMark2.style.display = window.player2Dead ? "block" : "none";

      // Hitbox precisa con colisión circular aproximada
      for (let e of window.runnerGameEnemies) {
        e.x += e.vx * window.enemySpeed;
        e.y += e.vy * window.enemySpeed;
        if (e.x <= 0 || e.x + e.size >= window.innerWidth) e.vx = -e.vx;
        if (e.y <= 0 || e.y + e.size >= window.innerHeight) e.vy = -e.vy;
        e.el.style.left = e.x + "px";
        e.el.style.top = e.y + "px";

        const hit = (x1, y1, x2, y2, size) => {
          return Math.hypot(x1 - x2, y1 - y2) < size;
        };

        if (!window.player1Dead && hit(p1x + 20, p1y + 20, e.x + size/2, e.y + size/2, size)) window.player1Dead = true;
        if (!window.player2Dead && hit(p2x + 20, p2y + 20, e.x + size/2, e.y + size/2, size)) window.player2Dead = true;
      }

      if (window.player1Dead && window.player2Dead) {
        gameOverMsg.style.display = "block";
        gameOver = true;
        return;
      }

      requestAnimationFrame(loop);
    }

    function startLoop() {
      if (!window.looping && !gameOver) {
        window.looping = true;
        loop();
      }
    }

    window.addEventListener("keydown", e => {
      keys[e.key.toLowerCase()] = true;
      if (!window.gamePaused) startLoop();
    });

    window.addEventListener("keyup", e => {
      keys[e.key.toLowerCase()] = false;
    });

    startLoop();
  }

  function spawnEnemy() {
    let size = window.enemySize;
    let enemy = document.createElement("div");
    Object.assign(enemy.style, {
      position: "fixed",
      width: size + "px",
      height: size + "px",
      background: "#e74c3c",
      borderRadius: "50%",
      zIndex: 9999999,
      left: "200px",
      top: "200px"
    });
    document.body.appendChild(enemy);
    window.runnerGameEnemies.push({
      el: enemy,
      x: Math.random() * (window.innerWidth - size),
      y: Math.random() * (window.innerHeight - size),
      vx: 3 + Math.random() * 2,
      vy: 2 + Math.random() * 2,
      size: size
    });
    window.enemySize += 10;
  }

  initUI();
  initGame();
  spawnEnemy();
})();
"""

from pathlib import Path

output_path = Path("/mnt/data/juego.js")
output_path.write_text(codigo_base)

output_path.name  # Return just the filename for download link display

