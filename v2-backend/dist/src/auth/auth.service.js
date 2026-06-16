"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthService = void 0;
const common_1 = require("@nestjs/common");
const jwt_1 = require("@nestjs/jwt");
const bcrypt = __importStar(require("bcrypt"));
const prisma_service_1 = require("../prisma/prisma.service");
let AuthService = class AuthService {
    prisma;
    jwtService;
    constructor(prisma, jwtService) {
        this.prisma = prisma;
        this.jwtService = jwtService;
    }
    async login(dto) {
        const user = await this.prisma.utilisateur.findUnique({
            where: { email: dto.email },
            include: { role: true },
        });
        if (!user || user.statut_compte !== 'Actif') {
            throw new common_1.UnauthorizedException('Email ou mot de passe incorrects.');
        }
        const passwordValid = await bcrypt.compare(dto.motdepasse, user.motdepasse || '');
        if (!passwordValid) {
            throw new common_1.UnauthorizedException('Email ou mot de passe incorrects.');
        }
        await this.prisma.historique_connexion.create({
            data: {
                id_utilisateur: user.id_utilisateur,
                date_connexion: new Date(),
                adresse_ip: '127.0.0.1',
            },
        });
        await this.prisma.utilisateur.update({
            where: { id_utilisateur: user.id_utilisateur },
            data: { last_active: new Date() },
        });
        const payload = {
            sub: user.id_utilisateur,
            email: user.email,
            role: user.idrole,
            roleName: user.role?.role,
            pharmacieId: user.id_pharmacie || null,
        };
        return {
            access_token: this.jwtService.sign(payload),
            user: {
                id_utilisateur: user.id_utilisateur,
                nom: user.nom,
                prenom: user.prenom,
                email: user.email,
                idrole: user.idrole,
                roleName: user.role?.role,
                telephone: user.telephone,
                adresse: user.adresse,
                genre: user.genre,
                date_naissance: user.date_naissance,
                photo_profil: user.photo_profil,
                id_pharmacie: user.id_pharmacie || null,
            },
        };
    }
    async register(dto) {
        const existing = await this.prisma.utilisateur.findUnique({
            where: { email: dto.email },
        });
        if (existing) {
            throw new common_1.ConflictException('Cette adresse email est déjà utilisée.');
        }
        const hashedPassword = await bcrypt.hash(dto.motdepasse, 10);
        const user = await this.prisma.utilisateur.create({
            data: {
                nom: dto.nom,
                prenom: dto.prenom,
                email: dto.email,
                motdepasse: hashedPassword,
                telephone: dto.telephone,
                adresse: dto.adresse,
                idrole: 4,
                genre: dto.genre,
                date_naissance: dto.date_naissance ? new Date(dto.date_naissance) : null,
                datecreation: new Date(),
            },
        });
        return {
            message: 'Inscription réussie !',
            user: {
                id_utilisateur: user.id_utilisateur,
                nom: user.nom,
                prenom: user.prenom,
                email: user.email,
            },
        };
    }
    async getProfile(userId) {
        const user = await this.prisma.utilisateur.findUnique({
            where: { id_utilisateur: userId },
            include: { role: true },
        });
        if (!user) {
            throw new common_1.UnauthorizedException('Utilisateur non trouvé.');
        }
        const { motdepasse, ...result } = user;
        return result;
    }
};
exports.AuthService = AuthService;
exports.AuthService = AuthService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        jwt_1.JwtService])
], AuthService);
//# sourceMappingURL=auth.service.js.map