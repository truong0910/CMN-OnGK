const { DynamoDBClient } = require('@aws-sdk/client-dynamodb');
const { DynamoDBDocumentClient } = require('@aws-sdk/lib-dynamodb');
const { S3Client } = require('@aws-sdk/client-s3');
require('dotenv').config();

const awsConfig = {
    region: process.env.AWS_REGION || 'ap-southeast-1',
    credentials: {
        accessKeyId: process.env.AWS_ACCESS_KEY_ID,
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY
    }
};

// Check if we also have session token (common in temporary credentials)
if (process.env.AWS_SESSION_TOKEN) {
    awsConfig.credentials.sessionToken = process.env.AWS_SESSION_TOKEN;
}

const ddbClient = new DynamoDBClient(awsConfig);

// DynamoDB Document Client makes working with items easier (auto-marshals)
const ddbDocClient = DynamoDBDocumentClient.from(ddbClient);

const s3Client = new S3Client(awsConfig);

module.exports = {
    ddbDocClient,
    s3Client,
    S3_BUCKET_NAME: process.env.S3_BUCKET_NAME,
    DYNAMODB_TABLE_NAME: process.env.DYNAMODB_TABLE_NAME || 'Products'
};
