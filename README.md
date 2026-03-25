# Lambda DynamoDB Token Update

This repository contains an AWS Lambda handler that updates an item in DynamoDB using the AWS SDK v3.

## Setup

1. Install dependencies:

```bash
npm install
```

2. Set the DynamoDB table name (optional):

```bash
export TABLE_NAME=UserServiceTokens
```

3. Deploy as a Lambda or run locally via a Lambda runner.

> **Note:** This project is intended to run on **Node.js 22.x** (Lambda runtime `nodejs22.x`).

## Handler

The Lambda handler is defined in `index.js` and expects an event with optional properties:
- `userId`
- `requestId`
- `serviceName`

The handler updates the DynamoDB item for the given `userId` only if `tokenStatus` is `ACTIVE`.
