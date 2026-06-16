"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PharmacieContextInterceptor = void 0;
const common_1 = require("@nestjs/common");
let PharmacieContextInterceptor = class PharmacieContextInterceptor {
    intercept(context, next) {
        const request = context.switchToHttp().getRequest();
        const headerValue = request.headers['x-pharmacie-id'];
        const queryValue = request.query?.pharmacieId || request.query?.pharmacie_id || request.query?.id;
        const jwtValue = request.user?.pharmacieId;
        const pharmacieId = headerValue || queryValue || jwtValue;
        request.pharmacieId = pharmacieId ? parseInt(pharmacieId, 10) : null;
        return next.handle();
    }
};
exports.PharmacieContextInterceptor = PharmacieContextInterceptor;
exports.PharmacieContextInterceptor = PharmacieContextInterceptor = __decorate([
    (0, common_1.Injectable)()
], PharmacieContextInterceptor);
//# sourceMappingURL=pharmacie-context.interceptor.js.map