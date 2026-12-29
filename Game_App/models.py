import uuid

from django.conf import settings
from django.core.validators import MinValueValidator
from django.db import models
from django.utils import timezone

from Account_App.models import ControlMode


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
