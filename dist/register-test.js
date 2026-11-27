"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const register_dto_1 = require("./modules/auth/dto/register.dto");
const userData = {
    name: "Alaa Ibrahim",
    email: "alaa@example.com",
    password: "Alaa12345",
    confirmPassword: "Alaa12345",
    phone: "01012345678",
};
const result = register_dto_1.registerSchema.safeParse(userData);
if (result.success) {
    console.log("Validation Success!");
    console.log(result.data);
}
else {
    console.log("Validation Errors:");
    console.log(result.error.flatten());
}
