from django.urls import include, path, re_path

from User_Guide_App.views import not_found

# Trang web có dấu / ở cuối; Django tự chuyển /play thành /play/. Địa chỉ /api/... không có dấu / ở cuối.
urlpatterns = [
    path('', include('User_Guide_App.urls')),
    path('', include('Account_App.urls')),
    path('', include('Game_App.urls')),
    # Khi DEBUG bật, Django thay trang 404 bằng trang gỡ lỗi. Dòng này giữ trang 404 của web.
    re_path(r'^.*/$', not_found),
]
