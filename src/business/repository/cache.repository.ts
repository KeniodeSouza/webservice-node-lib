import { Inject, Injectable } from "@nestjs/common";
import { AmbienteService } from "../ambiente.service";
import { CACHE_MANAGER } from "@nestjs/cache-manager";
import { Cache } from "cache-manager";
import { ValidacaoUtil } from "../validacao.util";
import { LogService } from "../log.service";

@Injectable()
export class CacheRepository {

    constructor(
        @Inject(CACHE_MANAGER) private cacheManager: Cache,
        private ambiente: AmbienteService,
        private validacaoUtil: ValidacaoUtil, private logService: LogService
    ) {}

    private getIdxCache(chave): string {
        return this.ambiente.clienteSigla()+'_cache_'+chave;
    }

    public async get(chave): Promise<any> {
        const valor = await this.cacheManager.get( this.getIdxCache(chave) );
        return valor;
    }

    public async add(chave, dados) {
        await this.cacheManager.set(this.getIdxCache(chave), dados, 21600); //6 horas
    }
    
    public async contem(chave): Promise<boolean> {
        const valor = await this.get(chave);
        return this.validacaoUtil.preenchido(valor);
    }

    public async limpar(chave) {
        await this.cacheManager.del( this.getIdxCache(chave) );
    }

    public async resetar() {
        await this.cacheManager.clear();
    }

}