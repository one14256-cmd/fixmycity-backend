const multer = require('multer'); // د فایل پورته کولو کتابتون
const path = require('path'); // د فایل لارو لپاره
const fs = require('fs'); // د فایل سیسټم لپاره

const uploadDir = 'src/uploads/issues'; // local storage for issue media
// که فولډر نشته، یې جوړ کړه
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// د فایل خوندي کولو تنظیمات
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir); // چیرته خوندي شي
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9); // ځانګړی نوم
    cb(null, uniqueSuffix + path.extname(file.originalname)); // نوم + اصلي توسیع
  },
});

// کوم فایلونه منل کیږي؟
const fileFilter = (req, file, cb) => {
  // Note: iOS often uses `video/quicktime` mimetype for .mov files.
  const allowedTypes = /jpeg|jpg|png|gif|mp4|mov|quicktime/; // منل شوي ډولونه
  const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
  const mimetype = allowedTypes.test(file.mimetype);
  if (mimetype && extname) {
    cb(null, true); // منل شوی
  } else {
    cb(new Error('Only images and videos are allowed')); // رد شوی
  }
};

// multer تنظیمات
const upload = multer({
  storage,
  limits: { fileSize: 25 * 1024 * 1024 }, // اعظمي 25 MB
  fileFilter,
});

module.exports = upload;