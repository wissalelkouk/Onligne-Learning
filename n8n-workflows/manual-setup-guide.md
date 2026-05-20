# Guide de Configuration Manuelle n8n - Workflow Feedback

## 🎯 Objectif

Configurer manuellement le workflow d'automatisation des feedbacks dans n8n.

## 🔧 Étape 1: Accès à n8n

1. **URL**: http://localhost:5678
2. **Identifiants**: 
   - Username: `user`
   - Password: `password`

## 📋 Étape 2: Création du Workflow

### 2.1 Nouveau Workflow
1. Cliquez sur **"New Workflow"**
2. Nommez-le **"Learning Platform Feedback Workflow"**

### 2.2 Node 1: Webhook Trigger
1. Ajoutez un node **"Webhook"**
2. Configurez-le:
   - **HTTP Method**: `POST`
   - **Path**: `feedback-workflow`
   - **Authentication**: `None`
   - **Response Code**: `200`
   - **Response Body**: `{"status": "success"}`

### 2.3 Node 2: Set Metadata
1. Ajoutez un node **"Set"**
2. Configurez les valeurs:
   - `workflow_status` = `started`
   - `processing_time` = `{{ $now }}`

### 2.4 Node 3: Code (Enrichment)
1. Ajoutez un node **"Code"**
2. Collez ce code JavaScript:

```javascript
// Enrichissement des données de feedback
const feedback = $input.first().json.feedback;

// Ajouter des analyses basées sur le contenu
const enrichedData = {
  ...feedback,
  sentiment: feedback.rating >= 4 ? 'positive' : feedback.rating <= 2 ? 'negative' : 'neutral',
  priority: feedback.rating <= 2 ? 'high' : 'normal',
  category: feedback.feedbackType,
  needs_follow_up: feedback.rating <= 2 || feedback.comment.toLowerCase().includes('problème'),
  processed_at: new Date().toISOString()
};

// Extraire des mots-clés du commentaire
if (feedback.comment) {
  const keywords = feedback.comment.toLowerCase().match(/\b(important|excellent|problème|difficile|facile|utile|inutile|améliorer|suggérer)\b/g) || [];
  enrichedData.keywords = keywords;
}

return { json: enrichedData };
```

### 2.5 Node 4: IF (High Priority Check)
1. Ajoutez un node **"IF"**
2. Condition:
   - **Value 1**: `{{ $json.priority }}`
   - **Operation**: `equal`
   - **Value 2**: `high`

### 2.6 Node 5: Code (AI Summary) - Branche "True"
1. Ajoutez un node **"Code"**
2. Connectez-le à la branche "True" du node IF
3. Collez ce code:

```javascript
// Générer un résumé IA du feedback
const feedback = $input.first().json;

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

### 2.7 Node 6: PostgreSQL - Branche principale
1. Ajoutez un node **"PostgreSQL"**
2. Configurez la connexion:
   - **Host**: `postgres`
   - **Port**: `5432`
   - **Database**: `n8n_db`
   - **User**: `user`
   - **Password**: `password`
3. Operation: `Insert`
4. Table: `feedback_table`
5. Columns:
   - `course_id` = `{{ $json.courseId }}`
   - `rating` = `{{ $json.rating }}`
   - `comment` = `{{ $json.comment }}`
   - `sentiment` = `{{ $json.sentiment }}`
   - `priority` = `{{ $json.priority }}`
   - `processed_at` = `{{ $json.processed_at }}`

### 2.8 Node 7: Send Email - Branche "True"
1. Ajoutez un node **"Send Email"**
2. Configurez:
   - **From**: `noreply@learningplatform.com`
   - **To**: `admin@learningplatform.com`
   - **Subject**: `Nouveau Feedback Priorité Haute`
   - **Message**: `Un nouveau feedback de haute priorité a été reçu:\n\nCours: {{ $json.courseId }}\nNote: {{ $json.rating }}/5\nCommentaire: {{ $json.comment }}\n\nSentiment: {{ $json.sentiment }}\nUrgence: {{ $json.priority }}`

### 2.9 Node 8: HTTP Request - Après PostgreSQL
1. Ajoutez un node **"HTTP Request"**
2. Configurez:
   - **URL**: `http://learning-portal:3000/api/notifications`
   - **Method**: `POST`
   - **Body**: JSON
   - **JSON Body**: `{{ { type: 'feedback_processed', data: $json, timestamp: $now } }}`

## 🔗 Étape 3: Connexions

Connectez les nodes dans cet ordre:

```
Webhook → Set → Code → IF
                     ├─ True → Code (AI Summary) → Email
                     └─ False → PostgreSQL → HTTP Request
```

## 🚀 Étape 4: Test et Activation

1. **Test du Webhook**:
   ```bash
   curl -X POST http://localhost:5678/webhook/feedback-workflow \
     -H "Content-Type: application/json" \
     -d '{"feedback":{"courseId":"test","rating":5,"comment":"Test"}}'
   ```

2. **Activation**:
   - Cliquez sur **"Execute Workflow"**
   - Puis sur **"Save"**
   - Activez le workflow avec le bouton **"On"**

## ✅ Étape 5: Vérification

1. **Vérifiez la base de données**:
   ```sql
   SELECT * FROM feedback_table ORDER BY processed_at DESC LIMIT 5;
   ```

2. **Testez depuis le frontend**:
   - Allez sur http://localhost:3000/courses
   - Laissez un feedback
   - Vérifiez qu'il apparaît dans le dashboard http://localhost:3000/feedback

## 🎉 Résultat

Votre workflow n8n est maintenant configuré et automatise:
- ✅ **Réception** des feedbacks via webhook
- ✅ **Enrichissement** avec analyse de sentiment
- ✅ **Stockage** dans PostgreSQL
- ✅ **Notifications** email pour priorité haute
- ✅ **Notifications** au frontend

## 📊 Monitoring

- **Dashboard n8n**: http://localhost:5678
- **Executions**: Onglet "Executions" dans le workflow
- **Logs**: Vérifiez les logs d'exécution

**Workflow prêt!** 🚀
