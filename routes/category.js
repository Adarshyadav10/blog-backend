import express from "express";
import CategoryController from "../controllers/categoryController.js";
import checkIsUserAunthenticated from "../middlewares/authMiddleware.js";

const router = express.Router();

router.get("/", checkIsUserAunthenticated, CategoryController.getAllCategories);
router.post("/", checkIsUserAunthenticated, CategoryController.addNewCategory);

export default router;
