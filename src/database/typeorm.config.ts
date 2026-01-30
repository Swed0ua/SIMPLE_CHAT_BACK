import { ConfigService } from '@nestjs/config';
import { DataSource, DataSourceOptions } from 'typeorm';

export const databaseConfigBuilder = (cnf: {
  port: number;
  host: string;
  username: string;
  password: string;
  database: string;
}): DataSourceOptions => {
  return {
    type: 'postgres',
    host: cnf.host,
    port: cnf.port,
    username: cnf.username,
    password: cnf.password,
    database: cnf.database,
    synchronize: false,
    logging: false,
    entities: [__dirname + '/../**/*.entity{.ts,.js}'],
    migrations: [__dirname + '/migrations/*{.ts,.js}'],
    migrationsTableName: 'migrations',
  };
};

export const typeORMConfig = (config: ConfigService): DataSourceOptions => {
  return databaseConfigBuilder({
    port: Number(config.getOrThrow<string>('POSTGRES_PORT')),
    host: config.getOrThrow<string>('POSTGRES_HOST'),
    username: config.getOrThrow<string>('POSTGRES_USER'),
    password: config.getOrThrow<string>('POSTGRES_PASSWORD'),
    database: config.getOrThrow<string>('POSTGRES_DATABASE'),
  });
};

export const AppDataSource = new DataSource(
  databaseConfigBuilder({
    host: process.env.POSTGRES_HOST ?? 'localhost',
    port: Number(process.env.POSTGRES_PORT ?? '5432'),
    username: process.env.POSTGRES_USER ?? 'postgres',
    password: process.env.POSTGRES_PASSWORD ?? 'postgres',
    database: process.env.POSTGRES_DATABASE ?? 'messenger',
  }),
);
