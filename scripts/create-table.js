const { CreateTableCommand, ListTablesCommand } = require('@aws-sdk/client-dynamodb');
const { ddbDocClient, DYNAMODB_TABLE_NAME } = require('../config/aws-config'); // ddbDocClient wraps ddbClient

// We need the raw client for CreateTableCommand, but let's just get it from ddbDocClient if it's there?
// ddbDocClient has inner client: ddbDocClient.client
const { DynamoDBClient } = require('@aws-sdk/client-dynamodb');
const awsConfig = {
    region: process.env.AWS_REGION || 'ap-southeast-1',
    credentials: {
        accessKeyId: process.env.AWS_ACCESS_KEY_ID,
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY
    }
};
if (process.env.AWS_SESSION_TOKEN) {
    awsConfig.credentials.sessionToken = process.env.AWS_SESSION_TOKEN;
}
const client = new DynamoDBClient(awsConfig);

async function createTable() {
    try {
        // Check if table already exists
        const listTables = await client.send(new ListTablesCommand({}));
        if (listTables.TableNames.includes(DYNAMODB_TABLE_NAME)) {
            console.log(`Bảng '${DYNAMODB_TABLE_NAME}' đã tồn tại.`);
            return;
        }

        const params = {
            TableName: DYNAMODB_TABLE_NAME,
            AttributeDefinitions: [
                { AttributeName: 'id', AttributeType: 'S' }
            ],
            KeySchema: [
                { AttributeName: 'id', KeyType: 'HASH' }
            ],
            ProvisionedThroughput: {
                ReadCapacityUnits: 5,
                WriteCapacityUnits: 5
            }
        };

        const command = new CreateTableCommand(params);
        await client.send(command);
        console.log(`✅ Đã tạo bảng '${DYNAMODB_TABLE_NAME}' thành công!`);
    } catch (err) {
        console.error("❌ Lỗi khi tạo bảng:", err);
    }
}

createTable();
