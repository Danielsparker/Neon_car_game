import { CONFIG } from '../constants';

export class Physics {
    static checkCollision(obj1, obj2) {
        const box1 = {
            x: obj1.position.x - CONFIG.CAR_WIDTH / 2,
            z: obj1.position.z - CONFIG.CAR_LENGTH / 2,
            width: CONFIG.CAR_WIDTH,
            length: CONFIG.CAR_LENGTH
        };

        const box2 = {
            x: obj2.position.x - CONFIG.CAR_WIDTH / 2,
            z: obj2.position.z - CONFIG.CAR_LENGTH / 2,
            width: CONFIG.CAR_WIDTH,
            length: CONFIG.CAR_LENGTH
        };

        return (
            box1.x < box2.x + box2.width &&
            box1.x + box1.width > box2.x &&
            box1.z < box2.z + box2.length &&
            box1.z + box1.length > box2.z
        );
    }

    static getDistance(obj1, obj2) {
        return obj1.position.distanceTo(obj2.position);
    }
}
