import * as THREE from 'three';
import { CONFIG } from '../constants';

export class World {
    constructor(scene) {
        this.scene = scene;
        this.highway = null;
        this.segments = [];
        this.segmentCount = 20;
        this.segmentLength = 50;

        this.createHighway();
        this.createDecorations();
        this.createStreetlights();
    }

    updateTheme(theme) {
        const roadColor = theme === 'normal' ? 0x444444 : 0x111111;
        const lineColor = theme === 'normal' ? 0xffffff : 0x00f2ff;
        const buildingColor = theme === 'normal' ? 0x222222 : 0x050510;
        const lampColor = 0xffffff; // Bright white lamps

        // Update road segments
        this.segments.forEach(segment => {
            segment.material.color.set(roadColor);
            segment.children.forEach(child => {
                if (child.name === 'laneMarking' && child.material) child.material.color.set(lineColor);
                if (child.name === 'lampGlow' && child.material) {
                    child.material.color.set(lampColor);
                    child.material.emissive.set(lampColor);
                    child.material.opacity = theme === 'normal' ? 0.3 : 1.0;
                }
                if (child instanceof THREE.PointLight) {
                    child.intensity = theme === 'normal' ? 5 : 40; // Brighter in neon
                    child.color.set(lampColor);
                }
            });
        });

        // Update buildings (rough search in scene)
        this.scene.traverse(node => {
            if (node.isMesh && node.geometry.type === 'BoxGeometry' && node.geometry.parameters.height === 50) {
                node.material.color.set(buildingColor);
                node.children.forEach(c => {
                    if (c.material) c.material.color.set(theme === 'normal' ? 0xaaaaaa : (Math.random() > 0.5 ? 0x00f2ff : 0x7000ff));
                });
            }
        });
    }

    createHighway() {
        const roadWidth = CONFIG.LANE_WIDTH * CONFIG.LANES;
        const geometry = new THREE.PlaneGeometry(roadWidth, this.segmentLength);

        // Road Material with neon lines
        const material = new THREE.MeshPhongMaterial({
            color: 0x111111,
            shininess: 100
        });

        for (let i = 0; i < this.segmentCount; i++) {
            const segment = new THREE.Mesh(geometry, material);
            segment.rotation.x = -Math.PI / 2;
            segment.position.z = -i * this.segmentLength;

            // Lane markings
            this.addLaneMarkings(segment);

            this.scene.add(segment);
            this.segments.push(segment);
        }
    }

    addLaneMarkings(segment) {
        const roadWidth = CONFIG.LANE_WIDTH * CONFIG.LANES;
        const lineGeo = new THREE.PlaneGeometry(0.2, this.segmentLength);
        const lineMat = new THREE.MeshBasicMaterial({ color: 0x00f2ff });

        // Edge lines
        const leftEdge = new THREE.Mesh(lineGeo, lineMat);
        leftEdge.position.x = -roadWidth / 2;
        leftEdge.position.z = 0.05;
        segment.add(leftEdge);

        const rightEdge = new THREE.Mesh(lineGeo, lineMat);
        rightEdge.position.x = roadWidth / 2;
        rightEdge.position.z = 0.05;
        segment.add(rightEdge);

        // Dotted lines
        for (let i = 1; i < CONFIG.LANES; i++) {
            for (let j = 0; j < 5; j++) {
                const dotGeo = new THREE.PlaneGeometry(0.05, 4);
                const dot = new THREE.Mesh(dotGeo, lineMat);
                dot.name = 'laneMarking';
                dot.position.x = -roadWidth / 2 + i * CONFIG.LANE_WIDTH;
                dot.position.y = -this.segmentLength / 2 + j * 10 + 5;
                dot.position.z = 0.05;
                segment.add(dot);
            }
        }
    }

    createStreetlights() {
        const roadWidth = CONFIG.LANE_WIDTH * CONFIG.LANES;
        const poleGeo = new THREE.CylinderGeometry(0.1, 0.1, 10);
        const poleMat = new THREE.MeshPhongMaterial({ color: 0x333333 });
        const bulbGeo = new THREE.SphereGeometry(0.4, 16, 16);

        this.segments.forEach((segment, idx) => {
            // Left and Right lamps for每 segment
            [-1, 1].forEach(side => {
                const pole = new THREE.Mesh(poleGeo, poleMat);
                pole.position.x = (roadWidth / 2 + 1) * side;
                pole.position.y = 5;
                pole.rotation.x = Math.PI / 2;
                segment.add(pole);

                const bulbMat = new THREE.MeshBasicMaterial({
                    color: 0xffffff,
                    transparent: true,
                    opacity: 1.0
                });
                const bulb = new THREE.Mesh(bulbGeo, bulbMat);
                bulb.name = 'lampGlow';
                bulb.position.y = 10;
                pole.add(bulb);

                // Add an actual light source
                const light = new THREE.PointLight(0xffffff, 40, 20);
                light.position.set((roadWidth / 2 - 1) * side, 0.5, 3);
                segment.add(light);
            });
        });
    }

    createDecorations() {
        // Add neon buildings/billboards on the sides
        const buildingGeo = new THREE.BoxGeometry(10, 50, 10);
        const buildingMat = new THREE.MeshPhongMaterial({ color: 0x050510 });

        for (let i = 0; i < 40; i++) {
            const building = new THREE.Mesh(buildingGeo, buildingMat);
            building.position.x = (Math.random() > 0.5 ? 1 : -1) * (25 + Math.random() * 20);
            building.position.z = -i * 25;
            building.position.y = building.geometry.parameters.height / 2 - 5;

            // Neon windows/lines on buildings
            const windowGeo = new THREE.PlaneGeometry(building.geometry.parameters.width + 0.1, 1);
            const windowMat = new THREE.MeshBasicMaterial({
                color: Math.random() > 0.5 ? 0x00f2ff : 0x7000ff
            });

            for (let j = 0; j < 5; j++) {
                const win = new THREE.Mesh(windowGeo, windowMat);
                win.position.y = 5 + j * 8;
                win.position.z = 0.1 * (building.position.x > 0 ? -1 : 1);
                building.add(win);
            }

            this.scene.add(building);
        }
    }

    update(playerZ) {
        // Infinite road logic
        this.segments.forEach(segment => {
            if (segment.position.z > playerZ + this.segmentLength) {
                segment.position.z -= this.segmentCount * this.segmentLength;
            }
        });
    }
}
