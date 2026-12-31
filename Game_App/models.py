import uuid

from django.conf import settings
from django.core.exceptions import ValidationError
from django.core.validators import MinValueValidator
from django.db import models
from django.utils import timezone

from Account_App.models import ControlMode


# Luật tính điểm của game, phải khớp với Game_App/typescript/src/game/config.ts.
LINES_PER_LEVEL = 10
MAX_POINTS_PER_LINE = 200  # Xóa 4 dòng một lúc được 800 điểm, rồi nhân với cấp độ.
FAST_DROP_POINTS_PER_SECOND = 17  # Mỗi ô rơi nhanh được 1 điểm và mất 60 ms.
MAX_LINES_PER_SECOND = 4  # Người chơi giỏi nhất thế giới cũng chỉ đạt khoảng 3.


class Match(models.Model):
    """Một trận đã chơi xong của người đã đăng nhập."""

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='matches')
    score = models.PositiveIntegerField()
    lines_cleared = models.PositiveIntegerField()
    level_reached = models.PositiveIntegerField(validators=[MinValueValidator(1)])
    duration_seconds = models.PositiveIntegerField()
    control_mode = models.CharField(max_length=16, choices=ControlMode)
    played_at = models.DateTimeField(default=timezone.now, editable=False)

    class Meta:
        ordering = ['-played_at']
        indexes = [models.Index(fields=['user', '-played_at'])]

    def clean(self):
        """Từ chối kết quả mà luật chơi không thể tạo ra, ví dụ 2 tỉ điểm trong 1 giây."""
        numbers = (self.score, self.lines_cleared, self.level_reached, self.duration_seconds)
        if not all(isinstance(number, int) for number in numbers):
            return  # clean_fields đã báo lỗi của từng mục.
        seconds = self.duration_seconds + 1  # Thời gian gửi lên đã làm tròn đến giây.
        max_score = (
            self.lines_cleared * MAX_POINTS_PER_LINE * self.level_reached + seconds * FAST_DROP_POINTS_PER_SECOND)
        if (
            self.level_reached != 1 + self.lines_cleared // LINES_PER_LEVEL
            or self.lines_cleared > seconds * MAX_LINES_PER_SECOND
            or self.score > max_score
        ):
            raise ValidationError('Kết quả trận đấu không khớp với luật chơi')
