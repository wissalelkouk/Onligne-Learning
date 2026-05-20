'use client';

import { useState, useEffect } from 'react';

interface FeedbackStats {
  totalFeedbacks: number;
  averageRating: number;
  last24Hours: number;
  byType: {
    course: number;
    lesson: number;
  };
}

interface FeedbackItem {
  id: string;
  courseId: string;
  rating: number;
  comment: string;
  feedbackType: string;
  timestamp: string;
  userId?: string;
}

export default function FeedbackDashboard() {
  const [stats, setStats] = useState<FeedbackStats | null>(null);
  const [recentFeedbacks, setRecentFeedbacks] = useState<FeedbackItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchFeedbackData();
  }, []);

  const fetchFeedbackData = async () => {
    try {
      // Récupérer les statistiques
      const statsResponse = await fetch('/api/feedback');
      const statsData = await statsResponse.json();
      setStats(statsData);

      // Simuler des feedbacks récents (en réalité, viendrait de la base de données)
      const mockFeedbacks: FeedbackItem[] = [
        {
          id: '1',
          courseId: 'web-development',
          rating: 5,
          comment: 'Excellent cours! Très bien structuré.',
          feedbackType: 'course',
          timestamp: new Date(Date.now() - 3600000).toISOString(),
          userId: 'user123'
        },
        {
          id: '2',
          courseId: 'python-programming',
          rating: 4,
          comment: 'Bon contenu mais pourrait utiliser plus dexemples pratiques.',
          feedbackType: 'course',
          timestamp: new Date(Date.now() - 7200000).toISOString(),
          userId: 'user456'
        },
        {
          id: '3',
          courseId: 'web-development',
          rating: 5,
          comment: 'Leçons très claires et faciles à suivre.',
          feedbackType: 'lesson',
          timestamp: new Date(Date.now() - 10800000).toISOString(),
          userId: 'user789'
        }
      ];
      setRecentFeedbacks(mockFeedbacks);
    } catch (error) {
      console.error('Error fetching feedback data:', error);
    } finally {
      setLoading(false);
    }
  };

  const renderStars = (rating: number) => {
    return Array.from({ length: 5 }, (_, i) => (
      <span key={i} className={i < rating ? 'text-yellow-400' : 'text-gray-300'}>
        ⭐
      </span>
    ));
  };

  const formatDate = (timestamp: string) => {
    return new Date(timestamp).toLocaleString('fr-FR');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50">
        <div className="container-modern py-8">
          <div className="text-center">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            <p className="mt-2 text-gray-600">Chargement des données...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50">
      <div className="container-modern py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold gradient-text mb-2">Dashboard Feedback</h1>
          <p className="text-gray-600">Analyse des retours utilisateurs et métriques</p>
        </div>

        {/* Statistiques */}
        {stats && (
          <div className="grid md:grid-cols-4 gap-6 mb-8">
            <div className="card p-6 text-center">
              <div className="text-3xl font-bold text-blue-600 mb-2">
                {stats.totalFeedbacks}
              </div>
              <p className="text-gray-600">Total Feedbacks</p>
            </div>
            <div className="card p-6 text-center">
              <div className="text-3xl font-bold text-green-600 mb-2">
                {stats.averageRating.toFixed(1)}
              </div>
              <p className="text-gray-600">Note Moyenne</p>
            </div>
            <div className="card p-6 text-center">
              <div className="text-3xl font-bold text-purple-600 mb-2">
                {stats.last24Hours}
              </div>
              <p className="text-gray-600">Dernières 24h</p>
            </div>
            <div className="card p-6 text-center">
              <div className="text-3xl font-bold text-orange-600 mb-2">
                {stats.byType.course + stats.byType.lesson}
              </div>
              <p className="text-gray-600">Types de Feedback</p>
            </div>
          </div>
        )}

        {/* Feedbacks Récents */}
        <div className="card p-6">
          <h2 className="text-xl font-semibold mb-4">Feedbacks Récents</h2>
          <div className="space-y-4">
            {recentFeedbacks.map((feedback) => (
              <div key={feedback.id} className="border-b border-gray-200 pb-4 last:border-b-0">
                <div className="flex justify-between items-start mb-2">
                  <div className="flex items-center space-x-2">
                    {renderStars(feedback.rating)}
                    <span className="text-sm text-gray-500">
                      {feedback.rating}/5
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="text-xs text-gray-500">
                      {formatDate(feedback.timestamp)}
                    </span>
                    <div className="text-xs text-gray-400">
                      {feedback.feedbackType === 'course' ? 'Cours' : 'Leçon'}
                    </div>
                  </div>
                </div>
                {feedback.comment && (
                  <p className="text-gray-700 text-sm mb-2">{feedback.comment}</p>
                )}
                <div className="text-xs text-gray-500">
                  Course ID: {feedback.courseId}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Workflow n8n Status */}
        <div className="card p-6 mt-6">
          <h2 className="text-xl font-semibold mb-4">Statut du Workflow n8n</h2>
          <div className="grid md:grid-cols-3 gap-4">
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
              <span className="text-sm text-gray-700">Webhook Actif</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
              <span className="text-sm text-gray-700">Automatisation Opérationnelle</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
              <span className="text-sm text-gray-700">Notifications Envoyées</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
