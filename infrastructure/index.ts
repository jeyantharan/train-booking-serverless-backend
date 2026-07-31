#!/usr/bin/env node
import 'source-map-support/register';
import { App, Tags } from 'aws-cdk-lib';
import * as dotenv from 'dotenv';
import { CDKStack } from './cdk-stack';
import { EnvConfig } from './common/interfaces';

dotenv.config();

const app = new App();

const envName: string = app.node.tryGetContext('env') ?? 'DEV';
const namespaceRaw: string | undefined = app.node.tryGetContext('namespace');
const namespace: string = namespaceRaw ? `-${namespaceRaw}` : '';
const envConfigs: EnvConfig = app.node.tryGetContext(envName) ?? {};

const stackNamePrefix =
  process.env.CDK_STACK_NAME_PREFIX ?? envConfigs.CDK_STACK_NAME_PREFIX ?? 'trainbooking';
const stackName = `${stackNamePrefix}-backend-${envName}${namespace}`;

const account =
  process.env.CDK_AWS_ACCOUNT_ID ??
  process.env.CDK_DEFAULT_ACCOUNT ??
  envConfigs.CDK_ACCOUNT;
const region =
  process.env.CDK_AWS_REGION ??
  process.env.CDK_DEFAULT_REGION ??
  envConfigs.CDK_REGION ??
  'us-east-1';

const stack = new CDKStack(app, stackName, {
  env: { account, region },
  envName,
  namespace,
  envConfigs,
  description: `Train Booking backend (${envName}${namespace})`,
});

Tags.of(stack).add('Environment', envName);
Tags.of(stack).add('Project', 'TrainBooking');
Tags.of(stack).add('ManagedBy', 'CDK');
Tags.of(stack).add('Name', stackName);
