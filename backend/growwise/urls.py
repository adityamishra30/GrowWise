from datetime import datetime, timezone
from django.contrib import admin
from django.http import JsonResponse
from django.urls import include, path


def health_check(request):
    """System health check endpoint for monitoring, load balancers, and container orchestration."""
    return JsonResponse({
        "status": "healthy",
        "service": "growwise-backend",
        "version": "0.1.0",
        "timestamp": datetime.now(timezone.utc).isoformat(),
    })

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/health/', health_check, name='health-check'),
    path('api/rates/', include('rates.urls')),
    path('api/funds/', include('funds.urls')),
    path('api/accounts/', include('accounts.urls')),
]

