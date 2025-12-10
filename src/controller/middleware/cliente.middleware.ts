import { NestMiddleware, Injectable } from '@nestjs/common';
import { FastifyRequest } from 'fastify';
import { ClienteService } from '../../business/clientes/cliente.service';
import { ControllerUtil } from '../controller.util';
import { LogService } from '../../business/log.service';
import { AmbienteService } from '../../business/ambiente.service';

@Injectable()
export class ClienteMiddleware implements NestMiddleware {

    constructor(private clienteService: ClienteService,
                private controllerUtil: ControllerUtil,
                private ambiente: AmbienteService,
                private logService: LogService) {}

    async use(request: FastifyRequest, response, next) {
        try{
            if(this.byPass(request)) {
                this.logService.debug('ClienteMiddleware: bypass de url '+this.getUrl(request)+', next');
            }else{
                try{
                    let uuid = this.controllerUtil.getHeaderClienteUuid(request);
                    const retorno = await this.clienteService.configurarPorId(uuid);
                    this.logService.debug('ClienteMiddleware: '+Object.keys(this.ambiente.getTodasVariaveis()).length+' variaveis da url "'+this.getUrl(request)+'" com uuid "'+retorno.uuid+'" reconhecidas com sucesso, next');
                }catch(e: any) {
                    this.logService.debug('ClienteMiddleware: ERRO por UUID, tentando por URL. Message: '+((e?.message)));

                    try{
                        let host = this.controllerUtil.getHost(request);
                        const retorno = await this.clienteService.configurarPorUrl(host);
                        this.logService.debug('ClienteMiddleware: '+Object.keys(this.ambiente.getTodasVariaveis()).length+' variaveis da url "'+this.getUrl(request)+'" com host "'+retorno.url+'" reconhecidas com sucesso, next');
                    }catch(e: any){
                        this.logService.debug('ClienteMiddleware: ERRO por URL. Message: '+((e?.message)));

                        if( process.env.AUTOCLIENTE && process.env.AUTOCLIENTE === 'true' ) {
                            this.logService.debug('ClienteMiddleware: AUTOCLIENTE ativo.');
                            this.clienteService.autoConfigure();
                        }

                        this.logService.verbose('ClienteMiddleware: uuid ou host não reconhecido.');
                        throw e;
                    }
                }
            }
        }catch(e: any) {
            this.logService.verbose('ClienteMiddleware: uuid, host ou auto não reconhecido.');
            throw e;
        }
        next();
    }
    
    private byPass(request: FastifyRequest) {
        const rotasByPass = [
            '/', '/api', '/api/', '/api/envs', '/api/cache', '/api/docs/', '/api/docs',
            '/api/logs', '/api/log', '/api/log/download', "/api/log/remover",
            '/api/infra/spec', '/api/infra/spec/cpu', '/api/infra/spec/mem'
        ];
        return rotasByPass.includes(this.getUrl(request));
    }
    
    private getUrl(request: FastifyRequest) {
        let url = request.originalUrl;
        if(url.indexOf('?') > 0){
            url = url.substring(0,url.indexOf('?'));
        }
        return url;
    }

}