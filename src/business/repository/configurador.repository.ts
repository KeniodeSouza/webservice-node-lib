import { Injectable } from "@nestjs/common";
import { Repository, DataSource, QueryRunner, SelectQueryBuilder, DeleteResult, InsertResult, UpdateResult } from 'typeorm';
import { DatabaseUtil } from "./database.util";
import { LogService } from "../log.service";
import { AmbienteService } from "../ambiente.service";
import { ConexaoException } from "../../exceptions/conexao.exception";
import { TipoConexaoBancoDados } from "../enums/tipo-conexao-bancodados.enum";
import { AuditoriaAdapter } from "../adapter/auditoria.adapter";
import { Reflector } from "@nestjs/core";
import { AUDITORIA_KEY } from "../annotations/auditoria.annotation";

@Injectable()
export class ConfiguradorRepository {
    /**
    private static dataSourceApp: DataSource | null = null;
    private static dataSourceSgt: DataSource | null = null;
    private static dataSourcePbx: DataSource | null = null;
    */

    constructor(private ambienteService: AmbienteService,
        private reflector: Reflector,
        private logService: LogService,
        private auditoriaAdapter: AuditoriaAdapter) {}

    /**
    private async verificarInicializacaoERetornar(dataSource: DataSource, tipo: string): Promise<DataSource> {
        try {
            if (tipo === 'app') {
                if (!ConfiguradorRepository.dataSourceApp || !ConfiguradorRepository.dataSourceApp.isInitialized) {
                    this.logService.debug(`ConfiguradorRepository: iniciando dataSourceApp conexao app db host ${(dataSource.options as any).host} e database ${dataSource.options.database}`);
                    ConfiguradorRepository.dataSourceApp = await dataSource.initialize();
                    this.logService.debug('ConfiguradorRepository: conectado, armazenando dataSourceApp no cache');
                }
                return ConfiguradorRepository.dataSourceApp;
            } else if (tipo === 'sgt') {
                if (!ConfiguradorRepository.dataSourceSgt || !ConfiguradorRepository.dataSourceSgt.isInitialized) {
                    this.logService.debug(`ConfiguradorRepository: iniciando dataSourceSgt conexao app db host ${(dataSource.options as any).host} e database ${dataSource.options.database}`);
                    ConfiguradorRepository.dataSourceSgt = await dataSource.initialize();
                    this.logService.debug('ConfiguradorRepository: conectado, armazenando dataSourceSgt no cache');
                }
                return ConfiguradorRepository.dataSourceSgt;
            } else if (tipo === 'pbx') {
                if (!ConfiguradorRepository.dataSourcePbx || !ConfiguradorRepository.dataSourcePbx.isInitialized) {
                    this.logService.debug(`ConfiguradorRepository: iniciando dataSourcePbx conexao app db host ${(dataSource.options as any).host} e database ${dataSource.options.database}`);
                    ConfiguradorRepository.dataSourcePbx = await dataSource.initialize();
                    this.logService.debug('ConfiguradorRepository: conectado, armazenando dataSourcePbx no cache');
                }
                return ConfiguradorRepository.dataSourcePbx;
            } else {
                this.logService.error(`ConfiguradorRepository: nenhuma conexao de banco de dados reconhecido com o tipo ${tipo}`);
                throw new Error(`Tipo de conexão desconhecido: ${tipo}`);
            }
        } catch (error) {
            this.logService.error(`Erro ao inicializar a conexão do tipo ${tipo}: ${error.message}`);
            throw error;
        }
    }

    public async connectionApp(): Promise<DataSource> {
        if (ConfiguradorRepository.dataSourceApp && ConfiguradorRepository.dataSourceApp.isInitialized) {
            this.logService.debug('connectionApp retornando dataSourceApp ja iniciado');
            return ConfiguradorRepository.dataSourceApp;
        }

        this.logService.verbose('connectionApp criando novo dataSourceApp');
        const dataSource = new DataSource({
            ...DatabaseUtil.getConnectionApp(this.ambienteService)
        });

        this.logService.debug('connectionApp iniciando o novo dataSourceApp');
        return await this.verificarInicializacaoERetornar(dataSource, 'app');
    }

    public async connectionSgt(): Promise<DataSource> {
        if (ConfiguradorRepository.dataSourceSgt && ConfiguradorRepository.dataSourceSgt.isInitialized) {
            this.logService.debug('connectionSgt retornando dataSourceSgt ja iniciado');
            return ConfiguradorRepository.dataSourceSgt;
        }

        this.logService.verbose('connectionSgt criando novo dataSourceSgt');
        const dataSource = new DataSource({
            ...DatabaseUtil.getConnectionSgt(this.ambienteService)
        });

        this.logService.debug('connectionSgt iniciando o novo dataSourceSgt');
        return await this.verificarInicializacaoERetornar(dataSource, 'sgt');
    }

    public async connectionPbx(): Promise<DataSource> {
        if (ConfiguradorRepository.dataSourcePbx && ConfiguradorRepository.dataSourcePbx.isInitialized) {
            this.logService.debug('connectionPbx retornando dataSourcePbx ja iniciado');
            return ConfiguradorRepository.dataSourcePbx;
        }

        this.logService.verbose('connectionPbx criando novo dataSourcePbx');
        const dataSource = new DataSource({
            ...DatabaseUtil.getConnectionPbx(this.ambienteService)
        });

        this.logService.debug('connectionPbx iniciando o novo dataSourcePbx');
        return await this.verificarInicializacaoERetornar(dataSource, 'pbx');
    }
    */

    public async connectionApp(): Promise<DataSource> {
        this.logService.debug('connectionApp criando novo dataSourceApp');
        const arrayConfig = DatabaseUtil.getConnectionApp(this.ambienteService);
        const dataSource = new DataSource({...arrayConfig});

        this.logService.debug('connectionApp iniciando o novo dataSourceApp');
        DatabaseUtil.logConnectionConfig(arrayConfig, this.logService);
        return await dataSource.initialize();
    }

    public async connectionSgt(): Promise<DataSource> {
        this.logService.debug('connectionSgt criando novo dataSourceSgt');
        const arrayConfig = DatabaseUtil.getConnectionSgt(this.ambienteService);
        const dataSource = new DataSource({...arrayConfig});

        this.logService.debug('connectionSgt iniciando o novo dataSourceSgt');
        DatabaseUtil.logConnectionConfig(arrayConfig, this.logService);
        return await dataSource.initialize();
    }

    public async connectionPbx(): Promise<DataSource> {
        this.logService.debug('connectionPbx criando novo dataSourcePbx');
        const arrayConfig = DatabaseUtil.getConnectionPbx(this.ambienteService);
        const dataSource = new DataSource({...arrayConfig});

        this.logService.debug('connectionPbx iniciando o novo dataSourcePbx');
        DatabaseUtil.logConnectionConfig(arrayConfig, this.logService);
        return await dataSource.initialize();
    }

    public async connectionProxy(): Promise<DataSource> {
        this.logService.debug('connectionProxy criando novo dataSourceProxy');
        const arrayConfig = DatabaseUtil.getConnectionProxy(this.ambienteService);
        const dataSource = new DataSource({...arrayConfig});

        this.logService.debug('connectionProxy iniciando o novo dataSourceProxy');
        DatabaseUtil.logConnectionConfig(arrayConfig, this.logService);
        return await dataSource.initialize();
    }

    public async connectionAudioBidirecional(): Promise<DataSource> {
        this.logService.debug('connectionAudioBidirecional criando novo dataSourceAudioBidirecional');
        const arrayConfig = DatabaseUtil.getConnectionAudioBidirecional(this.ambienteService);
        const dataSource = new DataSource({...arrayConfig});

        this.logService.debug('connectionAudioBidirecional iniciando o novo dataSourceAudioBidirecional');
        DatabaseUtil.logConnectionConfig(arrayConfig, this.logService);
        return await dataSource.initialize();
    }

    public async connectionAuditoria(): Promise<DataSource> {
        this.logService.debug('connectionAuditoria criando novo dataSourceAuditoria');
        const arrayConfig = DatabaseUtil.getConnectionAuditoria(this.ambienteService);
        const dataSource = new DataSource({...arrayConfig});

        this.logService.debug('connectionAuditoria iniciando o novo dataSourceAuditoria');
        DatabaseUtil.logConnectionConfig(arrayConfig, this.logService);
        return await dataSource.initialize();
    }

    public async fecharConnection(conn: DataSource) {
        if(conn != null && conn.isInitialized){
            this.logService.debug('fechando conexao com banco de dados '+(conn.options as any).host+' - '+conn.options.database);
            await conn.destroy();
        }
    }

    private async getConnection(prefixo: TipoConexaoBancoDados = null) {
        if(prefixo == null || prefixo == TipoConexaoBancoDados.APP) {
            return this.connectionApp();
        }
        else if(prefixo == TipoConexaoBancoDados.AUDIO_BIDIRECIONAL) {
            return this.connectionAudioBidirecional();
        }
        else if(prefixo == TipoConexaoBancoDados.AUDITORIA) {
            return this.connectionAuditoria()
        }
        else if(prefixo == TipoConexaoBancoDados.PBX) {
            return this.connectionPbx()
        }
        else if(prefixo == TipoConexaoBancoDados.PROXY) {
            return this.connectionProxy();
        }
        else if(prefixo == TipoConexaoBancoDados.SGT) {
            return this.connectionSgt();
        }else {
            throw new ConexaoException('Tipo de conexao de banco nao encontrado: '+prefixo);
        }
    }

    public async remove(clazz: any, obj: any, prefixo: TipoConexaoBancoDados = TipoConexaoBancoDados.APP): Promise<DeleteResult> {
        const conn: DataSource = await this.getConnection(prefixo);
        const dados = await conn.getRepository(clazz).delete(obj);
        this.fecharConnection(conn);
        this.auditarDelete(obj);
        return dados;
    }

    public async saveOrUpdate(clazz: any, obj: any, prefixo: TipoConexaoBancoDados = TipoConexaoBancoDados.APP): Promise<any> {
        const conn: DataSource = await this.getConnection(prefixo);
        const dados = await conn.getRepository(clazz).save(obj);
        this.fecharConnection(conn);
        
        if ('id' in obj && obj.id !== null && obj.id !== undefined) {
            const old: any = await this.findOneBy( clazz, {'id' : obj.id}, prefixo );
            this.auditarUpdate(old, obj);
        }else {
            this.auditarInsert(obj);
        }

        return dados;
    }
    
    public async create(clazz: any, example: any, prefixo: TipoConexaoBancoDados = TipoConexaoBancoDados.APP): Promise<any> {
        const conn: DataSource = await this.getConnection(prefixo);
        const repo: Repository<any> = await conn.getRepository(clazz);

        let novo = repo.create(example);
        novo = await repo.save(novo);
        
        this.fecharConnection(conn);
        this.auditarInsert(example);

        return {
            efetuado: true,
            dados: novo
        };
    }
    
    public async insert(clazz: any, example: any, prefixo: TipoConexaoBancoDados = TipoConexaoBancoDados.APP): Promise<any> {
        const conn: DataSource = await this.getConnection(prefixo);
        const repo: Repository<any> = await conn.getRepository(clazz);
        const queryBuilder = repo.createQueryBuilder()

        const persistencia: InsertResult = await queryBuilder
            .insert()
            .into(clazz)
            .values(example)
            .returning('*')
            .execute();

        const dados = persistencia.generatedMaps[0];
        
        this.fecharConnection(conn);
        this.auditarInsert(example);

        return {
            efetuado: true,
            dados: persistencia.generatedMaps[0]
        };
    }

    public async update(clazz: any, example: any, criterio: any, prefixo: TipoConexaoBancoDados = TipoConexaoBancoDados.APP): Promise<any> {
        const conn: DataSource = await this.getConnection(prefixo);
        const repo: Repository<any> = await conn.getRepository(clazz);

        const persistencia: UpdateResult = await repo.update(
            criterio,
            example
        );
        
        this.fecharConnection(conn);

        if ('id' in criterio && criterio.id !== null && criterio.id !== undefined) {
            const old: any = await this.findOneBy( clazz, {'id' : criterio.id}, prefixo );
            this.auditarUpdate(old, example);
        }

        return {
            efetuado: persistencia.affected,
            dados: persistencia.generatedMaps[0]
        };
    }

    public async delete(clazz: any, criterio: any, prefixo: TipoConexaoBancoDados = TipoConexaoBancoDados.APP): Promise<any> {
        const conn: DataSource = await this.getConnection(prefixo);
        const repo: Repository<any> = await conn.getRepository(clazz);

        const persistencia: DeleteResult = await repo.delete(criterio);
        
        this.fecharConnection(conn);
        this.auditarDelete(criterio);

        return {
            efetuado: persistencia.affected,
            dados: null
        };
    }

    public async find(clazz: any, search: any = null, prefixo: TipoConexaoBancoDados = null): Promise<any[]> {
        const conn: DataSource = await this.getConnection(prefixo);
        let dados = null;
        if(search!=null){
            dados = await conn.getRepository(clazz).find(search);
        }else {
            dados = await conn.getRepository(clazz).find();
        }
        this.fecharConnection(conn);
        return dados;
    }

    public async findBy(clazz: any, search: any, prefixo: TipoConexaoBancoDados = null): Promise<any[]> {
        const conn: DataSource = await this.getConnection(prefixo);
        const dados = await conn.getRepository(clazz).findBy(search);
        this.fecharConnection(conn);
        return dados;
    }

    public async findOne(clazz: any, search: any, prefixo: TipoConexaoBancoDados = null): Promise<any> {
        const conn: DataSource = await this.getConnection(prefixo);
        const dados = await conn.getRepository(clazz).findOne(search);
        this.fecharConnection(conn);
        return dados;
    }

    public async findOneBy(clazz: any, search: any, prefixo: TipoConexaoBancoDados = null): Promise<any> {
        const conn: DataSource = await this.getConnection(prefixo);
        const dados = await conn.getRepository(clazz).findOneBy(search);
        this.fecharConnection(conn);
        return dados;
    }

    public async findAndCount(clazz: any, search: any, prefixo: TipoConexaoBancoDados = null): Promise<[any[], number]> {
        const conn: DataSource = await this.getConnection(prefixo);
        const dados: [any[], number] = await conn.getRepository(clazz).findAndCount(search)
        this.fecharConnection(conn);
        return dados;
    }

    public async queryGetOne(conn: DataSource, query: SelectQueryBuilder<any>): Promise<any> {
        const dados = await query.getOne();
        this.fecharConnection(conn);
        return dados;
    }

    public async queryManyAndCount(conn: DataSource, query: SelectQueryBuilder<any>): Promise<[any[], number]> {
        const dados: [any[], number] = await query.getManyAndCount();
        this.fecharConnection(conn);
        return dados;
    }

    public async queryRawMany(conn: DataSource, query: SelectQueryBuilder<any>): Promise<any[]> {
        const dados: any[] = await query.getRawMany();
        this.fecharConnection(conn);
        return dados;
    }

    public async queryMany(conn, query: SelectQueryBuilder<any>): Promise<any[]> {
        const dados: any[] = await query.getMany();
        this.fecharConnection(conn);
        return dados;
    }
    
    private async auditarInsert(obj: any) {
        if (this.reflector.get<boolean>(AUDITORIA_KEY, obj.constructor)) {
            await this.auditoriaAdapter.logAuditEntidade(
                obj.constructor.name,
                'INSERT',
                null,
                obj
            );
        }
    }
    
    private async auditarUpdate(objAnterior: any, objNovo: any) {
        if (this.reflector.get<boolean>(AUDITORIA_KEY, objNovo.constructor)) {
            await this.auditoriaAdapter.logAuditEntidade(
                objNovo.constructor.name,
                'UPDATE',
                objAnterior,
                objNovo
            );
        }
    }
    
    private async auditarDelete(obj: any) {
        if (this.reflector.get<boolean>(AUDITORIA_KEY, obj.constructor)) {
            await this.auditoriaAdapter.logAuditEntidade(
                obj.constructor.name,
                'DELETE',
                obj,
                null
            );
        }
    }

}