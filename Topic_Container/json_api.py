"""Phần chung cho các địa chỉ /api mà game và trang Cài đặt gọi từ trình duyệt."""

import json
from functools import wraps

from django.core.exceptions import ValidationError
from django.http import JsonResponse


def error(status, code, message):
    return JsonResponse({'error': {'code': code, 'message': message}}, status=status)


def json_api(*methods):
    """Chỉ nhận người đã đăng nhập. View trả về dict và ném ValidationError khi dữ liệu sai."""

    def decorate(view):
        @wraps(view)
        def wrapped(request):
            if request.method not in methods:
                return error(405, 'method_not_allowed', 'Địa chỉ này không nhận yêu cầu dạng đó')
            if not request.user.is_authenticated:
                return error(401, 'unauthenticated', 'Chưa đăng nhập')
            try:
                return JsonResponse(view(request))
            except ValidationError as invalid:
                return error(400, 'invalid_data', ' '.join(invalid.messages))

        return wrapped

    return decorate


def read_json(request):
    """Đọc phần thân JSON của yêu cầu; phải là một object."""
    try:
        # NaN và Infinity không thuộc chuẩn JSON nhưng Python vẫn đọc được, nên phải chặn.
        data = json.loads(request.body, parse_constant=_reject_constant)
    except ValueError:
        data = None
    if not isinstance(data, dict):
        raise ValidationError('Dữ liệu gửi lên không đúng định dạng JSON')
    return data


def _reject_constant(name):
    raise ValueError(name)
