import { CubeCollectorGame } from './game.js';

function initGame() {
    console.log('🚀 Запуск игры...');

    if (typeof THREE === 'undefined') {
        alert('Three.js не загружен!');
        return;
    }

    const container = document.getElementById('game-scene');
    if (!container) {
        alert('Не найден контейнер для игры!');
        return;
    }
    container.innerHTML = '';
    
    try {
        const game = new CubeCollectorGame();
        window.game = game; 

        let fps = 60;
        let lastTime = Date.now();
        let frameCount = 0;
        
        function updateFPS() {
            frameCount++;
            const now = Date.now();
            
            if (now - lastTime >= 1000) {
                fps = Math.round((frameCount * 1000) / (now - lastTime));
                frameCount = 0;
                lastTime = now;
                
                const fpsElement = document.getElementById('fps');
                if (fpsElement) {
                    fpsElement.textContent = `${fps} FPS`;
                }
            }
            
            requestAnimationFrame(updateFPS);
        }
        
        updateFPS();
        
        console.log('Игра запущена!');
        
    } catch (error) {
        console.error('Ошибка:', error);
        alert('Ошибка: ' + error.message);
    }
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initGame);
} else {
    initGame();
}