"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.OrdonnancesController = void 0;
const common_1 = require("@nestjs/common");
const ordonnances_service_1 = require("./ordonnances.service");
const jwt_auth_guard_1 = require("../auth/guards/jwt-auth.guard");
const pharmacie_context_interceptor_1 = require("../common/pharmacie-context.interceptor");
let OrdonnancesController = class OrdonnancesController {
    ordonnancesService;
    constructor(ordonnancesService) {
        this.ordonnancesService = ordonnancesService;
    }
    create(data, req) {
        return this.ordonnancesService.create(data, req.user.sub);
    }
    findByClient(req) {
        return this.ordonnancesService.findByClient(req.user.sub);
    }
    findByPharmacy(req) {
        return this.ordonnancesService.findByPharmacy(req.pharmacieId);
    }
    findOne(id) {
        return this.ordonnancesService.findOne(id);
    }
    convertToCart(id, req) {
        return this.ordonnancesService.convertToCart(id, req.user.sub);
    }
};
exports.OrdonnancesController = OrdonnancesController;
__decorate([
    (0, common_1.Post)(),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", void 0)
], OrdonnancesController.prototype, "create", null);
__decorate([
    (0, common_1.Get)('client'),
    __param(0, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], OrdonnancesController.prototype, "findByClient", null);
__decorate([
    (0, common_1.Get)('pharmacy'),
    __param(0, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], OrdonnancesController.prototype, "findByPharmacy", null);
__decorate([
    (0, common_1.Get)(':id'),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", void 0)
], OrdonnancesController.prototype, "findOne", null);
__decorate([
    (0, common_1.Post)(':id/convert-to-cart'),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __param(1, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, Object]),
    __metadata("design:returntype", void 0)
], OrdonnancesController.prototype, "convertToCart", null);
exports.OrdonnancesController = OrdonnancesController = __decorate([
    (0, common_1.Controller)('ordonnances'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.UseInterceptors)(pharmacie_context_interceptor_1.PharmacieContextInterceptor),
    __metadata("design:paramtypes", [ordonnances_service_1.OrdonnancesService])
], OrdonnancesController);
//# sourceMappingURL=ordonnances.controller.js.map