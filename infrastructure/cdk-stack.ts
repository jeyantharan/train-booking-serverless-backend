import * as cdk from 'aws-cdk-lib';
import * as apigateway from 'aws-cdk-lib/aws-apigateway';
import * as dynamodb from 'aws-cdk-lib/aws-dynamodb';
import { Construct } from 'constructs';
import { CDKStackProps, ResourceConfig } from './common/interfaces';
import { ApiGatewayHelper } from './common/api-gateway-helper';
import { Lambda } from './constructs/lambda';

export interface TrainBookingStackProps extends cdk.StackProps, CDKStackProps {}

export class CDKStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props: TrainBookingStackProps) {
    super(scope, id, props);

    const environment = `${props.envName}${props.namespace}`;
    const namePrefix = `train-booking-${environment}`.toLowerCase();
    const logLevel = props.envConfigs.LOG_LEVEL ?? 'INFO';

    const trainsTable = new dynamodb.Table(this, 'TrainsTable', {
      tableName: `${namePrefix}-trains`,
      partitionKey: { name: 'PK', type: dynamodb.AttributeType.STRING },
      sortKey: { name: 'SK', type: dynamodb.AttributeType.STRING },
      billingMode: dynamodb.BillingMode.PAY_PER_REQUEST,
      removalPolicy: cdk.RemovalPolicy.DESTROY,
    });

    const stationsTable = new dynamodb.Table(this, 'StationsTable', {
      tableName: `${namePrefix}-stations`,
      partitionKey: { name: 'PK', type: dynamodb.AttributeType.STRING },
      sortKey: { name: 'SK', type: dynamodb.AttributeType.STRING },
      billingMode: dynamodb.BillingMode.PAY_PER_REQUEST,
      removalPolicy: cdk.RemovalPolicy.DESTROY,
    });

    const api = new apigateway.RestApi(this, 'TrainBookingApi', {
      restApiName: `${namePrefix}-api`,
      description: `Train Booking API (${environment})`,
      deployOptions: {
        stageName: props.envName.toLowerCase(),
      },
      defaultCorsPreflightOptions: {
        allowOrigins: apigateway.Cors.ALL_ORIGINS,
        allowMethods: apigateway.Cors.ALL_METHODS,
        allowHeaders: ['Content-Type', 'Authorization'],
      },
    });

    const trainsCommandHandler = new Lambda(this, 'TrainsCommandHandler', {
      functionName: `${namePrefix}-trains-command`,
      path: 'src/functions/trains/command-handler/handler.ts',
      environment: {
        NODE_ENV: props.envName,
        LOG_LEVEL: logLevel,
        TRAINS_TABLE_NAME: trainsTable.tableName,
        ENVIRONMENT: environment,
      },
    });
    trainsTable.grantWriteData(trainsCommandHandler.lambda);

    const stationsCommandHandler = new Lambda(this, 'StationsCommandHandler', {
      functionName: `${namePrefix}-stations-command`,
      path: 'src/functions/stations/command-handler/handler.ts',
      environment: {
        NODE_ENV: props.envName,
        LOG_LEVEL: logLevel,
        STATIONS_TABLE_NAME: stationsTable.tableName,
        ENVIRONMENT: environment,
      },
    });
    stationsTable.grantWriteData(stationsCommandHandler.lambda);

    const routes: ResourceConfig[] = [
      {
        path: 'trains',
        method: 'POST',
        lambda: trainsCommandHandler.lambda,
        requireJWT: false,
        apiKeyRequired: false,
      },
      {
        path: 'stations',
        method: 'POST',
        lambda: stationsCommandHandler.lambda,
        requireJWT: false,
        apiKeyRequired: false,
      },
    ];
    ApiGatewayHelper.addResources(this, api, routes);

    new cdk.CfnOutput(this, 'ApiUrl', {
      value: api.url,
      description: 'Train Booking API base URL',
    });

    new cdk.CfnOutput(this, 'TrainsTableName', {
      value: trainsTable.tableName,
    });

    new cdk.CfnOutput(this, 'StationsTableName', {
      value: stationsTable.tableName,
    });
  }
}
