from rest_framework import serializers
from django.contrib.auth.models import User
from .models import Follow

class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['id', 'username', 'email']

class FollowSerializer(serializers.ModelSerializer):
    class Meta:
        model = Follow
        fields = ['following']