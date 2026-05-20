// Script pour configurer le workflow n8n de feedback

const n8nUrl = 'http://localhost:5678';
const n8nCredentials = {
  username: 'user',
  password: 'password'
};

// Configuration du workflow de feedback
const feedbackWorkflow = {
  name: "Learning Platform Feedback Workflow",
  active: true,
  nodes: [
    {
      parameters: {
        httpMethod: "POST",
        path: "feedback-workflow",
        options: {}
      },
      id: "webhook-1",
      name: "Webhook Feedback",
      type: "n8n-nodes-base.webhook",
      typeVersion: 1,
      position: [240, 300]
    },
    {
      parameters: {
        values: {
          string: [
            { name: "workflow_status", value: "started" },
            { name: "processing_time", value: "={{ $now }}" }
          ]
        },
        options: {}
      },
      id: "set-1",
      name: "Add Metadata",
      type: "n8n-nodes-base.set",
      typeVersion: 1,
      position: [460, 300]
    },
    {
      parameters: {
        jsCode: `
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
  const keywords = feedback.comment.toLowerCase().match(/\\b(important|excellent|problème|difficile|facile|utile|inutile|améliorer|suggérer)\\b/g) || [];
  enrichedData.keywords = keywords;
}

return { json: enrichedData };
        `
      },
      id: "code-1",
      name: "Enrich Data",
      type: "n8n-nodes-base.code",
      typeVersion: 2,
      position: [680, 300]
    },
    {
      parameters: {
        conditions: {
          options: { caseSensitive: true, leftValue: "", typeValidation: "strict" },
          conditions: [
            {
              id: "condition-1",
              leftValue: "={{ $json.priority }}",
              rightValue: "high",
              operator: { type: "string", operation: "equals" }
            }
          ],
          combinator: "and"
        },
        options: {}
      },
      id: "if-1",
      name: "High Priority Check",
      type: "n8n-nodes-base.if",
      typeVersion: 1,
      position: [900, 300]
    },
    {
      parameters: {
        jsCode: `
// Générer un résumé IA du feedback
const feedback = $input.first().json;

const summary = {
  title: \`Feedback \${feedback.sentiment} - \${feedback.feedbackType}\`,
  description: \`Note: \${feedback.rating}/5\${feedback.comment ? ' - ' + feedback.comment.substring(0, 100) + '...' : ''}\`,
  action_items: [],
  urgency: feedback.priority,
  tags: [feedback.sentiment, feedback.feedbackType, feedback.courseId]
};

// Générer des actions recommandées
if (feedback.rating <= 2) {
  summary.action_items.push('Investiguer les problèmes signalés');
  summary.action_items.push('Contacter l\\'utilisateur pour plus de détails');
}

if (feedback.keywords && feedback.keywords.includes('améliorer')) {
  summary.action_items.push('Considérer les suggestions d\\'amélioration');
}

if (feedback.sentiment === 'positive') {
  summary.action_items.push('Utiliser ce feedback comme témoignage');
}

return { json: summary };
        `
      },
      id: "code-2",
      name: "AI Summary",
      type: "n8n-nodes-base.code",
      typeVersion: 2,
      position: [1120, 200]
    },
    {
      parameters: {
        operation: "create",
        tableId: "feedback_table",
        columnMappings: {
          mappings: [
            { column: "course_id", value: "={{ $json.courseId }}", type: "string" },
            { column: "rating", value: "={{ $json.rating }}", type: "number" },
            { column: "comment", value: "={{ $json.comment }}", type: "string" },
            { column: "sentiment", value: "={{ $json.sentiment }}", type: "string" },
            { column: "priority", value: "={{ $json.priority }}", type: "string" },
            { column: "processed_at", value: "={{ $json.processed_at }}", type: "dateTime" }
          ]
        },
        options: {}
      },
      id: "postgres-1",
      name: "Store in PostgreSQL",
      type: "n8n-nodes-base.postgres",
      typeVersion: 2,
      position: [1120, 400]
    },
    {
      parameters: {
        fromEmail: "noreply@learningplatform.com",
        toEmail: "admin@learningplatform.com",
        subject: "Nouveau Feedback Priorité Haute",
        text: "Un nouveau feedback de haute priorité a été reçu:\\n\\nCours: {{ $json.courseId }}\\nNote: {{ $json.rating }}/5\\nCommentaire: {{ $json.comment }}\\n\\nSentiment: {{ $json.sentiment }}\\nUrgence: {{ $json.priority }}",
        options: {}
      },
      id: "email-1",
      name: "Send Alert Email",
      type: "n8n-nodes-base.emailSend",
      typeVersion: 1,
      position: [1340, 200]
    },
    {
      parameters: {
        url: "http://learning-portal:3000/api/notifications",
        sendBody: true,
        specifyBody: "json",
        jsonBody: "={{ { type: 'feedback_processed', data: $json, timestamp: $now } }}",
        options: {}
      },
      id: "http-1",
      name: "Notify Platform",
      type: "n8n-nodes-base.httpRequest",
      typeVersion: 3,
      position: [1340, 400]
    }
  ],
  connections: {
    "webhook-1": {
      main: [[{ node: "set-1", type: "main", index: 0 }]]
    },
    "set-1": {
      main: [[{ node: "code-1", type: "main", index: 0 }]]
    },
    "code-1": {
      main: [[{ node: "if-1", type: "main", index: 0 }]]
    },
    "if-1": {
      main: [
        [
          { node: "code-2", type: "main", index: 0 },
          { node: "postgres-1", type: "main", index: 0 }
        ],
        [
          { node: "postgres-1", type: "main", index: 0 }
        ]
      ]
    },
    "code-2": {
      main: [[{ node: "email-1", type: "main", index: 0 }]]
    },
    "postgres-1": {
      main: [[{ node: "http-1", type: "main", index: 0 }]]
    }
  }
};

async function setupN8nWorkflow() {
  try {
    console.log('🚀 Configuration du workflow n8n de feedback...');
    
    // 1. Authentification à n8n
    const authResponse = await fetch(`${n8nUrl}/rest/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(n8nCredentials)
    });
    
    if (!authResponse.ok) {
      throw new Error('Échec de l\'authentification à n8n');
    }
    
    const { data: authData } = await authResponse.json();
    const token = authData.token;
    
    // 2. Création du workflow
    const workflowResponse = await fetch(`${n8nUrl}/rest/workflows`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(feedbackWorkflow)
    });
    
    if (!workflowResponse.ok) {
      throw new Error('Échec de la création du workflow');
    }
    
    const workflow = await workflowResponse.json();
    console.log('✅ Workflow créé avec succès:', workflow.data.name);
    
    // 3. Activation du workflow
    const activateResponse = await fetch(`${n8nUrl}/rest/workflows/${workflow.data.id}/activate`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    
    if (activateResponse.ok) {
      console.log('✅ Workflow activé avec succès');
    }
    
    // 4. Test du webhook
    const webhookUrl = `${n8nUrl}/webhook/feedback-workflow`;
    console.log('🔗 Webhook URL:', webhookUrl);
    
    const testPayload = {
      feedback: {
        courseId: 'test-course',
        rating: 5,
        comment: 'Test workflow setup',
        feedbackType: 'course',
        userId: 'test-user'
      },
      timestamp: new Date().toISOString(),
      source: 'setup-script'
    };
    
    const testResponse = await fetch(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(testPayload)
    });
    
    if (testResponse.ok) {
      console.log('✅ Webhook testé avec succès');
    }
    
    console.log('🎉 Configuration n8n terminée!');
    console.log('📊 Dashboard disponible: http://localhost:5678');
    
  } catch (error) {
    console.error('❌ Erreur lors de la configuration:', error.message);
    console.log('💡 Assurez-vous que n8n est démarré: docker-compose up n8n');
  }
}

// Exécuter la configuration
if (require.main === module) {
  setupN8nWorkflow();
}

module.exports = { setupN8nWorkflow, feedbackWorkflow };
