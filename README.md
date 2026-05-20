# Online Learning Platform

Plateforme d'apprentissage en ligne avec architecture microservices.

## 🏗️ Architecture

Le projet utilise une architecture microservices avec les composants suivants:

### Frontend
- **Learning Portal**: Interface utilisateur (Next.js)
  - Port: 3000

### Services Backend
- **Course Service**: Gestion des cours
  - Port: 8001
- **User Service**: Gestion des utilisateurs
  - Port: 8002
- **Analytics Service**: Analyse et statistiques
  - Port: 8003
- **AI Tutor Service**: Tutor IA intelligent
  - Port: 8004

### Infrastructure
- **Nginx Gateway**: Reverse proxy et load balancer
  - Ports: 80, 443
- **PostgreSQL**: Base de données relationnelle
  - Port: 5432
- **MongoDB**: Base de données NoSQL
  - Port: 27017
- **Redis**: Cache et message broker
  - Port: 6379
- **MinIO**: Stockage d'objets (S3-compatible)
  - Ports: 9000 (API), 9001 (Console)
- **n8n**: Automatisation des workflows
  - Port: 5678

## 🚀 Démarrage rapide

### Prérequis
- Docker
- Docker Compose

### Lancer tous les services

```bash
docker-compose up -d
```

### Arrêter les services

```bash
docker-compose down
```

## 📁 Structure du projet

```
online-learning-platform/
├── frontend/
│   └── learning-portal/       # Application Next.js
├── services/
│   ├── course-service/        # Service de gestion des cours
│   ├── user-service/          # Service de gestion des utilisateurs
│   ├── analytics-service/     # Service d'analyse
│   └── ai-tutor-service/      # Service de tutor IA
├── infra/
│   └── nginx.conf             # Configuration Nginx
├── k8s/                       # Manifests Kubernetes
├── scripts/                   # Scripts utilitaires
├── docs/                      # Documentation
└── docker-compose.yml         # Orchestration Docker
```

## 🔧 Configuration

### Variables d'environnement

Les services sont configurés via `docker-compose.yml`. Pour la production, créez un fichier `.env` avec vos variables personnalisées.

### Base de données

- **PostgreSQL**: `courses_db`
  - User: `user`
  - Password: `password`
- **MongoDB**: Données par défaut
- **Redis**: Sans authentification (développement)

### n8n

- URL: http://localhost:5678
- Email: wissalkouk@gmail.com
- Password: admin123

## 🌐 Accès aux services

Une fois les services démarrés:

- **Frontend**: http://localhost:3000
- **API Gateway**: http://localhost
- **n8n**: http://localhost:5678
- **MinIO Console**: http://localhost:9001

## 📦 Déploiement Kubernetes

Des manifests Kubernetes sont disponibles dans le dossier `k8s/`:

```bash
kubectl apply -f k8s/
```

## 🛠️ Développement

### Frontend (Learning Portal)

```bash
cd frontend/learning-portal
npm install
npm run dev
```

### Services Backend

Chaque service peut être développé indépendamment:

```bash
cd services/<service-name>
npm install
npm start
```

## 📝 Technologies

- **Frontend**: Next.js, React, TailwindCSS
- **Backend**: Node.js, Express
- **Base de données**: PostgreSQL, MongoDB, Redis
- **Stockage**: MinIO
- **Orchestration**: Docker, Docker Compose, Kubernetes
- **Automatisation**: n8n

## 🤝 Contribution

Les contributions sont les bienvenues! N'hésitez pas à ouvrir une issue ou un pull request.

## 📄 Licence

Ce projet est sous licence MIT.
