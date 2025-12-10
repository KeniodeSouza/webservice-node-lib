import { Body, Controller, Delete, Get, Param, Post, Query, Req, Res } from '@nestjs/common';
import { Resposta } from './responses/resposta';
import { ConfiguradorRepository } from '../business/repository/configurador.repository';
import { DataSource, Migration } from 'typeorm';
import { ApiHeader, ApiOperation } from '@nestjs/swagger';
import { ClienteService } from '../business/clientes/cliente.service';
import { FastifyRequest } from 'fastify';
import { ControllerUtil } from './controller.util';
import { LogService } from '../business/log.service';
import { ValidacaoException } from '../exceptions/validacao.exception';

@Controller('migrations')
export class MigrationsController {

    constructor(private configuradorRepository: ConfiguradorRepository,
                private clienteService: ClienteService, private controllerUtil: ControllerUtil,
                private logService: LogService) {}

    @ApiHeader({name: 'x-cliente-uuid', required: false, description: 'id cliente pode ser opcional no caso do proprio ws-cliente. Aos demais, é necessário informar qual o uuid cliente retornará a conexão de banco de dados.'})
    @Post()
    public async up(@Req() request: FastifyRequest): Promise<Resposta> {
        const uuid = this.controllerUtil.getHeaderClienteUuid(request);
        await this.clienteService.configurarPorId(uuid);
        this.logService.info('iniciando execucao das migrations');

        const conexao: DataSource = await this.configuradorRepository.connectionApp();
        const possuiPendencias: boolean = await conexao.showMigrations();

        this.logService.info('possui migrations a serem executadas: '+(possuiPendencias ? 'sim' : 'não'));

        const migrations: Migration[] = await conexao.runMigrations({
            transaction: 'all',
        });

        await this.configuradorRepository.fecharConnection(conexao);
        this.logService.info('total de '+ migrations.length +' migrations executadas');
        
        const resposta: Resposta = new Resposta('Migrations executadas com sucesso (up).', migrations);
        return resposta;
    }

    @ApiHeader({name: 'x-cliente-uuid', required: false, description: 'id cliente pode ser opcional no caso do proprio ws-cliente. Aos demais, é necessário informar qual o uuid cliente retornará a conexão de banco de dados.'})
    @ApiOperation({ summary: 'CUIDADO! A BASE SERÁ DELETADA' })
    @Delete()
    public async down(@Req() request: FastifyRequest, @Query('confirmacao') confirmacao: boolean): Promise<Resposta> {
        if(!confirmacao) {
            throw new ValidacaoException('Para deletar necessario informar no parametro query "confirmacao" o valor true');
        }

        const uuid = this.controllerUtil.getHeaderClienteUuid(request);
        await this.clienteService.configurarPorId(uuid);
        this.logService.info('iniciando execucao das migrations');

        const conexao: DataSource = await this.configuradorRepository.connectionApp();
        const queryRunner = conexao.createQueryRunner();
        const appliedMigrations = await queryRunner.query(`SELECT name FROM "migrations"`);

        console.log(`Total de migrations aplicadas: ${appliedMigrations.length}`);

        for (let i = 0; i < appliedMigrations.length; i++) {
            await conexao.undoLastMigration();
            console.log(`↩️ Migration ${i + 1} revertida.`);
        }

        await this.configuradorRepository.fecharConnection(conexao);
        this.logService.info('total de '+ appliedMigrations.length +' migrations revertidas');
        
        const resposta: Resposta = new Resposta('Migrations revertidas com sucesso (down).', appliedMigrations);
        return resposta;
    }
}
