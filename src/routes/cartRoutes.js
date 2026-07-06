import express from "express";
import {
  getUserCart,
  addToCart,
  removeProduct,
  updateCartQuantity,
} from "../controllers/cartController.js";
const router = express.Router();

router.post("/", getUserCart);
router.post("/add", addToCart);
router.put("/update", updateCartQuantity);
router.delete("/remove", removeProduct);

export default router;
