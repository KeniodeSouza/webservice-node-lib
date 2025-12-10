import { Injectable } from "@nestjs/common";

@Injectable()
export class ValidacaoUtil {

    constructor() {}

    public vazioNulo(dado: any): boolean {
        if(dado == null || dado == undefined){
            return true;
        }
        if(this.isString(dado)) {
            dado = dado.trim();
            if(dado == ''){
                return true;
            }
        }
        return false;
    }

    public preenchido(dado: any): boolean {
        return !this.vazioNulo(dado);
    }

    /**
     * Verifica se o conteudo contem dois underlines antes e depois
     * Este é o valor padrao 'vazio' para envs
     */
    public defaultEnv(dado: any): boolean {
        const regex = /^__.*__$/;
        return regex.test(dado);
    }

    public isString(dado: any): boolean {
        return typeof(dado) === 'string' || dado instanceof String;
    }

    public contains(dado: string, analisar: string): boolean {
        return !this.vazioNulo(dado) && dado.indexOf(analisar) >= 0;
    }

    public isInternetHost(dado: string) {
        if(this.vazioNulo(dado)){
            return null;
        }

        const httpPattern = /http/;
        const comPattern = /\.com/;
        const localhostPattern = /localhost/;
        
        return httpPattern.test(dado) || comPattern.test(dado) || localhostPattern.test(dado);
    }

}