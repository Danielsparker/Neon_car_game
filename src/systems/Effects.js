import * as THREE from 'three';

export class Effects {
    static createSpark(scene, position) {
        const geo = new THREE.SphereGeometry(0.1, 4, 4);
        const mat = new THREE.MeshBasicMaterial({ color: 0xffaa00 });
        const spark = new THREE.Mesh(geo, mat);
        spark.position.copy(position);
        scene.add(spark);

        const velocity = new THREE.Vector3(
            (Math.random() - 0.5) * 0.5,
            (Math.random() - 0.5) * 0.5,
            (Math.random() - 0.5) * 0.5
        );

        const interval = setInterval(() => {
            spark.position.add(velocity);
            spark.scale.multiplyScalar(0.9);
            if (spark.scale.x < 0.01) {
                scene.remove(spark);
                clearInterval(interval);
            }
        }, 16);
    }

    static createTrail(scene, car) {
        // Simple line trail implementation
        const lineMat = new THREE.MeshBasicMaterial({ color: 0x00f2ff, transparent: true, opacity: 0.5 });
        const lineGeo = new THREE.PlaneGeometry(0.1, 1);
        const trail = new THREE.Mesh(lineGeo, lineMat);
        trail.rotation.x = -Math.PI / 2;
        trail.position.copy(car.position);
        trail.position.y = 0.05;
        scene.add(trail);

        setTimeout(() => {
            scene.remove(trail);
        }, 500);
    }

    static createConfetti(scene, position) {
        const colors = [0xff0000, 0x00ff00, 0x0000ff, 0xffff00, 0xff00ff, 0x00ffff];
        for (let i = 0; i < 100; i++) {
            const geo = new THREE.PlaneGeometry(0.2, 0.2);
            const mat = new THREE.MeshBasicMaterial({
                color: colors[Math.floor(Math.random() * colors.length)],
                side: THREE.DoubleSide
            });
            const particle = new THREE.Mesh(geo, mat);

            particle.position.copy(position);
            particle.position.y += 5; // Start high
            particle.position.x += (Math.random() - 0.5) * 10;
            particle.position.z += (Math.random() - 0.5) * 10;

            scene.add(particle);

            const velocity = new THREE.Vector3(
                (Math.random() - 0.5) * 0.2,
                -Math.random() * 0.1 - 0.05,
                (Math.random() - 0.5) * 0.2
            );

            const interval = setInterval(() => {
                particle.position.add(velocity);
                particle.rotation.x += 0.1;
                particle.rotation.y += 0.1;

                if (particle.position.y < 0) {
                    scene.remove(particle);
                    clearInterval(interval);
                }
            }, 16);
        }
    }
}
