from rest_framework.response import Response
from rest_framework.views import APIView

class RatesListView(APIView):
    """Placeholder view for bank FD/RD and sovereign rates (Phase 4)."""
    def get(self, request):
        return Response({"message": "Rates API placeholder - scheduled for Phase 4"})

