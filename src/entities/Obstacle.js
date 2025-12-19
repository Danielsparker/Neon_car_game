import * as THREE from 'three';
import { CONFIG } from '../constants';

export class Obstacle {
    constructor(scene, player, type) {
        this.scene = scene;
        this.player = player;
        this.type = type; // 'crate', 'tire', 'drone'

        this.mesh = this.createObstacleMesh();
        this.scene.add(this.mesh);

        this.lane = Math.floor(Math.random() * CONFIG.LANES);
        this.mesh.position.x = (this.lane - (CONFIG.LANES - 1) / 2) * CONFIG.LANE_WIDTH;
        this.mesh.position.z = this.player.mesh.position.z - 150 - Math.random() * 200;

        this.rotationSpeed = (Math.random() - 0.5) * 0.1;
    }

    createObstacleMesh() {
        let geo, mat;
        switch (this.type) {
            case 'crate':
                geo = new THREE.BoxGeometry(2, 2, 2);
                mat = new THREE.MeshPhongMaterial({ color: 0xff8800 }); // High visibility orange
                break;
            case 'tire':
                geo = new THREE.CylinderGeometry(1, 1, 1, 16);
                mat = new THREE.MeshPhongMaterial({ color: 0x111111 });
                break;
            case 'drone':
                geo = new THREE.OctahedronGeometry(1);
                mat = new THREE.MeshPhongMaterial({ color: 0xffffff, emissive: 0xff0000, emissiveIntensity: 0.5 });
                break;
        }
        const mesh = new THREE.Mesh(geo, mat);
        mesh.position.y = 1;
        return mesh;
    }

    update(deltaTime) {
        // Some obstacles can move
        if (this.type === 'tire') {
            this.mesh.rotation.z += this.rotationSpeed * 50 * deltaTime;
            this.mesh.position.x += Math.sin(this.mesh.position.z * 0.1) * 0.05;
        } else if (this.type === 'drone') {
            this.mesh.position.y = 2 + Math.sin(Date.now() * 0.005) * 1;
            this.mesh.position.x += Math.cos(Date.now() * 0.002) * 0.1;
        }

        if (this.mesh.position.z > this.player.mesh.position.z + 50) {
            this.respawn();
        }
    }

    respawn() {
        this.mesh.position.z = this.player.mesh.position.z - 200 - Math.random() * 300;
        this.lane = Math.floor(Math.random() * CONFIG.LANES);
        this.mesh.position.x = (this.lane - (CONFIG.LANES - 1) / 2) * CONFIG.LANE_WIDTH;
    }
}
