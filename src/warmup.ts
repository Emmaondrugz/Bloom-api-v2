import { type PublicUser } from "./db/schema";

declare global {
  namespace Express {
    interface Request {
      user?: PublicUser;
    }
  }
}
