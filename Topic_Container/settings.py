import mimetypes
import os
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent

# Cấu hình này dành cho chạy trên máy cá nhân; khi đưa lên mạng phải đặt biến môi trường riêng.
SECRET_KEY = os.environ.get('DJANGO_SECRET_KEY', 'local-development-only-tetric-game')
DEBUG = os.environ.get('DJANGO_DEBUG', '1') == '1'
ALLOWED_HOSTS = ['127.0.0.1', 'localhost', '[::1]', 'testserver']

INSTALLED_APPS = [
    'django.contrib.contenttypes',
    'django.contrib.auth',
    'django.contrib.sessions',
    'django.contrib.messages',
    'django.contrib.staticfiles',
    'django.contrib.humanize',
    'Account_App',
    'Game_App',
    'User_Guide_App',
]
MIDDLEWARE = [
    'django.middleware.security.SecurityMiddleware',
    'django.contrib.sessions.middleware.SessionMiddleware',
    'django.middleware.common.CommonMiddleware',
    'django.middleware.csrf.CsrfViewMiddleware',
    'django.contrib.auth.middleware.AuthenticationMiddleware',
    'django.contrib.messages.middleware.MessageMiddleware',
    'django.middleware.clickjacking.XFrameOptionsMiddleware',
]
ROOT_URLCONF = 'Topic_Container.urls'
TEMPLATES = [{
    'BACKEND': 'django.template.backends.django.DjangoTemplates',
    'DIRS': [BASE_DIR / 'templates'],
    'APP_DIRS': True,
    'OPTIONS': {'context_processors': [
        'django.template.context_processors.request',
        'django.contrib.auth.context_processors.auth',
        'django.contrib.messages.context_processors.messages',
    ]},
}]
WSGI_APPLICATION = 'Topic_Container.wsgi.application'
ASGI_APPLICATION = 'Topic_Container.asgi.application'

DATABASES = {'default': {
    'ENGINE': 'django.db.backends.sqlite3',
    'NAME': os.environ.get('TETRIS_DATABASE', BASE_DIR / 'db.sqlite3'),
    # Giữ chỗ ghi ngay từ đầu, để hai lần lưu cùng lúc phải chờ nhau thay vì báo lỗi.
    'OPTIONS': {'transaction_mode': 'IMMEDIATE'},
}}
DEFAULT_AUTO_FIELD = 'django.db.models.BigAutoField'

AUTH_USER_MODEL = 'Account_App.User'
PASSWORD_HASHERS = ['django.contrib.auth.hashers.Argon2PasswordHasher']
AUTH_PASSWORD_VALIDATORS = [
    {'NAME': f'django.contrib.auth.password_validation.{name}'}
    for name in ('MinimumLengthValidator', 'CommonPasswordValidator', 'NumericPasswordValidator')
] + [{
    'NAME': 'django.contrib.auth.password_validation.UserAttributeSimilarityValidator',
    'OPTIONS': {'user_attributes': ['username']},
}]
LOGIN_URL = 'accounts:login'
LOGIN_REDIRECT_URL = 'pages:home'
LOGOUT_REDIRECT_URL = 'pages:home'
SESSION_COOKIE_AGE = 7 * 24 * 60 * 60

LANGUAGE_CODE = 'vi'
TIME_ZONE = 'Asia/Ho_Chi_Minh'
USE_I18N = True
USE_TZ = True
# Bộ định dạng tiếng Việt của Django chưa khai báo cách nhóm số; 3 cho ra 12.650.
NUMBER_GROUPING = 3

STATIC_URL = '/static/'
STATICFILES_DIRS = [BASE_DIR / 'static']
# Một số máy Windows gán .js thành text/plain, khi đó trình duyệt từ chối chạy game.
mimetypes.add_type('text/javascript', '.js', True)
