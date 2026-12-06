"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.bindServices = void 0;
const service_container_1 = require("./service-container");
const test_service_1 = require("./test.service");
const user_service_1 = require("../../modules/user/user.service");
const bindServices = () => {
    service_container_1.serviceContainer.bind("TestService", new test_service_1.TestService());
    service_container_1.serviceContainer.bind("UserService", new user_service_1.UserService());
};
exports.bindServices = bindServices;
