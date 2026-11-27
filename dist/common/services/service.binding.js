"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.bindServices = void 0;
const service_container_1 = require("./service-container");
const test_service_1 = require("./test.service");
const bindServices = () => {
    service_container_1.serviceContainer.bind("TestService", new test_service_1.TestService());
};
exports.bindServices = bindServices;
