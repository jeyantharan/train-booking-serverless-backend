import type {
  APIGatewayProxyEvent,
  APIGatewayProxyHandler,
  APIGatewayProxyResult,
} from 'aws-lambda';
import { TrainServiceError } from '../errors/TrainServiceError';
import { CreateTrainInput } from '../models';
import { ITrainCommandService, TrainCommandService } from '../services';
import { fail, ok } from '../../../utils/response';

class TrainsCommandHandler {
  private readonly trainCommandService: ITrainCommandService;

  constructor(trainCommandService: ITrainCommandService = new TrainCommandService()) {
    this.trainCommandService = trainCommandService;
  }

  async processRequest(event: APIGatewayProxyEvent): Promise<APIGatewayProxyResult> {
    const routeKey = `${event.httpMethod} ${event.resource || event.path}`;

    try {
      switch (routeKey) {
        case 'POST /trains':
          return await this.createTrain(event);
        default:
          return fail(`Unsupported route: ${routeKey}`, 404);
      }
    } catch (error: unknown) {
      if (error instanceof TrainServiceError) {
        return fail(error.message, error.statusCode);
      }
      throw error;
    }
  }

  private async createTrain(event: APIGatewayProxyEvent): Promise<APIGatewayProxyResult> {
    if (!event.body) {
      return fail('Request body is required', 400);
    }

    let body: Partial<CreateTrainInput>;
    try {
      body = JSON.parse(event.body);
    } catch {
      return fail('Invalid JSON body', 400);
    }

    const item = await this.trainCommandService.createTrain({
      trainId: body.trainId as string,
      name: body.name as string,
      routeId: body.routeId as string,
      totalCoaches: body.totalCoaches as number,
    });

    return ok(item, 201);
  }
}

const trainsCommandHandler = new TrainsCommandHandler();

export const handler: APIGatewayProxyHandler = async (event) => {
  return trainsCommandHandler.processRequest(event);
};
