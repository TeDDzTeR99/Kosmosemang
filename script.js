const gameArea = document.getElementById("gameArea");
const resetBtn = document.getElementById("resetBtn");
const playerHpBar = document.getElementById("playerHp");
const hpText = document.getElementById("hpText");
const livesText = document.getElementById("livesText");
const player = document.getElementById("player");
const gameOverScreen = document.getElementById("gameOverScreen");
const victoryScreen = document.getElementById("victoryScreen");

const enemyImages = [
    "Images/Ship.svg",
    "Images/Badge.svg",
    "Images/Subtract.svg",
    "Images/Star.svg",
    "Images/Dice.svg",
    "Images/Pyramid.svg"
];

let actionDone = false;
let enemyCount = 0;
let enemies = {};

let playerLives = 3;
let playerHp = 100;
const maxPlayerHp = 100;

let gameOver = false;
let victory = false;

/* ---------- UI helpers ---------- */

function showResetButton() {
    if (!actionDone) {
        resetBtn.style.display = "inline-block";
        actionDone = true;
    }
}

function updateBarColour(bar, hpPercent) {
    if (hpPercent > 60) {
        bar.style.background = "limegreen";
    } else if (hpPercent > 30) {
        bar.style.background = "orange";
    } else {
        bar.style.background = "red";
    }
}

function flashPlayerDamage() {
    player.classList.add("player-hit");

    setTimeout(() => {
        player.classList.remove("player-hit");
    }, 180);
}

function showGameOver() {
    gameOver = true;
    victory = false;
    gameOverScreen.style.display = "flex";
    victoryScreen.style.display = "none";
    resetBtn.style.display = "inline-block";
}

function showVictory() {
    if (gameOver) return;

    victory = true;
    gameOverScreen.style.display = "none";
    victoryScreen.style.display = "flex";
    resetBtn.style.display = "inline-block";
}

function hideOverlays() {
    gameOverScreen.style.display = "none";
    victoryScreen.style.display = "none";
}

function updatePlayerStatus() {
    const hpPercent = (playerHp / maxPlayerHp) * 100;

    playerHpBar.style.width = hpPercent + "%";
    updateBarColour(playerHpBar, hpPercent);

    hpText.textContent = `HP: ${playerHp} / ${maxPlayerHp}`;
    livesText.textContent = `Lives: ${playerLives}`;

    if (playerLives <= 0) {
        player.style.opacity = "0.35";
        showGameOver();
    } else {
        player.style.opacity = "1";
    }
}

/* ---------- Player damage ---------- */

function damagePlayer(amount) {
    if (playerLives <= 0 || gameOver || victory) return;

    playerHp -= amount;
    flashPlayerDamage();

    if (playerHp <= 0) {
        playerLives -= 1;

        if (playerLives > 0) {
            // new life starts at full HP
            playerHp = maxPlayerHp;
        } else {
            playerHp = 0;
        }
    }

    updatePlayerStatus();
}

/* ---------- Enemy helpers ---------- */

function getRandomEnemyImage() {
    const randomIndex = Math.floor(Math.random() * enemyImages.length);
    return enemyImages[randomIndex];
}

function getRandomPosition() {
    const enemyWidth = 100;
    const enemyHeight = 120;

    // keep enemies away from player's bottom-right area
    const maxX = window.innerWidth - enemyWidth - 20;
    const maxY = window.innerHeight - enemyHeight - 180;

    return {
        x: Math.floor(Math.random() * Math.max(maxX, 1)),
        y: Math.floor(Math.random() * Math.max(maxY, 1))
    };
}

function checkVictory() {
    if (!gameOver && Object.keys(enemies).length === 0) {
        showVictory();
    }
}

function updateEnemyHP(enemyId) {
    const enemy = enemies[enemyId];
    if (!enemy) return;

    const enemyEl = document.getElementById(enemyId);
    if (!enemyEl) return;

    const hpFill = enemyEl.querySelector(".hp-fill");
    if (!hpFill) return;

    hpFill.style.width = enemy.hp + "%";
    updateBarColour(hpFill, enemy.hp);

    if (enemy.hp === 0) {
        enemyEl.remove();
        delete enemies[enemyId];
        checkVictory();
    }
}

function damageEnemy(enemyId, amount) {
    if (!enemies[enemyId] || gameOver || victory) return;

    enemies[enemyId].hp -= amount;

    if (enemies[enemyId].hp < 0) {
        enemies[enemyId].hp = 0;
    }

    updateEnemyHP(enemyId);
}

function createEnemyElement(enemyId, x, y) {
    const enemyDiv = document.createElement("div");
    enemyDiv.className = "unit";
    enemyDiv.id = enemyId;
    enemyDiv.style.left = x + "px";
    enemyDiv.style.top = y + "px";

    const randomImage = getRandomEnemyImage();

    enemyDiv.innerHTML = `
        <div class="hp-bar">
            <div class="hp-fill"></div>
        </div>
        <img src="${randomImage}" class="unit-img" alt="Enemy">
    `;

    return enemyDiv;
}

function handleEnemyClick(enemyId) {
    if (gameOver || victory) return;

    showResetButton();

    // damage clicked enemy
    damageEnemy(enemyId, 10);

    // 25% chance the player takes damage
    const hitPlayer = Math.random() < 0.25;

    if (hitPlayer) {
        damagePlayer(10);
    }
}

function spawnEnemy() {
    enemyCount++;
    const enemyId = "enemy" + enemyCount;
    const pos = getRandomPosition();

    const enemyEl = createEnemyElement(enemyId, pos.x, pos.y);
    gameArea.appendChild(enemyEl);

    enemies[enemyId] = {
        hp: 100
    };

    enemyEl.addEventListener("click", function () {
        handleEnemyClick(enemyId);
    });

    updateEnemyHP(enemyId);
}

function spawnMultipleEnemies(count) {
    for (let i = 0; i < count; i++) {
        spawnEnemy();
    }
}

function clearAllEnemies() {
    for (const enemyId in enemies) {
        const enemyEl = document.getElementById(enemyId);
        if (enemyEl) {
            enemyEl.remove();
        }
    }

    enemies = {};
    enemyCount = 0;
}

/* ---------- Reset ---------- */

function resetGame() {
    playerLives = 3;
    playerHp = 100;
    gameOver = false;
    victory = false;

    player.style.opacity = "1";
    hideOverlays();
    updatePlayerStatus();

    clearAllEnemies();
    spawnMultipleEnemies(10);

    resetBtn.style.display = "none";
    actionDone = false;
}

resetBtn.addEventListener("click", function () {
    resetGame();
});

/* ---------- Initial setup ---------- */

playerLives = 3;
playerHp = 100;
gameOver = false;
victory = false;
hideOverlays();
updatePlayerStatus();
spawnMultipleEnemies(10);
resetBtn.style.display = "none";
actionDone = false;