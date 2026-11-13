from rest_framework.response import Response
from rest_framework.views import APIView

class AccountsProfileView(APIView):
    """Placeholder view for user profile & saved comparisons (Phase 4)."""
    def get(self, request):
        return Response({"message": "Accounts API placeholder - scheduled for Phase 4"})

