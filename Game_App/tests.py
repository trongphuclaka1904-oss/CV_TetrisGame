from datetime import datetime
from unittest.mock import patch
from zoneinfo import ZoneInfo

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
        saved = self.post({**MATCH, 'score': 12650})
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

    def test_guest_cannot_save(self):
        self.assertEqual(self.post(MATCH).status_code, 401)
        self.assertEqual(self.client.get('/api/matches').status_code, 405)


class RankingTests(TestCase):
    # Thứ Tư 30/12/2026: đầu tuần là thứ Hai 28/12, đầu tháng là 01/12, theo giờ Việt Nam.
    NOW = datetime(2026, 12, 30, 9, tzinfo=ZoneInfo('Asia/Ho_Chi_Minh'))

    def play(self, user, score, day, duration=60, month=12, hour=8):
        Match.objects.create(
            user=user, score=score, lines_cleared=1, level_reached=1, duration_seconds=duration, control_mode='keyboard',
            played_at=datetime(2026, month, day, hour, tzinfo=self.NOW.tzinfo))

    def board(self, period):
        with patch('django.utils.timezone.now', return_value=self.NOW):
            return [(row.user.username, row.score, row.total_matches) for row in leaderboard(period)]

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

    def test_unknown_period_falls_back_to_week(self):
        self.assertContains(self.client.get('/leaderboard/?range=abc'), 'Top 3 tuần này')


class GamePagesTests(TestCase):
    def test_pages_load_the_built_game(self):
        for url, page in (('/play/', 'play'), ('/ai-lab/', 'ai-lab')):
            with self.subTest(url):
                response = self.client.get(url)
                self.assertContains(response, f'data-page="{page}"')
                self.assertContains(response, 'Game_App/build/game.js?v=')
