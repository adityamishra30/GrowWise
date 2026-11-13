from django.urls import path
from .views import RatesListView

urlpatterns = [
    path('', RatesListView.as_view(), name='rates-list'),
]

