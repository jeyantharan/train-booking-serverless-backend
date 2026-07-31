import { Duration } from 'aws-cdk-lib';
import { IFunction, Runtime, Tracing } from 'aws-cdk-lib/aws-lambda';
import { NodejsFunction } from 'aws-cdk-lib/aws-lambda-nodejs';
import { Construct } from 'constructs';
import { join } from 'path';

export interface LambdaProps {
  functionName: string;
  /**
   * Path to handler file relative to project root,
   * e.g. `src/functions/trains/create/handler.ts`
   */
  path: string;
  handler?: string;
  environment?: { [key: string]: string };
  memorySize?: number;
  timeout?: Duration;
}

export class Lambda extends Construct {
  public readonly lambda: IFunction;

  constructor(scope: Construct, id: string, props: LambdaProps) {
    super(scope, id);
    this.lambda = new NodejsFunction(this, id, {
      functionName: props.functionName,
      entry: join(__dirname, '../..', props.path),
      handler: props.handler ?? 'handler',
      runtime: Runtime.NODEJS_20_X,
      timeout: props.timeout ?? Duration.seconds(15),
      memorySize: props.memorySize ?? 256,
      tracing: Tracing.ACTIVE,
      environment: props.environment,
      bundling: {
        minify: true,
        sourceMap: true,
        target: 'node20',
        externalModules: ['@aws-sdk/*'],
      },
    });
  }
}
