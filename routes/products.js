import { readDataFromDB } from "../utils/db.js";
import { productRequestsCounter } from "./metrics.js";
import { ApiError } from "../utils/ApiError.js";

export const productsHandler = async (req, rep) => {
  const { productId } = req.query;

  req.log.info({ productId }, "Incoming request to /api/products");

  const data = await readDataFromDB("products.json");

  let product;

  if (productId) {
    productRequestsCounter.inc({ productId });
    product = data.find((item) => item.id === productId);

    if (!product) {
      req.log.warn({ productId }, "Product not found");
      throw ApiError.notFound(`Product with id ${productId} not found`);
    }

    req.log.info({ product }, "Product found and returned");
  } else {
    product = data;
    req.log.info({ count: product.length }, "Returning all products");
  }

  return rep.send(product);
};
