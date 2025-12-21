# Bor Platform Kubernetes Deployment

This directory contains Kubernetes manifests for deploying the complete Bor social-commerce platform to a Kubernetes cluster.

## 📋 Prerequisites

- Kubernetes cluster (v1.19+)
- kubectl configured to access the cluster
- NGINX Ingress Controller installed
- cert-manager (optional, for automatic SSL certificates)
- Docker registry access for Bor images

## 🏗️ Architecture

The deployment includes:

- **Frontend**: React application served by NGINX
- **Backend**: Express.js API server
- **Database**: PostgreSQL (external or managed)
- **Cache**: Redis
- **Monitoring**: Prometheus + Grafana + Alertmanager
- **Ingress**: NGINX with SSL termination and DDoS protection
- **Auto-scaling**: Horizontal Pod Autoscalers for frontend and backend

## 🚀 Quick Start

1. **Clone and configure:**
   ```bash
   git clone <repository>
   cd bor-platform/k8s
   ```

2. **Update configuration:**
   Edit the following files with your values:
   - `k8s/configmap.yaml` - Environment variables
   - `k8s/ingress-hpa.yaml` - Domain names
   - `k8s/monitoring-services.yaml` - Grafana admin password

3. **Deploy:**
   ```bash
   chmod +x deploy.sh
   ./deploy.sh
   ```

## 📁 File Structure

```
k8s/
├── namespace.yaml          # Bor platform namespace
├── configmap.yaml          # Application configuration
├── nginx-config.yaml       # NGINX web server config
├── deployment.yaml         # Application deployments
├── service.yaml            # Kubernetes services
├── ingress-hpa.yaml        # Ingress and auto-scaling
├── monitoring-config.yaml  # Prometheus/Grafana config
├── grafana-config.yaml     # Grafana dashboards
├── monitoring-deployment.yaml  # Monitoring stack deployments
├── monitoring-services.yaml    # Monitoring services & RBAC
└── deploy.sh               # Deployment script
```

## 🔧 Configuration

### Environment Variables

Update `k8s/configmap.yaml` with your actual values:

- **Database**: Update PostgreSQL connection string
- **External APIs**: Configure Supabase, Stripe, email settings
- **Domains**: Set your domain names in ingress
- **Secrets**: Update SMTP credentials, API keys

### SSL Certificates

For production, set up SSL certificates:

```bash
# Using cert-manager
kubectl apply -f https://github.com/cert-manager/cert-manager/releases/download/v1.13.0/cert-manager.yaml

# Create ClusterIssuer for Let's Encrypt
kubectl apply -f cert-issuer.yaml
```

### Domain Configuration

Update the ingress hosts in `k8s/ingress-hpa.yaml`:

```yaml
- host: your-domain.com        # Main application
- host: api.your-domain.com    # API endpoints
```

## 📊 Monitoring & Observability

### Access URLs

After deployment:
- **Grafana**: http://grafana.bor-platform.svc.cluster.local:3000
- **Prometheus**: http://prometheus.bor-platform.svc.cluster.local:9090
- **Alertmanager**: http://alertmanager.bor-platform.svc.cluster.local:9093

### Default Credentials

- **Grafana**: admin / admin123!
- **Prometheus**: No authentication
- **Alertmanager**: No authentication

### Alerting

Alerts are configured for:
- High CPU/memory usage
- Application downtime
- Slow response times
- Pod resource limits

## 🔄 Scaling

The platform includes Horizontal Pod Autoscalers:

- **Frontend**: 3-10 replicas based on CPU (70%) and memory (80%)
- **Backend**: 2-8 replicas based on CPU (70%) and memory (80%)

Manual scaling:
```bash
kubectl scale deployment bor-frontend --replicas=5 -n bor-platform
```

## 🔒 Security

### Network Policies

Apply network policies to restrict pod communication:

```bash
kubectl apply -f network-policies.yaml
```

### Secrets Management

Sensitive data is stored in Kubernetes secrets. For production:

1. Use external secret management (Vault, AWS Secrets Manager)
2. Rotate secrets regularly
3. Enable encryption at rest

### Security Headers

The NGINX configuration includes:
- Content Security Policy (CSP)
- X-Frame-Options
- X-Content-Type-Options
- Referrer Policy

## 🚨 Troubleshooting

### Check pod status:
```bash
kubectl get pods -n bor-platform
kubectl describe pod <pod-name> -n bor-platform
```

### View logs:
```bash
kubectl logs -f deployment/bor-frontend -n bor-platform
kubectl logs -f deployment/bor-backend -n bor-platform
```

### Debug ingress:
```bash
kubectl describe ingress bor-ingress -n bor-platform
kubectl logs -f deployment/nginx-ingress-controller -n ingress-nginx
```

## 📈 Performance

### Resource Limits

Current resource allocations:
- **Frontend**: 256Mi-512Mi RAM, 100m-500m CPU
- **Backend**: 128Mi-256Mi RAM, 50m-200m CPU
- **Monitoring**: 64Mi-512Mi RAM, 25m-500m CPU

### Monitoring Metrics

Key metrics to monitor:
- Response time percentiles (p50, p95, p99)
- Error rates
- Pod resource utilization
- Database connection pool usage

## 🔄 Updates & Rollbacks

### Rolling updates:
```bash
kubectl set image deployment/bor-frontend bor-frontend=bor/bor-frontend:v2.0.0 -n bor-platform
```

### Rollbacks:
```bash
kubectl rollout undo deployment/bor-frontend -n bor-platform
```

## 📚 Additional Resources

- [Kubernetes Documentation](https://kubernetes.io/docs/)
- [NGINX Ingress Controller](https://kubernetes.github.io/ingress-nginx/)
- [Prometheus Monitoring](https://prometheus.io/docs/)
- [Grafana Dashboards](https://grafana.com/docs/grafana/latest/)

## 🤝 Support

For deployment issues:
1. Check pod logs
2. Verify configuration values
3. Ensure all prerequisites are met
4. Review the troubleshooting section