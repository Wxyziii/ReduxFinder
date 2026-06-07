import { PrismaClient } from "@prisma/client";
import { getBackendEnv } from "../utils/env";

process.env.DATABASE_URL ??= getBackendEnv().databaseUrl;

export const prisma = new PrismaClient();
