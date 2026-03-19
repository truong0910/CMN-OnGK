const express = require('express');
const router = express.Router();
const productController = require('../controllers/productController');
const upload = require('../config/multer-s3');

// 1. Hiển thị danh sách sản phẩm
router.get('/', productController.index);
router.get('/products', productController.index);

// 2. Form thêm sản phẩm
router.get('/products/add', productController.addForm);

// 3. Xử lý thêm sản phẩm (có file upload)
router.post('/products/add', upload.single('image'), productController.add);

// 4. Xem chi tiết sản phẩm
router.get('/products/:id', productController.detail);

// 5. Form sửa sản phẩm
router.get('/products/:id/edit', productController.editForm);

// 6. Xử lý sửa sản phẩm (có thể update file)
// Sử dụng POST để dễ dàng với <form> trong EJS
router.post('/products/:id/edit', upload.single('image'), productController.edit);

// 7. Xử lý xóa sản phẩm
// Sử dụng POST kết hợp action /delete để trực quan trong Form
router.post('/products/:id/delete', productController.delete);

module.exports = router;
