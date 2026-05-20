import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    // Forward request to AI Tutor service
    const response = await fetch('http://172.18.0.6:8004/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body)
    });

    if (!response.ok) {
      throw new Error(`AI Tutor service responded with status: ${response.status}`);
    }

    const data = await response.json();
    return NextResponse.json(data);

  } catch (error) {
    console.error('Error forwarding to AI Tutor service:', error);
    
    // Fallback response if service is unavailable
    return NextResponse.json({
      response: "Désolé, je suis temporairement indisponible. Veuillez réessayer plus tard.",
      suggestions: [
        "Réessayez votre question",
        "Contactez le support technique",
        "Consultez la documentation du cours"
      ],
      relatedTopics: ["Support", "Documentation", "Aide"]
    }, { status: 200 });
  }
}
