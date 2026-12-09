import { Router } from "express";
import { createStoreSchema } from "../schemas/store";
import { validate } from "../middleware/validate";

export const router = Router();

router.post("/create-store", validate(createStoreSchema), (req, res) => {
  const { name, logoUrl, bankCode, accountName, accountNumber } = req.body;
  res.status(200).json(req.body);
});
