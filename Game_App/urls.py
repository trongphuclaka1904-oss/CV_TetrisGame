from django.urls import path

from . import views

app_name = 'game'
urlpatterns = [
    path('play/', views.game_page, {'page': 'play', 'title': 'Chơi'}, name='play'),
    path('ai-lab/', views.game_page, {'page': 'ai-lab', 'title': 'AI Lab'}, name='ai_lab'),
    path('history/', views.history, name='history'),
    path('leaderboard/', views.leaderboard_page, name='leaderboard'),
    path('api/matches', views.save_match),
]
