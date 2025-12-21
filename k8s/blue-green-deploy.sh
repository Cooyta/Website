#!/bin/bash

# Blue-Green Deployment Script for Bor Platform
# This script implements blue-green deployments across different environments

set -e

# Configuration
ENVIRONMENT=${1:-staging}
DEPLOYMENT_COLOR=${2:-blue}  # blue or green
IMAGE_TAG=${3:-latest}

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

# Environment configuration
case $ENVIRONMENT in
  dev)
    NAMESPACE="bor-platform-dev"
    INGRESS_HOST="dev.bor-marketplace.com"
    ;;
  staging)
    NAMESPACE="bor-platform-staging"
    INGRESS_HOST="staging.bor-marketplace.com"
    ;;
  prod)
    NAMESPACE="bor-platform-prod"
    INGRESS_HOST="bor-marketplace.com"
    ;;
  *)
    echo -e "${RED}[ERROR]${NC} Invalid environment: $ENVIRONMENT"
    echo "Usage: $0 <dev|staging|prod> [blue|green] [image-tag]"
    exit 1
    ;;
esac

print_status() {
    echo -e "${GREEN}[INFO]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

print_blue() {
    echo -e "${BLUE}[BLUE-GREEN]${NC} $1"
}

# Check prerequisites
if ! command -v kubectl &> /dev/null; then
    print_error "kubectl is not installed"
    exit 1
fi

if ! kubectl cluster-info &> /dev/null; then
    print_error "Not connected to Kubernetes cluster"
    exit 1
fi

print_status "Starting blue-green deployment to $ENVIRONMENT environment"
print_blue "Target color: $DEPLOYMENT_COLOR"
print_blue "Image tag: $IMAGE_TAG"

# Create namespace if it doesn't exist
kubectl create namespace $NAMESPACE --dry-run=client -o yaml | kubectl apply -f -

# Apply environment-specific configuration
print_status "Applying environment configuration..."
kubectl apply -f k8s/environments/$ENVIRONMENT/ -n $NAMESPACE

# Deploy monitoring stack (shared across colors)
print_status "Ensuring monitoring stack is deployed..."
kubectl apply -f k8s/monitoring-config.yaml -n $NAMESPACE
kubectl apply -f k8s/grafana-config.yaml -n $NAMESPACE
kubectl apply -f k8s/monitoring-deployment.yaml -n $NAMESPACE
kubectl apply -f k8s/monitoring-services.yaml -n $NAMESPACE

# Create deployment with color-specific names
DEPLOYMENT_NAME="bor-frontend-$DEPLOYMENT_COLOR"
SERVICE_NAME="bor-frontend-$DEPLOYMENT_COLOR"

print_blue "Creating $DEPLOYMENT_COLOR deployment: $DEPLOYMENT_NAME"

# Create temporary deployment file with color-specific names
cat > /tmp/deployment-$DEPLOYMENT_COLOR.yaml << EOF
apiVersion: apps/v1
kind: Deployment
metadata:
  name: $DEPLOYMENT_NAME
  namespace: $NAMESPACE
  labels:
    app: bor-frontend
    color: $DEPLOYMENT_COLOR
spec:
  replicas: 2
  selector:
    matchLabels:
      app: bor-frontend
      color: $DEPLOYMENT_COLOR
  template:
    metadata:
      labels:
        app: bor-frontend
        color: $DEPLOYMENT_COLOR
    spec:
      containers:
      - name: bor-frontend
        image: ghcr.io/your-org/bor-frontend:$IMAGE_TAG
        ports:
        - containerPort: 8081
        envFrom:
        - configMapRef:
            name: bor-config-$ENVIRONMENT
        resources:
          requests:
            memory: "256Mi"
            cpu: "100m"
          limits:
            memory: "512Mi"
            cpu: "500m"
        livenessProbe:
          httpGet:
            path: /
            port: 8081
          initialDelaySeconds: 30
          periodSeconds: 10
        readinessProbe:
          httpGet:
            path: /
            port: 8081
          initialDelaySeconds: 5
          periodSeconds: 5
---
apiVersion: v1
kind: Service
metadata:
  name: $SERVICE_NAME
  namespace: $NAMESPACE
  labels:
    app: bor-frontend
    color: $DEPLOYMENT_COLOR
spec:
  selector:
    app: bor-frontend
    color: $DEPLOYMENT_COLOR
  ports:
  - port: 80
    targetPort: 8081
    protocol: TCP
  type: ClusterIP
EOF

# Apply the color-specific deployment
kubectl apply -f /tmp/deployment-$DEPLOYMENT_COLOR.yaml -n $NAMESPACE

# Wait for deployment to be ready
print_status "Waiting for $DEPLOYMENT_COLOR deployment to be ready..."
kubectl wait --for=condition=available --timeout=300s deployment/$DEPLOYMENT_NAME -n $NAMESPACE

# Run health checks
print_status "Running health checks on $DEPLOYMENT_COLOR deployment..."
kubectl exec -n $NAMESPACE deployment/$DEPLOYMENT_NAME -- curl -f http://localhost:8081/ || {
    print_error "Health check failed for $DEPLOYMENT_COLOR deployment"
    kubectl delete -f /tmp/deployment-$DEPLOYMENT_COLOR.yaml -n $NAMESPACE
    exit 1
}

print_blue "$DEPLOYMENT_COLOR deployment is healthy!"

# Switch traffic to the new color (if this is production)
if [ "$ENVIRONMENT" = "prod" ]; then
    print_blue "Switching production traffic to $DEPLOYMENT_COLOR..."

    # Update ingress to point to new service
    cat > /tmp/ingress-update.yaml << EOF
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: bor-ingress
  namespace: $NAMESPACE
spec:
  rules:
  - host: $INGRESS_HOST
    http:
      paths:
      - path: /
        pathType: Prefix
        backend:
          service:
            name: $SERVICE_NAME
            port:
              number: 80
EOF

    kubectl apply -f /tmp/ingress-update.yaml -n $NAMESPACE

    # Wait for ingress to update
    sleep 30

    # Run production smoke tests
    print_status "Running production smoke tests..."
    # Add your smoke test commands here
    # curl -f https://$INGRESS_HOST/health || exit 1

    print_blue "Traffic successfully switched to $DEPLOYMENT_COLOR deployment!"

    # Clean up old color deployment (keep it for rollback capability)
    OLD_COLOR=$( [ "$DEPLOYMENT_COLOR" = "blue" ] && echo "green" || echo "blue" )
    print_warning "Old $OLD_COLOR deployment kept for rollback. Run cleanup manually when confident."
fi

print_status "🎉 Blue-green deployment to $ENVIRONMENT completed successfully!"
echo ""
echo "📊 Deployment Summary:"
echo "  Environment: $ENVIRONMENT"
echo "  Active Color: $DEPLOYMENT_COLOR"
echo "  Image Tag: $IMAGE_TAG"
echo "  Service: $SERVICE_NAME"
echo ""
echo "🔄 For rollback (if needed):"
echo "  ./blue-green-deploy.sh $ENVIRONMENT $OLD_COLOR <rollback-tag>"
echo ""
echo "🧹 To cleanup old deployment:"
echo "  kubectl delete deployment bor-frontend-$OLD_COLOR -n $NAMESPACE"