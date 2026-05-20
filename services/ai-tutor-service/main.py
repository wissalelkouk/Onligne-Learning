from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Dict, Optional
import json
import random
from datetime import datetime

app = FastAPI(title="AI Tutor Service", description="Service d'assistance pédagogique IA")

# Ajouter le middleware CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],  # Frontend URLs
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allow_headers=["*"],
)

# Modèles de données
class ChatMessage(BaseModel):
    message: str
    course_id: Optional[str] = None
    lesson_id: Optional[str] = None
    user_id: Optional[str] = None

class ChatResponse(BaseModel):
    response: str
    suggestions: List[str]
    related_topics: List[str]

class QuizQuestion(BaseModel):
    question: str
    options: List[str]
    correct_answer: int
    explanation: str

class QuizRequest(BaseModel):
    course_id: str
    lesson_id: Optional[str] = None
    difficulty: str = "medium"
    num_questions: int = 5

class RecommendationRequest(BaseModel):
    user_id: str
    current_course_id: str
    progress: float
    interests: List[str] = []

class RecommendationResponse(BaseModel):
    recommended_courses: List[Dict]
    next_lessons: List[Dict]
    study_tips: List[str]

# Base de données simulée
COURSE_CONTENT = {
    "web-development": {
        "title": "Web Development Fundamentals",
        "topics": ["HTML", "CSS", "JavaScript", "React", "Node.js"],
        "lessons": [
            {"id": "html-basics", "title": "HTML Basics", "content": "HTML is the foundation of web pages..."},
            {"id": "css-styling", "title": "CSS Styling", "content": "CSS makes web pages beautiful..."},
            {"id": "js-intro", "title": "JavaScript Introduction", "content": "JavaScript adds interactivity..."}
        ]
    },
    "python-programming": {
        "title": "Python Programming",
        "topics": ["Variables", "Functions", "Classes", "Modules", "Frameworks"],
        "lessons": [
            {"id": "python-basics", "title": "Python Basics", "content": "Python is a versatile language..."},
            {"id": "data-structures", "title": "Data Structures", "content": "Lists, tuples, dictionaries..."}
        ]
    }
}

QUIZ_DATABASE = {
    "web-development": [
        {
            "question": "What does HTML stand for?",
            "options": ["Hyper Text Markup Language", "High Tech Modern Language", "Home Tool Markup Language", "Hyperlinks and Text Markup Language"],
            "correct": 0,
            "explanation": "HTML stands for Hyper Text Markup Language, the standard markup language for creating web pages."
        },
        {
            "question": "Which CSS property is used to change the text color?",
            "options": ["text-color", "color", "font-color", "text-style"],
            "correct": 1,
            "explanation": "The CSS 'color' property is used to change the text color of an element."
        },
        {
            "question": "What is the correct JavaScript syntax to change the content of an HTML element?",
            "options": ["document.getElement('p').innerHTML = 'Hello';", "document.getElementById('p').innerHTML = 'Hello';", "#p.innerHTML = 'Hello';", "document.getElementByName('p').innerHTML = 'Hello';"],
            "correct": 1,
            "explanation": "document.getElementById('p').innerHTML = 'Hello'; is the correct syntax to change content of an element with id 'p'."
        }
    ],
    "python-programming": [
        {
            "question": "Which keyword is used to define a function in Python?",
            "options": ["func", "def", "function", "define"],
            "correct": 1,
            "explanation": "The 'def' keyword is used to define a function in Python."
        },
        {
            "question": "What is the correct file extension for Python files?",
            "options": [".py", ".python", ".pt", ".pyth"],
            "correct": 0,
            "explanation": "Python files use the .py extension."
        }
    ]
}

@app.get("/")
async def root():
    return {"message": "AI Tutor Service is running", "version": "1.0.0"}

@app.post("/chat", response_model=ChatResponse)
async def chat_with_ai(message: ChatMessage):
    """Chat Q&A contextuel basé sur le contenu du cours"""
    
    # Simulation de réponse IA basée sur le contexte
    course_context = ""
    if message.course_id and message.course_id in COURSE_CONTENT:
        course = COURSE_CONTENT[message.course_id]
        course_context = f" Context: {course['title']}. Topics: {', '.join(course['topics'])}."
    
    # Génération de réponse contextuelle
    responses = [
        f"Bonne question! {course_context} Voici une explication détaillée...",
        f"Intéressant! Dans le cadre de ce cours{course_context}, je vous suggère de...",
        f"Excellent point! Pour bien comprendre ce concept{course_context}, pensez à...",
        f"C'est une question pertinente! {course_context} La meilleure approche est..."
    ]
    
    # Suggestions basées sur le message
    suggestions = [
        "Voulez-vous voir un exemple pratique?",
        "Souhaitez-vous approfondir ce sujet?",
        "Préférez-vous une explication plus simple?",
        "Voulez-vous faire un exercice sur ce point?"
    ]
    
    # Sujets connexes
    related_topics = ["Concepts de base", "Applications pratiques", "Exercices", "Ressources supplémentaires"]
    
    return ChatResponse(
        response=random.choice(responses),
        suggestions=random.sample(suggestions, 3),
        related_topics=related_topics[:3]
    )

@app.post("/quiz/generate", response_model=List[QuizQuestion])
async def generate_quiz(request: QuizRequest):
    """Génération de quiz personnalisés"""
    
    if request.course_id not in QUIZ_DATABASE:
        raise HTTPException(status_code=404, detail="Course not found")
    
    quiz_questions = QUIZ_DATABASE[request.course_id]
    
    # Sélection aléatoire des questions
    selected_questions = random.sample(
        quiz_questions, 
        min(request.num_questions, len(quiz_questions))
    )
    
    # Conversion en format QuizQuestion
    result = []
    for q in selected_questions:
        result.append(QuizQuestion(
            question=q["question"],
            options=q["options"],
            correct_answer=q["correct"],
            explanation=q["explanation"]
        ))
    
    return result

@app.post("/recommendations", response_model=RecommendationResponse)
async def get_recommendations(request: RecommendationRequest):
    """Recommandations personnalisées basées sur le progrès et les intérêts"""
    
    # Simulation de recommandations basées sur le progrès
    if request.progress < 0.3:
        # Débutant - recommandations de base
        recommended_courses = [
            {"id": "web-development", "title": "Web Development Fundamentals", "reason": "Parfait pour débuter"},
            {"id": "python-programming", "title": "Python Programming", "reason": "Excellent pour les débutants"}
        ]
        next_lessons = [
            {"id": "html-basics", "title": "HTML Basics", "difficulty": "Débutant"},
            {"id": "python-basics", "title": "Python Basics", "difficulty": "Débutant"}
        ]
        study_tips = [
            "Commencez par les concepts fondamentaux",
            "Pratiquez régulièrement avec des exercices simples",
            "Ne sautez pas les bases!"
        ]
    elif request.progress < 0.7:
        # Intermédiaire
        recommended_courses = [
            {"id": "advanced-javascript", "title": "Advanced JavaScript", "reason": "Progrès logique"},
            {"id": "data-science", "title": "Data Science with Python", "reason": "Exploitez vos connaissances Python"}
        ]
        next_lessons = [
            {"id": "react-components", "title": "React Components", "difficulty": "Intermédiaire"},
            {"id": "data-structures", "title": "Data Structures", "difficulty": "Intermédiaire"}
        ]
        study_tips = [
            "Travaillez sur des projets pratiques",
            "Collaborez avec d'autres apprenants",
            "Explorez des cas d'usage réels"
        ]
    else:
        # Avancé
        recommended_courses = [
            {"id": "machine-learning", "title": "Machine Learning", "reason": "Défi avancé"},
            {"id": "cloud-architecture", "title": "Cloud Architecture", "reason": "Compétences recherchées"}
        ]
        next_lessons = [
            {"id": "system-design", "title": "System Design", "difficulty": "Avancé"},
            {"id": "performance-optimization", "title": "Performance Optimization", "difficulty": "Avancé"}
        ]
        study_tips = [
            "Concentrez-vous sur l'optimisation",
            "Contribuez à des projets open source",
            "Mentorez d'autres apprenants"
        ]
    
    # Filtrer par intérêts si spécifiés
    if request.interests:
        recommended_courses = [
            course for course in recommended_courses 
            if any(interest.lower() in course["title"].lower() for interest in request.interests)
        ]
    
    return RecommendationResponse(
        recommended_courses=recommended_courses[:3],
        next_lessons=next_lessons[:2],
        study_tips=study_tips[:3]
    )

@app.get("/courses/{course_id}/content")
async def get_course_content(course_id: str):
    """Obtenir le contenu d'un cours pour le contexte IA"""
    
    if course_id not in COURSE_CONTENT:
        raise HTTPException(status_code=404, detail="Course not found")
    
    return COURSE_CONTENT[course_id]

@app.get("/health")
async def health_check():
    """Vérification de santé du service"""
    return {
        "status": "healthy",
        "timestamp": datetime.now().isoformat(),
        "services": {
            "chat": "operational",
            "quiz_generation": "operational", 
            "recommendations": "operational"
        }
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8004)