class CubeCollectorGame {
    constructor() {
        console.log('🎮 Инициализация игры...');

        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.cubes = [];
        this.collectedCubes = [];
        this.score = 0;
        this.isRotating = true;
        this.autoSpawn = false;
        this.raycaster = new THREE.Raycaster();
        this.mouse = new THREE.Vector2();
        this.isInitialized = false;

        this.colors = [
            { name: 'red', display: 'Красный', points: 10, color: 0xEF476F, collected: 0 },
            { name: 'blue', display: 'Синий', points: 20, color: 0x118AB2, collected: 0 },
            { name: 'green', display: 'Зеленый', points: 30, color: 0x06D6A0, collected: 0 },
            { name: 'yellow', display: 'Желтый', points: 15, color: 0xFFD166, collected: 0 }
        ];

        this.initThreeJS();
        if (this.isInitialized) {
            this.createInitialCubes();
            this.setupEventListeners();
            this.animate();
            console.log('Игра готова!');
        }
    }

    initThreeJS() {
        try {
            const container = document.getElementById('game-scene');
            if (!container) {
                throw new Error('Контейнер #game-scene не найден');
            }

            container.innerHTML = '';

            this.scene = new THREE.Scene();
            this.scene.background = new THREE.Color(0x0a0a1a);

            this.camera = new THREE.PerspectiveCamera(
                75,
                container.clientWidth / 500,
                0.1,
                1000
            );
            this.camera.position.set(0, 5, 15);

            this.renderer = new THREE.WebGLRenderer({ 
                antialias: true,
                alpha: true
            });
            
            this.renderer.setSize(container.clientWidth, 500);
            this.renderer.shadowMap.enabled = true;
            this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

            container.appendChild(this.renderer.domElement);

            const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
            this.scene.add(ambientLight);
            
            const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
            directionalLight.position.set(10, 20, 5);
            directionalLight.castShadow = true;
            this.scene.add(directionalLight);

            const floorGeometry = new THREE.PlaneGeometry(30, 30);
            const floorMaterial = new THREE.MeshStandardMaterial({ 
                color: 0x1a1a2e,
                roughness: 0.8,
                metalness: 0.2
            });
            const floor = new THREE.Mesh(floorGeometry, floorMaterial);
            floor.rotation.x = -Math.PI / 2;
            floor.receiveShadow = true;
            this.scene.add(floor);

            const gridHelper = new THREE.GridHelper(30, 30, 0x444444, 0x222222);
            gridHelper.position.y = 0.01;
            this.scene.add(gridHelper);
            
            this.isInitialized = true;
            console.log('Three.js инициализирован');
            
        } catch (error) {
            console.error(' Ошибка Three.js:', error);
            this.showError('Ошибка инициализации 3D: ' + error.message);
        }
    }

    showError(message) {
        const errorDiv = document.createElement('div');
        errorDiv.style.cssText = `
            position: fixed;
            top: 20px;
            left: 50%;
            transform: translateX(-50%);
            background: #f72585;
            color: white;
            padding: 15px;
            border-radius: 10px;
            z-index: 1000;
            font-family: Arial, sans-serif;
        `;
        errorDiv.textContent = message;
        document.body.appendChild(errorDiv);
        
        setTimeout(() => {
            if (errorDiv.parentNode) {
                document.body.removeChild(errorDiv);
            }
        }, 5000);
    }

    createCube(colorIndex = null) {
        if (!this.isInitialized) return null;

        let colorInfo;
        if (colorIndex !== null && colorIndex >= 0 && colorIndex < this.colors.length) {
            colorInfo = this.colors[colorIndex];
        } else {
            const randomIndex = Math.floor(Math.random() * this.colors.length);
            colorInfo = this.colors[randomIndex];
        }

        const angle = Math.random() * Math.PI * 2;
        const radius = 6;
        const x = Math.cos(angle) * radius;
        const y = 2 + Math.random() * 2;
        const z = Math.sin(angle) * radius;

        const size = 1;
        const geometry = new THREE.BoxGeometry(size, size, size);
        const material = new THREE.MeshStandardMaterial({
            color: colorInfo.color,
            roughness: 0.4,
            metalness: 0.3
        });
        
        const cube = new THREE.Mesh(geometry, material);
        cube.position.set(x, y, z);
        cube.castShadow = true;

        cube.userData = {
            colorIndex: this.colors.indexOf(colorInfo),
            colorName: colorInfo.name,
            originalY: y,
            rotationSpeed: {
                x: (Math.random() - 0.5) * 0.02,
                y: (Math.random() - 0.5) * 0.02,
                z: (Math.random() - 0.5) * 0.02
            }
        };
        
        this.scene.add(cube);
        this.cubes.push(cube);
        
        return cube;
    }

    createInitialCubes() {
        if (!this.isInitialized) return;

        for (let i = 0; i < this.colors.length; i++) {
            for (let j = 0; j < 2; j++) {
                this.createCube(i);
            }
        }

        for (let i = 0; i < 4; i++) {
            this.createCube();
        }
        
        this.updateUI();
        this.addLog('🎮 Игра началась! Кликайте по кубикам!');
    }

    collectCube(cube) {
        if (!this.isInitialized) return;

        this.scene.remove(cube);
        const index = this.cubes.indexOf(cube);
        if (index > -1) {
            this.cubes.splice(index, 1);
        }

        this.collectedCubes.push(cube);

        const colorIndex = cube.userData.colorIndex;
        const colorInfo = this.colors[colorIndex];

        colorInfo.collected++;
        this.score += colorInfo.points;

        this.createExplosionEffect(cube.position, colorInfo.color);
 
        this.addLog(`Собран ${colorInfo.display} куб! +${colorInfo.points} очков`);

        if (this.cubes.length === 0) {
            this.gameWin();
        }

        this.updateUI();
    }

    createExplosionEffect(position, color) {
        for (let i = 0; i < 8; i++) {
            const geometry = new THREE.SphereGeometry(0.1, 8, 8);
            const material = new THREE.MeshBasicMaterial({ color: color });
            const particle = new THREE.Mesh(geometry, material);
            
            particle.position.copy(position);

            const speed = 0.05 + Math.random() * 0.1;
            const angle = Math.random() * Math.PI * 2;
            
            particle.userData = {
                velocity: new THREE.Vector3(
                    Math.cos(angle) * speed,
                    Math.random() * 0.1 + 0.05,
                    Math.sin(angle) * speed
                ),
                life: 1.0
            };
            
            this.scene.add(particle);

            const animateParticle = () => {
                if (particle.userData.life > 0) {
                    particle.position.add(particle.userData.velocity);
                    particle.userData.velocity.y -= 0.005;
                    particle.userData.life -= 0.03;
                    particle.material.opacity = particle.userData.life;
                    
                    if (particle.userData.life > 0) {
                        requestAnimationFrame(animateParticle);
                    } else {
                        this.scene.remove(particle);
                    }
                }
            };
            
            animateParticle();
        }
    }

    gameWin() {
        const bonus = Math.floor(this.score * 0.2);
        this.score += bonus;
        
        this.addLog('🎉 ПОБЕДА! Все кубики собраны!');
        this.addLog(`🎁 Бонус за победу: +${bonus} очков!`);
        
        this.updateUI();

        this.createVictoryEffect();
    }
    
    createVictoryEffect() {
        for (let i = 0; i < 15; i++) {
            setTimeout(() => {
                const cube = this.createCube();
                cube.position.y = 10;

                cube.userData.velocity = new THREE.Vector3(
                    (Math.random() - 0.5) * 0.1,
                    -0.1,
                    (Math.random() - 0.5) * 0.1
                );

                const animateFall = () => {
                    cube.position.add(cube.userData.velocity);
                    cube.userData.velocity.y -= 0.005;
                    
                    if (cube.position.y > 0) {
                        requestAnimationFrame(animateFall);
                    }
                };
                
                animateFall();
            }, i * 100);
        }
    }

    updateUI() {
        const scoreEl = document.getElementById('score');
        if (scoreEl) {
            scoreEl.textContent = this.score;
            scoreEl.style.transform = 'scale(1.2)';
            setTimeout(() => {
                scoreEl.style.transform = 'scale(1)';
            }, 200);
        }

        const collectedEl = document.getElementById('collected-count');
        if (collectedEl) {
            const total = this.collectedCubes.length + this.cubes.length;
            collectedEl.textContent = `${this.collectedCubes.length}/${total}`;
        }

        this.colors.forEach(color => {
            const countEl = document.getElementById(`${color.name}-count`);
            if (countEl) {
                countEl.textContent = color.collected;
            }
        });
    }

    addLog(message) {
        const log = document.getElementById('action-log');
        if (!log) return;
        
        const entry = document.createElement('div');
        entry.className = 'log-entry';
        entry.innerHTML = `
            <span style="color: #b8c1ec">[${new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}]</span>
            <span> ${message}</span>
        `;
        
        log.appendChild(entry);
        log.scrollTop = log.scrollHeight;

        if (log.children.length > 20) {
            log.removeChild(log.firstChild);
        }
    }

    setupEventListeners() {
        if (!this.isInitialized) return;
        
        const sceneElement = this.renderer.domElement;

        sceneElement.addEventListener('click', (event) => {
            const rect = sceneElement.getBoundingClientRect();
            this.mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
            this.mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

            this.raycaster.setFromCamera(this.mouse, this.camera);
            const intersects = this.raycaster.intersectObjects(this.cubes);
            
            if (intersects.length > 0) {
                this.collectCube(intersects[0].object);
            } else {
                this.addLog('Промах! Кликните по кубу');
            }
        });

        const rotateBtn = document.getElementById('rotate-btn');
        if (rotateBtn) {
            rotateBtn.addEventListener('click', () => {
                this.isRotating = !this.isRotating;
                rotateBtn.innerHTML = this.isRotating 
                    ? '<i class="fas fa-sync-alt"></i> Вращение: ВКЛ'
                    : '<i class="fas fa-sync-alt"></i> Вращение: ВЫКЛ';
                this.addLog(this.isRotating ? '🌀 Вращение включено' : '⏸️ Вращение выключено');
            });
        }

        const spawnBtn = document.getElementById('spawn-btn');
        if (spawnBtn) {
            spawnBtn.addEventListener('click', () => {
                this.autoSpawn = !this.autoSpawn;
                spawnBtn.innerHTML = this.autoSpawn
                    ? '<i class="fas fa-plus-circle"></i> Авто-добавление: ВКЛ'
                    : '<i class="fas fa-plus-circle"></i> Авто-добавление: ВЫКЛ';
                this.addLog(this.autoSpawn ? '➕ Авто-добавление включено' : '➖ Авто-добавление выключено');
            });
        }

        const resetBtn = document.getElementById('reset-btn');
        if (resetBtn) {
            resetBtn.addEventListener('click', () => this.resetGame());
        }

        document.addEventListener('keydown', (event) => {
            if (event.code === 'Space') {
                event.preventDefault();
                this.isRotating = !this.isRotating;
                if (rotateBtn) {
                    rotateBtn.innerHTML = this.isRotating 
                        ? '<i class="fas fa-sync-alt"></i> Вращение: ВКЛ'
                        : '<i class="fas fa-sync-alt"></i> Вращение: ВЫКЛ';
                }
                this.addLog(this.isRotating ? '🌀 Вращение включено' : '⏸️ Вращение выключено');
            } else if (event.code === 'Escape') {
                this.resetGame();
            }
        });

        window.addEventListener('resize', () => {
            if (this.isInitialized) {
                const container = document.getElementById('game-scene');
                if (container && this.camera && this.renderer) {
                    this.camera.aspect = container.clientWidth / 500;
                    this.camera.updateProjectionMatrix();
                    this.renderer.setSize(container.clientWidth, 500);
                }
            }
        });
    }

    resetGame() {
        if (!this.isInitialized) return;

        this.cubes.forEach(cube => this.scene.remove(cube));
        this.cubes = [];
        this.collectedCubes = [];
        this.score = 0;
 
        this.colors.forEach(color => {
            color.collected = 0;
        });

        this.createInitialCubes();

        const log = document.getElementById('action-log');
        if (log) log.innerHTML = '';
        
        this.addLog('🔄 Новая игра начата!');
    }

    animate() {
        if (!this.isInitialized) return;
        
        requestAnimationFrame(() => this.animate());

        if (this.isRotating) {
            this.scene.rotation.y += 0.005;
        }

        this.cubes.forEach(cube => {
            if (cube.userData && cube.userData.rotationSpeed) {
                cube.rotation.x += cube.userData.rotationSpeed.x;
                cube.rotation.y += cube.userData.rotationSpeed.y;
                cube.rotation.z += cube.userData.rotationSpeed.z;

                cube.position.y = cube.userData.originalY + 
                    Math.sin(Date.now() * 0.002 + cube.userData.originalY) * 0.3;
            }
        });
        
        if (this.autoSpawn && this.cubes.length < 20 && Math.random() < 0.01) {
            this.createCube();
            this.addLog('✨ Появился новый куб!');
        }
        
        if (this.renderer && this.scene && this.camera) {
            this.renderer.render(this.scene, this.camera);
        }
    }
}

export { CubeCollectorGame };