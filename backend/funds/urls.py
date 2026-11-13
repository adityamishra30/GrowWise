from django.urls import path
from .views import FundsListView

urlpatterns = [
    path('', FundsListView.as_view(), name='funds-list'),
]

