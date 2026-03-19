require('dotenv').config();
const express = require('express');
const path = require('path/posix'); // Just using standard 'path' module
const expressEjsLayouts = require('express-ejs-layouts');

const app = express();
const PORT = process.env.PORT || 3000;

// Set up View Engine
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Use express-ejs-layouts if available
app.use(expressEjsLayouts);
app.set('layout', 'layouts/main'); // set default layout

// Middleware
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// Serve Static Files
app.use(express.static(path.join(__dirname, 'public')));

// Mount Routes
const productRoutes = require('./routes/productRoutes');
app.use('/', productRoutes);

// 404 handler
app.use((req, res, next) => {
    res.status(404).render('404', { title: '404 - Không Tìm Thấy Trang', layout: false });
});

app.listen(PORT, () => {
    console.log(`Ứng dụng đang hoạt động tại http://localhost:${PORT}`);
});
