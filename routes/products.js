import { readDataFromDB } from "../utils/db.js";
import { productRequestsCounter } from "./metrics.js";
import { ApiError } from "../utils/ApiError.js";

export const productsHandler = async (req, rep) => {
  const { productId } = req.query;

  const data = await readDataFromDB("products.json");

  let product;

  if (productId) {
    productRequestsCounter.inc({ productId });
    product = data.find((item) => item.id === productId);

    if (!product) {
      throw ApiError.notFound(`Product with id ${productId} not found`);
    }
  } else {
    product = data;
  }

  return rep.send(product);
};
