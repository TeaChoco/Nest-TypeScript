// -Path: 'Nest-TypeScript/src/main.ts'
import os from 'node:os';
import chalk from 'chalk';
import { AppModule } from './app.module';
import packageJson from '../package.json';
import { NestFactory } from '@nestjs/core';
import { json, urlencoded } from 'express';
import cookieParserSDK from 'cookie-parser';
import { SecureService } from './secure/secure.service';
import { Logger, ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { SwaggerTheme, SwaggerThemeNameEnum } from 'swagger-themes';
import type { NestExpressApplication } from '@nestjs/platform-express';

async function bootstrap() {
    const time = Date.now();
    const app = (await NestFactory.create(AppModule)) as NestExpressApplication;
    const secureService = app.get(SecureService);
    const { SERVER_HOST, SERVER_PORT, CLIENT_URL } = secureService.getEnvConfig();

    app.useGlobalPipes(new ValidationPipe({ transform: true }));
    app.use(urlencoded({ extended: true, limit: '50mb' }));
    app.use(json({ limit: '50mb' }));
    app.use(cookieParserSDK());
    app.enableCors({
        origin: secureService.getAllowedUrls(),
        methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH'],
        credentials: true,
        allowedHeaders: ['Content-Type', 'Authorization'],
    });

    if (secureService.isDev()) {
        const theme = new SwaggerTheme();
        const themeKeys = Object.keys(SwaggerThemeNameEnum);
        const config = new DocumentBuilder()
            .setTitle('Nest TypeScript Server Rest API')
            .setDescription(
                'Nest TypeScript Rest API for Projects. have many UI theme support. have /api-classic, /api-dark-monokai, /api-dark, /api-dracula, /api-feeling-blue, /api-flattop, /api-gruvbox, /api-material, /api-monokai, /api-muted, /api-newspaper, /api-nord-dark, /api-one-dark, /api-outline',
            )
            .setVersion(packageJson.version)
            .build();

        const document = SwaggerModule.createDocument(app, config);
        SwaggerModule.setup('api', app, document, {
            explorer: true,
            swaggerOptions: {
                authAction: {
                    defaultBearerAuth: {
                        name: 'defaultBearerAuth',
                        schema: {
                            type: 'http',
                            scheme: 'basic',
                        },
                        value: 'Basic <base64_encoded_credentials>',
                    },
                },
            },
        });
        themeKeys.forEach((key) => {
            SwaggerModule.setup(`api-${key.toLocaleLowerCase()}`, app, document, {
                explorer: true,
                customCss: theme.getBuffer(SwaggerThemeNameEnum[key]),
            });
        });
    }

    const port = Number(SERVER_PORT) ?? 3000;
    const host = SERVER_HOST ?? '0.0.0.0';
    await app.listen(port, host);
    const addresses: string[] = [];
    const interfaces = os.networkInterfaces();
    Object.values(interfaces).forEach((ifaces) =>
        ifaces?.forEach((iface) => {
            if (iface.family === 'IPv4' && !iface.internal) addresses.push(iface.address);
        }),
    );

    console.log('\n');
    Logger.debug(
        `${chalk.hex('#ff69B4')('Nest TypeScript')} by ${chalk.bold(chalk.blue('TeaChoco'))} ${chalk.gray(`ready in ${Date.now() - time} ms`)}\n`,
    );
    Logger.debug(`🚀 Local: ${chalk.cyan(await app.getUrl())}`);
    addresses.forEach((addr) =>
        Logger.debug(`🌐 Network: ${chalk.cyan(`http://${addr}:${port}`)}`),
    );
    Logger.debug(`📄 API Docs: ${chalk.cyan(`${await app.getUrl()}/api`)}`);
    Logger.debug(`🌐 Client Origin: ${chalk.cyan(CLIENT_URL)}`);
    Logger.debug(
        `🔴 Allowed Origins: ${secureService
            .getAllowedUrls()
            .map((url) => chalk.cyan(url))
            .join(', ')}`,
    );
    console.log('\n');
}
bootstrap();
