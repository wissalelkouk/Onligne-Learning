import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    // Forward request to AI Tutor service
    const response = await fetch('http://172.18.0.6:8004/quiz/generate', {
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
    
    // Fallback quiz if service is unavailable
    return NextResponse.json([
      {
        question: "Quel est le principal avantage de l'apprentissage en ligne?",
        options: [
          "Flexibilité horaire",
          "Coût réduit",
          "Accès global",
          "Toutes ces réponses"
        ],
        correct_answer: 3,
        explanation: "L'apprentissage en ligne offre tous ces avantages : flexibilité, coût réduit et accès mondial."
      }
    ], { status: 200 });
  }
}
