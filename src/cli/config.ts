import * as fs from 'fs';
import * as path from 'path';
import * as yaml from 'yaml';

export interface AppConfig {
  site: {
    name: string;
    description: string;
    author: string;
    url: string;
  };
  pagination: {
    postsPerPage: number;
    tagsPerPage: number;
  };
  sidebar: {
    tagCount: number;
  };
  random: {
    pageSize: number;
  };
  [key: string]: any;
}

export class ConfigLoader {
  private baseDir: string;
  private environment: string;

  constructor(baseDir: string = process.cwd(), environment?: string) {
    this.baseDir = baseDir;
    this.environment = environment || process.env.CLI_ENV || process.env.NODE_ENV || 'development';
  }

  /**
   * 加載配置，按優先級：
   * 1. 環境變量覆蓋
   * 2. 環境特定配置文件
   * 3. 默認配置文件
   */
  async load(): Promise<AppConfig> {
    const config = this.loadConfigFile('default') as AppConfig;

    // 如果環境不是 default，加載環境特定配置並合併
    if (this.environment !== 'default' && this.environment !== 'development') {
      const envConfig = this.loadConfigFile(this.environment);
      return this.mergeConfigs(config, envConfig) as AppConfig;
    }

    return config;
  }

  /**
   * 從文件加載單個配置
   */
  private loadConfigFile(env: string): Partial<AppConfig> {
    const configPath = path.join(this.baseDir, 'config', `${env}.yml`);

    if (!fs.existsSync(configPath)) {
      console.warn(`Config file not found: ${configPath}`);
      return {};
    }

    const fileContent = fs.readFileSync(configPath, 'utf-8');
    const parsed = yaml.parse(fileContent);

    return parsed || {};
  }

  /**
   * 深度合併配置對象
   */
  private mergeConfigs(base: any, override: Partial<AppConfig>): any {
    const result = { ...base };

    for (const key in override) {
      if (Object.prototype.hasOwnProperty.call(override, key)) {
        if (typeof override[key] === 'object' && override[key] !== null && !Array.isArray(override[key])) {
          result[key] = this.mergeConfigs(result[key] || {}, override[key]);
        } else {
          result[key] = override[key];
        }
      }
    }

    return result;
  }

  /**
   * 驗證配置是否包含所需的必填字段
   */
  validateRequired(config: AppConfig, requiredFields: string[]): boolean {
    for (const field of requiredFields) {
      const keys = field.split('.');
      let value = config;

      for (const key of keys) {
        value = value?.[key];
      }

      if (!value) {
        console.error(`Missing required config field: ${field}`);
        return false;
      }
    }

    return true;
  }

  getEnvironment(): string {
    return this.environment;
  }

  setEnvironment(env: string): void {
    this.environment = env;
  }
}

// 創建全局配置實例
export let globalConfig: AppConfig;
export let configLoader: ConfigLoader;

export async function initializeConfig(baseDir?: string, environment?: string): Promise<AppConfig> {
  configLoader = new ConfigLoader(baseDir, environment);
  globalConfig = await configLoader.load();
  return globalConfig;
}

export function getConfig(): AppConfig {
  if (!globalConfig) {
    throw new Error('Config not initialized. Call initializeConfig() first.');
  }
  return globalConfig;
}
