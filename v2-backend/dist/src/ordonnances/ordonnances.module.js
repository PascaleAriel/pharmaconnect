"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.OrdonnancesModule = void 0;
const common_1 = require("@nestjs/common");
const ordonnances_controller_1 = require("./ordonnances.controller");
const ordonnances_service_1 = require("./ordonnances.service");
const prisma_module_1 = require("../prisma/prisma.module");
const panier_module_1 = require("../panier/panier.module");
let OrdonnancesModule = class OrdonnancesModule {
};
exports.OrdonnancesModule = OrdonnancesModule;
exports.OrdonnancesModule = OrdonnancesModule = __decorate([
    (0, common_1.Module)({
        imports: [prisma_module_1.PrismaModule, panier_module_1.PanierModule],
        controllers: [ordonnances_controller_1.OrdonnancesController],
        providers: [ordonnances_service_1.OrdonnancesService],
        exports: [ordonnances_service_1.OrdonnancesService],
    })
], OrdonnancesModule);
//# sourceMappingURL=ordonnances.module.js.map