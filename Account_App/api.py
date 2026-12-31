"""Dữ liệu tài khoản cho game và trang Cài đặt."""

from Game_App.ranking import player_stats
from Topic_Container.json_api import json_api, read_json

from .models import UserSettings

# Tên trong JSON → tên cột trong database.
SETTINGS_FIELDS = {
    'defaultControl': 'default_control',
    'gestureSensitivity': 'gesture_sensitivity',
    'showCameraOverlay': 'show_camera_overlay',
    'swapHands': 'swap_hands',
    'theme': 'theme',
    'reducedMotion': 'reduced_motion',
}


def _user_json(user):
    return {'id': str(user.pk), 'username': user.username, 'displayName': user.display_name}


@json_api('GET')
def me(request):
    return _user_json(request.user)


@json_api('GET')
def profile(request):
    stats = player_stats(request.user)
    return {
        **_user_json(request.user),
        'totalMatches': stats['total'],
        'bestScore': stats['best'],
        'rank': stats['rank'],
    }


@json_api('GET', 'PATCH')
def settings(request):
    preferences = request.user.preferences
    if request.method == 'PATCH':
        data = read_json(request)
        changed = {field: data[key] for key, field in SETTINGS_FIELDS.items() if key in data}
        for field, value in changed.items():
            setattr(preferences, field, value)
        preferences.clean_fields()
        # Chỉ ghi các mục vừa đổi, để hai lần bấm sát nhau không ghi đè lẫn nhau.
        preferences, _ = UserSettings.objects.update_or_create(
            user=request.user, defaults={field: getattr(preferences, field) for field in changed})
    return {key: getattr(preferences, field) for key, field in SETTINGS_FIELDS.items()}
