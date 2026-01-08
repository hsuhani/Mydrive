const express = require("express");
const authMiddleware = require("../middlewares/auth");
const upload = require("../middlewares/upload");
const fileModel = require("../models/files.model");

const router = express.Router();

router.get("/home", authMiddleware, async(req, res) => {
    console.log("HOME ROUTE HIT");
    const userFiles= await fileModel.find({
        user:req.user.userId
    })
console.log(userFiles)
  res.render("home",{
    files:userFiles
  });
})
router.get("/download/:id", authMiddleware, async (req, res) => {
console.log(req.params,req.user)
  try {
    const loggedInUserId = req.user.userId;
    const fileId = req.params.id;

    const file = await fileModel.findOne({
      _id: fileId,
      user: loggedInUserId,
    });

    if (!file) {
      return res.status(401).json({
        message: "Unauthorized",
      });
    }

    // ✅ Force download from Cloudinary
    const downloadUrl = file.path.replace(
      "/upload/",
      
      "/upload/fl_attachment/"
    );

    return res.redirect(downloadUrl);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Download failed" });
  }
});


router.post(
  "/upload",
  authMiddleware,
  upload.single("file"),
  async (req, res) => {
    try {
      const newFile = await fileModel.create({
        path: req.file.path,                 
        originalname: req.file.originalname, 
        user: req.user.userId,
      });

      res.status(201).json({
        success: true,
        message: "File uploaded successfully",
        file: newFile,
      });
    } catch (error) {
      console.error(error);
      res.status(500).json({
        success: false,
        message: "File upload failed",
      });
    }
  }
);

module.exports = router;
