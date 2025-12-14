from django.urls import path
from . import views

urlpatterns = [
    path('signup/', views.signup, name='signup'),
    path('login/', views.login, name='login'),
    path('logout/', views.logout, name='logout'),
    path('follow/', views.follow_user, name='follow_user'),
    path('profile/me/', views.current_user, name='current_user'),
    path('profile/<str:username>/', views.user_profile, name='user_profile'),
]