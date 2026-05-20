'use client';

import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';

interface FeedbackData {
  courseId: string;
  lessonId?: string;
  rating: number;
  comment: string;
  feedbackType: 'course' | 'lesson' | 'platform';
  userId?: string;
}

interface FeedbackSystemProps {
  courseId: string;
  lessonId?: string;
  type: 'course' | 'lesson';
}

export default function FeedbackSystem({ courseId, lessonId, type }: FeedbackSystemProps) {
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const { user, isAuthenticated } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!isAuthenticated) {
      alert('Veuillez vous connecter pour laisser un feedback');
      return;
    }

    if (rating === 0) {
      alert('Veuillez sélectionner une note');
      return;
    }

    setIsSubmitting(true);

    const feedbackData: FeedbackData = {
      courseId,
      lessonId,
      rating,
      comment,
      feedbackType: type,
      userId: user?.id
    };

    try {
      // Envoyer le feedback au backend
      const response = await fetch('/api/feedback', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(feedbackData)
      });

      if (response.ok) {
        setIsSubmitted(true);
        // Déclencher le workflow n8n
        await triggerN8nWorkflow(feedbackData);
      } else {
        throw new Error('Erreur lors de la soumission du feedback');
      }
    } catch (error) {
      console.error('Error submitting feedback:', error);
      alert('Erreur lors de la soumission. Veuillez réessayer.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const triggerN8nWorkflow = async (feedbackData: FeedbackData) => {
    try {
      // Déclencher le workflow n8n via webhook
      await fetch('http://host.docker.internal:5678/webhook/feedback-workflow', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          feedback: feedbackData,
          timestamp: new Date().toISOString(),
          source: 'learning-platform'
        })
      });
    } catch (error) {
      console.error('Error triggering n8n workflow:', error);
      // Ne pas bloquer l'expérience utilisateur si n8n ne répond pas
    }
  };

  if (isSubmitted) {
    return (
      <div className="bg-green-50 border border-green-200 rounded-xl p-6 text-center">
        <div className="text-green-600 text-4xl mb-2">✅</div>
        <h3 className="text-green-800 font-semibold mb-2">Merci pour votre feedback!</h3>
        <p className="text-green-600 text-sm">
          Votre contribution nous aide à améliorer la plateforme.
        </p>
      </div>
    );
  }

  return (
    <div className="card p-6">
      <h3 className="text-lg font-semibold mb-4">
        Feedback {type === 'course' ? 'du cours' : 'de la leçon'}
      </h3>
      
      {!isAuthenticated && (
        <div className="mb-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
          <p className="text-yellow-800 text-sm">
            <a href="/auth/login" className="text-yellow-700 underline hover:text-yellow-800">
              Connectez-vous
            </a>
            {' '}pour laisser un feedback
          </p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Rating */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Note globale
          </label>
          <div className="flex space-x-2">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                onClick={() => setRating(star)}
                disabled={!isAuthenticated}
                className={`text-2xl transition-colors ${
                  star <= rating
                    ? 'text-yellow-400 hover:text-yellow-500'
                    : 'text-gray-300 hover:text-gray-400'
                } ${!isAuthenticated ? 'cursor-not-allowed' : 'cursor-pointer'}`}
              >
                ⭐
              </button>
            ))}
          </div>
        </div>

        {/* Comment */}
        <div>
          <label htmlFor="comment" className="block text-sm font-medium text-gray-700 mb-2">
            Commentaires (optionnel)
          </label>
          <textarea
            id="comment"
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            disabled={!isAuthenticated}
            rows={4}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100 disabled:cursor-not-allowed"
            placeholder="Partagez votre expérience..."
          />
        </div>

        {/* Submit */}
        <button
          type="submit"
          disabled={!isAuthenticated || isSubmitting || rating === 0}
          className="w-full btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isSubmitting ? 'Envoi en cours...' : 'Envoyer le feedback'}
        </button>
      </form>
    </div>
  );
}
