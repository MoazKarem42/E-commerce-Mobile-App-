export type AppEnvironment = 'development' | 'staging' | 'production';

export interface AppEnvConfig {
  apiBaseUrl: string;
  apiTimeoutMs: number;
  appEnv: AppEnvironment;
  enableDevApiMock: boolean;
}
