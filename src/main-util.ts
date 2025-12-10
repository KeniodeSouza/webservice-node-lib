import { NestFactory } from '@nestjs/core';
import { FastifyAdapter,NestFastifyApplication } from '@nestjs/platform-fastify';
import { DocumentBuilder, SwaggerDocumentOptions, SwaggerModule } from '@nestjs/swagger';
import { WinstonModule } from 'nest-winston';
import { transports, format } from 'winston';
import { CookieOptions, fastifySession, FastifySessionOptions} from '@fastify/session';
import { CookieSerializeOptions, fastifyCookie} from '@fastify/cookie';
import { fastifyRedis } from '@fastify/redis';
import { RedisStore } from 'connect-redis';
import { Redis, RedisOptions } from 'ioredis';
import { NotFoundException, ValidationPipe } from '@nestjs/common';
import secureSession, { SecureSessionPluginOptions } from '@fastify/secure-session';
import DailyRotateFile = require("winston-daily-rotate-file");
import { join } from 'path';
import { randomBytes } from 'crypto';
import { HttpExceptionHandler } from './exceptions/handle.exception';
import fastifyStatic from '@fastify/static';
import fastifyView from '@fastify/view';
import { readFileSync } from 'fs';
import { LogLevelConsole } from './business/enums/log-level-console.enum';
import { GlobalPrefix } from './business/enums/global-prefix.enum';
import { TipoConfigSession } from './business/enums/tipo-config-session.enum';
import { exec } from 'child_process';
import { writeFileSync } from 'fs';
require('dotenv').config();

export async function configRotateLogger(levelConsole: LogLevelConsole = null) {
  if(levelConsole == null && process.env.LOG_LEVEL){
    levelConsole = LogLevelConsole[(process.env.LOG_LEVEL.toUpperCase()) as keyof typeof LogLevelConsole];
  }else if(levelConsole == null) {
    levelConsole = LogLevelConsole.WARN;
  }else {
    console.log('Forcando env "LOG_LEVEL" para "'+levelConsole+'"');
  }

  process.env['LOG_LEVEL'] = levelConsole;

  const logger = WinstonModule.createLogger({
    transports: [
      // file on daily rotation (error only)
      new DailyRotateFile({
        filename: `logs/%DATE%-error.log`, 
        level: LogLevelConsole.ERROR,
        format: format.combine(format.timestamp(), format.json()),
        datePattern: 'YYYY-MM-DD',
        zippedArchive: false,
        maxFiles: '30d',
        maxSize: '100m',
        watchLog: true
      }),
      // same for all levels
      new DailyRotateFile({
        level: LogLevelConsole.INFO, 
        filename: `logs/%DATE%-combined.log`,
        format: format.combine(format.timestamp(), format.json()),
        datePattern: 'YYYY-MM-DD',
        zippedArchive: false,
        maxFiles: '30d',
        maxSize: '100m',
        watchLog: true
      }),
      new transports.Console({
        level: levelConsole, 
        format: format.combine(
          format.cli(),
          format.splat(),
          format.timestamp(),
          format.printf((info) => {
            return `${info.timestamp} ${info.level}: ${info.message}`;
          }),
        ),
      }),
    ],
  });

  console.log('Middleware de log registrado em arquivos e console level "'+levelConsole+'"!');
  return logger;
}

export async function configApiSwagger(app: NestFastifyApplication, globalPrefix: GlobalPrefix = GlobalPrefix.API) {

  const config = new DocumentBuilder()
    .setTitle('TEYA - '+process.env.SISTEMA)
    .setDescription('Documentação de API')
    .setVersion('1.0')
    .addBearerAuth()
    .addCookieAuth()
    .addServer('/')
    .addServer(process.env.APP_URL)
    .build();

  const options: SwaggerDocumentOptions =  {
    ignoreGlobalPrefix: false
  };

  const document = SwaggerModule.createDocument(app, config, options);
  const adjustedPaths = {};
  for (const path in document.paths) {
    let apiPath = `${path}`;
    if(globalPrefix == GlobalPrefix.API){
      apiPath = `/${globalPrefix}${path}`;
    }

    adjustedPaths[apiPath] = document.paths[path];
  }
  document.paths = adjustedPaths;

  SwaggerModule.setup('docs', app, document);
  console.log('Middleware de swagger registrado!');
}

export async function configSession(app: NestFastifyApplication, tipo: TipoConfigSession) {
  await app.register(fastifyCookie);

  if(tipo == TipoConfigSession.CLIENTE){
    await configSessionClient(app); //armazena no cliente no token, ao reiniciar o server continua
  }

  if(tipo == TipoConfigSession.SERVER){
    await configSessionServer(app); //armazena mem server
  }

  if(tipo == TipoConfigSession.COMPARTILHADO){
    await configSessionComp(app); //armazena redis server
  }
}

async function configSessionClient(app) {
  const cookieOpt: CookieSerializeOptions = {
    path: '/',
    httpOnly: true,
    maxAge: 259200000, // 3 day
    sameSite: 'lax',
    secure: false
  };

  const sessionOpt: SecureSessionPluginOptions = {
    secret: 'EfVFlA4LGVhKROxn4TbJGInjSzPiOvSWbGkx8B5goCeSfQ0sOSqC6W9W9thStZjo',
    salt: 'teyaDxBVDbspDR6n',
    sessionName: 'session',
    cookieName: process.env.SISTEMA+'-cookie-client',
    expiry: (24 * 60 * 60) * 3, // 3 day
    cookie: cookieOpt
  };

  await app.register(secureSession, sessionOpt);
  console.log('Middleware de session client registrado!');
}

async function configSessionServer(app: NestFastifyApplication) {
  const cookieOpt: CookieSerializeOptions = {
    path: '/',
    httpOnly: true,
    maxAge: 259200000, // 3 day
    sameSite: 'lax',
    secure: false
  };

  const sessionOpt: FastifySessionOptions = {
    secret: randomBytes(32).toString('hex'),
    saveUninitialized: true,
    cookieName: process.env.SISTEMA+'-cookie-server',
    cookie: cookieOpt,
    store: new (require('@fastify/session').MemoryStore)()
  };
  
  await app.register(fastifySession, sessionOpt);
  console.log('Middleware de session server local registrado!');
}

async function configSessionComp(app: NestFastifyApplication) {
  try{
    const redisHost = process.env['REDIS_HOST'];
    const redisPort = process.env['REDIS_PORT'];
    const redisPass = process.env['REDIS_PASSWORD'];
    const redisComPass = redisPass != '' && redisPass != null;

    console.log('Iniciando conexao ao Redis em '+ redisHost + ':' + redisPort + (redisComPass ? ' com senha.' : ' sem senha.'));
    const redisOpt: RedisOptions = {
      host: ''+redisHost,
      port: parseInt(redisPort),
      retryStrategy: (times) => {
        if (times > 3) {
          console.error('Falha ao conectar ao Redis após várias tentativas');
          return null; // Para de tentar
        }
        console.log(`Tentativa de reconexão ao Redis #${times}`);
        return Math.min(times * 100, 3000); // Backoff exponencial
      },
    };

    if(redisComPass === true) {
      redisOpt.password = redisPass;
    }
    
    let redisClient = new Redis(redisOpt);
    // Validar a conexão com o Redis
    await new Promise((resolve, reject) => {
      redisClient.on('connect', () => {
        console.log('Conectado ao Redis');
        resolve(true);
      });
      redisClient.on('error', (err) => {
        console.error('Erro ao conectar ao Redis:', err);
        reject(err);
      });
    });
  
    let redisStore = new RedisStore({ client: redisClient });
    if (redisStore) {
      const cookieOpt: CookieOptions = {
        path: '/',
        httpOnly: true,
        maxAge: 259200000, // 3 day
        sameSite: 'lax',
        secure: false
      };
      
      const sessionOpt: FastifySessionOptions = {
        secret: randomBytes(32).toString('hex'),
        saveUninitialized: true,
        cookieName: process.env.SISTEMA+'-cookie-comp',
        cookie: cookieOpt,
        store: redisStore
      };
      
      await app.register(fastifyRedis, { client: redisClient });
      await app.register(fastifySession, sessionOpt);
      
      console.log('Middleware de session server comp registrado!');
    }else {
      console.log('Session comp NAO configurado!');
    }

  } catch(err) {
    console.log('Session comp NAO configurado!');
  };
}

export async function publishServer(app: NestFastifyApplication, globalPrefix: GlobalPrefix = GlobalPrefix.API){
  process.env['NODE_TLS_REJECT_UNAUTHORIZED'] = '0';

  if(globalPrefix == GlobalPrefix.API){
    app.setGlobalPrefix(globalPrefix);
  }

  app.useGlobalFilters(new HttpExceptionHandler);
  app.useGlobalPipes(new ValidationPipe({ transform: true, }));
  app.enableCors();
  
  //await fetchLatestGitTag();

  const packageJson = JSON.parse(readFileSync(join(__dirname, '../../', 'package.json'), 'utf8'));
  let packageJsonProject: any = '';
  let versaoLog = '';

  try{
    packageJsonProject = JSON.parse(readFileSync(join(__dirname, '../../../../../', 'package.json'), 'utf8'));
  }catch(e){}

  try{
    versaoLog = readFileSync(join(__dirname, '../../../../../', 'versao.log'), 'utf8');
  }catch(e){}

  const versionNodeLib = packageJson.version;
  const versionNestjs = packageJson.dependencies['@nestjs/core']
  const versionTypeorm = packageJson.dependencies['typeorm']
  const versionPostgres =  packageJson.dependencies['pg']
  const versionProject = packageJsonProject?.version;
  const versionRepo = versaoLog;

  app.setViewEngine({
    engine: {
      handlebars: require('handlebars'),
    },
    templates: join(__dirname, '..', 'views')
  });
  
  const httpAdapter = app.getHttpAdapter().getInstance();
  httpAdapter.get('/', (req, reply) => {
    reply.view('../static/index.hbs', { versionNodeLib, versionNestjs, versionTypeorm, versionPostgres, versionProject, versionRepo });
  });

   // Configuração do fastifyStatic
   // Desativa a criação automática de rotas estaticas
   app.register(fastifyStatic, {
    root: join(__dirname, '..', 'static'),
    prefix: '/',
    decorateReply: false,
  });

  let porta = process.env.PORTA;
  if(porta == null || porta == '' || porta == '__PORTA__'){
    porta = '80';
  }

  await app.listen(porta, '0.0.0.0');

  const nome = process.env.SISTEMA;

  const logPrefix = (globalPrefix == GlobalPrefix.API) ? `com prefix '${globalPrefix}'` : 'sem prefix';
  console.log(`API '${nome}' está no ar na porta ${porta} ${logPrefix}`);
  console.log('Middleware de server registrado!');
}

/**
 * retorna a ultima tag programaticamente, pela variavel REPO_PROJECT que esta dentro dos projetos dependentes
 * cria o arquivo versao.log na raiz dos projetos com a informacao da tag
 */
export async function fetchLatestGitTag() {
  const repoUrl = process.env.REPO_PROJECT;
  const command = `git ls-remote --tags --refs --sort="v:refname" git@ssh.dev.azure.com:v3/${repoUrl} | tail -n1 | sed 's/.*\\///; s/\\^{}//'`;

  return new Promise<string>((resolve, reject) => {
    exec(command, (error, stdout, stderr) => {
      if (error) {
        console.error('Erro ao executar comando Git:', error);
        resolve('Erro ao executar comando Git');
        //reject(error);
        return;
      }

      if (stderr) {
        console.warn('Erro ao executar comando Git:', stderr);
      }

      const tag = stdout.trim() ?? 'no-tag';
      const logPath = join(__dirname, '../../../../../', 'versao.log');
      writeFileSync(logPath, tag || 'no-tag');
      console.log(`Última tag identificada: ${tag}`);
      resolve(tag);
    });
  });
}
