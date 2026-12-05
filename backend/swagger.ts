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
        "The JWT subject is the user id. Role is loaded from the database. " +
        "Uploaded files are stored under /uploads/{file} and the file name is a random id. " +
        "Interactive docs are served at /swagger.",
    },
    servers: [{ url: "http://localhost:5000", description: "Local API" }],
    tags: [
      { name: "Auth", description: "Register, login, current user" },
      { name: "Subjects", description: "Class catalog" },
      { name: "Entries", description: "Private study items and the class board" },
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
          required: ["id", "title", "description", "createdAt", "updatedAt"],
          properties: {
            id: { type: "integer", example: 1 },
            title: { type: "string", example: "Algèbre" },
            description: { type: "string", example: "Chapitre 1" },
            createdAt: { type: "string", format: "date-time" },
            updatedAt: { type: "string", format: "date-time" },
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
