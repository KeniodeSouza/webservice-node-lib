import { NestMiddleware, Injectable } from '@nestjs/common';
import { FastifyRequest } from 'fastify';
import { ControllerUtil } from '../controller.util';
import { AutenticadorTokenAdapter } from '../../business/adapter/autenticador-token.adapter';
import { LogService } from '../../business/log.service';

@Injectable()
export class AutenticacaoMiddleware implements NestMiddleware {

    constructor(private autenticadorTokenAdapter: AutenticadorTokenAdapter, private controllerUtil: ControllerUtil, private logService: LogService) {}

    async use(request: FastifyRequest, response, next) {
        if(this.byPass(request)) {
            this.logService.debug('AutenticacaoMiddleware: bypass de url "'+this.getUrl(request)+'", next');
            next();
        }else{
            let token = this.controllerUtil.getHeaderToken(request);
            await this.autenticadorTokenAdapter.validar(token);
            this.logService.debug('AutenticacaoMiddleware: token "'+token.substring(0,10)+'(...)" valido, next');
            next();
        }
    }

    private byPass(request: FastifyRequest) {
        const rotasByPass = [
            '/', '/api', '/api/', '/api/envs', '/api/ambientes', '/api/cache', '/api/docs/', '/api/docs',
            '/api/autenticacao/logar', '/api/autenticacao/sso/usuario', '/api/autenticacao/usuario/matricula/:matricula',
            '/api/autenticacao/jwt/usuario', '/api/migrations',
            '/api/logs', '/api/log', '/api/log/download', "/api/log/remover", "/api/log/limpar",
            '/api/infra/spec', '/api/infra/spec/cpu', '/api/infra/spec/mem', '/api/infra/health'
        ];

        const url = this.getUrl(request);
        const rotasParse = rotasByPass.map((url: string) => {
            const idx = url.indexOf(':');
            if(idx > 0) {
                return url.substring(0, idx-1);
            }else{
                return url;
            }
        });
        const passed = rotasParse.filter((element: string, index, array) => { 
            return url.indexOf(element) > 0;
        }); 
        return passed;
    }
    
    private getUrl(request: FastifyRequest) {
        let url = request.originalUrl;
        if(url.indexOf('?') > 0){
            url = url.substring(0,url.indexOf('?'));
        }
        return url;
    }

}