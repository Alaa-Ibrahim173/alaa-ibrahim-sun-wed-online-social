"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateUserSchema = void 0;
const zod_1 = require("zod");
exports.updateUserSchema = zod_1.z.object({
    name: zod_1.z.string()
        .min(3)
        .max(50)
        .optional(),
    phone: zod_1.z.string()
        .regex(/^(\+20|0020|0)?1[0125][0-9]{8}$/, "Invalid Egyptian phone number")
        .optional(),
}).refine((data) => Object.keys(data).length > 0, {
    message: "At least one field is required",
});
