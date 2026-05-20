// Script pour tester le webhook n8n

async function testWebhook() {
  console.log('🧪 Test du webhook n8n...');
  
  try {
    const webhookUrl = 'http://localhost:5678/webhook/feedback-workflow';
    
    const testPayload = {
      feedback: {
        courseId: 'web-development',
        rating: 5,
        comment: 'Test webhook n8n - excellent système!',
        feedbackType: 'course',
        userId: 'test-user'
      },
      timestamp: new Date().toISOString(),
      source: 'test-script'
    };
    
    console.log('📤 Envoi au webhook:', webhookUrl);
    console.log('📋 Payload:', JSON.stringify(testPayload, null, 2));
    
    const response = await fetch(webhookUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(testPayload)
    });
    
    if (response.ok) {
      const result = await response.text();
      console.log('✅ Webhook testé avec succès!');
      console.log('📄 Réponse:', result);
    } else {
      console.log('❌ Erreur webhook:', response.status, response.statusText);
    }
    
    console.log('\n🔧 Instructions:');
    console.log('1. Configurez le workflow manuellement: http://localhost:5678');
    console.log('2. Suivez le guide: manual-setup-guide.md');
    console.log('3. Testez à nouveau ce script');
    
  } catch (error) {
    console.error('❌ Erreur lors du test:', error.message);
    console.log('💡 Assurez-vous que n8n est démarré: docker-compose up n8n');
  }
}

// Exécuter le test
if (require.main === module) {
  testWebhook();
}

module.exports = { testWebhook };
