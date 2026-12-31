from django.test import TestCase


class PageTests(TestCase):
    def test_pages_open_without_trailing_slash_too(self):
        for page in ('guide', 'play', 'practice', 'ai-lab', 'leaderboard', 'history', 'settings', 'profile', 'login', 'register'):
            with self.subTest(page):
                self.assertEqual(self.client.get(f'/{page}', follow=True).status_code, 200)
        self.assertEqual(self.client.get('/').status_code, 200)

    def test_unknown_page_uses_site_layout(self):
        response = self.client.get('/khong-co', follow=True)
        self.assertContains(response, 'Không tìm thấy trang', status_code=404)
