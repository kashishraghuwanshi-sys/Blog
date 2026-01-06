import express from "express";
import { 
  createArticle, 
  getAllArticles, 
  getSingleArticle, 
  deleteArticle, 
  updateArticle 
} from "../controllers/blog.controller.js";

import { upload } from "../middlewares/upload.middleware.js";
import { verifyAccessToken, isAdmin } from "../middlewares/auth.middleware.js";

const router = express.Router();

router.post("/create", verifyAccessToken, isAdmin, upload.single("cover_image"), createArticle);
router.put("/update/:id", verifyAccessToken, isAdmin, upload.single("cover_image"), updateArticle);
router.delete("/delete/:id", verifyAccessToken, isAdmin, deleteArticle);

router.get("/", getAllArticles);          // Public
router.get("/:id", getSingleArticle);     // Public

export default router;
