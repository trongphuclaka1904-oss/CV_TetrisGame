import json

from django.core.cache import cache
from django.test import Client, TestCase

from .models import User


class AccountPagesTests(TestCase):
    def register(self, **changes):
        data = {'username': 'phuc', 'password': 'matkhau123', 'confirm_password': 'matkhau123', **changes}
        return self.client.post('/register/', data)

    def test_register_logs_in_and_shows_name(self):
        self.assertRedirects(self.register(), '/')
        self.assertContains(self.client.get('/'), 'Xin chào, phuc')
        self.assertTrue(User.objects.get().password.startswith('argon2'))

    def test_register_rejects_bad_input(self):
        User.objects.create_user('phuc', password='matkhau123', display_name='Phúc')
        cases = [
            ({}, 'Tên đăng nhập đã tồn tại'),
            ({'username': 'ab'}, '3'),
            ({'username': 'moi', 'password': 'ngan', 'confirm_password': 'ngan'}, '8'),
            ({'username': 'moi', 'confirm_password': 'khacnhau1'}, 'Mật khẩu nhập lại chưa khớp.'),
            ({'username': 'moi', 'password': 'password1', 'confirm_password': 'password1'}, 'quá phổ biến'),
            ({'username': 'moi', 'password': '97351846', 'confirm_password': '97351846'}, 'chỉ gồm chữ số'),
            ({'username': 'trongphuc', 'password': 'trongphuc1', 'confirm_password': 'trongphuc1'}, 'quá giống tên'),
        ]
        for changes, message in cases:
            with self.subTest(changes):
                self.assertContains(self.register(**changes), message)
        self.assertEqual(User.objects.count(), 1)

    def test_register_returns_to_the_page_before(self):
        data = {'username': 'phuc', 'password': 'matkhau123', 'confirm_password': 'matkhau123'}
        self.assertContains(self.client.get('/login/?next=/play/'), '/register/?next=/play/')
        self.assertRedirects(self.client.post('/register/?next=/play/', data), '/play/')
        self.client.post('/logout/')
        outside = self.client.post('/register/?next=https://example.com/', {**data, 'username': 'vy2'})
        self.assertRedirects(outside, '/')

    def test_login_is_locked_after_too_many_failures(self):
        cache.clear()
        self.addCleanup(cache.clear)
        User.objects.create_user('phuc', password='matkhau123', display_name='Phúc')
        User.objects.create_user('vy', password='matkhau123', display_name='Vỹ')
        for _ in range(5):
            self.assertContains(self.client.post('/login/', {'username': 'phuc', 'password': 'sai'}), 'chưa đúng')
        right = {'username': 'phuc', 'password': 'matkhau123'}
        self.assertContains(self.client.post('/login/', right), 'Hãy đợi 5 phút')
        # Máy khác và tài khoản khác không bị ảnh hưởng.
        self.assertRedirects(self.client.post('/login/', right, REMOTE_ADDR='10.0.0.9'), '/')
        self.client.post('/logout/')
        self.assertRedirects(self.client.post('/login/', {**right, 'username': 'vy'}), '/')

    def test_login_and_logout(self):
        User.objects.create_user('phuc', password='matkhau123', display_name='Phúc')
        wrong = self.client.post('/login/', {'username': 'phuc', 'password': 'sai'})
        self.assertContains(wrong, 'Tên đăng nhập hoặc mật khẩu chưa đúng.')
        right = self.client.post('/login/?next=/history/', {'username': 'phuc', 'password': 'matkhau123'})
        self.assertRedirects(right, '/history/')
        self.assertRedirects(self.client.post('/logout/'), '/')
        self.assertEqual(self.client.get('/api/auth/me').status_code, 401)

    def test_change_display_name(self):
        self.register()
        self.assertContains(self.client.post('/profile/', {'display_name': ' Trọng Phúc '}, follow=True), 'Đã lưu')
        self.assertContains(self.client.get('/'), 'Xin chào, Trọng Phúc')
        self.assertContains(self.client.post('/profile/', {'display_name': ' '}), 'form-error')
        self.assertContains(self.client.get('/'), 'Xin chào, Trọng Phúc')

    def test_guest_pages(self):
        self.assertContains(self.client.get('/profile/'), 'Đăng nhập để xem hồ sơ')
        self.assertContains(self.client.get('/settings/'), 'Bạn chưa đăng nhập')


class SettingsApiTests(TestCase):
    def setUp(self):
        self.user = User.objects.create_user('phuc', password='matkhau123', display_name='Phúc')
        self.client.force_login(self.user)

    def patch(self, body):
        return self.client.patch('/api/settings', body, content_type='application/json')

    def test_new_account_gets_defaults(self):
        self.assertEqual(self.client.get('/api/settings').json(), {
            'defaultControl': 'camera', 'gestureSensitivity': 0.6, 'showCameraOverlay': True,
            'swapHands': False, 'theme': 'light', 'reducedMotion': False,
        })

    def test_patch_changes_only_given_fields(self):
        self.patch({'gestureSensitivity': 0.7})
        self.patch({'theme': 'dark', 'showCameraOverlay': False, 'swapHands': True})
        saved = self.client.get('/api/settings').json()
        self.assertEqual(
            (saved['gestureSensitivity'], saved['theme'], saved['showCameraOverlay'], saved['swapHands'], saved['defaultControl']),
            (0.7, 'dark', False, True, 'camera'))
        self.assertContains(self.client.get('/'), 'data-theme="dark"')
        # Số thập phân trong thẻ input phải dùng dấu chấm, dù trang hiển thị theo tiếng Việt.
        self.assertContains(self.client.get('/settings/'), 'value="0.70"')

    def test_patch_rejects_bad_values(self):
        for body in ({'gestureSensitivity': 0.2}, {'gestureSensitivity': None}, {'theme': 'xanh'}, [], 'không phải json',
                     '{"gestureSensitivity": NaN}'):
            with self.subTest(body):
                response = self.patch(body)
                self.assertEqual(response.status_code, 400)
                self.assertTrue(response.json()['error']['message'])

    def test_guest_and_missing_csrf_token_are_refused(self):
        self.assertEqual(Client().get('/api/settings').status_code, 401)
        strict = Client(enforce_csrf_checks=True)
        strict.force_login(self.user)
        refused = strict.patch('/api/settings', json.dumps({'theme': 'dark'}), content_type='application/json')
        self.assertEqual(refused.status_code, 403)
        strict.get('/')
        token = strict.cookies['csrftoken'].value
        accepted = strict.patch('/api/settings', json.dumps({'theme': 'dark'}), content_type='application/json',
                                headers={'X-CSRFToken': token})
        self.assertEqual(accepted.status_code, 200)
