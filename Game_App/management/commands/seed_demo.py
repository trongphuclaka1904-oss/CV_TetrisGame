"""Tạo người chơi và trận đấu mẫu để bảng xếp hạng, lịch sử không bị trống khi trình bày."""

import random
from datetime import timedelta

from django.core.management.base import BaseCommand
from django.db import transaction
from django.utils import timezone

from Account_App.models import ControlMode, User
from Game_App.models import FAST_DROP_POINTS_PER_SECOND, LINES_PER_LEVEL, Match

PREFIX = 'demo-mau-'
NAMES = ['An Nhiên', 'Bảo Khang', 'Gia Hân', 'Khánh Linh', 'Minh Quân', 'Ngọc Ánh', 'Quốc Huy', 'Thảo Vy']


def random_match(rng, user, played_at):
    """Một trận có điểm hợp với luật chơi: phần lớn là xóa 1 đến 2 dòng, cộng điểm rơi nhanh."""
    by_camera = rng.random() < 0.6
    lines = rng.randint(4, 38 if by_camera else 75)
    duration = round(lines * rng.uniform(4.5, 8 if by_camera else 6)) + rng.randint(20, 60)
    score = sum(rng.choice([100, 100, 150]) * (1 + line // LINES_PER_LEVEL) for line in range(lines))
    return Match(
        user=user, score=score + rng.randint(0, duration * FAST_DROP_POINTS_PER_SECOND // 4), lines_cleared=lines,
        level_reached=1 + lines // LINES_PER_LEVEL, duration_seconds=duration,
        control_mode=ControlMode.CAMERA if by_camera else ControlMode.KEYBOARD,
        played_at=played_at,
    )


class Command(BaseCommand):
    help = __doc__

    def add_arguments(self, parser):
        parser.add_argument('--clear', action='store_true', help='chỉ xóa dữ liệu mẫu, không tạo mới')
        parser.add_argument('--password', help='đặt mật khẩu để đăng nhập được vào các tài khoản mẫu')

    @transaction.atomic
    def handle(self, *args, clear, password, **options):
        # Chạy lại thì thay dữ liệu mẫu cũ. Tài khoản thật không có tiền tố này nên không bị đụng tới.
        User.objects.filter(username__startswith=PREFIX).delete()
        if clear:
            self.stdout.write('Đã xóa dữ liệu mẫu.')
            return
        rng = random.Random(2026)
        now = timezone.localtime()
        # Trận hôm nay không được lùi sang hôm qua, vì sáng thứ Hai thì hôm qua đã là tuần trước.
        minutes_today = min(600, now.hour * 60 + now.minute)
        matches = []
        for number, name in enumerate(NAMES, 1):
            user = User.objects.create_user(f'{PREFIX}{number:02d}', password=password, display_name=name)
            # Trận đầu là hôm nay để tab Tuần này luôn có đủ người, các trận sau rải trong một tháng.
            days = [0, *(rng.randint(1, 28) for _ in range(rng.randint(3, 6)))]
            matches += [
                random_match(rng, user, now - timedelta(days=day, minutes=int(rng.random() * minutes_today)))
                for day in days
            ]
        for match in matches:
            match.full_clean(validate_unique=False, validate_constraints=False)
        Match.objects.bulk_create(matches)
        self.stdout.write(f'Đã tạo {len(NAMES)} người chơi và {len(matches)} trận mẫu.')
