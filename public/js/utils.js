class Utils {
    static getRandomColor() {
        const colors = [
            0xEF476F, 
            0x118AB2, 
            0x06D6A0, 
            0xFFD166, 
            0x7209B7, 
            0xF72585 
        ];
        return colors[Math.floor(Math.random() * colors.length)];
    }

    static getColorName(color) {
        const colorMap = {
            0xEF476F: { name: "Красный", points: 10, className: "red" },
            0x118AB2: { name: "Синий", points: 20, className: "blue" },
            0x06D6A0: { name: "Зеленый", points: 30, className: "green" },
            0xFFD166: { name: "Желтый", points: 15, className: "yellow" },
            0x7209B7: { name: "Фиолетовый", points: 25, className: "purple" },
            0xF72585: { name: "Розовый", points: 5, className: "pink" }
        };
        return colorMap[color] || { name: "Неизвестный", points: 0, className: "unknown" };
    }

    static getRandomPosition(radius = 10) {
        const x = (Math.random() - 0.5) * radius * 2;
        const y = (Math.random() - 0.5) * radius;
        const z = (Math.random() - 0.5) * radius * 2;
        return { x, y, z };
    }

    static formatTime(seconds) {
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }

    static addLogEntry(message, type = 'info') {
        const log = document.getElementById('action-log');
        const entry = document.createElement('div');
        entry.className = `log-entry ${type}`;
        entry.innerHTML = `
            <span style="color: #b8c1ec">${new Date().toLocaleTimeString()}</span>
            <span style="margin-left: 10px">${message}</span>
        `;
        log.prepend(entry);

        while (log.children.length > 10) {
            log.removeChild(log.lastChild);
        }
    }
}

class FPSCounter {
    constructor() {
        this.fps = 60;
        this.lastCalledTime = Date.now();
        this.frameCount = 0;
    }

    update() {
        const now = Date.now();
        this.frameCount++;
        
        if (now - this.lastCalledTime > 1000) {
            this.fps = Math.round((this.frameCount * 1000) / (now - this.lastCalledTime));
            this.frameCount = 0;
            this.lastCalledTime = now;

            const fpsElement = document.getElementById('fps-counter');
            if (fpsElement) {
                fpsElement.textContent = `${this.fps} FPS`;
                fpsElement.style.color = this.fps > 50 ? '#06d6a0' : 
                                       this.fps > 30 ? '#ffd166' : 
                                       '#ef476f';
            }
        }
    }
}

export { Utils, FPSCounter };