"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppModule = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const prisma_module_1 = require("./prisma/prisma.module");
const auth_module_1 = require("./auth/auth.module");
const products_module_1 = require("./products/products.module");
const orders_module_1 = require("./orders/orders.module");
const users_module_1 = require("./users/users.module");
const invoices_module_1 = require("./invoices/invoices.module");
const settings_module_1 = require("./settings/settings.module");
const stats_module_1 = require("./stats/stats.module");
const chat_module_1 = require("./chat/chat.module");
const pharmacies_module_1 = require("./pharmacies/pharmacies.module");
const panier_module_1 = require("./panier/panier.module");
const notifications_module_1 = require("./notifications/notifications.module");
const serve_static_1 = require("@nestjs/serve-static");
const path_1 = require("path");
const catalog_controller_1 = require("./catalog/catalog.controller");
const catalog_service_1 = require("./catalog/catalog.service");
const consultations_controller_1 = require("./consultations/consultations.controller");
const consultations_service_1 = require("./consultations/consultations.service");
const chatbot_service_1 = require("./chatbot/chatbot.service");
const conversations_controller_1 = require("./conversations/conversations.controller");
const conversations_service_1 = require("./conversations/conversations.service");
const ordonnances_module_1 = require("./ordonnances/ordonnances.module");
const uploads_controller_1 = require("./uploads/uploads.controller");
let AppModule = class AppModule {
};
exports.AppModule = AppModule;
exports.AppModule = AppModule = __decorate([
    (0, common_1.Module)({
        imports: [
            config_1.ConfigModule.forRoot({ isGlobal: true }),
            serve_static_1.ServeStaticModule.forRoot({
                rootPath: (0, path_1.join)(__dirname, '..', 'uploads'),
                serveRoot: '/uploads',
            }),
            prisma_module_1.PrismaModule,
            auth_module_1.AuthModule,
            products_module_1.ProductsModule,
            orders_module_1.OrdersModule,
            users_module_1.UsersModule,
            invoices_module_1.InvoicesModule,
            settings_module_1.SettingsModule,
            stats_module_1.StatsModule,
            chat_module_1.ChatModule,
            pharmacies_module_1.PharmaciesModule,
            panier_module_1.PanierModule,
            notifications_module_1.NotificationsModule,
            ordonnances_module_1.OrdonnancesModule,
        ],
        controllers: [catalog_controller_1.CatalogController, consultations_controller_1.ConsultationsController, conversations_controller_1.ConversationsController, uploads_controller_1.UploadsController],
        providers: [catalog_service_1.CatalogService, consultations_service_1.ConsultationsService, chatbot_service_1.ChatbotService, conversations_service_1.ConversationsService],
    })
], AppModule);
//# sourceMappingURL=app.module.js.map