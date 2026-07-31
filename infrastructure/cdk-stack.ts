import * as cdk from 'aws-cdk-lib';
import * as apigateway from 'aws-cdk-lib/aws-apigateway';
import * as dynamodb from 'aws-cdk-lib/aws-dynamodb';
import { Construct } from 'constructs';
import { CDKStackProps } from './common/interfaces';
import { TrainsStack } from './stacks/trains-stack';

export interface TrainBookingStackProps extends cdk.StackProps, CDKStackProps {}

export class CDKStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props: TrainBookingStackProps) {
    super(scope, id, props);

    const environment = `${props.envName}${props.namespace}`;
    const namePrefix = `train-booking-${environment}`.toLowerCase();
    const logLevel = props.envConfigs.LOG_LEVEL ?? 'INFO';

    // Shared DynamoDB table
    const trainsTable = new dynamodb.Table(this, 'TrainsTable', {
      tableName: `${namePrefix}-trains`,
      partitionKey: { name: 'PK', type: dynamodb.AttributeType.STRING },
      sortKey: { name: 'SK', type: dynamodb.AttributeType.STRING },
      billingMode: dynamodb.BillingMode.PAY_PER_REQUEST,
      removalPolicy: cdk.RemovalPolicy.DESTROY,
    });

    // Shared API Gateway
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

    const sharedProps = {
      environment,
      envName: props.envName,
      namespace: props.namespace,
      logLevel,
      namePrefix,
      api,
      trainsTable,
    };

    // Domain modules (Jabburr-style — Construct, not NestedStack)
    new TrainsStack(this, 'TrainsStack', sharedProps);

    new cdk.CfnOutput(this, 'ApiUrl', {
      value: api.url,
      description: 'Train Booking API base URL',
    });

    new cdk.CfnOutput(this, 'TrainsTableName', {
      value: trainsTable.tableName,
    });
  }
}
