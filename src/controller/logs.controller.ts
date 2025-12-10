import { Body, Controller, Get, Param, Post, Query, Render, Res, StreamableFile } from '@nestjs/common';
import { ApiExcludeEndpoint, ApiQuery } from '@nestjs/swagger';
import { createReadStream } from 'fs';
import { join } from 'path';
import { FastifyRequest, FastifyReply } from 'fastify';
import { ValidacaoUtil } from '../business/validacao.util';
import { ValidacaoException } from '../exceptions/validacao.exception';
import { LogService } from '../business/log.service';
const fs = require('fs');

@Controller()
export class LogsController {

  constructor(private validacaoUtil: ValidacaoUtil, private logService: LogService) {}
  
  @ApiExcludeEndpoint()
  @Get("/logs")
  @Render('logs.hbs')
  public async logs(@Res({ passthrough: true }) res: FastifyReply) {
    const contextStatic = this.gerarContextRoot(res);

    const retorno = {
      logs: this.arquivos(),
      contextoPagina: contextStatic
     };
    return retorno;
  }

  @ApiExcludeEndpoint()
  @Get("/log")
  @Render('logs.hbs')
  public async log(@Query('arquivo') arquivo: string, @Res({ passthrough: true }) res: FastifyReply) {
    let conteudo = fs.readFileSync(join(process.cwd(), 'logs/'+arquivo)).toString();
    conteudo = !conteudo || conteudo == '' || conteudo == null ? '(sem conteudo)' : conteudo;
    const contextStatic = this.gerarContextRoot(res);

    const retorno = {
      logs: this.arquivos(),
      conteudo: conteudo,
      contextoPagina: contextStatic
    };
    return retorno;
  }

  private gerarContextRoot(res: FastifyReply): string {
    
    const host = res.request.hostname;
    const isDevHost = ['localhost', '127.0.0.1'].some(h => host.includes(h));
    const protocol = isDevHost ? 'http' : 'https';
    const prefix = res.request.headers['x-external-prefix'] || '';

    let port = res.request.socket.localPort ?? '';
    port = (['', '80', '443', 'undefined', 'null'].includes(port.toString())) ? '' : `:${port}`;

    
    let contextStatic: string = process.env.APP_AMBIENTE === 'local' && isDevHost
          ? `${protocol}://${host}${port}${prefix}/`
          : `${protocol}://${host}${prefix}/`;
    
    return contextStatic;
  }

  @ApiExcludeEndpoint()
  @Get("/log/download")
  public async logDownload(@Query('arquivo') arquivo: string, @Res({ passthrough: true }) res: FastifyReply) {
    res.header('Content-Type', 'application/json');
    res.header('Content-Disposition', 'attachment; filename="'+arquivo+'"');
    
    if(this.validacaoUtil.contains(arquivo, '..')){
      throw new ValidacaoException('Arquivo invalido: '+arquivo);
    }

    const file = createReadStream(join(process.cwd(), 'logs/'+arquivo));
    return new StreamableFile(file);
  }

  @ApiExcludeEndpoint()
  @Get("/log/limpar")
  public async logLimpar(@Query('arquivo') arquivo: string, @Res({ passthrough: true }) res: FastifyReply) {
    console.log('limpar logs/'+arquivo)
        
    if(this.validacaoUtil.contains(arquivo, '..')){
      throw new ValidacaoException('Arquivo invalido: '+arquivo);
    }

    const filePath = join(process.cwd(), 'logs', arquivo);
    if (fs.existsSync(filePath)) {
      fs.writeFileSync(filePath, '');
    }

    return res.redirect('/api/logs', 301);
  }

  private arquivos() {
    let files = fs.readdirSync(join(process.cwd(), 'logs'));
    if(files){
      files = files.filter((file, index, array) => {
        return file.indexOf('.log') > 0; 
      });
    }
    return files;
  }

}
