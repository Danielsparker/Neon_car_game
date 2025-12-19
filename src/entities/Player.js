import * as THREE from 'three';
import { CONFIG } from '../constants';
import { Effects } from '../systems/Effects';

export class Player {
    constructor(scene) {
        this.scene = scene;
        this.mesh = this.createCarMesh();
        this.scene.add(this.mesh);

        this.velocity = new THREE.Vector3();
        this.carSpeed = 0;
        this.nitro = 100;
        this.isDrifting = false;
        this.lane = 0; // Current Lane X offset
    }

    createCarMesh() {
        const group = new THREE.Group();

        // Body
        const bodyGeo = new THREE.BoxGeometry(CONFIG.CAR_WIDTH, 1, CONFIG.CAR_LENGTH);
        const bodyMat = new THREE.MeshPhongMaterial({ color: 0x222222 });
        const body = new THREE.Mesh(bodyGeo, bodyMat);
        body.position.y = 0.5;
        group.add(body);

        // Windshield
        const glassGeo = new THREE.BoxGeometry(1.8, 0.6, 1);
        const glassMat = new THREE.MeshPhongMaterial({ color: 0x00f2ff, transparent: true, opacity: 0.6 });
        const glass = new THREE.Mesh(glassGeo, glassMat);
        glass.position.set(0, 0.9, 0.5);
        group.add(glass);

        // Neon Underglow
        const glowGeo = new THREE.PlaneGeometry(2.2, 4.2);
        const glowMat = new THREE.MeshBasicMaterial({ color: 0x00f2ff, transparent: true, opacity: 0.3 });
        const glow = new THREE.Mesh(glowGeo, glowMat);
        glow.rotation.x = -Math.PI / 2;
        glow.position.y = 0.1;
        group.add(glow);

        // Tail lights
        const tailGeo = new THREE.BoxGeometry(0.5, 0.2, 0.1);
        const tailMat = new THREE.MeshBasicMaterial({ color: 0xff0000 });
        const tailLeft = new THREE.Mesh(tailGeo, tailMat);
        tailLeft.position.set(-0.6, 0.5, -2);
        group.add(tailLeft);

        const tailRight = new THREE.Mesh(tailGeo, tailMat);
        tailRight.position.set(0.6, 0.5, -2);
        group.add(tailRight);

        return group;
    }

    update(keys, deltaTime) {
        // Basic Physics
        if (keys['w'] || keys['ArrowUp']) {
            this.carSpeed += CONFIG.ACCELERATION;
        } else if (keys['s'] || keys['ArrowDown']) {
            this.carSpeed -= CONFIG.BRAKE;
        } else {
            this.carSpeed -= CONFIG.FRICTION;
        }

        // Nitro
        if (keys['Shift'] && this.nitro > 0) {
            this.carSpeed += CONFIG.NITRO_FORCE;
            this.nitro -= CONFIG.NITRO_DECAY * 100;
        } else {
            this.nitro = Math.min(100, this.nitro + 0.1);
        }

        this.carSpeed = Math.max(0, Math.min(this.carSpeed, CONFIG.MAX_SPEED));

        // Steering
        if (keys['a'] || keys['ArrowLeft']) {
            this.mesh.position.x -= CONFIG.STEER_SPEED * (this.carSpeed / 20);
            this.mesh.rotation.y = Math.PI * 0.05;
            this.mesh.rotation.z = Math.PI * 0.02;
        } else if (keys['d'] || keys['ArrowRight']) {
            this.mesh.position.x += CONFIG.STEER_SPEED * (this.carSpeed / 20);
            this.mesh.rotation.y = -Math.PI * 0.05;
            this.mesh.rotation.z = -Math.PI * 0.02;
        } else {
            this.mesh.rotation.y *= 0.9;
            this.mesh.rotation.z *= 0.9;
        }

        // Boundary
        const limit = (CONFIG.LANE_WIDTH * CONFIG.LANES) / 2 - 1;
        this.mesh.position.x = Math.max(-limit, Math.min(limit, this.mesh.position.x));

        // Move Forward
        this.mesh.position.z -= this.carSpeed * deltaTime;

        // Effects
        if (Math.abs(this.mesh.rotation.y) > 0.1 && this.carSpeed > 20) {
            Effects.createTrail(this.scene, this.mesh);
        }
    }
}
