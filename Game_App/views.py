"""Trang Chơi, AI Lab, lịch sử, bảng xếp hạng và API lưu trận."""

from pathlib import Path

from django.shortcuts import render

from Topic_Container.json_api import json_api, read_json

from .models import Match
from .ranking import PERIODS, leaderboard, player_stats

GAME_BUILD = Path(__file__).resolve().parent / 'static' / 'Game_App' / 'build'
LEADERBOARD_SIZE = 50

# Tên trong JSON → tên cột trong database.
MATCH_FIELDS = {
    'score': 'score',
    'linesCleared': 'lines_cleared',
    'levelReached': 'level_reached',
    'durationSeconds': 'duration_seconds',
    'controlMode': 'control_mode',
}


def game_page(request, page, title):
    """Trang trống để build/game.js vẽ trang Chơi hoặc AI Lab vào."""
    # Số này đổi sau mỗi lần build, để trình duyệt tải bản mới thay vì dùng bản cũ đã lưu.
    version = int((GAME_BUILD / 'game.js').stat().st_mtime)
    return render(request, 'Game_App/game.html', {'title': title, 'page': page, 'version': str(version)})


def history(request):
    context = {'title': 'Lịch sử'}
    if request.user.is_authenticated:
        context |= {'stats': player_stats(request.user), 'matches': request.user.matches.all()}
    return render(request, 'Game_App/history.html', context)


def leaderboard_page(request):
    period = request.GET.get('range')
    if period not in PERIODS:
        period = 'week'
    return render(request, 'Game_App/leaderboard.html', {
        'title': 'Bảng xếp hạng',
        'periods': PERIODS.items(),
        'period': period,
        'entries': leaderboard(period)[:LEADERBOARD_SIZE],
    })


@json_api('POST')
def save_match(request):
    data = read_json(request)
    match = Match(user=request.user, **{field: data.get(key) for key, field in MATCH_FIELDS.items()})
    match.full_clean()
    match.save()
    return {
        'id': str(match.pk),
        'playedAt': match.played_at.isoformat(),
        **{key: getattr(match, field) for key, field in MATCH_FIELDS.items()},
    }
