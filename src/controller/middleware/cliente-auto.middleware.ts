import { NestMiddleware, Injectable } from '@nestjs/common';
import { FastifyRequest } from 'fastify';
import { ClienteService } from '../../business/clientes/cliente.service';
import { ControllerUtil } from '../controller.util';
import { LogService } from '../../business/log.service';
import { AmbienteService } from '../../business/ambiente.service';

@Injectable()
export class ClienteAutoMiddleware implements NestMiddleware {

    constructor(private clienteService: ClienteService,
                private controllerUtil: ControllerUtil,
                private ambiente: AmbienteService,
                private logService: LogService) {}

    async use(request: FastifyRequest, response, next) {
        if(this.byPass(request)) {
            this.logService.debug('ClienteAutoMiddleware: bypass de url '+this.getUrl(request)+', next');
        }else{
            try{
                let uuid = this.controllerUtil.getHeaderClienteUuid(request, true);
                const retorno = await this.clienteService.autoConfigure(uuid);
                this.logService.verbose('ClienteAutoMiddleware: '+Object.keys(this.ambiente.getTodasVariaveis()).length+' variaveis da url "'+this.getUrl(request)+'" com uuid "'+retorno.uuid+'" reconhecidas com sucesso, next');
            }catch(e: any) {
                this.logService.verbose('ClienteAutoMiddleware: auto ou uuid não reconhecido.');
                throw e;
            }
        }
        next();
    }
    
    private byPass(request: FastifyRequest) {
        const rotasByPass = [
            '/', '/api', '/api/', '/api/envs', '/api/cache', '/api/docs/', '/api/docs',
            '/api/logs', '/api/log', '/api/log/download', "/api/log/remover", "/api/log/limpar",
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