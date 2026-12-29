"""Các trang tài khoản: đăng ký, hồ sơ và cài đặt. Đăng nhập, đăng xuất dùng view có sẵn của Django."""

from django.contrib import messages
from django.contrib.auth import login
from django.shortcuts import redirect, render

from Game_App.ranking import player_stats

from .forms import ProfileForm, RegisterForm
from .models import ControlMode, Theme, User, UserSettings


def register(request):
    if request.user.is_authenticated:
        return redirect('pages:home')
    form = RegisterForm(request.POST or None)
    if form.is_valid():
        login(request, form.save())
        return redirect('pages:home')
    return render(request, 'Account_App/register.html', {'title': 'Đăng ký', 'form': form})


def profile(request):
    context = {'title': 'Hồ sơ cá nhân'}
    if request.user.is_authenticated:
        # Dùng bản sao, để tên sai chưa được lưu không hiện lên đầu trang.
        form = ProfileForm(request.POST or None, instance=User.objects.get(pk=request.user.pk))
        if form.is_valid():
            form.save()
            messages.success(request, 'Đã lưu')
            return redirect('accounts:profile')
        context |= {
            'form': form,
            'stats': player_stats(request.user),
            'recent_matches': request.user.matches.all()[:3],
        }
    return render(request, 'Account_App/profile.html', context)


def settings(request):
    # Từng thay đổi được static/js/app.js gửi tới /api/settings ngay khi bấm.
    preferences = request.user.preferences if request.user.is_authenticated else UserSettings()
    return render(request, 'Account_App/settings.html', {
        'title': 'Cài đặt',
        'preferences': preferences,
        'control_modes': ControlMode.choices,
        'themes': Theme.choices,
    })
