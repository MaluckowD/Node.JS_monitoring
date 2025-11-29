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
    content: {
      error: error.message,
      ...(req.body && { body: req.body }),
      ...(Object.keys(req.query).length > 0 && { query: req.query }),
    },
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
fastify.post("/api/orders", createOrderHandler);
fastify.delete("/api/orders", deleteOrderHandler);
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
