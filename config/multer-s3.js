const multer = require('multer');
const { multerS3 } = require('multer-s3'); // Note: sometimes requiring multer-s3 directly might need special attention depending on package version
const { s3Client, S3_BUCKET_NAME } = require('./aws-config');
const { v4: uuidv4 } = require('uuid');
const path = require('path');

// Wait, standard multer-s3 usage for v3 SDK is usually:
const multerS3Storage = require('multer-s3');

const upload = multer({
    storage: multerS3Storage({
        s3: s3Client,
        bucket: S3_BUCKET_NAME,
        metadata: function (req, file, cb) {
            cb(null, { fieldName: file.fieldname });
        },
        key: function (req, file, cb) {
            const ext = path.extname(file.originalname);
            // generate unique key for the file
            const key = `products/${uuidv4()}${ext}`;
            cb(null, key);
        }
    }),
    fileFilter: (req, file, cb) => {
        // Only accept images
        if (file.mimetype.startsWith('image/')) {
            cb(null, true);
        } else {
            cb(new Error('Chỉ chấp nhận file ảnh!'), false);
        }
    },
    limits: {
        fileSize: 5 * 1024 * 1024 // 5MB max
    }
});

module.exports = upload;
