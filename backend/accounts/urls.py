from django.urls import path
from .views import AccountsProfileView

urlpatterns = [
    path('profile/', AccountsProfileView.as_view(), name='user-profile'),
]

