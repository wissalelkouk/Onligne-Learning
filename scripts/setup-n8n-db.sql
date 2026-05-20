-- Script pour créer la base de données n8n
-- Connectez-vous à PostgreSQL et exécutez ces commandes

-- Créer la base de données n8n
CREATE DATABASE n8n_db;

-- Créer l'utilisateur n8n
CREATE USER n8n_user WITH ENCRYPTED PASSWORD 'n8n_password';

-- Donner les privilèges à l'utilisateur n8n
GRANT ALL PRIVILEGES ON DATABASE n8n_db TO n8n_user;

-- Donner les privilèges sur le schéma public
\c n8n_db;
GRANT ALL ON SCHEMA public TO n8n_user;
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO n8n_user;
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO n8n_user;

-- Créer la table pour les feedbacks (si elle n'existe pas déjà)
CREATE TABLE IF NOT EXISTS feedback_table (
    id SERIAL PRIMARY KEY,
    course_id VARCHAR(255) NOT NULL,
    rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
    comment TEXT,
    sentiment VARCHAR(20) CHECK (sentiment IN ('positive', 'negative', 'neutral')),
    priority VARCHAR(20) CHECK (priority IN ('high', 'normal')),
    category VARCHAR(50),
    needs_follow_up BOOLEAN DEFAULT FALSE,
    keywords TEXT[],
    processed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    user_id VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Créer des index pour optimiser les performances
CREATE INDEX IF NOT EXISTS idx_feedback_course_id ON feedback_table(course_id);
CREATE INDEX IF NOT EXISTS idx_feedback_rating ON feedback_table(rating);
CREATE INDEX IF NOT EXISTS idx_feedback_sentiment ON feedback_table(sentiment);
CREATE INDEX IF NOT EXISTS idx_feedback_priority ON feedback_table(priority);
CREATE INDEX IF NOT EXISTS idx_feedback_processed_at ON feedback_table(processed_at);

-- Insérer quelques données de test
INSERT INTO feedback_table (course_id, rating, comment, sentiment, priority, category, user_id) VALUES
('web-development', 5, 'Excellent cours! Très bien structuré.', 'positive', 'normal', 'course', 'user123'),
('python-programming', 4, 'Bon contenu mais pourrait utiliser plus d''exemples pratiques.', 'positive', 'normal', 'course', 'user456'),
('web-development', 2, 'Difficile à suivre, manque d''exemples.', 'negative', 'high', 'course', 'user789');

-- Vérifier la création
SELECT 'Base de données n8n créée avec succès!' as status;
