import * as THREE from 'three';
import { CONFIG } from '../constants';

export class NPC {
    constructor(scene, player, type) {
        this.scene = scene;
        this.player = player;
        this.type = type; // 'bully', 'speedster', 'trickster'

        this.mesh = this.createNPCHMesh();
        this.scene.add(this.mesh);

        this.speed = Math.random() * (CONFIG.AI_MAX_SPEED - CONFIG.AI_MIN_SPEED) + CONFIG.AI_MIN_SPEED;
        this.lane = Math.floor(Math.random() * CONFIG.LANES);
        this.mesh.position.x = (this.lane - (CONFIG.LANES - 1) / 2) * CONFIG.LANE_WIDTH;
        this.mesh.position.z = this.player.mesh.position.z - 100 - Math.random() * 200;

        this.personalityTimer = 0;
    }

    createNPCHMesh() {
        const color = this.getColorByType();
        const group = new THREE.Group();

        const bodyGeo = new THREE.BoxGeometry(CONFIG.CAR_WIDTH, 1, CONFIG.CAR_LENGTH);
        const bodyMat = new THREE.MeshPhongMaterial({ color });
        const body = new THREE.Mesh(bodyGeo, bodyMat);
        body.position.y = 0.5;
        group.add(body);

        // Headlights
        const lightGeo = new THREE.BoxGeometry(0.4, 0.2, 0.1);
        const lightMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
        const leftW = new THREE.Mesh(lightGeo, lightMat);
        leftW.position.set(-0.6, 0.5, 2);
        group.add(leftW);
        const rightW = new THREE.Mesh(lightGeo, lightMat);
        rightW.position.set(0.6, 0.5, 2);
        group.add(rightW);

        return group;
    }

    getColorByType() {
        switch (this.type) {
            case 'bully': return 0xff3300;
            case 'speedster': return 0x00ff00;
            case 'trickster': return 0xffee00;
            default: return 0x888888;
        }
    }

    update(deltaTime) {
        this.mesh.position.z -= this.speed * deltaTime;

        // AI Behaviors
        this.personalityTimer += deltaTime;
        if (this.personalityTimer > 2) {
            this.personalityTimer = 0;
            this.applyBehavior();
        }

        // Despawn if far behind
        if (this.mesh.position.z > this.player.mesh.position.z + 50) {
            this.respawn();
        }
    }

    applyBehavior() {
        const distToPlayer = this.mesh.position.distanceTo(this.player.mesh);

        if (this.type === 'bully' && distToPlayer < 20) {
            // Try to match player lane
            const playerLane = Math.round(this.player.mesh.position.x / CONFIG.LANE_WIDTH + (CONFIG.LANES - 1) / 2);
            this.targetLane = playerLane;
        } else if (this.type === 'trickster') {
            // Random lane change
            this.targetLane = Math.floor(Math.random() * CONFIG.LANES);
        }

        if (this.targetLane !== undefined) {
            const targetX = (this.targetLane - (CONFIG.LANES - 1) / 2) * CONFIG.LANE_WIDTH;
            this.mesh.position.x += (targetX - this.mesh.position.x) * 0.1;
        }
    }

    respawn() {
        this.mesh.position.z = this.player.mesh.position.z - 200 - Math.random() * 100;
        this.lane = Math.floor(Math.random() * CONFIG.LANES);
        this.mesh.position.x = (this.lane - (CONFIG.LANES - 1) / 2) * CONFIG.LANE_WIDTH;
        this.speed = Math.random() * (CONFIG.AI_MAX_SPEED - CONFIG.AI_MIN_SPEED) + CONFIG.AI_MIN_SPEED;
    }
}
