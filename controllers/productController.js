const Product = require('../models/Product');
const { s3Client, S3_BUCKET_NAME } = require('../config/aws-config');
const { DeleteObjectCommand } = require('@aws-sdk/client-s3');

// Helper to extract Key from S3 URL
const getS3KeyFromUrl = (url) => {
    if (!url) return null;
    try {
        const urlObj = new URL(url);
        // pathname will be "/products/abc.jpg"
        // we need to remove the leading slash
        return urlObj.pathname.substring(1);
    } catch (e) {
        console.error("Lỗi parse URL S3:", e);
        return null;
    }
};

const deleteS3Object = async (url) => {
    const key = getS3KeyFromUrl(url);
    if (!key) return;

    const params = {
        Bucket: S3_BUCKET_NAME,
        Key: key
    };

    try {
        await s3Client.send(new DeleteObjectCommand(params));
        console.log(`Đã xóa ảnh cũ trên S3: ${key}`);
    } catch (err) {
        console.error(`Lỗi xóa ảnh trên S3 (${key}):`, err);
    }
};

const productController = {
    // 1. Hiển thị danh sách sản phẩm
    async index(req, res) {
        try {
            const { q } = req.query;
            let products = [];
            if (q) {
                products = await Product.search(q);
            } else {
                products = await Product.getAll();
            }
            res.render('products/index', { 
                products, 
                q: q || '',
                success_msg: req.flash ? req.flash('success_msg') : null, // placeholders for feedback if we use flash
                error_msg: req.flash ? req.flash('error_msg') : null
            });
        } catch (err) {
            res.status(500).send("Lỗi máy chủ: " + err.message);
        }
    },

    // 2. Xem chi tiết sản phẩm
    async detail(req, res) {
        try {
            const product = await Product.getById(req.params.id);
            if (!product) return res.status(404).send("Không tìm thấy sản phẩm");
            res.render('products/detail', { product });
        } catch (err) {
            res.status(500).send("Lỗi máy chủ: " + err.message);
        }
    },

    // 3. Form thêm sản phẩm
    addForm(req, res) {
        res.render('products/add', { errors: [] });
    },

    // 4. Xử lý thêm sản phẩm
    async add(req, res) {
        const { name, price, unit_in_stock } = req.body;
        let errors = [];

        // Validation baisc
        if (!name) errors.push({ msg: 'Tên sản phẩm không được để trống' });
        if (!price || price <= 0) errors.push({ msg: 'Giá sản phẩm phải lớn hơn 0' });
        if (!unit_in_stock || unit_in_stock < 0) errors.push({ msg: 'Số lượng không hợp lệ' });

        if (errors.length > 0) {
            return res.render('products/add', { errors, product: req.body });
        }

        try {
            const url_image = req.file ? req.file.location : ''; // req.file.location is from multer-s3
            await Product.create({
                name,
                price,
                unit_in_stock,
                url_image
            });
            // Redirect to home
            res.redirect('/products');
        } catch (err) {
            res.status(500).send("Lỗi thêm sản phẩm: " + err.message);
        }
    },

    // 5. Form sửa sản phẩm
    async editForm(req, res) {
        try {
            const product = await Product.getById(req.params.id);
            if (!product) return res.status(404).send("Không tìm thấy sản phẩm");
            res.render('products/edit', { product, errors: [] });
        } catch (err) {
            res.status(500).send("Lỗi máy chủ: " + err.message);
        }
    },

    // 6. Xử lý sửa sản phẩm
    async edit(req, res) {
        const { name, price, unit_in_stock } = req.body;
        const id = req.params.id;
        let errors = [];

        if (!name) errors.push({ msg: 'Tên sản phẩm không được để trống' });
        if (!price || price <= 0) errors.push({ msg: 'Giá sản phẩm phải lớn hơn 0' });
        if (!unit_in_stock || unit_in_stock < 0) errors.push({ msg: 'Số lượng không hợp lệ' });

        try {
            const product = await Product.getById(id);
            if (!product) return res.status(404).send("Sản phẩm không tồn tại");

            if (errors.length > 0) {
                return res.render('products/edit', { errors, product: { ...product, name, price, unit_in_stock } });
            }

            let url_image = product.url_image; // Keep old image default

            if (req.file) {
                // If a new file is uploaded, delete the old image from S3
                if (product.url_image) {
                    await deleteS3Object(product.url_image);
                }
                url_image = req.file.location;
            }

            await Product.update(id, {
                name,
                price,
                unit_in_stock,
                url_image
            });

            res.redirect('/products');
        } catch (err) {
            res.status(500).send("Lỗi cập nhật: " + err.message);
        }
    },

    // 7. Xử lý xóa sản phẩm
    async delete(req, res) {
        const id = req.params.id;
        try {
            const product = await Product.getById(id);
            if (!product) return res.status(404).send("Sản phẩm không tồn tại");

            // Delete from S3 if image exists
            if (product.url_image) {
                await deleteS3Object(product.url_image);
            }

            // Delete from DynamoDB
            await Product.delete(id);

            res.redirect('/products');
        } catch (err) {
            res.status(500).send("Lỗi xóa sản phẩm: " + err.message);
        }
    }
};

module.exports = productController;
