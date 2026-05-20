'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';

interface Message {
  id: string;
  text: string;
  sender: 'user' | 'ai';
  timestamp: Date;
  suggestions?: string[];
  relatedTopics?: string[];
}

interface QuizQuestion {
  question: string;
  options: string[];
  correct_answer: number;
  explanation: string;
}

interface Recommendation {
  recommended_courses: Array<{
    id: string;
    title: string;
    reason: string;
  }>;
  next_lessons: Array<{
    id: string;
    title: string;
    difficulty: string;
  }>;
  study_tips: string[];
}

export default function AITutor() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState('web-development');
  const [showQuiz, setShowQuiz] = useState(false);
  const [showRecommendations, setShowRecommendations] = useState(false);
  const [quiz, setQuiz] = useState<QuizQuestion[]>([]);
  const [recommendations, setRecommendations] = useState<Recommendation | null>(null);
  const [quizAnswers, setQuizAnswers] = useState<{[key: number]: number}>({});
  const [showQuizResults, setShowQuizResults] = useState(false);
  
  const router = useRouter();
  const { user, isAuthenticated } = useAuth();

  const courses = [
    { id: 'web-development', title: 'Web Development Fundamentals' },
    { id: 'python-programming', title: 'Python Programming' }
  ];

  useEffect(() => {
    // Message de bienvenue (différent si authentifié ou non)
    if (isAuthenticated) {
      setMessages([{
        id: '1',
        text: `Bonjour ${user?.name}! Je suis votre assistant IA pédagogique personnel. Je peux vous aider avec vos questions, générer des quiz personnalisés et vous donner des recommandations basées sur votre progrès. Comment puis-je vous aider aujourd'hui?`,
        sender: 'ai',
        timestamp: new Date(),
        suggestions: [
          "Posez-moi une question sur un cours",
          "Générez un quiz pour moi",
          "Donnez-moi des recommandations personnalisées"
        ]
      }]);
    } else {
      setMessages([{
        id: '1',
        text: "Bonjour! Je suis votre assistant IA pédagogique. En mode démo, je peux répondre à vos questions et générer des quiz. Pour des recommandations personnalisées et un suivi complet, veuillez vous connecter. Comment puis-je vous aider?",
        sender: 'ai',
        timestamp: new Date(),
        suggestions: [
          "Posez-moi une question sur la programmation",
          "Générez un quiz de démonstration",
          "En savoir plus sur les cours disponibles"
        ]
      }]);
    }
  }, [isAuthenticated, user]);

  const sendMessage = async () => {
    if (!inputMessage.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      text: inputMessage,
      sender: 'user',
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputMessage('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/ai-tutor/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: inputMessage,
          course_id: selectedCourse || undefined,
          user_id: user?.id || 'demo-user'
        })
      });

      if (response.ok) {
        const data = await response.json();
        const aiMessage: Message = {
          id: (Date.now() + 1).toString(),
          text: data.response,
          sender: 'ai',
          timestamp: new Date(),
          suggestions: data.suggestions,
          relatedTopics: data.relatedTopics
        };
        setMessages(prev => [...prev, aiMessage]);
      }
    } catch (error) {
      console.error('Error sending message:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const generateQuiz = async () => {
    if (!selectedCourse) {
      alert('Veuillez sélectionner un cours');
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch('/api/ai-tutor/quiz', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          course_id: selectedCourse,
          num_questions: 5
        })
      });

      if (response.ok) {
        const quizData = await response.json();
        setQuiz(quizData);
        setShowQuiz(true);
        setQuizAnswers({});
        setShowQuizResults(false);
      }
    } catch (error) {
      console.error('Error generating quiz:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const getRecommendations = async () => {
    if (!selectedCourse) {
      alert('Veuillez sélectionner un cours');
      return;
    }

    if (!isAuthenticated) {
      // Mode démo - recommandations génériques
      setRecommendations({
        recommended_courses: [
          { id: "web-development", title: "Web Development Fundamentals", reason: "Parfait pour débuter" },
          { id: "python-programming", title: "Python Programming", reason: "Excellent choix" }
        ],
        next_lessons: [
          { id: "html-basics", title: "HTML Basics", difficulty: "Débutant" },
          { id: "python-basics", title: "Python Basics", difficulty: "Débutant" }
        ],
        study_tips: [
          "Connectez-vous pour des recommandations personnalisées",
          "Pratiquez régulièrement",
          "Commencez par les bases"
        ]
      });
      setShowRecommendations(true);
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch('/api/ai-tutor/recommendations', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          user_id: user?.id,
          current_course_id: selectedCourse,
          progress: 0.5, // Simulé
          interests: ['programming', 'web development']
        })
      });

      if (response.ok) {
        const recData = await response.json();
        setRecommendations(recData);
        setShowRecommendations(true);
      }
    } catch (error) {
      console.error('Error getting recommendations:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const submitQuiz = () => {
    setShowQuizResults(true);
  };

  const calculateQuizScore = () => {
    let correct = 0;
    quiz.forEach((question, index) => {
      if (quizAnswers[index] === question.correct_answer) {
        correct++;
      }
    });
    return { correct, total: quiz.length, percentage: (correct / quiz.length) * 100 };
  };

  const handleSuggestionClick = (suggestion: string) => {
    setInputMessage(suggestion);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50">
      <div className="container-modern py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold gradient-text mb-2">Assistant IA Pédagogique</h1>
          <p className="text-gray-600">Votre compagnon d'apprentissage intelligent</p>
          
          {/* Bannière d'information pour non-authentifiés */}
          {!isAuthenticated && (
            <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-xl">
              <div className="flex items-center space-x-3">
                <div className="text-blue-600 text-xl">ℹ️</div>
                <div>
                  <p className="text-blue-800 font-medium">Mode Démo</p>
                  <p className="text-blue-600 text-sm">
                    Vous utilisez l'IA Tutor en mode démo. 
                    <a href="/auth/login" className="text-blue-700 underline hover:text-blue-800 ml-1">
                      Connectez-vous
                    </a>
                    {' '}pour accéder à des recommandations personnalisées et sauvegarder votre progression.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Zone de Chat */}
          <div className="lg:col-span-2">
            <div className="card p-6 h-[600px] flex flex-col">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-semibold">Discussion</h2>
                <div className="flex items-center space-x-2">
                  <select
                    value={selectedCourse}
                    onChange={(e) => setSelectedCourse(e.target.value)}
                    className="input-modern text-sm"
                  >
                    <option value="">Sélectionner un cours</option>
                    {courses.map(course => (
                      <option key={course.id} value={course.id}>
                        {course.title}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Messages */}
              <div className="flex-1 overflow-y-auto mb-4 space-y-4">
                {messages.map((message) => (
                  <div
                    key={message.id}
                    className={`flex ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[70%] p-4 rounded-xl ${
                        message.sender === 'user'
                          ? 'bg-gradient-to-r from-blue-500 to-purple-600 text-white'
                          : 'bg-gray-100 text-gray-800'
                      }`}
                    >
                      <p className="mb-2">{message.text}</p>
                      
                      {/* Suggestions */}
                      {message.suggestions && (
                        <div className="mt-3 space-y-1">
                          {message.suggestions.map((suggestion, index) => (
                            <button
                              key={index}
                              onClick={() => handleSuggestionClick(suggestion)}
                              className="block w-full text-left text-sm bg-white/20 hover:bg-white/30 rounded px-2 py-1 transition-colors"
                            >
                              💡 {suggestion}
                            </button>
                          ))}
                        </div>
                      )}

                      {/* Related Topics */}
                      {message.relatedTopics && (
                        <div className="mt-3 flex flex-wrap gap-1">
                          {message.relatedTopics.map((topic, index) => (
                            <span
                              key={index}
                              className="text-xs bg-white/20 rounded-full px-2 py-1"
                            >
                              {topic}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                ))}

                {isLoading && (
                  <div className="flex justify-start">
                    <div className="bg-gray-100 p-4 rounded-xl">
                      <div className="flex space-x-2">
                        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-100"></div>
                        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-200"></div>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Input */}
              <div className="flex space-x-2">
                <input
                  type="text"
                  value={inputMessage}
                  onChange={(e) => setInputMessage(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
                  placeholder="Posez votre question..."
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                  disabled={isLoading}
                />
                <button
                  onClick={sendMessage}
                  disabled={isLoading || !inputMessage.trim()}
                  className="btn-primary"
                >
                  Envoyer
                </button>
              </div>
            </div>
          </div>

          {/* Panneau latéral */}
          <div className="space-y-6">
            {/* Actions rapides */}
            <div className="card p-6">
              <h3 className="text-lg font-semibold mb-4">Actions rapides</h3>
              <div className="space-y-3">
                <button
                  onClick={generateQuiz}
                  disabled={isLoading || !selectedCourse}
                  className="w-full btn-secondary"
                >
                  📝 Générer un quiz
                </button>
                <button
                  onClick={getRecommendations}
                  disabled={isLoading || !selectedCourse}
                  className="w-full btn-secondary"
                >
                  🎯 Recommandations
                </button>
              </div>
            </div>

            {/* Quiz Modal */}
            {showQuiz && (
              <div className="card p-6">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-lg font-semibold">Quiz IA</h3>
                  <button
                    onClick={() => setShowQuiz(false)}
                    className="text-gray-500 hover:text-gray-700"
                  >
                    ✕
                  </button>
                </div>

                {!showQuizResults ? (
                  <div className="space-y-4">
                    {quiz.map((question, qIndex) => (
                      <div key={qIndex} className="border rounded-lg p-4">
                        <p className="font-medium mb-2">{question.question}</p>
                        <div className="space-y-2">
                          {question.options.map((option, oIndex) => (
                            <label key={oIndex} className="flex items-center space-x-2 cursor-pointer">
                              <input
                                type="radio"
                                name={`question-${qIndex}`}
                                value={oIndex}
                                onChange={() => setQuizAnswers({...quizAnswers, [qIndex]: oIndex})}
                                className="text-blue-600"
                              />
                              <span>{option}</span>
                            </label>
                          ))}
                        </div>
                      </div>
                    ))}
                    <button
                      onClick={submitQuiz}
                      disabled={Object.keys(quizAnswers).length !== quiz.length}
                      className="w-full btn-primary"
                    >
                      Soumettre les réponses
                    </button>
                  </div>
                ) : (
                  <div className="text-center">
                    {(() => {
                      const score = calculateQuizScore();
                      return (
                        <div>
                          <div className="text-4xl font-bold text-blue-600 mb-2">
                            {score.percentage.toFixed(0)}%
                          </div>
                          <p className="text-gray-600 mb-4">
                            {score.correct} / {score.total} réponses correctes
                          </p>
                          <div className="space-y-2">
                            {quiz.map((question, index) => (
                              <div key={index} className="text-left border rounded p-3">
                                <p className="font-medium text-sm">{question.question}</p>
                                <p className="text-xs text-gray-600 mt-1">
                                  {quizAnswers[index] === question.correct_answer ? '✅ Correct' : '❌ Incorrect'}
                                </p>
                                <p className="text-xs text-gray-500 mt-1">{question.explanation}</p>
                              </div>
                            ))}
                          </div>
                        </div>
                      );
                    })()}
                  </div>
                )}
              </div>
            )}

            {/* Recommandations Modal */}
            {showRecommendations && recommendations && (
              <div className="card p-6">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-lg font-semibold">Recommandations IA</h3>
                  <button
                    onClick={() => setShowRecommendations(false)}
                    className="text-gray-500 hover:text-gray-700"
                  >
                    ✕
                  </button>
                </div>

                <div className="space-y-4">
                  <div>
                    <h4 className="font-medium mb-2">Cours recommandés</h4>
                    <div className="space-y-2">
                      {recommendations.recommended_courses.map((course, index) => (
                        <div key={index} className="bg-gray-50 rounded p-3">
                          <p className="font-medium text-sm">{course.title}</p>
                          <p className="text-xs text-gray-600">{course.reason}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h4 className="font-medium mb-2">Leçons suivantes</h4>
                    <div className="space-y-2">
                      {recommendations.next_lessons.map((lesson, index) => (
                        <div key={index} className="bg-gray-50 rounded p-3">
                          <p className="font-medium text-sm">{lesson.title}</p>
                          <p className="text-xs text-gray-600">Difficulté: {lesson.difficulty}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h4 className="font-medium mb-2">Conseils d'étude</h4>
                    <div className="space-y-1">
                      {recommendations.study_tips.map((tip, index) => (
                        <p key={index} className="text-sm text-gray-600">💡 {tip}</p>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
