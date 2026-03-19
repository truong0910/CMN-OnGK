const { ListBucketsCommand } = require('@aws-sdk/client-s3');
const { s3Client } = require('../config/aws-config');

async function testS3() {
    try {
        console.log("Đang kiểm tra danh sách buckets...");
        const response = await s3Client.send(new ListBucketsCommand({}));
        console.log("===== CÁC BUCKETS HIỆN CÓ =====");
        if (response.Buckets && response.Buckets.length > 0) {
            response.Buckets.forEach(b => {
                console.log(`- ${b.Name} (Ngày tạo: ${b.CreationDate})`);
            });
        } else {
            console.log("Không tìm thấy bucket nào trong tài khoản hoặc vùng này.");
        }
        console.log("===============================");
    } catch (err) {
        console.error("❌ Lỗi kiểm tra S3:", err.message);
    }
}

testS3();
