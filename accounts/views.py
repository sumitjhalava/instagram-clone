from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from django.contrib.auth.models import User
from django.contrib.auth import authenticate, login as auth_login, logout as auth_logout
from django.views.decorators.csrf import csrf_exempt
from .models import Follow

@csrf_exempt
@api_view(['POST'])
@permission_classes([AllowAny])
def signup(request):
    username = request.data.get('username')
    email = request.data.get('email')
    password = request.data.get('password')
    
    if not username or not email or not password:
        return Response({'error': 'All fields are required'}, status=status.HTTP_400_BAD_REQUEST)
    
    if User.objects.filter(username=username).exists():
        return Response({'error': 'Username already exists'}, status=status.HTTP_400_BAD_REQUEST)
    
    user = User.objects.create_user(username=username, email=email, password=password)
    return Response({'message': 'User created successfully', 'user': {'username': user.username, 'email': user.email}})

@csrf_exempt
@api_view(['POST'])
@permission_classes([AllowAny])
def login(request):
    username = request.data.get('username')
    password = request.data.get('password')
    
    user = authenticate(username=username, password=password)
    if user:
        auth_login(request, user)
        return Response({'message': 'Login successful', 'user': {'username': user.username, 'email': user.email}})
    return Response({'error': 'Invalid credentials'}, status=status.HTTP_400_BAD_REQUEST)

@csrf_exempt
@api_view(['POST'])
@permission_classes([AllowAny])
def logout(request):
    auth_logout(request)
    return Response({'message': 'Logged out successfully'})

@csrf_exempt
@api_view(['POST'])
@permission_classes([IsAuthenticated])
def follow_user(request):
    username = request.data.get('username')
    
    try:
        user_to_follow = User.objects.get(username=username)
        follow, created = Follow.objects.get_or_create(
            follower=request.user,
            following=user_to_follow
        )
        
        if not created:
            follow.delete()
            return Response({'message': 'Unfollowed successfully'})
        return Response({'message': 'Followed successfully'})
    except User.DoesNotExist:
        return Response({'error': 'User not found'}, status=status.HTTP_404_NOT_FOUND)

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def current_user(request):
    from posts.models import Post
    posts_count = Post.objects.filter(user=request.user).count()
    followers_count = Follow.objects.filter(following=request.user).count()
    following_count = Follow.objects.filter(follower=request.user).count()
    
    return Response({
        'username': request.user.username,
        'email': request.user.email,
        'posts_count': posts_count,
        'followers_count': followers_count,
        'following_count': following_count
    })

@api_view(['GET'])
@permission_classes([AllowAny])
def user_profile(request, username):
    try:
        user = User.objects.get(username=username)
        from posts.models import Post
        
        posts = Post.objects.filter(user=user).order_by('-created_at')
        followers_count = Follow.objects.filter(following=user).count()
        following_count = Follow.objects.filter(follower=user).count()
        
        is_following = False
        if request.user.is_authenticated:
            is_following = Follow.objects.filter(follower=request.user, following=user).exists()
        
        posts_data = []
        for post in posts:
            posts_data.append({
                'id': post.id,
                'image_url': post.image_url,
                'caption': post.caption,
                'likes_count': post.likes.count(),
                'comments_count': post.comments.count(),
                'created_at': post.created_at.isoformat()
            })
        
        return Response({
            'username': user.username,
            'posts_count': posts.count(),
            'followers_count': followers_count,
            'following_count': following_count,
            'is_following': is_following,
            'posts': posts_data
        })
    except User.DoesNotExist:
        return Response({'error': 'User not found'}, status=status.HTTP_404_NOT_FOUND)
