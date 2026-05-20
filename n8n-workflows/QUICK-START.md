# 🚀 n8n Workflow - Quick Start Guide

## 🎯 Ce que vous devez faire dans n8n

### 1️⃣ Accédez à n8n
**URL**: http://localhost:5678  
**Login**: user / password

### 2️⃣ Créez le Workflow (5 minutes)

1. **New Workflow** → Nommez-le "Learning Platform Feedback Workflow"

2. **Ajoutez ces 8 nodes dans l'ordre**:

#### Node 1: Webhook ⚡
- Type: Webhook
- Method: POST  
- Path: `feedback-workflow`
- Response Code: 200

#### Node 2: Set 📝
- Ajoutez: `workflow_status` = "started"
- Ajoutez: `processing_time` = `{{ $now }}`

#### Node 3: Code 🧠
```javascript
// Récupérer les données du webhook
const inputData = $input.first().json;
const feedback = inputData.feedback || inputData; // Gérer les deux structures possibles

const enrichedData = {
  ...feedback,
  sentiment: feedback.rating >= 4 ? 'positive' : feedback.rating <= 2 ? 'negative' : 'neutral',
  priority: feedback.rating <= 2 ? 'high' : 'normal',
  category: feedback.feedbackType,
  needs_follow_up: feedback.rating <= 2,
  processed_at: new Date().toISOString()
};

// Extraire des mots-clés si commentaire existe
if (feedback.comment) {
  const keywords = feedback.comment.toLowerCase().match(/\b(important|excellent|problème|difficile|facile|utile|inutile|améliorer|suggérer)\b/g) || [];
  enrichedData.keywords = keywords;
}

return { json: enrichedData };
```

#### Node 4: IF 🔀
- Condition: `{{ $json.priority }}` égal à `high`

#### Node 5: Code (branche True) 📊
```javascript
// Récupérer les données enrichies
const enrichedData = $input.first().json;
const feedback = enrichedData;

const summary = {
  title: `Feedback ${feedback.sentiment} - ${feedback.feedbackType}`,
  description: `Note: ${feedback.rating}/5${feedback.comment ? ' - ' + feedback.comment.substring(0, 100) + '...' : ''}`,
  action_items: [],
  urgency: feedback.priority,
  tags: [feedback.sentiment, feedback.feedbackType, feedback.courseId]
};

// Générer des actions recommandées
if (feedback.rating <= 2) {
  summary.action_items.push('Investiguer les problèmes signalés');
  summary.action_items.push('Contacter l\'utilisateur pour plus de détails');
}

if (feedback.keywords && feedback.keywords.includes('améliorer')) {
  summary.action_items.push('Considérer les suggestions d\'amélioration');
}

if (feedback.sentiment === 'positive') {
  summary.action_items.push('Utiliser ce feedback comme témoignage');
}

return { json: summary };
```

#### Node 6: PostgreSQL 💾
- Host: `postgres`
- Database: `n8n_db`
- User: `user`
- Password: `password`
- Table: `feedback_table`
- Insert: course_id, rating, comment, sentiment, priority, processed_at

#### Node 7: Email (branche True) 📧
- To: `admin@learningplatform.com`
- Subject: `Nouveau Feedback Priorité Haute`
- Body: `Feedback reçu: {{ $json.courseId }} - Note: {{ $json.rating }}/5`

#### Node 8: HTTP Request 🌐
- URL: `http://learning-portal:3000/api/notifications`
- Method: POST
- Body: `{{ { type: 'feedback_processed', data: $json } }}`

### 3️⃣ Connectez les nodes

```
Webhook → Set → Code → IF
                     ├─ True → Code → Email
                     └─ False → PostgreSQL → HTTP Request
```

### 4️⃣ Testez & Activez

1. **Test**: Execute Workflow
2. **Save**: Sauvegardez
3. **Activate**: Bouton "On"

## 🧪 Test Final

Exécutez cette commande pour tester:
```bash
cd n8n-workflows && node test-webhook.js
```

## ✅ Résultat

Votre workflow automatise maintenant:
- ✅ Réception feedbacks via webhook
- ✅ Analyse de sentiment automatique  
- ✅ Stockage dans PostgreSQL
- ✅ Email alert pour feedbacks négatifs
- ✅ Notification au frontend

**Félicitations! Votre système d'automatisation est prêt!** 🎉

---

*Temps estimé: 5-10 minutes*
