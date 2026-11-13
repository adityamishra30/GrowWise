from rest_framework.response import Response
from rest_framework.views import APIView

class FundsListView(APIView):
    """Placeholder view for mutual funds and NAV tracker (Phase 4)."""
    def get(self, request):
        return Response({"message": "Funds API placeholder - scheduled for Phase 4"})

