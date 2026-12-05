/**
 * Process entry. Builds the Express app, mounts middleware and feature
 * routers, and listens. Feature code does not live here.
 */
import "dotenv/config";
import cors from "cors";
import express from "express";
import swaggerUi from "swagger-ui-express";
import { connectDatabase, disconnectDatabase, prisma } from "./db/client";
import { seedAdminIfMissing } from "./features/auth/seed";
import { authRouter } from "./features/auth/router";
import { entriesRouter } from "./features/entries/router";
import { usersRouter } from "./features/users/router";
import { ensureUploadsDir, uploadsDir } from "./features/entries/storage";
import { subjectsRouter } from "./features/subjects/router";
import { errorHandler } from "./middlewares/errorHandler";
import { notFound } from "./middlewares/notFound";
import { requestLogger } from "./middlewares/requestLogger";
import { swaggerSpec } from "./swagger";
import { asyncHandler } from "./utils/asyncHandler";
import { logger } from "./utils/logger";
import { sendFailure, sendSuccess } from "./utils/respond";

const port = Number(process.env.PORT) || 5000;
const app = express();

function corsOrigin(): string[] {
  const raw = process.env.CORS_ORIGIN;
  if (!raw) {
    return ["http://localhost:4200", "http://127.0.0.1:4200"];
  }
  const origins = raw
    .split(",")
    .map((value) => value.trim())
    .filter((value) => value.length > 0);
  return origins.length > 0 ? origins : ["http://localhost:4200"];
}

app.use(
  cors({
    origin: corsOrigin(),
    methods: ["GET", "POST", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  }),
);
app.use(express.json({ limit: "1mb" }));
app.use(requestLogger);
app.use(
  "/uploads",
  express.static(uploadsDir(), {
    index: false,
    dotfiles: "deny",
    redirect: false,
  }),
);

/**
 * @openapi
 * /health:
 *   get:
 *     tags: [Health]
 *     operationId: health
 *     summary: Health check
 *     description: Pings Postgres. No authentication. No request body.
 *     security: []
 *     parameters: []
 *     responses:
 *       "200":
 *         description: API and database are up
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/HealthSuccess'
 *       "503":
 *         description: Database unavailable
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Failure'
 */
app.get(
  "/health",
  asyncHandler(async (_req, res) => {
    try {
      await prisma.$queryRaw`SELECT 1`;
    } catch (error) {
      logger.error("health check database ping failed", error);
      sendFailure(res, 503, "Database unavailable");
      return;
    }
    sendSuccess(res, { status: "ok" as const });
  }),
);

app.use("/auth", authRouter);
app.use("/subjects", subjectsRouter);
app.use("/entries", entriesRouter);
app.use("/users", usersRouter);
app.use("/swagger", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

app.use(notFound);
app.use(errorHandler);

async function main(): Promise<void> {
  if (!process.env.JWT_SECRET) {
    logger.error("JWT_SECRET is missing");
    throw new Error("JWT_SECRET is missing");
  }

  await connectDatabase();
  await seedAdminIfMissing();
  ensureUploadsDir();
  logger.info(`uploads dir ${uploadsDir()}`);

  const server = app.listen(port, () => {
    logger.info(`listening on ${port}`);
  });

  server.on("error", (error) => {
    logger.error("server failed to start", error);
    disconnectDatabase()
      .catch((disconnectError) => {
        logger.error("postgres disconnect failed", disconnectError);
      })
      .finally(() => {
        process.exit(1);
      });
  });

  const shutdown = (signal: string): void => {
    logger.info(`shutting down on ${signal}`);
    server.close(() => {
      disconnectDatabase()
        .catch((error) => {
          logger.error("postgres disconnect failed", error);
        })
        .finally(() => {
          process.exit(0);
        });
    });
  };

  process.on("SIGINT", () => {
    shutdown("SIGINT");
  });
  process.on("SIGTERM", () => {
    shutdown("SIGTERM");
  });
}

main().catch((error) => {
  logger.error("startup failed", error);
  process.exit(1);
});
