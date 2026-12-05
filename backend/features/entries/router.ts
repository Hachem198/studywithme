/**
 * Entry HTTP routes.
 * subjectEntriesRouter is mounted at /subjects/:subjectId/entries.
 * entriesRouter is mounted at /entries.
 */
import { Router } from "express";
import { authenticate } from "../../middlewares/authenticate";
import { asyncHandler } from "../../utils/asyncHandler";
import {
  deleteEntry,
  deleteEntryShare,
  listSubjectEntries,
  listSubjectShared,
  patchEntry,
  postSubjectEntry,
  putEntryShare,
} from "./controller";
import { uploadEntryFile } from "./upload";

export const subjectEntriesRouter = Router({ mergeParams: true });
export const subjectSharedRouter = Router({ mergeParams: true });
export const entriesRouter = Router();

/**
 * @openapi
 * /subjects/{subjectId}/entries:
 *   get:
 *     tags: [Entries]
 *     operationId: listEntries
 *     summary: List entries on a subject
 *     description: Returns the caller's private entries (note, file, reminder, session) plus every knowledge post on this subject. Other users' private entries are omitted.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - $ref: '#/components/parameters/SubjectIdParam'
 *     responses:
 *       "200":
 *         description: Visible entries, newest first
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/EntryListSuccess'
 *       "400":
 *         description: Invalid subject id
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
 *   post:
 *     tags: [Entries]
 *     operationId: createEntry
 *     summary: Add an entry
 *     description: |
 *       Any logged-in user can post. kind is note, file, reminder, session, or knowledge.
 *       note and knowledge require body. reminder requires startsAt. session requires endsAt (startsAt optional).
 *       file requires multipart field "file" (pdf, jpeg, png, webp, or gif, max 10MB). There is no replace-file route.
 *       Send JSON for text entries, or multipart/form-data when a file is attached. Dates are YYYY-MM-DD or ISO-8601.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - $ref: '#/components/parameters/SubjectIdParam'
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/EntryWrite'
 *         multipart/form-data:
 *           schema:
 *             $ref: '#/components/schemas/EntryUpload'
 *     responses:
 *       "201":
 *         description: Entry created
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/EntrySuccess'
 *       "400":
 *         description: Invalid fields, missing file, or rejected upload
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
 */
subjectEntriesRouter.get("/", authenticate, asyncHandler(listSubjectEntries));
subjectEntriesRouter.post(
  "/",
  authenticate,
  uploadEntryFile,
  asyncHandler(postSubjectEntry),
);

/**
 * @openapi
 * /entries/{id}:
 *   patch:
 *     tags: [Entries]
 *     operationId: updateEntry
 *     summary: Update an entry
 *     description: The author can edit their own text and dates. Admin cannot edit another user's text. kind cannot change. The file cannot be replaced; delete the entry and upload again.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - $ref: '#/components/parameters/EntryId'
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/EntryPatch'
 *     responses:
 *       "200":
 *         description: Entry updated
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/EntrySuccess'
 *       "400":
 *         description: Invalid body or id, or the result breaks the kind rules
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
 *         description: Caller is not the author
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Failure'
 *       "404":
 *         description: Entry not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Failure'
 *   delete:
 *     tags: [Entries]
 *     operationId: deleteEntry
 *     summary: Delete an entry
 *     description: The author can delete their own entry. Admin can delete any entry. A stored file is removed from disk.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - $ref: '#/components/parameters/EntryId'
 *     responses:
 *       "200":
 *         description: Entry deleted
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
 *         description: Caller is not the author and not an admin
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Failure'
 *       "404":
 *         description: Entry not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Failure'
 */
entriesRouter.patch("/:id", authenticate, asyncHandler(patchEntry));
entriesRouter.delete("/:id", authenticate, asyncHandler(deleteEntry));

/**
 * @openapi
 * /subjects/{subjectId}/shared:
 *   get:
 *     tags: [Entries]
 *     operationId: listSharedEntries
 *     summary: List entries shared with the caller
 *     description: Entries on this subject that another user shared with the caller, either by name or with everyone. The caller's own entries are omitted. knowledge is never in this list.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - $ref: '#/components/parameters/SubjectIdParam'
 *     responses:
 *       "200":
 *         description: Shared entries, newest first
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/EntryListSuccess'
 *       "400":
 *         description: Invalid subject id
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
 */
subjectSharedRouter.get("/", authenticate, asyncHandler(listSubjectShared));

/**
 * @openapi
 * /entries/{id}/share:
 *   put:
 *     tags: [Entries]
 *     operationId: shareEntry
 *     summary: Share an entry
 *     description: |
 *       The author replaces the current audience of a private entry (note, file, reminder, session).
 *       scope user takes exactly one userIds value. scope group takes at least two distinct userIds.
 *       scope everyone takes no userIds and stays visible to accounts created later.
 *       knowledge cannot be shared. The caller cannot be a recipient.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - $ref: '#/components/parameters/EntryId'
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ShareWrite'
 *     responses:
 *       "200":
 *         description: Entry with its share
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/EntrySuccess'
 *       "400":
 *         description: Invalid audience, knowledge entry, unknown user, or self as recipient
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
 *         description: Caller is not the author
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Failure'
 *       "404":
 *         description: Entry not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Failure'
 *   delete:
 *     tags: [Entries]
 *     operationId: unshareEntry
 *     summary: Stop sharing an entry
 *     description: The author removes the share. Recipients no longer see the entry in Partagés. The entry itself stays.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - $ref: '#/components/parameters/EntryId'
 *     responses:
 *       "200":
 *         description: Share removed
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
 *         description: Caller is not the author
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Failure'
 *       "404":
 *         description: Entry not found, or it is not shared
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Failure'
 */
entriesRouter.put("/:id/share", authenticate, asyncHandler(putEntryShare));
entriesRouter.delete("/:id/share", authenticate, asyncHandler(deleteEntryShare));
