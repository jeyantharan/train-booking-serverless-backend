import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import {
  DynamoDBDocumentClient,
  GetCommand,
  PutCommand,
} from '@aws-sdk/lib-dynamodb';
import {
  IDynamoDBGetOptions,
  IDynamoDBPutOptions,
  IDynamoDBService,
} from './interfaces/IDynamoDBService';

export class DynamoDBService implements IDynamoDBService {
  private static instance: DynamoDBService | null = null;

  private readonly docClient: DynamoDBDocumentClient;

  private constructor() {
    const client = new DynamoDBClient({});
    this.docClient = DynamoDBDocumentClient.from(client, {
      marshallOptions: { removeUndefinedValues: true },
    });
  }

  public static getInstance(): DynamoDBService {
    if (!DynamoDBService.instance) {
      DynamoDBService.instance = new DynamoDBService();
    }
    return DynamoDBService.instance;
  }

  public static resetInstance(): void {
    DynamoDBService.instance = null;
  }

  async putItem<T extends object>(options: IDynamoDBPutOptions<T>): Promise<void> {
    await this.docClient.send(
      new PutCommand({
        TableName: options.tableName,
        Item: options.item,
        ConditionExpression: options.conditionExpression,
      }),
    );
  }

  async getItem<T = Record<string, unknown>>(
    options: IDynamoDBGetOptions,
  ): Promise<T | null> {
    const result = await this.docClient.send(
      new GetCommand({
        TableName: options.tableName,
        Key: options.key,
      }),
    );

    return (result.Item as T | undefined) ?? null;
  }
}
