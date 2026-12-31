"""Bảng xếp hạng và thành tích của từng người chơi."""

from datetime import timedelta

from django.db.models import Avg, Count, Max, Window
from django.db.models.functions import RowNumber
from django.utils import timezone

from .models import Match

PERIODS = {'week': 'Tuần này', 'month': 'Tháng này', 'all': 'Tất cả'}
# Chơi bằng tay khó hơn bàn phím nhiều, nên có thể xem hạng của riêng từng cách chơi.
MODES = {'all': 'Mọi cách chơi', 'camera': 'Camera', 'keyboard': 'Bàn phím'}

# Điểm cao đứng trước; bằng điểm thì ai chơi ngắn hơn, rồi ai đạt sớm hơn.
RANK_ORDER = ('-score', 'duration_seconds', 'played_at')


def leaderboard(period='all', mode='all'):
    """Trận cao điểm nhất của mỗi người trong khoảng thời gian và cách chơi, xếp từ hạng 1."""
    matches = Match.objects.all() if mode == 'all' else Match.objects.filter(control_mode=mode)
    today = timezone.localtime().replace(hour=0, minute=0, second=0, microsecond=0)
    if period == 'week':
        matches = matches.filter(played_at__gte=today - timedelta(days=today.weekday()))
    elif period == 'month':
        matches = matches.filter(played_at__gte=today.replace(day=1))
    return matches.select_related('user').annotate(
        place_of_user=Window(RowNumber(), partition_by='user', order_by=RANK_ORDER),
        total_matches=Window(Count('pk'), partition_by='user'),
    ).filter(place_of_user=1).order_by(*RANK_ORDER)


def player_stats(user):
    """Tổng số trận, điểm cao nhất, điểm trung bình và thứ hạng (None khi chưa có trận nào)."""
    stats = user.matches.aggregate(total=Count('pk'), best=Max('score'), average=Avg('score'))
    ranked_users = leaderboard().values_list('user_id', flat=True)
    return {
        'total': stats['total'],
        'best': stats['best'] or 0,
        'average': round(stats['average'] or 0),
        'rank': next((rank for rank, user_id in enumerate(ranked_users, 1) if user_id == user.pk), None),
    }
