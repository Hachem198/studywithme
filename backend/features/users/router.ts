/**
 * User directory routes. Any logged-in user can list names for the share picker.
 */
import { Router } from "express";
import { authenticate } from "../../middlewares/authenticate";
import { asyncHandler } from "../../utils/asyncHandler";
import { getUsers } from "./controller";

export const usersRouter = Router();

/**
 * @openapi
 * /users:
 *   get:
 *     tags: [Users]
 *     operationId: listUsers
 *     summary: List people you can share with
 *     description: Returns id and name for every account, ordered by name. No email and no password hash.
 *     security:
 *       - bearerAuth: []
 *     parameters: []
 *     responses:
 *       "200":
 *         description: Directory
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/UserNameListSuccess'
 *       "401":
 *         description: Authentication required
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Failure'
 */
usersRouter.get("/", authenticate, asyncHandler(getUsers));
