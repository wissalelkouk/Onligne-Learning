# Workflow n8n - Automatisation Feedback

## 🎯 Objectif

Automatiser la collecte, l'analyse et le traitement des feedbacks utilisateurs sur la plateforme d'apprentissage.

## 🔄 Architecture du Workflow

### 1. **Déclenchement (Webhook)**
- **Endpoint**: `POST /webhook/feedback-workflow`
- **Source**: Frontend Learning Portal
- **Déclencheur**: Nouveau feedback utilisateur

### 2. **Enrichissement des Données**
```javascript
// Analyse automatique du feedback
{
  sentiment: "positive|negative|neutral",
  priority: "high|normal", 
  category: "course|lesson|platform",
  needs_follow_up: boolean,
  keywords: ["important", "problème", "améliorer"]
}
```

### 3. **Analyse et Classification**
- **Sentiment Analysis**: Basé sur la note (1-5)
- **Priority Detection**: Notes ≤ 2 = haute priorité
- **Keyword Extraction**: Mots-clés du commentaire
- **Follow-up Required**: Détection automatique

### 4. **Stockage Structuré**
- **Base de données**: PostgreSQL
- **Table**: `feedback_table`
- **Champs enrichis**: sentiment, priority, keywords, processed_at

### 5. **Notifications Automatiques**
- **Email Alert**: Priorité haute → admin@learningplatform.com
- **Platform Notification**: API call vers learning-portal
- **Dashboard Update**: Mise à jour en temps réel

## 📊 Flux de Données

```
User Feedback → Webhook → Enrichment → Classification → Storage → Notifications
     ↓              ↓           ↓            ↓          ↓           ↓
  Frontend     n8n Webhook   Code Node    IF Node   PostgreSQL  Email/HTTP
```

## 🛠️ Configuration Technique

### Services Requis
- **n8n**: `http://localhost:5678`
- **PostgreSQL**: `feedback_table`
- **Learning Portal**: `http://localhost:3000`
- **Email Service**: Configuration SMTP

### Variables d'Environnement
```bash
N8N_BASIC_AUTH_ACTIVE=true
N8N_BASIC_AUTH_USER=admin
N8N_BASIC_AUTH_PASSWORD=admin
POSTGRES_HOST=postgres
POSTGRES_DB=learning_platform
```

## 🎯 Cas d'Usage

### 1. **Feedback Positif** (Note 4-5)
- Sentiment: "positive"
- Priority: "normal"
- Actions: Stockage + témoignage potentiel

### 2. **Feedback Négatif** (Note 1-2)
- Sentiment: "negative" 
- Priority: "high"
- Actions: Stockage + email alert + follow-up requis

### 3. **Feedback Neutre** (Note 3)
- Sentiment: "neutral"
- Priority: "normal"
- Actions: Stockage standard

## 📈 Métriques Suivies

### KPIs Principaux
- **Total Feedbacks**: Nombre total de retours
- **Average Rating**: Note moyenne globale
- **Sentiment Distribution**: Répartition positif/négatif/neutre
- **Response Time**: Temps de traitement du workflow
- **Follow-up Rate**: Taux de suivi requis

### Alertes Configurées
- **High Priority Feedback**: Email immédiat
- **Negative Sentiment Spike**: Alerte si > 30% négatifs
- **Low Rating Trend**: Alerte si baisse continue

## 🚀 Déploiement

### 1. Démarrer n8n
```bash
docker-compose up -d n8n
```

### 2. Configurer le Workflow
```bash
cd n8n-workflows
node setup-feedback-workflow.js
```

### 3. Vérifier le Webhook
```bash
curl -X POST http://localhost:5678/webhook/feedback-workflow \
  -H "Content-Type: application/json" \
  -d '{"feedback":{"courseId":"test","rating":5}}'
```

### 4. Accéder au Dashboard
- **n8n Interface**: http://localhost:5678
- **Feedback Dashboard**: http://localhost:3000/feedback

## 🔧 Personnalisation

### Ajouter de Nouvelles Analyses
```javascript
// Dans le node "Enrich Data"
const customAnalysis = {
  difficulty_level: analyzeDifficulty(feedback.comment),
  topic_relevance: extractTopics(feedback.comment),
  user_engagement: calculateEngagement(feedback)
};
```

### Configurer des Notifications Supplémentaires
- **Slack**: Intégration pour notifications d'équipe
- **Discord**: Canal de feedback en temps réel
- **Teams**: Intégration Microsoft Teams

### Étendre le Stockage
- **MongoDB**: Pour feedbacks non-structurés
- **Elasticsearch**: Pour recherche avancée
- **Redis**: Pour cache et métriques temps réel

## 📋 Monitoring

### Logs n8n
```bash
docker-compose logs n8n --tail=50
```

### Statistiques Workflow
- **Executions**: Nombre de fois exécuté
- **Success Rate**: Taux de réussite
- **Execution Time**: Temps moyen d'exécution
- **Error Rate**: Taux d'erreurs

### Alertes de Performance
- **Workflow Timeout**: > 30 secondes
- **API Failures**: Taux d'erreur > 5%
- **Database Issues**: Connexions échouées

## 🔒 Sécurité

### Webhook Security
- **Authentication**: Basic auth activé
- **Rate Limiting**: Limitation des requêtes
- **Input Validation**: Validation des données entrantes

### Data Protection
- **PII Removal**: Suppression données personnelles
- **Encryption**: Chiffrement des commentaires sensibles
- **Retention Policy**: Politique de rétention des données

## 🎉 Résultats Attendus

### Amélioration Continue
- **Feedback Loop**: Boucle de rétroaction active
- **Quality Monitoring**: Surveillance qualité en temps réel
- **User Satisfaction**: Suivi satisfaction utilisateur

### Efficacité Opérationnelle
- **Automation**: Réduction du travail manuel de 80%
- **Response Time**: Temps de réponse divisé par 4
- **Data Insights**: Analyse prédictive des tendances

### Business Intelligence
- **Trend Analysis**: Identification des tendances
- **Course Optimization**: Optimisation basée feedback
- **User Retention**: Amélioration rétention utilisateur

---

## 📞 Support

Pour toute question sur le workflow n8n:
- **Documentation**: https://docs.n8n.io
- **Community**: https://community.n8n.io
- **Issues**: Créer un ticket dans le projet

**Workflow créé avec succès!** 🚀
