import { forwardRef, Inject, Injectable, Logger } from "@nestjs/common";

@Injectable()
export class LogService {
    private logger: Logger = new Logger('LogService');

    private getLogNivel() {
        const level = process.env['LOG_LEVEL'];
        return level ? level.trim().toLowerCase() : 'none';
    }

    private isDebug() {
        return this.getLogNivel() === 'debug';
    }
    private isVerbose() {
        return this.getLogNivel() === 'verbose';
    }
    private isInfo() {
        return this.getLogNivel() === 'info' || this.getLogNivel() === 'log';
    }
    private isWarn() {
        return this.getLogNivel() === 'warn';
    }
    private isError() {
        return this.getLogNivel() === 'error' || this.getLogNivel() === 'erro';
    }
    private isFatal() {
        return this.getLogNivel() === 'fatal';
    }

    public debug(mensagem: string, dado: any = null) {
        if( this.isDebug()) {
            this.logger.debug(mensagem);
            if(dado){
                this.logger.debug(JSON.stringify(dado));
            }
        }
    }

    public verbose(mensagem: string, dado: any = null) {
        if( this.isVerbose() || this.isDebug()) {
            this.logger.verbose(mensagem);
            if(dado){
                this.logger.verbose(JSON.stringify(dado))
            }
        }
    }

    public info(mensagem: string) {
        if( this.isVerbose() || this.isDebug() || this.isInfo() ) {
            this.logger.log(mensagem);
        }
    }

    public warn(mensagem: string) {
        if( this.isVerbose() || this.isDebug() || this.isInfo() || this.isWarn() ) {
            this.logger.warn(mensagem);
        }
    }

    public error(mensagem: string) {
        if( this.isVerbose() || this.isDebug() || this.isInfo() || this.isWarn() || this.isError()) {
            this.logger.error(mensagem);
        }
    }

    public fatal(mensagem: string) {
        if( this.isVerbose() || this.isDebug() || this.isInfo() || this.isWarn() || this.isError() || this.isFatal()) {
            this.logger.fatal(mensagem);
        }
    }
    
}