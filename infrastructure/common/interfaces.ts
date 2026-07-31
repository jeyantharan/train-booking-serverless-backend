import * as cdk from 'aws-cdk-lib';
import * as apigateway from 'aws-cdk-lib/aws-apigateway';

export interface EnvConfig {
  CDK_ACCOUNT?: string;
  CDK_REGION?: string;
  CDK_STACK_NAME_PREFIX?: string;
  LOG_LEVEL?: 'DEBUG' | 'INFO' | 'WARN' | 'ERROR';
}

export interface CDKStackProps {
  envName: string;
  namespace: string;
  envConfigs: EnvConfig;
}

/**
 * Resource configuration for API Gateway routes
 */
export interface ResourceConfig {
  path: string;
  method: string;
  lambda: cdk.aws_lambda.IFunction;
  apiKeyRequired?: boolean;
  requireJWT?: boolean;
  requestParameters?: { [key: string]: boolean };
  authorizer?: apigateway.IAuthorizer;
}
