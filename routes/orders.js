import { readDataFromDB, writeDataToDB } from "../utils/db.js";
import { ApiError } from "../utils/ApiError.js";

export const createOrderHandler = async (req, reply) => {
  const body = req.body;

  if (!body?.id || !body?.name || !body?.price) {
    throw ApiError.badRequest("Missing required fields: id, name, price");
  }

  const orders = await readDataFromDB("orders.json");

  const exists = orders.some((o) => o.id === body.id);
  if (exists) {
    throw ApiError.badRequest(`Order with id ${body.id} already exists`);
  }

  await writeDataToDB("orders.json", [...orders, body]);

  req.log.info({ orderId: body.id }, "New order created");

  return reply.status(201).send({ success: true, order: body });
};

export const deleteOrderHandler = async (req, reply) => {
  const body = req.body;
  const orders = await readDataFromDB("orders.json");

  const exists = orders.some((order) => order.id === body.id);

  if (!exists) {
    const err = new Error(`Order with id ${body.id} not found`);
    err.statusCode = 404;
    throw err;
  }

  const filtered = orders.filter(({ id }) => id !== body.id);
  await writeDataToDB("orders.json", filtered);

  req.log.info({
    msg: "Order deleted",
    orderId: body.id,
  });

  return reply.send({ success: true, deletedId: body.id });
};
