"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.serviceContainer = exports.ServiceContainer = void 0;
class ServiceContainer {
    constructor() {
        this.services = new Map();
    }
    bind(key, service) {
        this.services.set(key, service);
    }
    resolve(key) {
        const service = this.services.get(key);
        if (!service) {
            throw new Error(`Service ${key} not found`);
        }
        return service;
    }
}
exports.ServiceContainer = ServiceContainer;
exports.serviceContainer = new ServiceContainer();
