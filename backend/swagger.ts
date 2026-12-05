/**
 * OpenAPI document for Swagger UI. Route comments in the feature routers
 * add the paths. This file holds the shared schemas.
 */
import path from "node:path";
import swaggerJsdoc from "swagger-jsdoc";

const options: swaggerJsdoc.Options = {
  definition: {
    openapi: "3.0.3",
    info: {
      title: "StudyWithMe API",
      version: "1.0.0",
      description:
        "Subjects are the class catalog (admin writes). Entries are private study items plus a public knowledge board. " +
        "An author can share a private entry with one person, several people, or everyone. " +
        "The JWT subject is the user id. Role is loaded from the database. " +
        "Uploaded files are stored under /uploads/{file} and the file name is a random id. " +
        "Interactive docs are served at /swagger.",
    },
    servers: [{ url: "http://localhost:5000", description: "Local API" }],
    tags: [
      { name: "Auth", description: "Register, login, current user" },
      { name: "Subjects", description: "Class catalog" },
      { name: "Entries", description: "Private study items, shares, and the class board" },
      { name: "Users", description: "Names for the share picker" },
      { name: "Health", description: "Process and database" },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: "http",
          scheme: "bearer",
          bearerFormat: "JWT",
        },
      },
      parameters: {
        SubjectId: {
          name: "id",
          in: "path",
          required: true,
          description: "Subject id",
          schema: { type: "integer", minimum: 1 },
        },
        SubjectIdParam: {
          name: "subjectId",
          in: "path",
          required: true,
          description: "Subject id",
          schema: { type: "integer", minimum: 1 },
        },
        EntryId: {
          name: "id",
          in: "path",
          required: true,
          description: "Entry id",
          schema: { type: "integer", minimum: 1 },
        },
      },
      schemas: {
        Failure: {
          type: "object",
          required: ["success", "message"],
          properties: {
            success: { type: "boolean", enum: [false] },
            message: { type: "string" },
          },
        },
        RegisterBody: {
          type: "object",
          required: ["name", "email", "password"],
          properties: {
            name: { type: "string", minLength: 2, maxLength: 60, example: "Ada Lovelace" },
            email: { type: "string", format: "email", example: "ada@example.com" },
            password: { type: "string", minLength: 8, maxLength: 128, example: "password123" },
          },
        },
        LoginBody: {
          type: "object",
          required: ["email", "password"],
          properties: {
            email: { type: "string", format: "email", example: "ada@example.com" },
            password: { type: "string", example: "password123" },
          },
        },
        User: {
          type: "object",
          required: ["id", "email", "name", "role", "createdAt"],
          properties: {
            id: { type: "integer", example: 1 },
            email: { type: "string", format: "email" },
            name: { type: "string" },
            role: { type: "string", enum: ["admin", "user"] },
            createdAt: { type: "string", format: "date-time" },
          },
        },
        AuthData: {
          type: "object",
          required: ["accessToken", "user"],
          properties: {
            accessToken: { type: "string" },
            user: { $ref: "#/components/schemas/User" },
          },
        },
        AuthSuccess: {
          type: "object",
          required: ["success", "data"],
          properties: {
            success: { type: "boolean", enum: [true] },
            data: { $ref: "#/components/schemas/AuthData" },
          },
        },
        UserSuccess: {
          type: "object",
          required: ["success", "data"],
          properties: {
            success: { type: "boolean", enum: [true] },
            data: { $ref: "#/components/schemas/User" },
          },
        },
        Subject: {
          type: "object",
          required: ["id", "title", "description", "coverPath", "createdAt", "updatedAt"],
          properties: {
            id: { type: "integer", example: 1 },
            title: { type: "string", example: "Algèbre" },
            description: { type: "string", example: "Chapitre 1" },
            coverPath: {
              type: "string",
              nullable: true,
              example: "/uploads/2f1c0b7e-6a1d-4f0e-9c2a-1b7e6a1d4f0e.jpg",
              description: "Cover image URL, or null when the subject has no cover.",
            },
            createdAt: { type: "string", format: "date-time" },
            updatedAt: { type: "string", format: "date-time" },
          },
        },
        SubjectCreateUpload: {
          type: "object",
          required: ["title"],
          properties: {
            title: { type: "string", minLength: 1, maxLength: 120, example: "Algèbre" },
            description: { type: "string", nullable: true, maxLength: 2000 },
            cover: {
              type: "string",
              format: "binary",
              description: "Optional jpeg, png, or webp. Max 5MB.",
            },
          },
        },
        SubjectPatchUpload: {
          type: "object",
          description: "At least one of title or description. cover is optional.",
          properties: {
            title: { type: "string", minLength: 1, maxLength: 120 },
            description: { type: "string", nullable: true, maxLength: 2000 },
            cover: {
              type: "string",
              format: "binary",
              description: "Optional jpeg, png, or webp. Max 5MB. Replaces the previous cover.",
            },
          },
        },
        SubjectWrite: {
          type: "object",
          required: ["title"],
          properties: {
            title: { type: "string", minLength: 1, maxLength: 120, example: "Algèbre" },
            description: {
              type: "string",
              nullable: true,
              maxLength: 2000,
              example: "Chapitre 1",
            },
          },
        },
        SubjectPatch: {
          type: "object",
          description: "At least one of title or description.",
          properties: {
            title: { type: "string", minLength: 1, maxLength: 120 },
            description: { type: "string", nullable: true, maxLength: 2000 },
          },
        },
        SubjectSuccess: {
          type: "object",
          required: ["success", "data"],
          properties: {
            success: { type: "boolean", enum: [true] },
            data: { $ref: "#/components/schemas/Subject" },
          },
        },
        SubjectListSuccess: {
          type: "object",
          required: ["success", "data"],
          properties: {
            success: { type: "boolean", enum: [true] },
            data: {
              type: "array",
              items: { $ref: "#/components/schemas/Subject" },
            },
          },
        },
        Entry: {
          type: "object",
          required: [
            "id",
            "subjectId",
            "authorId",
            "authorName",
            "kind",
            "title",
            "body",
            "filePath",
            "fileMime",
            "startsAt",
            "endsAt",
            "createdAt",
            "updatedAt",
            "share",
          ],
          properties: {
            id: { type: "integer" },
            subjectId: { type: "integer" },
            authorId: { type: "integer" },
            authorName: { type: "string" },
            kind: {
              type: "string",
              enum: ["note", "file", "reminder", "session", "knowledge"],
            },
            title: { type: "string" },
            body: { type: "string", nullable: true },
            filePath: {
              type: "string",
              nullable: true,
              example: "/uploads/2f1c0b7e-6a1d-4f0e-9c2a-1b7e6a1d4f0e.pdf",
              description: "GET this path to download the bytes. Null when the entry has no file.",
            },
            fileMime: {
              type: "string",
              nullable: true,
              enum: ["application/pdf", "image/jpeg", "image/png", "image/webp", "image/gif"],
            },
            startsAt: {
              type: "string",
              format: "date-time",
              nullable: true,
              description: "Reminder date, or the session start. Null for note, file, and knowledge.",
            },
            endsAt: {
              type: "string",
              format: "date-time",
              nullable: true,
              description: "Session end. Null for every other kind.",
            },
            createdAt: { type: "string", format: "date-time" },
            updatedAt: { type: "string", format: "date-time" },
            share: {
              nullable: true,
              allOf: [{ $ref: "#/components/schemas/EntryShare" }],
              description: "Current audience. Null when the entry is not shared.",
            },
          },
        },
        ShareRecipient: {
          type: "object",
          required: ["id", "name"],
          properties: {
            id: { type: "integer" },
            name: { type: "string" },
          },
        },
        EntryShare: {
          type: "object",
          required: ["scope", "recipients"],
          properties: {
            scope: { type: "string", enum: ["user", "group", "everyone"] },
            recipients: {
              type: "array",
              items: { $ref: "#/components/schemas/ShareRecipient" },
              description: "Empty when scope is everyone.",
            },
          },
        },
        ShareWrite: {
          type: "object",
          required: ["scope"],
          properties: {
            scope: { type: "string", enum: ["user", "group", "everyone"], example: "user" },
            userIds: {
              type: "array",
              items: { type: "integer" },
              description: "One id for user, at least two for group, omitted for everyone.",
              example: [2],
            },
          },
        },
        UserName: {
          type: "object",
          required: ["id", "name"],
          properties: {
            id: { type: "integer" },
            name: { type: "string" },
          },
        },
        UserNameListSuccess: {
          type: "object",
          required: ["success", "data"],
          properties: {
            success: { type: "boolean", enum: [true] },
            data: { type: "array", items: { $ref: "#/components/schemas/UserName" } },
          },
        },
        EntryWrite: {
          type: "object",
          required: ["kind", "title"],
          properties: {
            kind: {
              type: "string",
              enum: ["note", "file", "reminder", "session", "knowledge"],
              example: "note",
            },
            title: { type: "string", example: "Définition" },
            body: { type: "string", nullable: true, example: "Un groupe est un ensemble muni d'une loi." },
            startsAt: {
              type: "string",
              nullable: true,
              example: "2026-12-20T09:00:00.000Z",
              description: "Required for reminder. Optional for session.",
            },
            endsAt: {
              type: "string",
              nullable: true,
              example: "2026-12-20T10:00:00.000Z",
              description: "Required for session.",
            },
          },
        },
        EntryUpload: {
          type: "object",
          required: ["kind", "title", "file"],
          properties: {
            kind: { type: "string", enum: ["file"], example: "file" },
            title: { type: "string", example: "TD 3" },
            body: { type: "string", nullable: true },
            file: {
              type: "string",
              format: "binary",
              description: "pdf, jpeg, png, webp, or gif. Max 10MB.",
            },
          },
        },
        EntryPatch: {
          type: "object",
          description: "At least one field. kind and file are not accepted.",
          properties: {
            title: { type: "string" },
            body: { type: "string", nullable: true },
            startsAt: {
              type: "string",
              nullable: true,
              description: "Reminder date, or the session start.",
            },
            endsAt: { type: "string", nullable: true, description: "Session end." },
          },
        },
        EntrySuccess: {
          type: "object",
          required: ["success", "data"],
          properties: {
            success: { type: "boolean", enum: [true] },
            data: { $ref: "#/components/schemas/Entry" },
          },
        },
        EntryListSuccess: {
          type: "object",
          required: ["success", "data"],
          properties: {
            success: { type: "boolean", enum: [true] },
            data: { type: "array", items: { $ref: "#/components/schemas/Entry" } },
          },
        },
        Deleted: {
          type: "object",
          required: ["deleted"],
          properties: { deleted: { type: "boolean", enum: [true] } },
        },
        DeletedSuccess: {
          type: "object",
          required: ["success", "data"],
          properties: {
            success: { type: "boolean", enum: [true] },
            data: { $ref: "#/components/schemas/Deleted" },
          },
        },
        Health: {
          type: "object",
          required: ["status"],
          properties: { status: { type: "string", enum: ["ok"] } },
        },
        HealthSuccess: {
          type: "object",
          required: ["success", "data"],
          properties: {
            success: { type: "boolean", enum: [true] },
            data: { $ref: "#/components/schemas/Health" },
          },
        },
      },
    },
  },
  apis: [
    path.join(__dirname, "index.ts"),
    path.join(__dirname, "features", "**", "*.ts"),
  ],
};

export const swaggerSpec = swaggerJsdoc(options);
