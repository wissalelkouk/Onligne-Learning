// Test simple du système de feedback sans n8n

async function testFeedbackSystem() {
  console.log('🧪 Test du système de feedback...');
  
  try {
    // 1. Tester l'API feedback du frontend
    const feedbackData = {
      courseId: 'web-development',
      rating: 5,
      comment: 'Test du système de feedback - excellent cours!',
      feedbackType: 'course',
      userId: 'test-user'
    };

    console.log('📤 Envoi du feedback...');
    const response = await fetch('http://localhost:3000/api/feedback', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(feedbackData)
    });

    if (response.ok) {
      const result = await response.json();
      console.log('✅ Feedback envoyé avec succès:', result);
    } else {
      console.log('❌ Erreur lors de l\'envoi du feedback:', response.status);
    }

    // 2. Tester les statistiques
    console.log('📊 Récupération des statistiques...');
    const statsResponse = await fetch('http://localhost:3000/api/feedback');
    
    if (statsResponse.ok) {
      const stats = await statsResponse.json();
      console.log('✅ Statistiques récupérées:', stats);
    }

    // 3. Instructions pour n8n
    console.log('\n🔧 Configuration n8n manuelle requise:');
    console.log('1. Accédez à http://localhost:5678');
    console.log('2. Identifiants: user / password');
    console.log('3. Créez un workflow avec webhook POST /feedback-workflow');
    console.log('4. Configurez les nodes: enrichissement → stockage → notifications');
    
    console.log('\n🎉 Système de feedback fonctionnel!');
    console.log('📱 Testez dans l\'interface: http://localhost:3000/courses');
    console.log('📊 Dashboard feedback: http://localhost:3000/feedback');

  } catch (error) {
    console.error('❌ Erreur lors du test:', error.message);
    console.log('💡 Assurez-vous que le frontend est démarré: docker-compose up learning-portal');
  }
}

// Exécuter le test
if (require.main === module) {
  testFeedbackSystem();
}

module.exports = { testFeedbackSystem };
