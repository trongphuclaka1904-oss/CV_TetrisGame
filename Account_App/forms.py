import hashlib

from django import forms
from django.contrib.auth.forms import AuthenticationForm
from django.contrib.auth.password_validation import validate_password
from django.core.cache import cache
from django.core.exceptions import ValidationError

from .models import User

# Sai liên tiếp chừng này lần thì phải chờ, để không ai dò mật khẩu bằng máy được.
MAX_LOGIN_FAILURES = 5
LOGIN_LOCK_SECONDS = 5 * 60

# Django chưa dịch các thông báo này sang tiếng Việt.
PASSWORD_ERRORS = {
    'password_too_similar': 'Mật khẩu quá giống tên đăng nhập.',
    'password_too_common': 'Mật khẩu này quá phổ biến nên dễ bị đoán ra.',
    'password_entirely_numeric': 'Mật khẩu không được chỉ gồm chữ số.',
}


class LoginForm(AuthenticationForm):
    error_messages = {
        **AuthenticationForm.error_messages,
        'invalid_login': 'Tên đăng nhập hoặc mật khẩu chưa đúng.',
        'locked': f'Bạn đã nhập sai {MAX_LOGIN_FAILURES} lần. Hãy đợi {LOGIN_LOCK_SECONDS // 60} phút rồi thử lại.',
    }

    def clean(self):
        # Đếm theo cả tên và địa chỉ máy, để người khác nhập sai không khóa được tài khoản của bạn.
        source = f"{self.cleaned_data.get('username', '').lower()}|{self.request.META.get('REMOTE_ADDR')}"
        key = 'login-failures-' + hashlib.sha256(source.encode()).hexdigest()
        failures = cache.get(key, 0)
        if failures >= MAX_LOGIN_FAILURES:
            raise ValidationError(self.error_messages['locked'], code='locked')
        try:
            data = super().clean()
        except ValidationError:
            cache.set(key, failures + 1, LOGIN_LOCK_SECONDS)
            raise
        cache.delete(key)
        return data


class RegisterForm(forms.ModelForm):
    password = forms.CharField(min_length=8, max_length=128, strip=False)
    confirm_password = forms.CharField(strip=False)

    class Meta:
        model = User
        fields = ['username']

    def clean(self):
        data = super().clean()
        if 'password' in data:
            if data['password'] != data.get('confirm_password'):
                self.add_error('confirm_password', 'Mật khẩu nhập lại chưa khớp.')
            try:
                validate_password(data['password'], User(username=data.get('username', '')))
            except ValidationError as invalid:
                for error in invalid.error_list:
                    self.add_error('password', PASSWORD_ERRORS.get(error.code, error))
        return data

    def save(self, commit=True):
        self.instance.display_name = self.instance.username
        self.instance.set_password(self.cleaned_data['password'])
        return super().save(commit)


class ProfileForm(forms.ModelForm):
    class Meta:
        model = User
        fields = ['display_name']
