/**
 * Subjects HTTP routes. Reads are any logged-in user. Writes are admin only.
 * Nested entry routes are mounted here so :subjectId reaches the entries router.
 */
import { Router } from "express";
import { authenticate } from "../../middlewares/authenticate";
import { requireRole } from "../../middlewares/requireRole";
import { asyncHandler } from "../../utils/asyncHandler";
import { subjectEntriesRouter, subjectSharedRouter } from "../entries/router";
import { uploadSubjectCover } from "./upload";
import {
  deleteSubject,
  getSubject,
  listSubjects,
  patchSubject,
  postSubject,
} from "./controller";

export const subjectsRouter = Router();

subjectsRouter.use("/:subjectId/entries", subjectEntriesRouter);
subjectsRouter.use("/:subjectId/shared", subjectSharedRouter);

/**
 * @openapi
 * /subjects:
 *   get:
 *     tags: [Subjects]
 *     operationId: listSubjects
 *     summary: List subjects
 *     description: Class catalog. Any logged-in user can list every subject.
 *     security:
 *       - bearerAuth: []
 *     parameters: []
 *     responses:
 *       "200":
 *         description: Subjects ordered by title
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SubjectListSuccess'
 *       "401":
 *         description: Authentication required
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Failure'
 *   post:
 *     tags: [Subjects]
 *     operationId: createSubject
 *     summary: Create a subject
 *     description: Admin only. Adds a class to the catalog. Optional cover image (jpeg, png, webp, 5MB) via multipart field `cover`.
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/SubjectWrite'
 *         multipart/form-data:
 *           schema:
 *             $ref: '#/components/schemas/SubjectCreateUpload'
 *     responses:
 *       "201":
 *         description: Subject created
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SubjectSuccess'
 *       "400":
 *         description: Invalid title or description
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Failure'
 *       "401":
 *         description: Authentication required
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Failure'
 *       "403":
 *         description: Caller is not an admin
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Failure'
 */
subjectsRouter.get("/", authenticate, asyncHandler(listSubjects));
subjectsRouter.post(
  "/",
  authenticate,
  requireRole("admin"),
  uploadSubjectCover,
  asyncHandler(postSubject),
);

/**
 * @openapi
 * /subjects/{id}:
 *   get:
 *     tags: [Subjects]
 *     operationId: getSubject
 *     summary: Get one subject
 *     description: Any logged-in user can open a subject by id.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - $ref: '#/components/parameters/SubjectId'
 *     responses:
 *       "200":
 *         description: Subject
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SubjectSuccess'
 *       "400":
 *         description: Invalid id
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Failure'
 *       "401":
 *         description: Authentication required
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Failure'
 *       "404":
 *         description: Subject not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Failure'
 *   patch:
 *     tags: [Subjects]
 *     operationId: updateSubject
 *     summary: Update a subject
 *     description: Admin only. Send title, description, or both. An empty description clears it. Optional multipart field `cover` replaces the previous image and deletes the old file.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - $ref: '#/components/parameters/SubjectId'
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/SubjectPatch'
 *         multipart/form-data:
 *           schema:
 *             $ref: '#/components/schemas/SubjectPatchUpload'
 *     responses:
 *       "200":
 *         description: Subject updated
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SubjectSuccess'
 *       "400":
 *         description: Invalid body or id
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Failure'
 *       "401":
 *         description: Authentication required
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Failure'
 *       "403":
 *         description: Caller is not an admin
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Failure'
 *       "404":
 *         description: Subject not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Failure'
 *   delete:
 *     tags: [Subjects]
 *     operationId: deleteSubject
 *     summary: Delete a subject
 *     description: Admin only. Deletes the subject, its entries, and any uploaded files.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - $ref: '#/components/parameters/SubjectId'
 *     responses:
 *       "200":
 *         description: Subject deleted
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/DeletedSuccess'
 *       "400":
 *         description: Invalid id
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Failure'
 *       "401":
 *         description: Authentication required
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Failure'
 *       "403":
 *         description: Caller is not an admin
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Failure'
 *       "404":
 *         description: Subject not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Failure'
 */
subjectsRouter.get("/:id", authenticate, asyncHandler(getSubject));
subjectsRouter.patch(
  "/:id",
  authenticate,
  requireRole("admin"),
  uploadSubjectCover,
  asyncHandler(patchSubject),
);
subjectsRouter.delete("/:id", authenticate, requireRole("admin"), asyncHandler(deleteSubject));
