import * as THREE from 'three';
import { Renderer } from './Renderer';
import { World } from './systems/World';
import { Player } from './entities/Player';
import { NPC } from './entities/NPC';
import { Obstacle } from './entities/Obstacle';
import { Physics } from './systems/Physics';
import { Effects } from './systems/Effects';
import { CONFIG } from './constants';

export class Game {
    constructor() {
        this.canvas = document.getElementById('game-canvas');
        this.renderer = new Renderer(this.canvas);
        this.world = new World(this.renderer.scene);
        this.player = new Player(this.renderer.scene);

        this.npcs = [];
        this.obstacles = [];
        this.score = 0;
        this.multiplier = 1.0;
        this.multiplierTimer = 0;
        this.distance = 0;
        this.gameState = 'menu'; // 'menu', 'playing', 'gameover'
        this.theme = 'neon';
        this.lives = 5;
        this.isInvulnerable = false;
        this.milestoneReached = false;

        this.chaosTimer = 30;
        this.timeScale = 1.0;
        this.targetTimeScale = 1.0;
        this.targetCameraFov = 75;

        this.keys = {};
        this.initInput();
        this.initUI();

        this.lastTime = 0;
        this.frameCount = 0;
    }

    initInput() {
        window.addEventListener('keydown', (e) => this.keys[e.key] = true);
        window.addEventListener('keyup', (e) => this.keys[e.key] = false);
    }

    initUI() {
        this.startButton = document.getElementById('start-button');
        this.overlay = document.getElementById('overlay');
        this.gameOverScreen = document.getElementById('game-over');
        this.restartButton = document.getElementById('restart-button');

        this.startButton.addEventListener('click', () => this.start());
        this.restartButton.addEventListener('click', () => this.restart());

        this.modeButtons = document.querySelectorAll('.mode-btn');
        this.modeButtons.forEach(btn => {
            btn.addEventListener('click', () => this.handleModeChange(btn));
        });
    }

    handleModeChange(button) {
        this.theme = button.dataset.mode;
        document.documentElement.setAttribute('data-theme', this.theme);

        this.modeButtons.forEach(btn => btn.classList.remove('active'));
        button.classList.add('active');

        // Update scene colors based on theme
        this.world.updateTheme(this.theme);

        if (this.theme === 'normal') {
            const skyColor = new THREE.Color(0x87ceeb);
            this.renderer.scene.background = skyColor;
            this.renderer.scene.fog.color.set(skyColor);
            this.renderer.hemiLight.intensity = 1.0;
        } else {
            const spaceColor = new THREE.Color(0x050510);
            this.renderer.scene.background = spaceColor;
            this.renderer.scene.fog.color.set(spaceColor);
            this.renderer.hemiLight.intensity = 0.5;
        }
    }

    start() {
        this.gameState = 'playing';
        this.overlay.classList.add('hidden');
        this.overlay.classList.remove('visible');

        // Spawn initial NPCs
        const types = ['bully', 'speedster', 'trickster'];
        for (let i = 0; i < 5; i++) {
            this.npcs.push(new NPC(this.renderer.scene, this.player, types[i % 3]));
        }

        // Spawn initial obstacles
        const obsTypes = ['crate', 'tire', 'drone'];
        for (let i = 0; i < 3; i++) {
            this.obstacles.push(new Obstacle(this.renderer.scene, this.player, obsTypes[i % 3]));
        }
    }

    restart() {
        location.reload(); // Simple restart for now
    }

    update(time) {
        const deltaTime = (time - this.lastTime) / 1000 * this.timeScale;
        this.lastTime = time;

        // Smooth timescale
        this.timeScale += (this.targetTimeScale - this.timeScale) * 0.1;

        if (this.gameState === 'playing') {
            this.player.update(this.keys, deltaTime);
            this.world.update(this.player.mesh.position.z);

            this.npcs.forEach(npc => {
                npc.update(deltaTime);

                // Collision logic
                if (!this.isInvulnerable && Physics.checkCollision(this.player.mesh, npc.mesh)) {
                    this.handleHit();
                }

                // Near-miss detection
                const dist = Physics.getDistance(this.player.mesh, npc.mesh);
                if (dist < CONFIG.NEAR_MISS_DISTANCE * 2 && dist > 2) this.handleNearMiss();
                if (dist < 4) this.triggerSlowMo();
                if (dist < 10 && Math.abs(this.player.mesh.position.z - npc.mesh.position.z) < 2) {
                    this.triggerRivalMoment();
                }
            });

            this.obstacles.forEach(obs => {
                obs.update(deltaTime);
                if (!this.isInvulnerable && Physics.checkCollision(this.player.mesh, obs.mesh)) {
                    this.handleHit();
                }
            });

            this.updateChaos(deltaTime);
            this.updateScore(deltaTime);
            this.updateHUD();
            this.updateCamera();
        }

        this.renderer.render();
        requestAnimationFrame((t) => this.update(t));
    }

    handleHit() {
        this.lives--;
        this.updateLivesHUD();
        this.triggerSlowMo();

        if (this.lives <= 0) {
            this.gameOver();
        } else {
            this.isInvulnerable = true;
            this.player.mesh.visible = false;
            setTimeout(() => {
                this.isInvulnerable = false;
                this.player.mesh.visible = true;
            }, 2000);
        }
    }

    updateLivesHUD() {
        const hearts = document.querySelectorAll('.heart');
        hearts.forEach((heart, index) => {
            if (index >= this.lives) {
                heart.classList.add('lost');
            } else {
                heart.classList.remove('lost');
            }
        });
    }

    triggerSlowMo() {
        this.targetTimeScale = 0.3;
        setTimeout(() => {
            this.targetTimeScale = 1.0;
        }, 1000);
    }

    updateChaos(deltaTime) {
        this.chaosTimer -= deltaTime;
        if (this.chaosTimer <= 0) {
            this.triggerChaosEvent();
            this.chaosTimer = 30 + Math.random() * 30;
        }
    }

    triggerChaosEvent() {
        // Chaos: Rain or Speed surge
        const notifications = document.getElementById('notifications');
        const msg = document.createElement('div');
        msg.className = 'combo-msg';
        msg.style.color = '#ff0000';
        msg.innerText = 'CHAOS EVENT: SPEED SURGE!';
        notifications.appendChild(msg);
        setTimeout(() => msg.remove(), 2000);

        this.player.carSpeed += 50;
    }

    triggerRivalMoment() {
        this.targetCameraFov = 50; // Zoom in
        setTimeout(() => {
            this.targetCameraFov = 75; // Zoom out
        }, 1000);
    }

    handleNearMiss() {
        this.score += 100 * this.multiplier;
        this.multiplier = Math.min(5.0, this.multiplier + 0.1);
        this.multiplierTimer = 2.0; // 2 seconds to keep multiplier

        const notifications = document.getElementById('notifications');
        if (notifications.children.length < 3) {
            const msg = document.createElement('div');
            msg.className = 'combo-msg';
            msg.innerText = 'NEAR MISS!';
            notifications.appendChild(msg);
            setTimeout(() => msg.remove(), 800);
        }
    }

    updateScore(deltaTime) {
        this.distance += this.player.carSpeed * deltaTime;
        this.score += this.player.carSpeed * CONFIG.SCORE_DISTANCE_WEIGHT;

        if (this.score >= 5000 && !this.milestoneReached) {
            this.handleMilestone();
        }

        if (this.multiplierTimer > 0) {
            this.multiplierTimer -= deltaTime;
        } else {
            this.multiplier = Math.max(1.0, this.multiplier - deltaTime);
        }
    }

    handleMilestone() {
        this.milestoneReached = true;
        const notifications = document.getElementById('notifications');
        const msg = document.createElement('div');
        msg.className = 'combo-msg';
        msg.style.color = '#ffff00';
        msg.style.fontSize = '3rem';
        msg.innerText = 'MILESTONE REACHED: 5000! 🏆';
        notifications.appendChild(msg);

        Effects.createConfetti(this.renderer.scene, this.player.mesh.position);

        setTimeout(() => msg.remove(), 4000);
    }

    updateHUD() {
        document.getElementById('score-value').innerText = Math.floor(this.score).toString().padStart(6, '0');
        document.getElementById('speed-value').innerText = Math.floor(this.player.carSpeed * 2); // Fake speed scale

        const nitroFill = document.getElementById('nitro-fill');
        nitroFill.style.width = `${this.player.nitro}%`;

        const multiBox = document.getElementById('multiplier-box');
        const multiVal = document.getElementById('multiplier-value');
        const multiFill = document.getElementById('multiplier-fill');

        if (this.multiplier > 1.0) {
            multiBox.classList.add('active');
            multiVal.innerText = `x${this.multiplier.toFixed(1)}`;
            multiFill.style.width = `${(this.multiplierTimer / 2.0) * 100}%`;
        } else {
            multiBox.classList.remove('active');
        }

        // Speed arc
        const speedArc = document.getElementById('speed-arc');
        const maxDash = 125.6;
        const offset = maxDash - (this.player.carSpeed / CONFIG.MAX_SPEED) * maxDash;
        speedArc.style.strokeDashoffset = offset;
    }

    updateCamera() {
        // Smooth camera follow
        const targetPos = new THREE.Vector3(
            this.player.mesh.position.x * 0.5,
            3,
            this.player.mesh.position.z + 10
        );
        this.renderer.camera.position.lerp(targetPos, 0.1);
        // FOV handling
        if (this.renderer.camera.fov !== this.targetCameraFov) {
            this.renderer.camera.fov += (this.targetCameraFov - this.renderer.camera.fov) * 0.1;
            this.renderer.camera.updateProjectionMatrix();
        }

        this.renderer.camera.lookAt(
            this.player.mesh.position.x,
            1,
            this.player.mesh.position.z - 20
        );

        // Screen shake on nitro
        if (this.keys['Shift'] && this.player.nitro > 0) {
            this.renderer.camera.position.x += (Math.random() - 0.5) * 0.1;
            this.renderer.camera.position.y += (Math.random() - 0.5) * 0.1;
        }
    }

    gameOver() {
        this.gameState = 'gameover';
        this.gameOverScreen.classList.remove('hidden');
        this.gameOverScreen.classList.add('visible');

        document.getElementById('final-distance').innerText = `${Math.floor(this.distance)}m`;
        document.getElementById('final-speed').innerText = `${Math.floor(CONFIG.MAX_SPEED * 2)}km/h`;
        document.getElementById('final-score').innerText = Math.floor(this.score);
    }
}
