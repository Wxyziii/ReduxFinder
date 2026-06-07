import { buildServer } from "./app";
import { getBackendEnv } from "./utils/env";

const env = getBackendEnv();
const app = await buildServer();

await app.listen({ host: "127.0.0.1", port: env.port });
