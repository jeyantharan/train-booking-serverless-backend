import type {
  APIGatewayProxyEvent,
  APIGatewayProxyHandler,
  APIGatewayProxyResult,
} from 'aws-lambda';
import { StationServiceError } from '../errors/StationServiceError';
import { CreateStationInput } from '../models';
import { IStationCommandService, StationCommandService } from '../services';
import { fail, ok } from '../../../utils/response';

class StationsCommandHandler {
  private readonly stationCommandService: IStationCommandService;

  constructor(
    stationCommandService: IStationCommandService = new StationCommandService(),
  ) {
    this.stationCommandService = stationCommandService;
  }

  async processRequest(event: APIGatewayProxyEvent): Promise<APIGatewayProxyResult> {
    const routeKey = `${event.httpMethod} ${event.resource || event.path}`;

    try {
      switch (routeKey) {
        case 'POST /stations':
          return await this.createStation(event);
        default:
          return fail(`Unsupported route: ${routeKey}`, 404);
      }
    } catch (error: unknown) {
      if (error instanceof StationServiceError) {
        return fail(error.message, error.statusCode);
      }
      throw error;
    }
  }

  private async createStation(event: APIGatewayProxyEvent): Promise<APIGatewayProxyResult> {
    if (!event.body) {
      return fail('Request body is required', 400);
    }

    let body: Partial<CreateStationInput>;
    try {
      body = JSON.parse(event.body);
    } catch {
      return fail('Invalid JSON body', 400);
    }

    const item = await this.stationCommandService.createStation({
      routeId: body.routeId as string,
      stationId: body.stationId as string,
      name: body.name as string,
      order: body.order as number,
    });

    return ok(item, 201);
  }
}

const stationsCommandHandler = new StationsCommandHandler();

export const handler: APIGatewayProxyHandler = async (event) => {
  return stationsCommandHandler.processRequest(event);
};
