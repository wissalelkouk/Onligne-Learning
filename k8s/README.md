# Déploiement Kubernetes - Learning Platform

## 📋 Description

Ce dossier contient tous les fichiers nécessaires pour déployer la plateforme d'apprentissage en ligne sur Kubernetes.

## 🏗️ Architecture

```
learning-platform/
├── k8s/
│   ├── 01-namespace.yaml          # Namespace dédié
│   ├── 02-configmaps.yaml         # ConfigMaps (configuration)
│   ├── 03-secrets.yaml            # Secrets (mots de passe, clés)
│   ├── 04-databases.yaml          # Bases de données (PostgreSQL, MongoDB, Redis, MinIO)
│   ├── 05-backend-services.yaml  # Services backend (APIs)
│   ├── 06-frontend.yaml           # Frontend (Next.js) + NGINX Gateway
│   ├── 07-n8n.yaml               # n8n avec sa base de données
│   ├── 08-ingress.yaml           # Ingress NGINX pour le routage externe
│   ├── 09-dockerfiles.md         # Dockerfiles pour chaque service
│   ├── 10-deployment-scripts.yaml # HPAs, quotas, network policies
│   ├── deploy.sh                 # Script de déploiement automatisé
│   └── README.md                 # Ce fichier
```

## 🚀 Déploiement rapide

### Prérequis

1. **Cluster Kubernetes** (local ou cloud)
2. **kubectl** configuré
3. **Docker** installé
4. **Registry Docker** (Docker Hub, AWS ECR, etc.)

### Étape 1 : Construire les images Docker

```bash
# Construire et pousser les images
docker build -t your-registry.com/course-service:v1.0.0 ./services/course-service
docker build -t your-registry.com/user-service:v1.0.0 ./services/user-service
docker build -t your-registry.com/analytics-service:v1.0.0 ./services/analytics-service
docker build -t your-registry.com/ai-tutor-service:v1.0.0 ./services/ai-tutor-service
docker build -t your-registry.com/learning-portal:v1.0.0 ./frontend/learning-portal

# Pousser vers le registry
docker push your-registry.com/course-service:v1.0.0
docker push your-registry.com/user-service:v1.0.0
docker push your-registry.com/analytics-service:v1.0.0
docker push your-registry.com/ai-tutor-service:v1.0.0
docker push your-registry.com/learning-portal:v1.0.0
```

### Étape 2 : Mettre à jour les images

Modifiez les fichiers YAML pour remplacer `online-learning-platform/*:latest` par vos images `your-registry.com/*:v1.0.0`.

### Étape 3 : Déployer

```bash
# Rendre le script exécutable
chmod +x deploy.sh

# Exécuter le déploiement
./deploy.sh
```

## 🌐 Accès à l'application

Une fois le déploiement terminé, ajoutez à votre fichier `/etc/hosts` :

```bash
127.0.0.1 learning-platform.local n8n.learning-platform.local services.learning-platform.local
```

### URLs d'accès

- **Learning Platform** : http://learning-platform.local
- **n8n** : http://n8n.learning-platform.local
- **Services API** : http://services.learning-platform.local

## 🔧 Configuration

### Variables d'environnement

Les configurations sont dans `02-configmaps.yaml` :

- **Base de données** : Hosts, ports, noms
- **Services** : URLs de communication interne
- **n8n** : Configuration d'authentification
- **MinIO** : Configuration du stockage

### Secrets

Les secrets sont dans `03-secrets.yaml` (encodés en base64) :

- **Mots de passe bases de données**
- **Secret JWT**
- **Mots de passe n8n**
- **Credentials MinIO**

## 📊 Monitoring et Scaling

### Horizontal Pod Autoscalers

Chaque service a un HPA configuré :

- **Frontend** : 3-15 replicas
- **Backend services** : 2-10 replicas
- **n8n** : 2-5 replicas

### Resource Limits

Limits configurés pour chaque pod :
- **CPU** : 250m - 1000m
- **Memory** : 256Mi - 1Gi

### Health Checks

Tous les services ont des liveness et readiness probes.

## 🔍 Commandes utiles

```bash
# Voir les pods
kubectl get pods -n learning-platform

# Voir les services
kubectl get services -n learning-platform

# Voir l'Ingress
kubectl get ingress -n learning-platform

# Logs d'un service
kubectl logs -f deployment/course-service -n learning-platform

# Scale manuel
kubectl scale deployment course-service --replicas=5 -n learning-platform

# Voir les HPAs
kubectl get hpa -n learning-platform

# Ressources utilisées
kubectl top pods -n learning-platform
```

## 🛠️ Dépannage

### Problèmes courants

1. **Images non trouvées** : Vérifiez que les images sont bien poussées dans le registry
2. **Pods en CrashLoopBackOff** : Vérifiez les logs avec `kubectl logs`
3. **Services non accessibles** : Vérifiez l'Ingress et les endpoints
4. **Base de données inaccessible** : Vérifiez que les secrets sont corrects

### Nettoyage

```bash
# Supprimer tout le déploiement
kubectl delete namespace learning-platform

# Ou supprimer fichier par fichier
kubectl delete -f .
```

## 🔒 Sécurité

- **Network Policies** : Isolation du namespace
- **Resource Quotas** : Limites de ressources
- **Secrets** : Mots de passe non en clair
- **RBAC** : Permissions configurées (à implémenter)

## 📈 Performance

- **Load Balancing** : NGINX Ingress Controller
- **Auto-scaling** : HPAs basés sur CPU/Memory
- **Caching** : Redis pour les données fréquemment accédées
- **CDN** : Peut être ajouté devant l'Ingress

## 🔄 Mises à jour

```bash
# Mettre à jour une image
kubectl set image deployment/course-service course-service=your-registry.com/course-service:v1.1.0 -n learning-platform

# Rollback
kubectl rollout undo deployment/course-service -n learning-platform

# Statut du rollout
kubectl rollout status deployment/course-service -n learning-platform
```

## 📚 Documentation supplémentaire

- [Kubernetes Documentation](https://kubernetes.io/docs/)
- [NGINX Ingress Controller](https://kubernetes.github.io/ingress-nginx/)
- [Horizontal Pod Autoscaling](https://kubernetes.io/docs/tasks/run-application/horizontal-pod-autoscale/)
