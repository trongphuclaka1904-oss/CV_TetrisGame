from django.shortcuts import render


def home(request):
    return render(request, 'User_Guide_App/home.html', {'title': 'Trang chủ'})


def guide(request):
    return render(request, 'User_Guide_App/guide.html', {'title': 'Hướng dẫn'})


def not_found(request):
    return render(request, '404.html', status=404)
