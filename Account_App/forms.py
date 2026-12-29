from django import forms
from django.contrib.auth.forms import AuthenticationForm

from .models import User


class LoginForm(AuthenticationForm):
    error_messages = {
        **AuthenticationForm.error_messages,
        'invalid_login': 'Tên đăng nhập hoặc mật khẩu chưa đúng.',
    }


class RegisterForm(forms.ModelForm):
    password = forms.CharField(min_length=8, max_length=128, strip=False)
    confirm_password = forms.CharField(strip=False)

    class Meta:
        model = User
        fields = ['username']

    def clean(self):
        data = super().clean()
        if 'password' in data and data['password'] != data.get('confirm_password'):
            self.add_error('confirm_password', 'Mật khẩu nhập lại chưa khớp.')
        return data

    def save(self, commit=True):
        self.instance.display_name = self.instance.username
        self.instance.set_password(self.cleaned_data['password'])
        return super().save(commit)


class ProfileForm(forms.ModelForm):
    class Meta:
        model = User
        fields = ['display_name']
