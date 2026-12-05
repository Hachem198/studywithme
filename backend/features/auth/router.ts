/**
 * Auth HTTP routes. Maps a path to a controller.
 * No business rules and no database access in this file.
 */
import { Router } from "express";
import { authenticate } from "../../middlewares/authenticate";
import { asyncHandler } from "../../utils/asyncHandler";
import { login, me, register } from "./controller";

export const authRouter = Router();

/**
 * @openapi
 * /auth/register:
 *   post:
 *     tags: [Auth]
 *     operationId: register
 *     summary: Create a student account
 *     description: Registers a user. The role is always user. Admin is seeded from the server environment and cannot be chosen here.
 *     security: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/RegisterBody'
 *     responses:
 *       "201":
 *         description: Account created
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/AuthSuccess'
 *       "400":
 *         description: Invalid name, email, or password
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Failure'
 *       "409":
 *         description: Email already in use
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Failure'
 */
authRouter.post("/register", asyncHandler(register));

/**
 * @openapi
 * /auth/login:
 *   post:
 *     tags: [Auth]
 *     operationId: login
 *     summary: Log in
 *     description: Checks email and password. Returns a JWT whose subject is the user id. The role is not stored in the token.
 *     security: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/LoginBody'
 *     responses:
 *       "200":
 *         description: Authenticated
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/AuthSuccess'
 *       "400":
 *         description: Invalid body
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Failure'
 *       "401":
 *         description: Unknown email or wrong password
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Failure'
 */
authRouter.post("/login", asyncHandler(login));

/**
 * @openapi
 * /auth/me:
 *   get:
 *     tags: [Auth]
 *     operationId: me
 *     summary: Current user
 *     description: Loads the caller from the database using the id in the token. Use this to read the role.
 *     security:
 *       - bearerAuth: []
 *     parameters: []
 *     responses:
 *       "200":
 *         description: Current user
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/UserSuccess'
 *       "401":
 *         description: Missing, invalid, or expired token, or the user no longer exists
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Failure'
 */
authRouter.get("/me", authenticate, asyncHandler(me));
