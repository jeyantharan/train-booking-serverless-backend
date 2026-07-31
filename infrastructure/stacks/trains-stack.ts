import { Construct } from 'constructs';
import { Lambda } from '../constructs/lambda';
import { ApiGatewayHelper } from '../common/api-gateway-helper';
import { ResourceConfig, SharedStackProps } from '../common/interfaces';

/**
 * Trains domain — create train only (command-handler).
 */
export class TrainsStack extends Construct {
  constructor(scope: Construct, id: string, props: SharedStackProps) {
    super(scope, id);

    const { environment, envName, logLevel, namePrefix, api, trainsTable } = props;

    const commandHandler = new Lambda(this, 'TrainsCommandHandler', {
      functionName: `${namePrefix}-trains-command`,
      path: 'src/functions/trains/command-handler/handler.ts',
      environment: {
        NODE_ENV: envName,
        LOG_LEVEL: logLevel,
        TRAINS_TABLE_NAME: trainsTable.tableName,
        ENVIRONMENT: environment,
      },
    });

    trainsTable.grantWriteData(commandHandler.lambda);

    const routes: ResourceConfig[] = [
      {
        path: 'trains',
        method: 'POST',
        lambda: commandHandler.lambda,
        requireJWT: false,
        apiKeyRequired: false,
      },
    ];

    ApiGatewayHelper.addResources(this, api, routes);
  }
}
