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
exports.PanierController = void 0;
const common_1 = require("@nestjs/common");
const panier_service_1 = require("./panier.service");
const jwt_auth_guard_1 = require("../auth/guards/jwt-auth.guard");
let PanierController = class PanierController {
    panierService;
    constructor(panierService) {
        this.panierService = panierService;
    }
    get(req, pharmacieId) {
        return this.panierService.getOrCreate(req.user.sub, pharmacieId);
    }
    addItem(req, pharmacieId, body) {
        return this.panierService.addItem(req.user.sub, pharmacieId, body.id_produit, body.quantite || 1);
    }
    updateItem(req, pharmacieId, productId, body) {
        return this.panierService.updateItem(req.user.sub, pharmacieId, productId, body.quantite);
    }
    removeItem(req, pharmacieId, productId) {
        return this.panierService.removeItem(req.user.sub, pharmacieId, productId);
    }
    clear(req, pharmacieId) {
        return this.panierService.clear(req.user.sub, pharmacieId);
    }
    getCount(req, pharmacieId) {
        return this.panierService.getCount(req.user.sub, pharmacieId);
    }
};
exports.PanierController = PanierController;
__decorate([
    (0, common_1.Get)(':pharmacieId'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('pharmacieId', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Number]),
    __metadata("design:returntype", void 0)
], PanierController.prototype, "get", null);
__decorate([
    (0, common_1.Post)(':pharmacieId/items'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('pharmacieId', common_1.ParseIntPipe)),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Number, Object]),
    __metadata("design:returntype", void 0)
], PanierController.prototype, "addItem", null);
__decorate([
    (0, common_1.Put)(':pharmacieId/items/:productId'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('pharmacieId', common_1.ParseIntPipe)),
    __param(2, (0, common_1.Param)('productId', common_1.ParseIntPipe)),
    __param(3, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Number, Number, Object]),
    __metadata("design:returntype", void 0)
], PanierController.prototype, "updateItem", null);
__decorate([
    (0, common_1.Delete)(':pharmacieId/items/:productId'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('pharmacieId', common_1.ParseIntPipe)),
    __param(2, (0, common_1.Param)('productId', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Number, Number]),
    __metadata("design:returntype", void 0)
], PanierController.prototype, "removeItem", null);
__decorate([
    (0, common_1.Delete)(':pharmacieId'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('pharmacieId', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Number]),
    __metadata("design:returntype", void 0)
], PanierController.prototype, "clear", null);
__decorate([
    (0, common_1.Get)(':pharmacieId/count'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('pharmacieId', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Number]),
    __metadata("design:returntype", void 0)
], PanierController.prototype, "getCount", null);
exports.PanierController = PanierController = __decorate([
    (0, common_1.Controller)('panier'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __metadata("design:paramtypes", [panier_service_1.PanierService])
], PanierController);
//# sourceMappingURL=panier.controller.js.map