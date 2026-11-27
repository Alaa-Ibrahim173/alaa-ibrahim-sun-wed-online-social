"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.testController = void 0;
const service_container_1 = require("../../common/services/service-container");
const testController = (req, res) => {
    const testService = service_container_1.serviceContainer.resolve("TestService");
    const message = testService.sayHello();
    res.json({
        message
    });
};
exports.testController = testController;
