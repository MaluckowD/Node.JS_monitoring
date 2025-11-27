import { readDataFromDB, writeDataToDB } from "../utils/db.js";

export const createOrderHandler = async (req, res) => {
  const body = req.body;

  const orders = await readDataFromDB("orders.json");

  await writeDataToDB("orders.json", [...orders, body]);

  req.log.info({
    msg: "New order created",
    orderId: body.id,
    price: body.price,
    name: body.name,
  });
};

export const deleteOrderHandler = async (req) => {
  const body = req.body;

  const orders = await readDataFromDB("orders.json");

  await writeDataToDB(
    "orders.json",
    orders.filter(({ id }) => id !== body.id)
  );

  req.log.info({
    msg: "Order deleted",
    orderId: body.id,
  });
};
