from django.contrib.auth.views import LoginView, LogoutView
from django.urls import path

from . import api, views
from .forms import LoginForm

app_name = 'accounts'
urlpatterns = [
    path('login/', LoginView.as_view(
        template_name='Account_App/login.html', authentication_form=LoginForm,
        redirect_authenticated_user=True, extra_context={'title': 'Đăng nhập'},
    ), name='login'),
    path('logout/', LogoutView.as_view(), name='logout'),
    path('register/', views.register, name='register'),
    path('profile/', views.profile, name='profile'),
    path('settings/', views.settings, name='settings'),
    path('api/auth/me', api.me),
    path('api/profile', api.profile),
    path('api/settings', api.settings, name='settings_api'),
]
