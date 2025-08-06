const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const nextLevelBtn = document.getElementById('next-level-btn');
const healthBar = document.getElementById('health-bar');

const player = {
    x: canvas.width / 2 - 25,
    y: canvas.height - 60,
    width: 40,
    height: 40,
    color: 'blue',
    speed: 5,
    velocityX: 0,
    velocityY: 0,
    jumping: false,
    gravity: 0.5,
    health: 100
};

const keys = {
    a: false,
    d: false,
    w: false
};

let platforms = [];
let bullets = [];
let level = 1;
const topGoal = 50;

function generatePlatforms() {
    platforms = [];
    platforms.push({ x: 0, y: canvas.height - 20, width: canvas.width, height: 20 });

    let platformCount = 5 + level * 2;
    for (let i = 0; i < platformCount; i++) {
        let y = canvas.height - 100 - i * 80;
        if (y < topGoal + 50) continue;

        platforms.push({
            x: Math.random() * (canvas.width - 150),
            y: y,
            width: 150,
            height: 15
        });
    }
}

function updatePlayer() {
    // Movimento Horizontal
    if (keys.a) {
        player.velocityX = -player.speed;
    } else if (keys.d) {
        player.velocityX = player.speed;
    } else {
        player.velocityX = 0;
    }

    // Pulo
    if (keys.w && !player.jumping) {
        player.velocityY = -12;
        player.jumping = true;
    }

    // Gravidade
    player.velocityY += player.gravity;
    player.x += player.velocityX;
    player.y += player.velocityY;

    // Colisão com as paredes
    if (player.x < 0) {
        player.x = 0;
    }
    if (player.x + player.width > canvas.width) {
        player.x = canvas.width - player.width;
    }

    // Colisão com Plataformas
    player.jumping = true;
    platforms.forEach(platform => {
        if (player.x < platform.x + platform.width &&
            player.x + player.width > platform.x &&
            player.y < platform.y + platform.height &&
            player.y + player.height > platform.y &&
            player.velocityY >= 0) {

            player.y = platform.y - player.height;
            player.jumping = false;
            player.velocityY = 0;
        }
    });

    // Checar se alcançou o topo
    if (player.y < topGoal) {
        nextLevelBtn.style.display = 'block';
    }
}

function updateBullets() {
    bullets.forEach((bullet, index) => {
        bullet.x += bullet.velocityX;
        bullet.y += bullet.velocityY;

        // Remover balas fora da tela
        if (bullet.x < 0 || bullet.x > canvas.width || bullet.y < 0 || bullet.y > canvas.height) {
            bullets.splice(index, 1);
        }
    });
}

function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Desenhar jogador
    ctx.fillStyle = player.color;
    ctx.fillRect(player.x, player.y, player.width, player.height);

    // Desenhar plataformas
    ctx.fillStyle = 'green';
    platforms.forEach(platform => {
        ctx.fillRect(platform.x, platform.y, platform.width, platform.height);
    });

    // Desenhar balas
    ctx.fillStyle = 'red';
    bullets.forEach(bullet => {
        ctx.fillRect(bullet.x, bullet.y, bullet.width, bullet.height);
    });

    // Desenhar topo
    ctx.fillStyle = 'gold';
    ctx.fillRect(0, 0, canvas.width, topGoal);
    ctx.fillStyle = 'black';
    ctx.font = '20px Arial';
    ctx.fillText('ALCANCE AQUI!', canvas.width / 2 - 70, 30);
}

function gameLoop() {
    updatePlayer();
    updateBullets();
    draw();
    requestAnimationFrame(gameLoop);
}

function shoot(mouseX, mouseY) {
    const angle = Math.atan2(mouseY - (player.y + player.height / 2), mouseX - (player.x + player.width / 2));
    const speed = 8;
    
    // Simplificando para 4 direções
    const absAngle = Math.abs(angle * 180 / Math.PI);
    let velocityX = 0;
    let velocityY = 0;

    if (absAngle <= 45 || absAngle > 315) { // Direita
        velocityX = speed;
    } else if (absAngle > 45 && absAngle <= 135) { // Baixo
        velocityY = angle > 0 ? speed : -speed; // Ajuste para cima e baixo
    } else if (absAngle > 135 && absAngle <= 225) { // Esquerda
        velocityX = -speed;
    } else { // Cima
        velocityY = -speed;
    }
    
    // Correção para atirar para cima e para baixo corretamente
    if (Math.abs(mouseY - player.y) > Math.abs(mouseX - player.x)) {
        velocityX = 0;
        velocityY = (mouseY > player.y) ? speed : -speed;
    } else {
        velocityY = 0;
        velocityX = (mouseX > player.x) ? speed : -speed;
    }

    bullets.push({
        x: player.x + player.width / 2 - 5,
        y: player.y + player.height / 2 - 5,
        width: 10,
        height: 10,
        velocityX: velocityX,
        velocityY: velocityY,
    });
}

// Controles
window.addEventListener('keydown', (e) => {
    if (e.key.toLowerCase() in keys) {
        keys[e.key.toLowerCase()] = true;
    }
});

window.addEventListener('keyup', (e) => {
    if (e.key.toLowerCase() in keys) {
        keys[e.key.toLowerCase()] = false;
    }
});

canvas.addEventListener('click', (e) => {
    const rect = canvas.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;
    shoot(mouseX, mouseY);
});

nextLevelBtn.addEventListener('click', () => {
    level++;
    player.y = canvas.height - 60;
    player.x = canvas.width / 2 - 25;
    player.velocityY = 0;
    generatePlatforms();
    nextLevelBtn.style.display = 'none';
});


// Iniciar o jogo
generatePlatforms();
gameLoop();