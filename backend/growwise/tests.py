from django.test import Client, TestCase

class HealthCheckTest(TestCase):
    def setUp(self):
        self.client = Client()

    def test_api_root_endpoint(self):
        response = self.client.get('/')
        self.assertEqual(response.status_code, 200)
        data = response.json()
        self.assertEqual(data.get('service'), 'growwise-backend')
        self.assertEqual(data.get('status'), 'running')
        self.assertIn('endpoints', data)

    def test_health_check_endpoint(self):
        response = self.client.get('/api/health/')
        self.assertEqual(response.status_code, 200)
        data = response.json()
        self.assertEqual(data.get('status'), 'healthy')
        self.assertEqual(data.get('service'), 'growwise-backend')
        self.assertEqual(data.get('version'), '0.1.0')
        self.assertIn('timestamp', data)

    def test_rates_placeholder(self):
        response = self.client.get('/api/rates/')
        self.assertEqual(response.status_code, 200)

    def test_funds_placeholder(self):
        response = self.client.get('/api/funds/')
        self.assertEqual(response.status_code, 200)

    def test_accounts_placeholder(self):
        response = self.client.get('/api/accounts/profile/')
        self.assertEqual(response.status_code, 200)

