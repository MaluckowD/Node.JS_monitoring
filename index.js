import Fastify from "fastify";
import { randomUUID } from "crypto";
import { metricsHandler, metricsHook } from "./routes/metrics.js";
import { usersHandler } from "./routes/users.js";
import { createOrderHandler, deleteOrderHandler } from "./routes/orders.js";
import { productsHandler } from "./routes/products.js";

const fastify = Fastify({
  logger: {
    level: "info",
    transport:
      process.env.NODE_ENV !== "production"
        ? {
            target: "pino-pretty",
            options: { colorize: true, translateTime: "SYS:standard" },
          }
        : undefined,
    genReqId: (req) => req.headers["x-request-id"] || randomUUID(),
  },
});

fastify.addHook("onRequest", async (req, rep) => {});

fastify.addHook("onResponse", async (req, rep) => {
  metricsHook(req, rep);
});

fastify.setErrorHandler((error, req, rep) => {
  const status = error.statusCode || 500;

  const errLog = {
    type: error.name || "Error",
    message: error.message,
    statusCode: status,
    app_name: "nodejs-monitoring",
    instance: req.hostname,
    request_id: req.id,
    method: req.method,
    url: req.url,
  };

  if (status >= 500) {
    req.log.error(errLog, "Internal server error occurred");
  } else {
    req.log.warn(errLog, "Request failed");
  }

  rep.status(status).send({
    error: errLog.type,
    message: errLog.message,
    statusCode: status,
  });
});

fastify.get("/api/users", usersHandler);

fastify.post("/api/orders", async (req, rep) => {
  const result = await createOrderHandler(req, rep);
  return result;
});

fastify.delete("/api/orders", async (req, rep) => {
  return deleteOrderHandler(req, rep);
});

fastify.get("/api/products", productsHandler);

fastify.get("/metrics", metricsHandler);

fastify.listen(
  {
    port: parseInt(process.env.PORT, 10) || 3000,
    host: process.env.HOST || "localhost",
  },
  (err, address) => {
    if (err) {
      fastify.log.error(err, "Server failed to start");
      process.exit(1);
    }
    fastify.log.info(`Server is running on ${address}`);
  }
);
