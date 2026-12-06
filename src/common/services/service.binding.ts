import { serviceContainer } from "./service-container";
import { TestService } from "./test.service";
import { UserService } from "../../modules/user/user.service";
import { AuthService } from "../../modules/auth/auth.service";

export const bindServices = (): void => {
  serviceContainer.bind("TestService", new TestService());
  serviceContainer.bind("UserService", new UserService());
  serviceContainer.bind("AuthService", new AuthService());
};
