import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, UpdateCommand } from "@aws-sdk/lib-dynamodb";

const client = new DynamoDBClient({});
const docClient = DynamoDBDocumentClient.from(client);

const TABLE_NAME = process.env.TABLE_NAME || "UserServiceTokens";

export const handler = async (event = {}) => {
  const userId = event.userId || "user-1001";
  const requestId = event.requestId || `req-${Date.now()}`;
  const serviceName = event.serviceName || "AcmePayments";

 console.log(JSON.stringify({
  level: "INFO",
  message: "Starting token update flow",
  operation: "UpdateUserServiceToken",
  tableName: TABLE_NAME,
  userId,
  serviceName,
  requestId
}));

  try {
    const newAccessToken = `new-token-${Date.now()}`;
    const newExpiry = new Date(Date.now() + 60 * 60 * 1000).toISOString();

    const command = new UpdateCommand({
      TableName: TABLE_NAME,
      Key: {
        userId
      },
      UpdateExpression:
        "SET accessToken = :newAccessToken, expiresAt = :expiresAt, updatedAt = :updatedAt",
      ConditionExpression: "tokenStatus = :expectedStatus AND serviceName = :serviceName",
      ExpressionAttributeValues: {
        ":newAccessToken": newAccessToken,
        ":expiresAt": newExpiry,
        ":updatedAt": new Date().toISOString(),
        ":expectedStatus": "ACTIVE",
        ":serviceName": serviceName
      },
      ReturnValues: "ALL_NEW"
    });

    const result = await docClient.send(command);

    console.log(
      JSON.stringify({
        level: "INFO",
        message: "Token updated successfully",
        requestId,
        userId,
        serviceName,
        result
      })
    );

    return {
      statusCode: 200,
      body: JSON.stringify({
        message: "Token updated successfully",
        requestId,
        userId,
        serviceName,
        result
      })
    };
  } catch (error) {
  console.error(JSON.stringify({
    level: "ERROR",
    message: "Failed to update user service token in DynamoDB",
    operation: "UpdateUserServiceToken",
    tableName: TABLE_NAME,
    userId,
    serviceName,
    expectedTokenStatus: "ACTIVE",
    errorType: error.name,
    errorMessage: error.message,
    dynamoRequestId: error?.$metadata?.requestId || null,
    httpStatusCode: error?.$metadata?.httpStatusCode || null,
    requestId
  }));

  throw error;
}
};
