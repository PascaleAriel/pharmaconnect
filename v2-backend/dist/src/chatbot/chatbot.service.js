"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ChatbotService = void 0;
const common_1 = require("@nestjs/common");
let ChatbotService = class ChatbotService {
    async generateResponse(userMessage) {
        const msg = userMessage.toLowerCase();
        if (msg.includes('bonjour') || msg.includes('salut') || msg.includes('hello')) {
            return `Bonjour ! Je suis votre Assistant Pharma IA. 👋\n\nJe suis là pour vous accompagner dans votre parcours de santé. Que ce soit pour :\n- Des conseils sur la posologie d'un médicament 💊\n- Des recommandations pour des symptômes légers 🤒\n- Des informations sur nos services en pharmacie 🏥\n\nComment puis-je vous aider aujourd'hui ?`;
        }
        if (msg.includes('paracétamol') || msg.includes('doliprane') || msg.includes('efferalgan')) {
            return `Le **Paracétamol** est l'un des médicaments les plus utilisés pour traiter la douleur et la fièvre. Voici quelques points essentiels :\n\n1. **Posologie adulte** : Généralement 500mg à 1g par prise.\n2. **Intervalle** : Il est CRUCIAL de respecter un délai de **6 heures** entre deux prises (4 heures minimum sur avis médical).\n3. **Dose maximale** : Ne jamais dépasser **4 grammes par 24h** pour un adulte.\n4. **Attention** : L'excès de paracétamol est toxique pour le foie.\n\nSouhaitez-vous que je vérifie si ce médicament est disponible dans votre pharmacie ?`;
        }
        if (msg.includes('rhume') || msg.includes('nez bouché') || msg.includes('toux')) {
            return `Il semble que vous ayez des symptômes de rhume. Voici mes recommandations :\n\n- **Lavage de nez** : Utilisez du sérum physiologique ou un spray à l'eau de mer plusieurs fois par jour.\n- **Hydratation** : Buvez beaucoup d'eau ou des tisanes chaudes.\n- **Repos** : Votre corps a besoin d'énergie pour lutter contre le virus.\n- **Médicaments** : Si vous avez de la fièvre, privilégiez le paracétamol.\n\n⚠️ **Note** : Si la fièvre persiste plus de 3 jours ou si vous avez des difficultés à respirer, je vous conseille vivement de demander une **Consultation en Ligne** avec un de nos pharmaciens via l'onglet dédié.`;
        }
        if (msg.includes('ordonnance') || msg.includes('prescription')) {
            return `En tant qu'IA, je ne peux pas délivrer d'ordonnance officielle. 📜\n\nCependant, **PharmaCare** propose un service de **Consultation en Ligne**.\n\n**Comment faire ?**\n1. Cliquez sur le bouton **"Consulter"** en haut de votre messagerie.\n2. Remplissez le formulaire avec vos symptômes.\n3. Un de nos pharmaciens analysera votre cas et pourra vous envoyer une **ordonnance numérique** directement ici même s'il le juge nécessaire.\n\nC'est rapide et sécurisé !`;
        }
        if (msg.includes('prix') || msg.includes('coûte')) {
            return "Pour connaître le prix exact d'un produit, vous pouvez consulter notre catalogue en ligne dans l'onglet 'Produits'. Les prix peuvent légèrement varier selon les officines. Avez-vous un produit spécifique en tête ?";
        }
        if (msg.includes('antibiotique')) {
            return `Les **antibiotiques** sont des médicaments puissants qui luttent contre les infections bactériennes (et non virales).\n\n⚠️ **Règles d'or** :\n1. Ne jamais les prendre sans ordonnance.\n2. **Terminer le traitement** même si vous vous sentez mieux, pour éviter l'antibiorésistance.\n3. Respecter scrupuleusement les horaires de prise.\n\nSouhaitez-vous que je vous explique la différence entre une infection virale et bactérienne ?`;
        }
        if (msg.includes('allergie') || msg.includes('rhume des foins')) {
            return `Pour vos allergies, plusieurs solutions existent :\n\n- **Antihistaminiques** : Réduisent la réaction allergique (éternuements, yeux qui grattent).\n- **Corticoïdes locaux** : Très efficaces pour le nez bouché chronique.\n- **Éviction** : Limitez l'exposition aux allergènes connus (pollens, acariens).\n\n**Important** : Certains antihistaminiques peuvent provoquer de la somnolence. Lisez bien la notice avant de conduire.`;
        }
        if (msg.includes('merci') || msg.includes('thanks')) {
            return "Je vous en prie ! C'est un plaisir de vous aider. Prenez bien soin de vous et n'hésitez pas si vous avez d'autres questions. 😊";
        }
        return `Je comprends votre question concernant "${userMessage}". \n\nEn tant qu'IA, je vous suggère de :\n1. Vérifier la notice de votre médicament.\n2. Ne pas pratiquer l'automédication prolongée.\n3. En cas de doute, parler à un professionnel.\n\nPuis-je vous apporter des précisions sur la **posologie**, les **contre-indications** ou nos **services de santé** ?`;
    }
};
exports.ChatbotService = ChatbotService;
exports.ChatbotService = ChatbotService = __decorate([
    (0, common_1.Injectable)()
], ChatbotService);
//# sourceMappingURL=chatbot.service.js.map