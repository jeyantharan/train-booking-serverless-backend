import * as apigateway from 'aws-cdk-lib/aws-apigateway';
import { Construct } from 'constructs';
import { ResourceConfig } from './interfaces';

/**
 * Helper to register API Gateway routes from domain stacks (Jabburr-style).
 * Uses Construct scope (not NestedStack).
 */
export class ApiGatewayHelper {
  static addResourceWithLambda(
    scope: Construct,
    api: apigateway.IRestApi,
    config: ResourceConfig,
    jwtAuthorizer?: apigateway.IAuthorizer,
  ): void {
    const pathParts = config.path.split('/');
    let currentResource = api.root;

    pathParts.forEach((part) => {
      if (!part) return;

      let resource = currentResource.getResource(part);
      if (!resource) {
        resource = new apigateway.Resource(
          scope,
          `Resource-${part}-${config.path.replace(/\//g, '-')}`,
          {
            parent: currentResource,
            pathPart: part,
          },
        );
      }
      currentResource = resource;
    });

    const integration = new apigateway.LambdaIntegration(config.lambda);
    const authorizer =
      config.authorizer || (config.requireJWT ? jwtAuthorizer : undefined);

    const pathParamKeys = pathParts
      .filter((part) => part.startsWith('{') && part.endsWith('}'))
      .map((part) => part.slice(1, -1));

    const requestParameters: { [key: string]: boolean } = {
      ...(config.requestParameters ?? {}),
    };
    pathParamKeys.forEach((key) => {
      requestParameters[`method.request.path.${key}`] = true;
    });

    const methodOptions: apigateway.MethodOptions = {
      apiKeyRequired: config.requireJWT ? false : !!config.apiKeyRequired,
      requestParameters:
        Object.keys(requestParameters).length > 0
          ? requestParameters
          : undefined,
      authorizer,
    };

    new apigateway.Method(
      scope,
      `Method-${config.method}-${config.path.replace(/\//g, '-')}`,
      {
        resource: currentResource,
        httpMethod: config.method,
        integration,
        options: methodOptions,
      },
    );
  }

  static addResources(
    scope: Construct,
    api: apigateway.IRestApi,
    resources: ResourceConfig[],
    jwtAuthorizer?: apigateway.IAuthorizer,
  ): void {
    resources.forEach((config) => {
      this.addResourceWithLambda(scope, api, config, jwtAuthorizer);
    });
  }
}
