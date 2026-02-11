#!/usr/bin/env node
import * as cdk from 'aws-cdk-lib';
import { AgoraDevStack } from '../lib/agora-dev-stack';

const app = new cdk.App();

// Development environment stack for Agora platform
new AgoraDevStack(app, 'AgoraDevStack', {
  env: { 
    account: '887284356706', 
    region: 'us-east-1' 
  },
  stackName: 'agora-dev-main',
  description: 'Agora AI-Powered Deals & Negotiation Platform - Development Environment',
  tags: {
    Environment: 'development',
    Project: 'Agora',
    Owner: 'discountapplicationhub',
    CostCenter: 'agora-dev'
  }
});