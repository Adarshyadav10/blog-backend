import express from "express";
import multer from "multer";
import multerS3 from "multer-s3";
import s3 from "../config/s3.js";  // Updated import here
import AuthController from "../controllers/authController.js";
import BlogController from "../controllers/blogController.js";
//import CategoryController from "../controllers/categoryController.js";
import checkIsUserAunthenticated from "../middlewares/authMiddleware.js";

const router = express.Router();

const upload = multer({
  storage: multerS3({
    s3: s3,
    bucket: process.env.AWS_BUCKET_NAME,
   
    key: (req, file, cb) => {
      cb(null, Date.now().toString() + "-" + file.originalname);
    },
  }),
});

// Routes
router.post('/auth/register', AuthController.userRegistration);
router.post('/auth/login', AuthController.userLogin);
// ✅ Token check route (for frontend to verify login on refresh)
router.get('/auth/me', checkIsUserAunthenticated, (req, res) => {
  res.status(200).json({ user: req.user });
});


router.get("/blogs", checkIsUserAunthenticated, BlogController.getAllBlogs);
router.post(
  "/blogs",
  checkIsUserAunthenticated,
  upload.single("thumbnail"),
  BlogController.addNewBlog
);
router.get("/blogs/:id", checkIsUserAunthenticated, BlogController.getSingleBlog);
router.delete("/blogs/:id", checkIsUserAunthenticated, BlogController.deleteBlog);


// POST /api/v1/categories


export default router;
