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
exports.UsersService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const bcrypt = __importStar(require("bcrypt"));
let UsersService = class UsersService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async findAll(currentRole, filterRole) {
        const where = {};
        if (filterRole) {
            where.idrole = filterRole;
        }
        if (currentRole === 4) {
            where.OR = [
                { idrole: 2 },
                { email: 'ai@pharmacare.com' }
            ];
        }
        else if (currentRole === 2) {
            where.OR = [
                { idrole: 4 },
                { email: 'ai@pharmacare.com' }
            ];
        }
        else if (currentRole !== 1) {
            throw new common_1.ForbiddenException('Accès non autorisé');
        }
        return this.prisma.utilisateur.findMany({
            where,
            select: {
                id_utilisateur: true,
                nom: true,
                prenom: true,
                email: true,
                telephone: true,
                adresse: true,
                idrole: true,
                datecreation: true,
                genre: true,
                statut_compte: true,
                last_active: true,
                role: true,
            },
            orderBy: { datecreation: 'desc' },
        });
    }
    async findOne(id) {
        const user = await this.prisma.utilisateur.findUnique({
            where: { id_utilisateur: id },
            select: {
                id_utilisateur: true,
                nom: true,
                prenom: true,
                email: true,
                telephone: true,
                adresse: true,
                idrole: true,
                datecreation: true,
                date_naissance: true,
                genre: true,
                statut_compte: true,
                photo_profil: true,
                last_active: true,
                role: true,
            },
        });
        if (!user)
            throw new common_1.NotFoundException('Utilisateur non trouvé');
        return user;
    }
    async update(id, data, currentUserId, currentRole) {
        if (currentRole !== 1 && id !== currentUserId) {
            throw new common_1.ForbiddenException('Accès non autorisé');
        }
        const updateData = {};
        if (data.nom)
            updateData.nom = data.nom;
        if (data.prenom)
            updateData.prenom = data.prenom;
        if (data.telephone)
            updateData.telephone = data.telephone;
        if (data.adresse)
            updateData.adresse = data.adresse;
        if (data.genre)
            updateData.genre = data.genre;
        if (data.date_naissance)
            updateData.date_naissance = new Date(data.date_naissance);
        if (currentRole === 1 && data.idrole) {
            updateData.idrole = data.idrole;
        }
        if (data.motdepasse) {
            updateData.motdepasse = await bcrypt.hash(data.motdepasse, 10);
        }
        return this.prisma.utilisateur.update({
            where: { id_utilisateur: id },
            data: updateData,
            select: {
                id_utilisateur: true,
                nom: true,
                prenom: true,
                email: true,
                telephone: true,
                adresse: true,
                idrole: true,
                genre: true,
                statut_compte: true,
                role: true,
            },
        });
    }
    async toggleStatus(id, status) {
        return this.prisma.utilisateur.update({
            where: { id_utilisateur: id },
            data: { statut_compte: status },
        });
    }
    async remove(id) {
        return this.prisma.utilisateur.delete({
            where: { id_utilisateur: id },
        });
    }
};
exports.UsersService = UsersService;
exports.UsersService = UsersService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], UsersService);
//# sourceMappingURL=users.service.js.map