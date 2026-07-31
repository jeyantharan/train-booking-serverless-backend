import { DynamoDBService } from '../../../utils/DynamoDBService';
import { IDynamoDBService } from '../../../utils/interfaces/IDynamoDBService';
import { StationServiceError } from '../errors/StationServiceError';
import { CreateStationInput, StationItem } from '../models';
import { IStationCommandService } from './interfaces/IStationCommandService';

export class StationCommandService implements IStationCommandService {
  private readonly dynamoDBService: IDynamoDBService;

  private readonly stationsTableName: string;

  constructor(
    dynamoDBService: IDynamoDBService = DynamoDBService.getInstance(),
    stationsTableName: string = process.env.STATIONS_TABLE_NAME!,
  ) {
    this.dynamoDBService = dynamoDBService;
    this.stationsTableName = stationsTableName;
  }

  async createStation(input: CreateStationInput): Promise<StationItem> {
    const { routeId, stationId, name, order } = input;

    if (!routeId || !stationId || !name || order == null) {
      throw new StationServiceError(
        'routeId, stationId, name, and order are required',
        400,
      );
    }

    if (typeof order !== 'number' || order < 1) {
      throw new StationServiceError(
        'order must be a number greater than 0',
        400,
      );
    }

    const item: StationItem = {
      PK: `ROUTE#${routeId}`,
      SK: `STATION#${stationId}`,
      stationId,
      name,
      order,
    };

    try {
      await this.dynamoDBService.putItem({
        tableName: this.stationsTableName,
        item,
        conditionExpression: 'attribute_not_exists(PK) AND attribute_not_exists(SK)',
      });
    } catch (error: unknown) {
      const errName = (error as { name?: string }).name;
      if (errName === 'ConditionalCheckFailedException') {
        throw new StationServiceError(
          `Station ${stationId} already exists on route ${routeId}`,
          409,
        );
      }
      throw error;
    }

    return item;
  }
}
