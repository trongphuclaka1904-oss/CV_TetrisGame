from datetime import datetime
from io import StringIO
from unittest.mock import patch
from zoneinfo import ZoneInfo

from django.core.management import call_command
from django.test import TestCase

from Account_App.models import User

from .models import Match
from .ranking import leaderboard, player_stats

MATCH = {'score': 1240, 'linesCleared': 8, 'levelReached': 1, 'durationSeconds': 95, 'controlMode': 'camera'}


def add_user(name):
    return User.objects.create_user(name, password='matkhau123', display_name=name.title())


class MatchApiTests(TestCase):
    def post(self, body):
        return self.client.post('/api/matches', body, content_type='application/json')

    def test_saved_match_appears_everywhere(self):
        self.client.force_login(add_user('phuc'))
        self.assertIsNone(self.client.get('/api/profile').json()['rank'])
        saved = self.post({**MATCH, 'score': 12650, 'linesCleared': 45, 'levelReached': 5, 'durationSeconds': 400})
        self.assertEqual(saved.status_code, 200)
        self.assertEqual(saved.json()['score'], 12650)
        profile = self.client.get('/api/profile').json()
        self.assertEqual((profile['totalMatches'], profile['bestScore'], profile['rank']), (1, 12650, 1))
        for page in ('/history/', '/leaderboard/', '/profile/'):
            with self.subTest(page):
                self.assertContains(self.client.get(page), '12.650')

    def test_bad_match_is_refused(self):
        self.client.force_login(add_user('phuc'))
        for changes in ({'score': -1}, {'score': None}, {'score': 10 ** 30}, {'levelReached': 0}, {'controlMode': 'chuột'}):
            with self.subTest(changes):
                self.assertEqual(self.post({**MATCH, **changes}).status_code, 400)
        self.assertEqual(self.post({}).status_code, 400)
        self.assertFalse(Match.objects.exists())

    def test_match_that_breaks_game_rules_is_refused(self):
        self.client.force_login(add_user('phuc'))
        impossible = [
            {'score': 2_000_000_000, 'linesCleared': 0, 'durationSeconds': 1},
            {'levelReached': 9},
            {'linesCleared': 400, 'levelReached': 41},
        ]
        for changes in impossible:
            with self.subTest(changes):
                refused = self.post({**MATCH, **changes})
                self.assertEqual(refused.status_code, 400)
                self.assertIn('không khớp với luật chơi', refused.json()['error']['message'])
        self.assertFalse(Match.objects.exists())

    def test_best_possible_match_is_accepted(self):
        self.client.force_login(add_user('phuc'))
        # Thua ngay khi chưa ghi điểm, rồi 10 lần xóa 4 dòng liên tiếp: 800 × (1+1+1+2+2+3+3+3+4+4).
        for match in (
            {'score': 0, 'linesCleared': 0, 'levelReached': 1, 'durationSeconds': 0},
            {'score': 19200, 'linesCleared': 40, 'levelReached': 5, 'durationSeconds': 60},
        ):
            with self.subTest(match):
                self.assertEqual(self.post({**MATCH, **match}).status_code, 200)

    def test_matches_belong_to_the_account_not_the_name(self):
        phuc, namesake = add_user('phuc'), add_user('vy')
        for user in (phuc, namesake):
            self.client.force_login(user)
            self.client.post('/profile/', {'display_name': 'Trùng Tên'})
        self.client.force_login(phuc)
        self.post(MATCH)
        self.assertEqual(User.objects.filter(display_name='Trùng Tên').count(), 2)
        self.assertEqual((phuc.matches.count(), namesake.matches.count()), (1, 0))

    def test_guest_cannot_save(self):
        self.assertEqual(self.post(MATCH).status_code, 401)
        self.assertEqual(self.client.get('/api/matches').status_code, 405)


class RankingTests(TestCase):
    # Thứ Tư 30/12/2026: đầu tuần là thứ Hai 28/12, đầu tháng là 01/12, theo giờ Việt Nam.
    NOW = datetime(2026, 12, 30, 9, tzinfo=ZoneInfo('Asia/Ho_Chi_Minh'))

    def play(self, user, score, day, duration=60, month=12, hour=8, mode='keyboard'):
        Match.objects.create(
            user=user, score=score, lines_cleared=1, level_reached=1, duration_seconds=duration, control_mode=mode,
            played_at=datetime(2026, month, day, hour, tzinfo=self.NOW.tzinfo))

    def board(self, period, mode='all'):
        with patch('django.utils.timezone.now', return_value=self.NOW):
            return [(row.user.username, row.score, row.total_matches) for row in leaderboard(period, mode)]

    def test_best_match_per_player_in_each_period(self):
        an, binh = add_user('an'), add_user('binh')
        self.play(an, 900, 5, month=11)
        self.play(an, 300, 10)
        self.play(an, 100, 28, hour=0)
        self.play(binh, 500, 27, hour=23)
        self.assertEqual(self.board('all'), [('an', 900, 3), ('binh', 500, 1)])
        self.assertEqual(self.board('month'), [('binh', 500, 1), ('an', 300, 2)])
        self.assertEqual(self.board('week'), [('an', 100, 1)])

    def test_ties_go_to_shorter_then_earlier_match(self):
        slow, late, early = add_user('slow'), add_user('late'), add_user('early')
        self.play(slow, 500, 1, duration=90)
        self.play(late, 500, 3)
        self.play(early, 500, 2)
        self.assertEqual([row[0] for row in self.board('all')], ['early', 'late', 'slow'])
        self.assertEqual([player_stats(user)['rank'] for user in (early, late, slow)], [1, 2, 3])

    def test_each_control_mode_has_its_own_ranking(self):
        an, binh = add_user('an'), add_user('binh')
        self.play(an, 900, 1, mode='keyboard')
        self.play(an, 200, 2, mode='camera')
        self.play(binh, 400, 3, mode='camera')
        self.assertEqual(self.board('all', 'camera'), [('binh', 400, 1), ('an', 200, 1)])
        self.assertEqual(self.board('all', 'keyboard'), [('an', 900, 1)])
        page = self.client.get('/leaderboard/?range=all&mode=camera')
        self.assertContains(page, '400')
        self.assertNotContains(page, '900 điểm')
        # Đổi khoảng thời gian thì vẫn giữ cách chơi đang xem.
        self.assertContains(page, '?range=month&amp;mode=camera')

    def test_unknown_filters_fall_back_to_default(self):
        self.assertContains(self.client.get('/leaderboard/?range=abc&mode=xyz'), 'Top 3 tuần này')


class HistoryTests(TestCase):
    def setUp(self):
        user = add_user('phuc')
        self.client.force_login(user)
        Match.objects.bulk_create(
            Match(user=user, score=1000 + number, lines_cleared=1, level_reached=1, duration_seconds=60,
                  control_mode='camera', played_at=datetime(2026, 12, 1, 8, number, tzinfo=ZoneInfo('Asia/Ho_Chi_Minh')))
            for number in range(45))

    def test_matches_are_split_into_pages(self):
        first, last = self.client.get('/history/'), self.client.get('/history/?page=3')
        self.assertContains(first, 'Trang 1/3')
        self.assertContains(first, 'class="score-cell"', count=20)
        self.assertContains(first, '1.044')
        self.assertContains(last, 'class="score-cell"', count=5)
        # Số ở phần tóm tắt tính trên mọi trận, không chỉ trang đang xem.
        self.assertContains(last, '<strong>45</strong>')

    def test_bad_page_number_shows_nearest_page(self):
        self.assertContains(self.client.get('/history/?page=abc'), 'Trang 1/3')
        self.assertContains(self.client.get('/history/?page=99'), 'Trang 3/3')


class SeedDemoTests(TestCase):
    def seed(self, **options):
        call_command('seed_demo', stdout=StringIO(), **options)

    def test_seed_can_run_again_and_be_cleared(self):
        real = add_user('phuc')
        self.seed()
        amount = Match.objects.count()
        self.assertGreaterEqual(amount, 20)
        for period in ('week', 'all'):
            self.assertEqual(len(leaderboard(period)), 8)
        self.seed(password='matkhau123')
        self.assertEqual((User.objects.count(), Match.objects.count()), (9, amount))
        self.assertTrue(self.client.login(username='demo-mau-01', password='matkhau123'))
        self.seed(clear=True)
        self.assertEqual(list(User.objects.all()), [real])
        self.assertFalse(Match.objects.exists())


class GamePagesTests(TestCase):
    def test_pages_load_the_built_game(self):
        for url, page in (('/play/', 'play'), ('/ai-lab/', 'ai-lab')):
            with self.subTest(url):
                response = self.client.get(url)
                self.assertContains(response, f'data-page="{page}"')
                self.assertContains(response, 'Game_App/build/game.js?v=')
