import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const feedbackData = await request.json();
    
    // Valider les données
    if (!feedbackData.courseId || !feedbackData.rating || !feedbackData.feedbackType) {
      return NextResponse.json(
        { error: 'Données de feedback invalides' },
        { status: 400 }
      );
    }

    // Enrichir les données avec des informations supplémentaires
    const enrichedFeedback = {
      ...feedbackData,
      timestamp: new Date().toISOString(),
      userAgent: request.headers.get('user-agent'),
      ip: request.headers.get('x-forwarded-for') || 'unknown',
      platform: 'learning-portal',
      version: '1.0.0'
    };

    // Stocker dans la base de données (simulation)
    console.log('Feedback received:', enrichedFeedback);
    
    // En réalité, vous stockeriez dans PostgreSQL ou MongoDB
    // await db.collection('feedback').insertOne(enrichedFeedback);

    // Déclencher le workflow n8n
    try {
      const n8nResponse = await fetch('http://localhost:5678/webhook/feedback-workflow', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          feedback: enrichedFeedback,
          trigger: 'user-feedback',
          timestamp: new Date().toISOString()
        })
      });

      if (n8nResponse.ok) {
        console.log('n8n workflow triggered successfully');
      } else {
        console.error('Failed to trigger n8n workflow');
      }
    } catch (n8nError) {
      console.error('Error triggering n8n workflow:', n8nError);
      // Continuer même si n8n ne répond pas
    }

    return NextResponse.json({
      success: true,
      message: 'Feedback enregistré avec succès',
      feedbackId: `feedback_${Date.now()}`
    });

  } catch (error) {
    console.error('Error processing feedback:', error);
    return NextResponse.json(
      { error: 'Erreur lors du traitement du feedback' },
      { status: 500 }
    );
  }
}

export async function GET() {
  // Endpoint pour récupérer les statistiques de feedback
  try {
    // En réalité, vous feriez une requête à votre base de données
    const mockStats = {
      totalFeedbacks: 1250,
      averageRating: 4.3,
      last24Hours: 45,
      byType: {
        course: 890,
        lesson: 360
      }
    };

    return NextResponse.json(mockStats);
  } catch (error) {
    console.error('Error fetching feedback stats:', error);
    return NextResponse.json(
      { error: 'Erreur lors de la récupération des statistiques' },
      { status: 500 }
    );
  }
}
