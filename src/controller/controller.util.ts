import { Injectable } from "@nestjs/common";
import { AutenticacaoRequestSession, AutenticacaoSession } from "./requests/autenticacao.session";
import { ValidacaoUtil } from "../business/validacao.util";
import { ValidacaoException } from "../exceptions/validacao.exception";
import { FastifyRequest } from "fastify";
import { AcessoNegadoException } from "../exceptions/acesso-negado.exception";
import { SessionUtil } from "./session.util";
import { LogService } from "../business/log.service";

@Injectable()
export class ControllerUtil {

    constructor(private validacaoUtil: ValidacaoUtil,
                private sessionUtil: SessionUtil,
                private logService: LogService) {}

    private servicoByPass() {
        const servico = process.env.CLIENTE_SERVICO;
        return servico && servico === 'WEBSERVICE_CLIENTE';
    }

    public getHeaderToken(request: FastifyRequest): string {
        let auth: string | string[] = request.headers['Authorization'] ? request.headers['Authorization'] : request.headers['authorization'];
        if(this.validacaoUtil.vazioNulo(auth)){
            throw new AcessoNegadoException('Header token invalido. Verifique e tente novamente.');
        }
        return this.validacaoUtil.isString(auth) ? ''+auth : ''+auth[0];
    }

    private getHeaderUsuarioLogado(request: FastifyRequest, opcional: boolean = false): AutenticacaoRequestSession {
        if( opcional === true || this.servicoByPass() ) {
            return null;
        }

        const usuariosHeader: string | string[] = request.headers['x-user-app'];
        let usuario: AutenticacaoRequestSession = null;
        if(usuariosHeader!=null){
            const usuarioHeader: string = this.validacaoUtil.isString(usuariosHeader) ? ''+usuariosHeader : ''+usuariosHeader[0];
            if(usuarioHeader!=null){
                usuario = this.validacaoUtil.preenchido(usuarioHeader) ? JSON.parse(usuarioHeader) : null;
            }
        }
        return usuario;
    }

    public async getUsuarioLogadoSessionOuHeader(request: FastifyRequest): Promise<AutenticacaoRequestSession> {
        let usuarioLogado: AutenticacaoRequestSession = null;
        if(request){
            usuarioLogado = await this.getHeaderUsuarioLogado(request);
            if(this.validacaoUtil.vazioNulo(usuarioLogado)){
                usuarioLogado = await this.getUsuarioLogado(request);
            }
        }
        return usuarioLogado;
    }

    public getHeaderClienteUuid(request: FastifyRequest, opcional: boolean = false): string {
        if( opcional === true || this.servicoByPass() ) {
            return null;
        }

        const clienteUuid: string | string[] = request.headers['x-cliente-uuid'];
        if(this.validacaoUtil.vazioNulo(clienteUuid)){
            throw new ValidacaoException('Header id cliente obrigatorio. Verifique e tente novamente.');
        }
        const uuid = this.validacaoUtil.isString(clienteUuid) ? ''+clienteUuid : ''+clienteUuid[0];
        this.logService.debug('ControllerUtil: x-cliente-uuid "'+uuid+'"');
        return uuid;
    }

    public getHost(request: FastifyRequest) {
        let host = request.headers['referer'];
        if(this.validacaoUtil.vazioNulo(host)){
            host = request.headers['host'];
        }
        if(this.validacaoUtil.vazioNulo(host)){
            host = request.hostname;
        }
        if(!this.validacaoUtil.isInternetHost(host)){
            throw new ValidacaoException('Request não possui "host" ou "referer" válido. Verifique.');
        }
        return host;
    }

    public invalidarUsuarioLogado(req) {
        this.sessionUtil.invalidateSession(req);
    }

    public async setUsuarioLogado(request: any, auth: AutenticacaoSession) {
        this.logService.debug('ControllerUtil: setando na sessao web o usuario id "'+(auth != null ? auth.idUsuario : null)+'"');
        const data = await this.sessionUtil.setSessionData(request, 'usuario', auth);
        request.session.touch();
        return data;
    }

    public async getUsuarioLogado(request: FastifyRequest): Promise<AutenticacaoSession> {
        //const token = this.getHeaderToken(request);
        //const usuarioToken = this.autenticacaoService.converterTokenEmUsuario(token);
        //return usuarioToken;

        return await this.sessionUtil.getSessionData(request, 'usuario');
    }

}