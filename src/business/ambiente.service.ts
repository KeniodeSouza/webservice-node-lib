import { forwardRef, Inject, Injectable } from "@nestjs/common";
import { ValidacaoException } from "../exceptions/validacao.exception";
import { AmbientePorClienteRequest } from "./clientes/ambiente-request";
import { ValidacaoUtil } from "./validacao.util";
import { LogService } from "./log.service";
require('dotenv').config();

@Injectable()
export class AmbienteService {

    constructor(private ambientePorClienteRequest: AmbientePorClienteRequest,
                private validacaoUtil: ValidacaoUtil,
                private logService: LogService) {}

    /**
     * Retorna as variaveis de ambiente por cliente no escopo de request.
     * Caso nao encontre na configuracao multicliente, tenta retornar do env local.
     */
    public get(chave: string, opcional: string = ''): string|null {
        chave = chave.trim();
        let dado = this.getEnvLocal(chave);
        //this.logService.debug('AmbienteService: variavel "'+chave+'" retornado env local com valor "'+dado+'"');

        if(this.validacaoUtil.vazioNulo(dado) || this.validacaoUtil.defaultEnv(dado)){
            dado = this.getEnvCliente(chave);
            //this.logService.debug('AmbienteService: variavel "'+chave+'" retornado env cliente com valor "'+dado+'"');
        }

        if(this.validacaoUtil.vazioNulo(dado) || this.validacaoUtil.defaultEnv(dado)){
            //this.logService.debug('AmbienteService: variavel "'+chave+'" retornado valor default "'+opcional+'"');
            return opcional;
        }
        return dado;
    }

    private getEnvLocal(chave): string|null {
        try{
            return this.getEnvSufixo(chave);
        }catch(error) {
            return null;
        }
    }

    /**
     * Tenta retornar variavel de ambiente do arquivo env com o sufixo do cliente, exemplo DB_USERNAME_BBTS. Caso nao encontre,
     * tenta retornar sem o sufixo com a mesma key, exemplo DB_USERNAME.
     */
    private getEnvSufixo(key: string) {
        const cliente = this.getEnvCliente('CLIENTE_SIGLA');
        try{
            const value = process.env[key+"_"+cliente];
            if(this.validacaoUtil.vazioNulo(value)) {
                return process.env[key];
            }
            return value;
        }catch(error) {
            try{
                return process.env[key];
            }catch(error) {
                return null;
            }
        }
    }

    private getEnvCliente(chave: string): string|null {
        try{
            let dado = null;
            const arr = this.getTodasVariaveis();
            if( chave in arr) {
                dado = arr[chave];
            }

			if(dado){
				return dado;
			}else {
                return null;
			}
		}catch(error) {
            return null;
		}
    }

    public getTodasVariaveis(): any {
        return this.ambientePorClienteRequest.variaveis;
    }
    
    public clienteSigla(): string | null {
        return this.get('CLIENTE_SIGLA');
    }

    public clienteId(): string | null {
        return this.get('CLIENTE_ID');
    }

    public clienteNome(): string | null {
        return this.get('CLIENTE_NOME');
    }

    public getAmbiente(): string {
        if( this.isLocal() ) return 'DESENV';
        if( this.isDesenvLab() ) return 'DESENV';
        if( this.isHomolStg() ) return 'HOMOL';
        if( this.isProd() ) return 'PROD';
        throw new ValidacaoException('Ambiente de instalacao nao reconhecido.');
    }

    public isLocalOuDesenvLab(): boolean {
        return this.isLocal() || this.isDesenvLab();
    }

    public isLocal(): boolean {
        if (process.env.APP_AMBIENTE == 'local' || process.env.APP_AMBIENTE == 'localhost') {
            return true;
        }
        return false;
    }

    private isDesenvLab(): boolean {
        if (process.env.APP_AMBIENTE == 'desenv' || process.env.APP_AMBIENTE == 'develop' || process.env.APP_AMBIENTE == 'lab') {
            return true;
        }
        return false;
    }

    public isHomolStg(): boolean {
        if (process.env.APP_AMBIENTE == 'homol' || process.env.APP_AMBIENTE == 'homologacao' || process.env.APP_AMBIENTE == 'stg') {
            return true;
        }
        return false;
    }

    public isProd(): boolean {
        if (process.env.APP_AMBIENTE == 'prod' || process.env.APP_AMBIENTE == 'production' || process.env.APP_AMBIENTE == 'producao') {
            return true;
        }
        return false;
    }

}