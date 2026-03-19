const { ScanCommand, GetCommand, PutCommand, DeleteCommand, UpdateCommand } = require('@aws-sdk/lib-dynamodb');
const { ddbDocClient, DYNAMODB_TABLE_NAME } = require('../config/aws-config');
const { v4: uuidv4 } = require('uuid');

const Product = {
    tableName: DYNAMODB_TABLE_NAME,

    // Get all products
    async getAll() {
        const params = {
            TableName: this.tableName
        };
        try {
            const data = await ddbDocClient.send(new ScanCommand(params));
            return data.Items || [];
        } catch (err) {
            console.error("Lỗi lấy danh sách sản phẩm:", err);
            throw err;
        }
    },

    // Get product by id
    async getById(id) {
        const params = {
            TableName: this.tableName,
            Key: { id }
        };
        try {
            const data = await ddbDocClient.send(new GetCommand(params));
            return data.Item || null;
        } catch (err) {
            console.error("Lỗi lấy chi tiết sản phẩm:", err);
            throw err;
        }
    },

    // Create a new product
    async create(productData) {
        const id = uuidv4();
        const params = {
            TableName: this.tableName,
            Item: {
                id,
                name: productData.name,
                price: Number(productData.price),
                unit_in_stock: Number(productData.unit_in_stock),
                url_image: productData.url_image || '',
                createdAt: new Date().toISOString()
            }
        };
        try {
            await ddbDocClient.send(new PutCommand(params));
            return { id, ...params.Item };
        } catch (err) {
            console.error("Lỗi tạo sản phẩm:", err);
            throw err;
        }
    },

    // Update product
    async update(id, updateData) {
        let updateExpression = 'SET #name = :name, price = :price, unit_in_stock = :unit_in_stock';
        let expressionAttributeNames = {
            '#name': 'name' // 'name' is reserved keyword in DynamoDB sometimes
        };
        let expressionAttributeValues = {
            ':name': updateData.name,
            ':price': Number(updateData.price),
            ':unit_in_stock': Number(updateData.unit_in_stock)
        };

        // If image was updated, include it in the update expression
        if (updateData.url_image) {
            updateExpression += ', url_image = :url_image';
            expressionAttributeValues[':url_image'] = updateData.url_image;
        }

        const params = {
            TableName: this.tableName,
            Key: { id },
            UpdateExpression: updateExpression,
            ExpressionAttributeNames: expressionAttributeNames,
            ExpressionAttributeValues: expressionAttributeValues,
            ReturnValues: "ALL_NEW"
        };

        try {
            const data = await ddbDocClient.send(new UpdateCommand(params));
            return data.Attributes;
        } catch (err) {
            console.error("Lỗi cập nhật sản phẩm:", err);
            throw err;
        }
    },

    // Delete product
    async delete(id) {
        const params = {
            TableName: this.tableName,
            Key: { id }
        };
        try {
            await ddbDocClient.send(new DeleteCommand(params));
            return true;
        } catch (err) {
            console.error("Lỗi xóa sản phẩm:", err);
            throw err;
        }
    },

    // Search by name (using FilterExpression)
    async search(nameQuery) {
        const params = {
            TableName: this.tableName,
            FilterExpression: "contains(#name, :query)",
            ExpressionAttributeNames: {
                '#name': 'name'
            },
            ExpressionAttributeValues: {
                ':query': nameQuery
            }
        };
        try {
            const data = await ddbDocClient.send(new ScanCommand(params));
            return data.Items || [];
        } catch (err) {
            console.error("Lỗi tìm kiếm sản phẩm:", err);
            throw err;
        }
    }
};

module.exports = Product;
