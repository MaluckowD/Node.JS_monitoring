import { readDataFromDB } from "../utils/db.js";
import { productRequestsCounter } from "./metrics.js";

export const productsHandler = async (req, res) => {
  const data = await readDataFromDB("products.json");

  const { productId } = req.query;

  if (productId) {
    productRequestsCounter.inc({ productId });
  }

  const product = data.find((order) => order.id === productId);

  return res.send(product);
};
