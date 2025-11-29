import { readDataFromDB } from "../utils/db.js";

export const usersHandler = async (req, res) => {
  // await new Promise(r => setTimeout(r, 1000));
  return res.send(await readDataFromDB("users.json"));
};
