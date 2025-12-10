import { Injectable, Scope } from "@nestjs/common";
import { ClientesAdapter } from "../adapter/clientes/clientes.adapter";
import { ValidacaoUtil } from "../validacao.util";
import { AmbientePorClienteRequest } from "./ambiente-request";
import { AmbienteService } from "../ambiente.service";
import { CacheRepository } from "../repository/cache.repository";
import { LogService } from "../log.service";
import { ValidacaoException } from "../../exceptions/validacao.exception";
require('dotenv').config();

@Injectable({ scope: Scope.REQUEST })
export class ClienteService {

    constructor(private clientesAdapter: ClientesAdapter,
                private ambiente: AmbienteService,
                private cacheRepository: CacheRepository,
                private ambientePorClienteRequest: AmbientePorClienteRequest,
                private validacaoUtil: ValidacaoUtil,
                private logService: LogService) {}

    public servicoByPass() {
        const servico = process.env.CLIENTE_SERVICO;
        return servico && servico === 'WEBSERVICE_CLIENTE';
    }

    public async configurarPorId(clienteUuid: string) {
        if( this.servicoByPass() ) {
            return {
                uuid: clienteUuid,
                status: 'ok',
                tipo: 'uuid bypass'
            }
        }

        if(this.validacaoUtil.vazioNulo(clienteUuid)) {
            throw new ValidacaoException('ClienteService: cliente UUID obrigatorio para configurarPorId');
        }

        const ambientes:any[] = await this.retornarAmbienteDesteProjetoPorId(clienteUuid);
        this.ambientePorClienteRequest.variaveis = ambientes;
        //this.logService.debug('ClienteService: variaveis do uuid "'+clienteUuid+'"', this.ambientePorClienteRequest.variaveis);
        return {
            uuid: clienteUuid,
            status: 'ok',
            tipo: 'uuid'
        }
    }

    public async configurarPorUrl(url: string) {
        if( this.servicoByPass() ) {
            return {
                url: url,
                status: 'ok',
                tipo: 'url bypass'
            }
        }
        
        if(this.validacaoUtil.vazioNulo(url)) {
            throw new ValidacaoException('ClienteService: cliente url obrigatorio para configurarPorUrl');
        }

        url = this.converterUrl(url);
        const ambientes:any[] = await this.retornarAmbienteDesteProjetoPorDominio(url);
        this.ambientePorClienteRequest.variaveis = ambientes;
        //this.logService.debug('ClienteService: variaveis do host "'+url+'"', this.ambientePorClienteRequest.variaveis);
        return {
            url: url,
            status: 'ok',
            tipo: 'url'
        }
    }

    public async autoConfigure(clienteUuid: string = null) {
        if( this.servicoByPass() ) {
            return {
                uuid: clienteUuid,
                status: 'ok',
                tipo: 'auto bypass'
            }
        }

        if( this.validacaoUtil.preenchido(clienteUuid) ) {
            return await this.configurarPorId( clienteUuid );
        }else{
            const envAppUrl = this.converterUrl(process.env.APP_URL);
            const envFrontUrl = this.converterUrl(process.env.FRONTEND_URL);

            if(this.validacaoUtil.preenchido( envFrontUrl )){
                await this.configurarPorUrl( envFrontUrl );
            }else {
                if(this.validacaoUtil.vazioNulo( envAppUrl )){
                    throw new ValidacaoException('cliente auto configure nao executado. Dados insuficientes para reconhecimento do cliente.');
                }
                await this.configurarPorUrl( envAppUrl );
            }
        }
        
        return {
            uuid: this.ambiente.clienteId(),
            status: 'ok',
            tipo: 'auto'
        }
    }

    private async retornarAmbienteDesteProjetoPorId(clienteUuid: string): Promise<any[]> {
        let ambienteCacheado = await this.buscarCache(clienteUuid);
        if( this.validacaoUtil.vazioNulo( ambienteCacheado ) ){

            const esteProjeto = process.env.CLIENTE_SERVICO;
            const frontendProjeto = process.env.CLIENTE_SERVICO_FRONTEND;

            const ambienteCacheadoBack: any[] = await this.clientesAdapter.retornarAmbienteProjetoPorId(clienteUuid, esteProjeto);
            let ambienteCacheadoFront: any[] = [];
            if(this.validacaoUtil.preenchido(frontendProjeto)){
                ambienteCacheadoFront = await this.clientesAdapter.retornarAmbienteProjetoPorId(clienteUuid, frontendProjeto);
            }

            ambienteCacheado = {...ambienteCacheadoBack, ...ambienteCacheadoFront};
            this.adicionarCache(clienteUuid, ambienteCacheado);
        }
        return ambienteCacheado;
    }

    private async retornarAmbienteDesteProjetoPorDominio(url: string): Promise<any[]> {
        let ambienteCacheado = await this.buscarCache(url);
        if( this.validacaoUtil.vazioNulo( ambienteCacheado ) ){

            const esteProjeto = process.env.CLIENTE_SERVICO;
            const frontendProjeto = process.env.CLIENTE_SERVICO_FRONTEND;

            const ambienteCacheadoBack: any[] = await this.clientesAdapter.retornarAmbienteProjetoPorDominio(url, esteProjeto);         
            let ambienteCacheadoFront: any[] = [];
            if(this.validacaoUtil.preenchido(frontendProjeto)){
                ambienteCacheadoFront = await this.clientesAdapter.retornarAmbienteProjetoPorDominio(url, frontendProjeto);
            }

            ambienteCacheado = {...ambienteCacheadoBack, ...ambienteCacheadoFront};
            this.adicionarCache(url, ambienteCacheado);
        }
        return ambienteCacheado;
    }

    private async buscarCache(clienteUuid: string) {
        if( await !this.cacheRepository.contem(clienteUuid) ) {
            return null;
        }
        return await this.cacheRepository.get(clienteUuid);
    }

    private adicionarCache(clienteUuid: string, ambiente: any[]) {
        this.cacheRepository.add(clienteUuid, ambiente);
    }

    private converterUrl(url){
        if(this.ambiente.isLocal()){
            const sistema = process.env.SISTEMA;
            if(sistema){
                return 'localhost.'+sistema;
            }
            return 'localhost';
        }else{
            const pos = url.indexOf('//');
            if(pos > 0){
                url = url.substr(pos+2);
            }
            const pos2 = url.indexOf('/');
            if(pos2 > 0){
                url = url.substr(0, pos2);
            }

            if( url.indexOf(':4200') > 0 ) {
                return 'localhost';
            }

            const pos3 = url.indexOf(':');
            if(pos3 > 0){
                url = url.substr(0, pos3);
            }
            return url;
        }
    }

}