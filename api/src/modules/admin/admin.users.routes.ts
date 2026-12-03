import { Router } from "express";

import { changeUserRoleHandler } from "./admin.users.controller.ts";

export const adminUsersRouter = Router();

adminUsersRouter.patch("/users/:userId/role", changeUserRoleHandler);
