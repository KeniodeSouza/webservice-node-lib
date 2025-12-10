import { AmbienteService } from "../ambiente.service";
require('dotenv').config();
import * as path from 'path';
import { LogService } from "../log.service";

/**
 * Esta classe deve contar funcoes estaticas para reconhecer os ambientes corretamente
 */
export class DatabaseUtil {

    /**
     * Relaciona o nivel de log da aplicacao com o arrays de logs do typeorm.
     */
    private static getLogLevels(): ("query" | "log" | "error" | "schema" | "warn" | "info" )[] {
        const logLevel = process.env.LOG_LEVEL || "warn";

        const levelMap: { [key: string]: ("query" | "error" | "schema" | "warn" | "info" | "log")[] } = {
            "debug": ["query", "log", "error", "schema", "warn", "info"],
            "verbose": ["log", "error", "schema", "warn", "info"],
            "info": ["error", "schema", "warn", "info"],
            "warn": ["error", "warn"],
            "error": ["error"],
            "fatal": ["error"]
        };
    
        return levelMap[logLevel] || [];
    }

    public static getConnectionApp(ambienteService: AmbienteService): any {
        const config = DatabaseUtil.createConnectionConfig(ambienteService, '');
        
        const entitiesPath = path.resolve(__dirname + '/../../../../../../../' + process.env.ENTITIES_PATH);
        const migrationPath = path.resolve(__dirname + '/../../../../../../../' + process.env.MIGRATIONS_PATH);
    
        return {
            ...config,
            entities: [entitiesPath],
            migrations: [migrationPath],
            migrationsTableName: "migrations",
        };
    }

    public static getConnectionSgt(ambienteService: AmbienteService): any {
        return DatabaseUtil.createConnectionConfig(ambienteService, '_SGT');
    }

    public static getConnectionPbx(ambienteService: AmbienteService): any {
        return DatabaseUtil.createConnectionConfig(ambienteService, '_PBX');
    }

    public static getConnectionProxy(ambienteService: AmbienteService): any {
        return DatabaseUtil.createConnectionConfig(ambienteService, '_PROXY');
    }

    public static getConnectionAudioBidirecional(ambienteService: AmbienteService): any {
        return DatabaseUtil.createConnectionConfig(ambienteService, '_AUDIO');
    }

    public static getConnectionAuditoria(ambienteService: AmbienteService): any {
        return DatabaseUtil.createConnectionConfig(ambienteService, '_AUDIT');
    }

    private static createConnectionConfig(ambienteService: AmbienteService, prefix: string = ''): any {

        const subscribesPath = path.resolve(__dirname+'/subscribers/*.subscriber{.ts,.js}');

        let dado: any = {
            type: ambienteService.get(`DB_CONNECTION${prefix}`, 'postgres'),
            host: ambienteService.get(`DB_HOST${prefix}`),
            port: parseInt(ambienteService.get(`DB_PORT${prefix}`, '5432')),
            schema: ambienteService.get(`DB_SCHEMA${prefix}`, 'public'),
            database: ambienteService.get(`DB_DATABASE${prefix}`),
            username: ambienteService.get(`DB_USERNAME${prefix}`),
            password: ambienteService.get(`DB_PASSWORD${prefix}`),
            logging: DatabaseUtil.getLogLevels(),
            synchronize: false,
            migrationsRun: false,
            dropSchema: false,
            autoLoadEntities: false,
            keepConnectionAlive: false,
            manualInitialization: true,
            extra: {
                max: 30, // Número máximo de conexões no pool
                idleTimeoutMillis: 60000, // Tempo de espera antes de fechar uma conexão ociosa (1 minuto)
                //statement_timeout: 1200000 // Tempo total de uma execucao antes de ser forçadamente interrompido (20 minutos)
            },
        };

        if (ambienteService.get(`DB_SSL${prefix}`) != null && ambienteService.get(`DB_SSL${prefix}`) != 'none' && ambienteService.get(`DB_SSL${prefix}`) != `__DB_SSL${prefix}__`) {
            dado.ssl = ambienteService.get(`DB_SSL${prefix}`);
        }
        
        return dado;
    }

    public static logConnectionConfig(config: any, logService: LogService): void {
        if (!config) {
            logService.debug('array ConnectionConfig esta undefined');
            return;
        }
        const { password, ...configWithoutPassword } = config;
        logService.debug('array config db', configWithoutPassword); //sem a senha
    }
    
}