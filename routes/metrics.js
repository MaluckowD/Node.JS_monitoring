import promClient from "prom-client";

export const metricsHandler = async (req, rep) => {
  rep.send(await registry.metrics());
};

// Регистрируем реестр метрик для Prometheus
const registry = new promClient.Registry();

// Создаём метрику для времени ответа на запросы
const httpRequestDurationSeconds = new promClient.Histogram({
  name: "http_request_duration_seconds",
  help: "Duration of HTTP requests in seconds",
  labelNames: ["method", "endpoint", "status_code"],
  registers: [registry],
});

export const productRequestsCounter = new promClient.Counter({
  name: "product_requests_total",
  help: "Count of requests for each product by productId",
  labelNames: ["productId"],
});

registry.registerMetric(productRequestsCounter);

export const metricsHook = (req, rep) => {
  const endpoint = req.routerPath || req.url;
  const cleanEndpoint = endpoint.split("?")[0];
  httpRequestDurationSeconds.observe(
    {
      method: req.method,
      endpoint: cleanEndpoint,
      status_code: rep.statusCode,
    },
    rep.elapsedTime / 1000
  );
};
