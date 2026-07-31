export interface IDynamoDBPutOptions<T extends object = object> {
  tableName: string;
  item: T;
  conditionExpression?: string;
}

export interface IDynamoDBGetOptions {
  tableName: string;
  key: Record<string, unknown>;
}

export interface IDynamoDBService {
  putItem<T extends object>(options: IDynamoDBPutOptions<T>): Promise<void>;
  getItem<T = Record<string, unknown>>(
    options: IDynamoDBGetOptions,
  ): Promise<T | null>;
}
