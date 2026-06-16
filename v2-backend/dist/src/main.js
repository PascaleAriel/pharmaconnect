"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const core_1 = require("@nestjs/core");
const common_1 = require("@nestjs/common");
const app_module_1 = require("./app.module");
const pharmacie_context_interceptor_1 = require("./common/pharmacie-context.interceptor");
async function bootstrap() {
    const app = await core_1.NestFactory.create(app_module_1.AppModule);
    app.setGlobalPrefix('api');
    app.enableCors({
        origin: ['http://localhost:5173', 'http://localhost:5174', 'http://localhost:5175', 'http://localhost:3000'],
        methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
        credentials: true,
        allowedHeaders: ['Content-Type', 'Authorization', 'X-Pharmacie-Id'],
    });
    app.useGlobalPipes(new common_1.ValidationPipe({
        whitelist: true,
        transform: true,
        forbidNonWhitelisted: true,
    }));
    app.useGlobalInterceptors(new pharmacie_context_interceptor_1.PharmacieContextInterceptor());
    const port = process.env.PORT || 3001;
    await app.listen(port);
    console.log(`🚀 PharmaCare API running on http://localhost:${port}/api`);
}
bootstrap();
//# sourceMappingURL=main.js.map