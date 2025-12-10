import { Body, Controller, Get, Param, Post, Query, Render, Res, StreamableFile } from '@nestjs/common';
import { ApiExcludeEndpoint, ApiQuery } from '@nestjs/swagger';
import { AppWebserviceLibNodeService } from './app-webservice-lib-node.service';
import { LogRequest } from './controller/annotation/log-request.annotation';

@Controller()
export class AppWebserviceLibNodeController {

  constructor(private appWebserviceLibNodeService: AppWebserviceLibNodeService) {}
             
  @LogRequest()
  @ApiExcludeEndpoint()
  @Get()
  index(): string {
    return 'Lib Webservice Node TEYA no ar!';
  }

}
