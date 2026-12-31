import uuid

from django.contrib.auth.models import AbstractUser
from django.core.validators import MaxValueValidator, MinLengthValidator, MinValueValidator
from django.db import models


class ControlMode(models.TextChoices):
    CAMERA = 'camera', 'Camera hai bàn tay'
    KEYBOARD = 'keyboard', 'Bàn phím'


class Theme(models.TextChoices):
    LIGHT = 'light', 'Sáng'
    DARK = 'dark', 'Tối'


class User(AbstractUser):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    username = models.CharField(
        'Tên đăng nhập', max_length=32, unique=True, validators=[MinLengthValidator(3)],
        error_messages={'unique': 'Tên đăng nhập đã tồn tại'},
    )
    display_name = models.CharField('Tên hiển thị', max_length=32)

    @property
    def preferences(self):
        """Cài đặt đã lưu, hoặc giá trị mặc định nếu người chơi chưa đổi gì."""
        return getattr(self, 'settings', None) or UserSettings(user=self)


class UserSettings(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE, primary_key=True, related_name='settings')
    default_control = models.CharField(max_length=16, choices=ControlMode, default=ControlMode.CAMERA)
    gesture_sensitivity = models.FloatField(
        default=0.6, validators=[MinValueValidator(0.3), MaxValueValidator(0.95)])
    show_camera_overlay = models.BooleanField(default=True)
    swap_hands = models.BooleanField(default=False)
    theme = models.CharField(max_length=8, choices=Theme, default=Theme.LIGHT)
    reduced_motion = models.BooleanField(default=False)
