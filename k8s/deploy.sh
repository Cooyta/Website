#!/bin/bash

# Bor Platform Kubernetes Deployment Script
# This script deploys the complete Bor platform to Kubernetes

set -e

echo "🚀 Deploying Bor Platform to Kubernetes..."

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Function to print colored output
print_status() {
    echo -e "${GREEN}[INFO]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Check if kubectl is available
if ! command -v kubectl &> /dev/null; then
    print_error "kubectl is not installed. Please install kubectl first."
    exit 1
fi

# Check if we're connected to a cluster
if ! kubectl cluster-info &> /dev/null; then
    print_error "Not connected to a Kubernetes cluster. Please configure kubectl."
    exit 1
fi

print_status "Connected to Kubernetes cluster"

# Create namespace
print_status "Creating namespace..."
kubectl apply -f k8s/namespace.yaml

# Deploy ConfigMaps
print_status "Deploying ConfigMaps..."
kubectl apply -f k8s/configmap.yaml
kubectl apply -f k8s/nginx-config.yaml
kubectl apply -f k8s/monitoring-config.yaml
kubectl apply -f k8s/grafana-config.yaml

# Deploy Secrets
print_status "Deploying Secrets..."
kubectl apply -f k8s/monitoring-services.yaml

# Deploy monitoring stack
print_status "Deploying monitoring stack..."
kubectl apply -f k8s/monitoring-deployment.yaml
kubectl apply -f k8s/monitoring-services.yaml

# Deploy application
print_status "Deploying application..."
kubectl apply -f k8s/deployment.yaml
kubectl apply -f k8s/service.yaml

# Deploy Ingress and HPA
print_status "Deploying Ingress and HPA..."
kubectl apply -f k8s/ingress-hpa.yaml

# Wait for deployments to be ready
print_status "Waiting for deployments to be ready..."

# Wait for Prometheus
print_status "Waiting for Prometheus..."
kubectl wait --for=condition=available --timeout=300s deployment/prometheus -n bor-platform

# Wait for Grafana
print_status "Waiting for Grafana..."
kubectl wait --for=condition=available --timeout=300s deployment/grafana -n bor-platform

# Wait for Bor frontend
print_status "Waiting for Bor frontend..."
kubectl wait --for=condition=available --timeout=300s deployment/bor-frontend -n bor-platform

# Wait for Bor backend
print_status "Waiting for Bor backend..."
kubectl wait --for=condition=available --timeout=300s deployment/bor-backend -n bor-platform

print_status "🎉 Deployment completed successfully!"
echo ""
echo "📊 Access URLs:"
echo "  Grafana: http://grafana.bor-platform.svc.cluster.local:3000"
echo "  Prometheus: http://prometheus.bor-platform.svc.cluster.local:9090"
echo "  Alertmanager: http://alertmanager.bor-platform.svc.cluster.local:9093"
echo ""
echo "🔧 To access from outside the cluster, set up Ingress or port-forwarding"
echo "📝 Don't forget to:"
echo "  - Update ConfigMaps with your actual configuration"
echo "  - Set up SSL certificates for production"
echo "  - Configure external DNS for your domain"
echo "  - Update Grafana admin password in the secret"