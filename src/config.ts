import dotenv from 'dotenv';
import fs from 'fs';
import yaml from 'js-yaml';
import path from 'path';
import os from 'os';

dotenv.config();

// Try to load credentials from ~/.config/eightctl/config.yaml as fallback
function loadEightctlConfig(): Record<string, string> {
  try {
    const configPath = path.join(os.homedir(), '.config', 'eightctl', 'config.yaml');
    const content = fs.readFileSync(configPath, 'utf8');
    return (yaml.load(content) as Record<string, string>) || {};
  } catch {
    return {};
  }
}

const eightctlConfig = loadEightctlConfig();

export const config = {
  api: {
    baseUrl: 'https://client-api.8slp.net/v1',
    appApiUrl: 'https://app-api.8slp.net/v1',
    authUrl: 'https://auth-api.8slp.net/v1/tokens',
  },
  auth: {
    email: process.env.EIGHT_SLEEP_EMAIL || eightctlConfig.email || '',
    password: process.env.EIGHT_SLEEP_PASSWORD || eightctlConfig.password || '',
    clientId: process.env.EIGHT_SLEEP_CLIENT_ID || eightctlConfig.client_id || '0894c7f33bb94800a03f1f4df13a4f38',
    clientSecret: process.env.EIGHT_SLEEP_CLIENT_SECRET || eightctlConfig.client_secret || 'f0954a3ed5763ba3d06834c73731a32f15f168f47d4f164751275def86db0c76',
    userId: process.env.EIGHT_SLEEP_USER_ID || '',
    deviceId: process.env.EIGHT_SLEEP_DEVICE_ID || '',
  },
  server: {
    port: process.env.PORT || 8001,
  },
};
