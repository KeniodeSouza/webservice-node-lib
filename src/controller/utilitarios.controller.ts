import { Body, Controller, Get, Param, Post, Query, Render, Res, StreamableFile } from '@nestjs/common';
import { Resposta } from './responses/resposta';
import { AmbienteService } from '../business/ambiente.service';
import { ValidacaoUtil } from '../business/validacao.util';
import { ClienteService } from '../business/clientes/cliente.service';
import { ApiExcludeEndpoint, ApiQuery } from '@nestjs/swagger';
import { Delete } from '@nestjs/common';
import { CacheRepository } from '../business/repository/cache.repository';
import { Health } from './requests/health';
import { ConexaoAdapter } from '../business/adapter/conexao.adapter';
import { DataSource, QueryRunner } from 'typeorm';
import { ConfiguradorRepository } from '../business/repository/configurador.repository';
import { ValidacaoException } from '../exceptions/validacao.exception';
import { LogService } from '../business/log.service';
var osu = require('node-os-utils')
const util = require('util');
const exec = util.promisify(require('child_process').exec);

@Controller()
export class UtilitariosController {

  constructor(private logService: LogService,
              private configuradorRepository: ConfiguradorRepository,
              private conexaoAdapter: ConexaoAdapter,
              private ambienteService: AmbienteService,
              private clienteService: ClienteService,
              private cacheRepository: CacheRepository,
              private validacaoUtil: ValidacaoUtil) {}
  
  
  @ApiExcludeEndpoint()
  @Post('/comandos')
  public async execComandos(@Body() body: any): Promise<Resposta> {
    let msg = '';

    if(!body.comandos || body.comandos == ''){
      throw new ValidacaoException('Preencha um comando para ser executado');
    }

    try{
      const {error, stdout, stderr} = await exec(body.comandos);
      if (error) {
        msg = error.message;
      }
      else if (stderr) {
        msg = stderr;
      }
      else {
        msg = stdout;
      }
    }catch(e) {
      msg = ''+JSON.stringify(e);
    }

    const resposta: Resposta = new Resposta('Exec comando '+body.comandos, [msg]);
    return resposta;
  }

  @ApiExcludeEndpoint()
  @Get('/envs')
  public async envs(@Query('clienteUuid') clienteUuid: string): Promise<any> {

    let arrEnvsSistema = {};
    let arrEnvsCliente = {};

    if(this.validacaoUtil.preenchido(clienteUuid)){
        await this.clienteService.configurarPorId(clienteUuid);
        arrEnvsCliente = this.ambienteService.getTodasVariaveis();
    }

    arrEnvsSistema['HOSTTYPE'] = process.env.HOSTTYPE;
    arrEnvsSistema['LANG'] = process.env.LANG;
    arrEnvsSistema['HOSTNAME'] = process.env.HOSTNAME;
    arrEnvsSistema['MACHTYPE'] = process.env.MACHTYPE;
    arrEnvsSistema['INIT_CWD'] = process.env.INIT_CWD;
    arrEnvsSistema['CPU'] = process.env.CPU;
    arrEnvsSistema['NODE_TLS_REJECT_UNAUTHORIZED'] = process?.env?.NODE_TLS_REJECT_UNAUTHORIZED;
    arrEnvsSistema['npm_lifecycle_event'] = process.env.npm_lifecycle_event;
    arrEnvsSistema['npm_lifecycle_script'] = process.env.npm_lifecycle_script;
    arrEnvsSistema['npm_package_version'] = process.env.npm_package_version;
    arrEnvsSistema['npm_config_user_agent'] = process.env.npm_config_user_agent;
    
    arrEnvsSistema['APP_NAME'] = this.ambienteService.get('APP_NAME');
    arrEnvsSistema['APP_AMBIENTE'] = this.ambienteService.get('APP_AMBIENTE');
    arrEnvsSistema['APP_URL'] = this.ambienteService.get('APP_URL');
    arrEnvsSistema['PORTA'] = this.ambienteService.get('PORTA');
    arrEnvsSistema['LOG_LEVEL'] = this.ambienteService.get('LOG_LEVEL');
    arrEnvsSistema['ENTITIES_PATH'] = this.ambienteService.get('ENTITIES_PATH');
    arrEnvsSistema['MIGRATIONS_PATH'] = this.ambienteService.get('MIGRATIONS_PATH');
    arrEnvsSistema['FRONTEND_URL'] = this.ambienteService.get('FRONTEND_URL');
    arrEnvsSistema['SISTEMA'] = this.ambienteService.get('SISTEMA');
    arrEnvsSistema['CLIENTE_SERVICO'] = this.ambienteService.get('CLIENTE_SERVICO');
    arrEnvsSistema['CLIENTE_SERVICO_FRONTEND'] = this.ambienteService.get('CLIENTE_SERVICO_FRONTEND');
    arrEnvsSistema['REDIS_HOST'] = this.ambienteService.get('REDIS_HOST');
    //arrEnvsSistema['REDIS_PASSWORD'] = this.ambienteService.get('REDIS_PASSWORD');
    arrEnvsSistema['REDIS_PORT'] = this.ambienteService.get('REDIS_PORT');
    
    arrEnvsSistema['DB_USERNAME_PBX'] = this.ambienteService.get('DB_USERNAME_PBX');
    arrEnvsSistema['DB_USERNAME_PROXY'] = this.ambienteService.get('DB_USERNAME_PROXY');
    arrEnvsSistema['DB_USERNAME_AUDIO'] = this.ambienteService.get('DB_USERNAME_AUDIO');
    
    arrEnvsSistema['DB_USERNAME'] = this.ambienteService.get('DB_USERNAME');
    arrEnvsSistema['DB_USERNAME_BB'] = this.ambienteService.get('DB_USERNAME_BB');
    arrEnvsSistema['DB_USERNAME_BBTS'] = this.ambienteService.get('DB_USERNAME_BBTS');
    arrEnvsSistema['DB_USERNAME_SGT'] = this.ambienteService.get('DB_USERNAME_SGT');
    //arrEnvsSistema['DB_PASSWORD'] = this.ambienteService.get('DB_PASSWORD');
    //arrEnvsSistema['DB_PASSWORD_BB'] = this.ambienteService.get('DB_PASSWORD_BB');
    //arrEnvsSistema['DB_PASSWORD_BBTS'] = this.ambienteService.get('DB_PASSWORD_BBTS');
    //arrEnvsSistema['DB_PASSWORD_SGT'] = this.ambienteService.get('DB_PASSWORD_SGT');
    arrEnvsSistema['WEBSERVICE_CLIENTE'] = this.ambienteService.get('WEBSERVICE_CLIENTE');
    
    const response = {
        'infra': arrEnvsSistema,
        'cliente': arrEnvsCliente,
    };
    return response;
  }

  @ApiExcludeEndpoint()
  @Get('/infra/spec')
  public async retornarSpecInfra(): Promise<Resposta> {
      const cpu = await osu.cpu;
      const disk = await osu.drive;
      const so = await osu.os;
      const ram = await osu.mem;
     
      const infoCpu = {
        'model': cpu.model(),
        'cores': cpu.count()
      }

      const infoMem = {
        'total' : Math.round(ram.totalMem() / 1024 / 1024 / 1024)+'GB'
      }
           
      const infoDisk = await disk.info();
     
      const infoOS = {
        'platform' : so.platform(),
        'type' : so.type(),
        'arch' : so.arch(),
        'uptime' : so.uptime(),
        'hostname' : so.hostname(),
        'ip' : so.ip()
      }

      const retorno = {
        cpu: {...infoCpu},
        mem: {...infoMem},
        disk: {...infoDisk},
        platform: {...infoOS}
      }

      const resposta: Resposta = new Resposta('Retorno informações de infra deste projeto.', [retorno]);
      return resposta;
  }

  @ApiExcludeEndpoint()
  @Get('/infra/spec/cpu')
  public async retornarSpecInfraCpu(): Promise<Resposta> {
      const cpu = await osu.cpu;
      const proc = await osu.proc;

      const usage = await cpu.usage();
      const free = await cpu.free();
      const average = await cpu.average();

      const totalProcesses = await proc.totalProcesses();
      const zombieProcesses = await proc.zombieProcesses();

      const retorno = {
        'usage': usage,
        'free': free,
        'totalProcesses': totalProcesses,
        'zombieProcesses': zombieProcesses,
        'average': average,
      }

      const resposta: Resposta = new Resposta('Retorno informações de infra deste projeto.', [retorno]);
      return resposta;
  }

  @ApiExcludeEndpoint()
  @Get('/infra/spec/mem')
  public async retornarSpecInfraMem(): Promise<Resposta> {
      const mem = await osu.mem;
      const memInfo = await mem.info();
      const retorno = {
        ...memInfo
      }

      const resposta: Resposta = new Resposta('Retorno informações de infra deste projeto.', [retorno]);
      return resposta;
  }

  @ApiQuery({name: "uuid", type: String, required: false})
  @Delete('/cache')
  public async removerCacheCliente(@Query('uuid') uuid?: string) {
    
    if( this.cacheRepository.contem(uuid) ){
      await this.cacheRepository.limpar(uuid);
    }else {
      await this.cacheRepository.resetar();
    }

    const resposta: Resposta = new Resposta('Cache removido com sucesso.');
    return resposta;
  }

  @ApiExcludeEndpoint()
  @Get('/infra/health')
  public async retornarHealth(): Promise<Resposta> {

      const wsCliente = await this.healthValidacaoServices('ws', true, 'webservice-cliente', process.env.WEBSERVICE_CLIENTE, 'API para regras de multicliente e variaveis de ambiente por cliente');
      const wsAutenticador = await this.healthValidacaoServices('ws', true, 'webservice-autenticador', this.ambienteService.get('WEBSERVICE_AUTENTICADOR'), 'Centralizador de autenticações e regras de acesso');
      const wsTelefoniaCentral = await this.healthValidacaoServices('ws', false, 'webservice-telefonia-centralizado', '', 'API para regras de telefonia centralizado (PABX único)');
      const wsTelefoniaDistribuido = await this.healthValidacaoServices('ws', false, 'webservice-telefonia-distribuido', '', 'API para regras de telefonia distribuído (PABX nas agências) e dados do SGT');
      const wsDependencia = await this.healthValidacaoServices('ws', true, 'webservice-dependencia', this.ambienteService.get('WEBSERVICE_DEPENDENCIA'), 'API de dados sobre dependências e municípios');
      const pabx = await this.healthValidacaoServices('pabx', false, 'pabx-centralizado', '', 'Acesso a API do PABX centralizado (Freeswitch)');

      const bdApp = await this.healthValidacaoBancoDados('bd', true, 'bd-app', 'Banco de dados desta aplicação');
      const bdSgt = await this.healthValidacaoBancoDados('bd', false, 'bd-sgt', 'Banco de dados do SGT');
      const bdPabx = await this.healthValidacaoBancoDados('bd', false, 'bd-pabx', 'Banco de dados do PABX (Freeswitch)');
      
      const redis = await this.healthValidacaoBancoDados('redis', false, 'redis', 'Cacheamento e dados temporários localmente neste projeto');
      
      const resposta: Resposta = new Resposta('Retorno informações de infra deste projeto.', [wsCliente, wsAutenticador, 
                                                                                              wsTelefoniaCentral, wsTelefoniaDistribuido, 
                                                                                              wsDependencia, pabx,
                                                                                              bdApp, bdSgt, bdPabx, redis]);
      return resposta;
  }

  private async healthValidacaoServices(tipo: string, ativo: boolean, servico: string, url: string, descricao: string) {
    const ws = new Health(
      tipo,
      servico,
      descricao,
      ativo
    );

    if(!ativo){
      return ws;
    }

    try{
      const resposta = await this.conexaoAdapter.sendGetTests( url );
      ws.sucesso = true;
      ws.mensagem = resposta?.mensagem ? resposta.mensagem : ''+resposta;
    }catch(e) {
      ws.sucesso = false;
      ws.mensagem = e.response;
    }
    return ws;
  }

  private async healthValidacaoBancoDados(tipo: string, ativo: boolean, servico: string, descricao: string) {
    const ws = new Health(
      tipo,
      servico,
      descricao,
      ativo
    );

    if(!ativo){
      return ws;
    }

    try{
      let queryRunner: DataSource;
      if(servico == 'bd-app'){
        queryRunner = await this.configuradorRepository.connectionApp();
      }
      if(servico == 'bd-sgt'){
        queryRunner = await this.configuradorRepository.connectionApp();
      }
      if(servico == 'bd-pabx'){
        queryRunner = await this.configuradorRepository.connectionApp();
      }

      var result = await queryRunner.createQueryRunner().manager.query("SELECT 'sucesso' as test;");
      ws.sucesso = true;
      ws.mensagem = ''+JSON.stringify(result[0]);
    }catch(e) {
      ws.sucesso = false;
      ws.mensagem = ''+JSON.stringify(e);
    }
    return ws;
  }
}
