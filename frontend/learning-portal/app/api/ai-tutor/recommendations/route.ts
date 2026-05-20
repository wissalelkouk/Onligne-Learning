import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    // Forward request to the AI Tutor service
    const response = await fetch('http://172.18.0.6:8004/recommendations', {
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
    
    // Fallback recommendations if service is unavailable
    return NextResponse.json({
      recommended_courses: [
        {
          id: "web-development",
          title: "Web Development Fundamentals",
          reason: "Excellent point de départ pour débuter"
        }
      ],
      next_lessons: [
        {
          id: "html-basics",
          title: "HTML Basics",
          difficulty: "Débutant"
        }
      ],
      study_tips: [
        "Pratiquez régulièrement",
        "Commencez par les bases",
        "Ne hésitez pas à poser des questions"
      ]
    }, { status: 200 });
  }
}
