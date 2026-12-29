import { type SignupError } from "./auth/signup.service";
import { type LoginError } from "./auth/login.service";

export const statusFor = (e: SignupError | LoginError): number => {
  switch (e) {
    case "Email already in use":
      return 409;
    case "Password is too weak":
      return 422;
    case "Invalid Credentials":
      return 401;
    default: {
      const unreachable: never = e;
      return unreachable;
    }
  }
};

export class AppError extends Error {
  public readonly status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
    this.name = "AppError";
    Object.setPrototypeOf(this, new.target.prototype);
  }
}
