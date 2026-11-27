"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.registerController = void 0;
const registerController = (req, res) => {
    const userData = req.body;
    return res.status(201).json({
        success: true,
        message: "Validation completed successfully",
        data: userData,
    });
};
exports.registerController = registerController;
