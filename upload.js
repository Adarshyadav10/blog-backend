import express from "express";
import multer from "multer";
import multerS3 from "multer-s3";
import AWS from "aws-sdk";
import dotenv from "dotenv";
dotenv.config();
console.log("Loaded bucket name:", process.env.AWS_BUCKET_NAME);

console.log("Bucket name from env:", process.env.AWS_BUCKET_NAME);
const router = express.Router();

// ✅ Use aws-sdk v2 here for multer-s3 compatibility
const s3 = new AWS.S3({
  region: process.env.AWS_REGION,
  accessKeyId: process.env.AWS_ACCESS_KEY_ID,
  secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY
});

const upload = multer({
  storage: multerS3({
    s3: s3,
    bucket: process.env.AWS_BUCKET_NAME,
    
    key: function (req, file, cb) {
      cb(null, `${Date.now()}-${file.originalname}`);
    }
  })
});

router.post("/upload", upload.single("file"), (req, res) => {
  // ✅ This will now work
  res.json({ imageUrl: req.file.location });
});

export default router;

