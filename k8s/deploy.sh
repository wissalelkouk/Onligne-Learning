#!/bin/bash

# Script de déploiement Kubernetes pour la Learning Platform

set -e

echo "🚀 Déploiement de la Learning Platform sur Kubernetes..."

# Variables
NAMESPACE="learning-platform"
REGISTRY="your-registry.com"  # Changez ceci pour votre registre Docker
VERSION="v1.0.0"

# Fonction pour vérifier si un namespace existe
namespace_exists() {
    kubectl get namespace $1 > /dev/null 2>&1
}

# Fonction pour attendre qu'un pod soit prêt
wait_for_pod() {
    echo "⏳ Attente du pod $1..."
    kubectl wait --for=condition=ready pod -l app=$1 -n $NAMESPACE --timeout=300s
}

# Créer le namespace s'il n'existe pas
if ! namespace_exists $NAMESPACE; then
    echo "📦 Création du namespace $NAMESPACE..."
    kubectl apply -f 01-namespace.yaml
fi

# Déployer les ConfigMaps et Secrets
echo "⚙️ Déploiement des ConfigMaps et Secrets..."
kubectl apply -f 02-configmaps.yaml
kubectl apply -f 03-secrets.yaml

# Déployer les bases de données
echo "🗄️ Déploiement des bases de données..."
kubectl apply -f 04-databases.yaml

# Attendre que PostgreSQL soit prêt
echo "⏳ Attente de PostgreSQL..."
wait_for_pod postgres

# Attendre que MongoDB soit prêt
echo "⏳ Attente de MongoDB..."
wait_for_pod mongodb

# Attendre que Redis soit prêt
echo "⏳ Attente de Redis..."
wait_for_pod redis

# Attendre que MinIO soit prêt
echo "⏳ Attente de MinIO..."
wait_for_pod minio

# Déployer les services backend
echo "🔧 Déploiement des services backend..."
kubectl apply -f 05-backend-services.yaml

# Attendre que les services backend soient prêts
wait_for_pod course-service
wait_for_pod user-service
wait_for_pod analytics-service
wait_for_pod ai-tutor-service

# Déployer le frontend
echo "🎨 Déploiement du frontend..."
kubectl apply -f 06-frontend.yaml

# Attendre que le frontend soit prêt
wait_for_pod learning-portal
wait_for_pod nginx-gateway

# Déployer n8n
echo "🤖 Déploiement de n8n..."
kubectl apply -f 07-n8n.yaml

# Attendre que n8n soit prêt
wait_for_pod n8n

# Déployer l'Ingress
echo "🌐 Déploiement de l'Ingress..."
kubectl apply -f 08-ingress.yaml

# Déployer les autoscalers et quotas
echo "📊 Déploiement des autoscalers et quotas..."
kubectl apply -f 10-deployment-scripts.yaml

# Afficher le statut final
echo "✅ Déploiement terminé !"
echo ""
echo "📋 Statut des pods :"
kubectl get pods -n $NAMESPACE

echo ""
echo "🌐 Services exposés :"
kubectl get services -n $NAMESPACE

echo ""
echo "🔗 Ingress :"
kubectl get ingress -n $NAMESPACE

echo ""
echo "🎯 Accès à l'application :"
echo "   Learning Platform: http://learning-platform.local"
echo "   n8n: http://n8n.learning-platform.local"
echo "   Services API: http://services.learning-platform.local"

echo ""
echo "📝 Pour accéder à l'application localement, ajoutez à votre fichier /etc/hosts :"
echo "   127.0.0.1 learning-platform.local n8n.learning-platform.local services.learning-platform.local"

echo ""
echo "🔍 Pour vérifier les logs :"
echo "   kubectl logs -f deployment/learning-portal -n $NAMESPACE"
echo "   kubectl logs -f deployment/course-service -n $NAMESPACE"

echo ""
echo "📊 Pour surveiller les ressources :"
echo "   kubectl top pods -n $NAMESPACE"
echo "   kubectl get hpa -n $NAMESPACE"

echo ""
echo "🎉 Déploiement Kubernetes terminé avec succès !"
