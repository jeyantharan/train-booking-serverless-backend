import { DynamoDBService } from '../../../utils/DynamoDBService';
import { IDynamoDBService } from '../../../utils/interfaces/IDynamoDBService';
import { TrainServiceError } from '../errors/TrainServiceError';
import { CreateTrainInput, TrainItem } from '../models';
import { ITrainCommandService } from './interfaces/ITrainCommandService';

export class TrainCommandService implements ITrainCommandService {
  private readonly dynamoDBService: IDynamoDBService;

  private readonly trainsTableName: string;

  constructor(
    dynamoDBService: IDynamoDBService = DynamoDBService.getInstance(),
    trainsTableName: string = process.env.TRAINS_TABLE_NAME!,
  ) {
    this.dynamoDBService = dynamoDBService;
    this.trainsTableName = trainsTableName;
  }

  async createTrain(input: CreateTrainInput): Promise<TrainItem> {
    const { trainId, name, routeId, totalCoaches } = input;

    if (!trainId || !name || !routeId || totalCoaches == null) {
      throw new TrainServiceError(
        'trainId, name, routeId, and totalCoaches are required',
        400,
      );
    }

    if (typeof totalCoaches !== 'number' || totalCoaches < 1) {
      throw new TrainServiceError(
        'totalCoaches must be a number greater than 0',
        400,
      );
    }

    const item: TrainItem = {
      PK: `TRAIN#${trainId}`,
      SK: 'DETAIL',
      trainId,
      name,
      routeId,
      totalCoaches,
      createdAt: new Date().toISOString().slice(0, 10),
    };

    try {
      await this.dynamoDBService.putItem({
        tableName: this.trainsTableName,
        item,
        conditionExpression: 'attribute_not_exists(PK)',
      });
    } catch (error: unknown) {
      const errName = (error as { name?: string }).name;
      if (errName === 'ConditionalCheckFailedException') {
        throw new TrainServiceError(`Train ${trainId} already exists`, 409);
      }
      throw error;
    }

    return item;
  }
}
