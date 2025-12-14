let currentUser = null;
let currentPostId = null;
let isLoggedIn = false;
const API_BASE = 'http://127.0.0.1:8000/api';

function getCookie(name) {
    const value = `; ${document.cookie}`;
    const parts = value.split(`; ${name}=`);
    if (parts.length === 2) return parts.pop().split(';').shift();
    return '';
}

function getCSRFToken() {
    return getCookie('csrftoken');
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

document.addEventListener('DOMContentLoaded', function() {
    fetch('/', { credentials: 'include' });
    checkAuthStatus();
    document.getElementById('auth-form').addEventListener('submit', handleAuth);
    document.getElementById('create-form').addEventListener('submit', createPost);
    document.getElementById('comment-form').addEventListener('submit', addComment);
});

function toggleAuth() {
    const isLogin = document.getElementById('auth-title').textContent === 'Login';
    
    if (isLogin) {
        document.getElementById('auth-title').textContent = 'Sign Up';
        document.getElementById('email').style.display = 'block';
        document.getElementById('auth-submit').textContent = 'Sign Up';
        document.getElementById('auth-switch-text').textContent = 'Already have an account?';
        document.getElementById('auth-switch-link').textContent = 'Login';
    } else {
        document.getElementById('auth-title').textContent = 'Login';
        document.getElementById('email').style.display = 'none';
        document.getElementById('auth-submit').textContent = 'Login';
        document.getElementById('auth-switch-text').textContent = "Don't have an account?";
        document.getElementById('auth-switch-link').textContent = 'Sign up';
    }
}

async function handleAuth(e) {
    e.preventDefault();
    
    const isLogin = document.getElementById('auth-title').textContent === 'Login';
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    const email = document.getElementById('email').value;
    
    const endpoint = isLogin ? '/auth/login/' : '/auth/signup/';
    const data = isLogin ? { username, password } : { username, email, password };
    
    const response = await fetch(API_BASE + endpoint, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'X-CSRFToken': getCSRFToken()
        },
        credentials: 'include',
        body: JSON.stringify(data)
    });
    
    const result = await response.json();
    
    if (response.ok) {
        isLoggedIn = true;
        currentUser = result.user;
        showFeed();
        document.getElementById('navbar').style.display = 'block';
        document.getElementById('auth-page').style.display = 'none';
    } else {
        alert(result.error);
    }
}

async function logout() {
    await fetch(API_BASE + '/auth/logout/', {
        method: 'POST',
        headers: { 'X-CSRFToken': getCSRFToken() },
        credentials: 'include'
    });
    
    isLoggedIn = false;
    currentUser = null;
    showAuthPage();
}

async function checkAuthStatus() {
    try {
        const response = await fetch(API_BASE + '/auth/profile/me/', { credentials: 'include' });
        
        if (response.ok) {
            const user = await response.json();
            isLoggedIn = true;
            currentUser = user;
            showFeed();
            document.getElementById('navbar').style.display = 'block';
        } else {
            showAuthPage();
        }
    } catch (error) {
        showAuthPage();
    }
}

function showAuthPage() {
    document.getElementById('auth-page').style.display = 'block';
    document.getElementById('feed-page').style.display = 'none';
    document.getElementById('create-page').style.display = 'none';
    document.getElementById('profile-page').style.display = 'none';
    document.getElementById('navbar').style.display = 'none';
}

function showFeed() {
    document.getElementById('auth-page').style.display = 'none';
    document.getElementById('feed-page').style.display = 'block';
    document.getElementById('create-page').style.display = 'none';
    document.getElementById('profile-page').style.display = 'none';
    loadFeed();
}

function showCreatePost() {
    document.getElementById('auth-page').style.display = 'none';
    document.getElementById('feed-page').style.display = 'none';
    document.getElementById('create-page').style.display = 'block';
    document.getElementById('profile-page').style.display = 'none';
}

function showProfile(username = null) {
    document.getElementById('auth-page').style.display = 'none';
    document.getElementById('feed-page').style.display = 'none';
    document.getElementById('create-page').style.display = 'none';
    document.getElementById('profile-page').style.display = 'block';
    loadProfile(username || currentUser.username);
}

async function loadFeed() {
    const endpoint = isLoggedIn ? '/posts/feed/' : '/posts/';
    const response = await fetch(API_BASE + endpoint, { credentials: 'include' });
    const posts = await response.json();
    displayPosts(posts);
}

function displayPosts(posts) {
    const container = document.getElementById('posts-container');
    container.innerHTML = '';
    
    posts.forEach(post => {
        const postElement = document.createElement('div');
        postElement.className = 'post';
        
        const postHeader = document.createElement('div');
        postHeader.className = 'post-header';
        postHeader.textContent = `@${escapeHtml(post.username)}`;
        postHeader.style.cursor = 'pointer';
        postHeader.onclick = () => showProfile(post.username);
        
        const postImage = document.createElement('img');
        postImage.src = post.image_url;
        postImage.className = 'post-image';
        
        const postActions = document.createElement('div');
        postActions.className = 'post-actions';
        
        const likeBtn = document.createElement('button');
        likeBtn.textContent = '❤️ Like';
        likeBtn.onclick = () => likePost(post.id);
        
        const commentBtn = document.createElement('button');
        commentBtn.textContent = '💬 Comment';
        commentBtn.onclick = () => showPostDetail(post.id);
        
        postActions.appendChild(likeBtn);
        postActions.appendChild(commentBtn);
        
        const postStats = document.createElement('div');
        postStats.className = 'post-stats';
        postStats.textContent = `${post.likes_count} likes • ${post.comments_count} comments`;
        
        const postCaption = document.createElement('div');
        postCaption.className = 'post-caption';
        const usernameStrong = document.createElement('strong');
        usernameStrong.textContent = `@${escapeHtml(post.username)}`;
        usernameStrong.style.cursor = 'pointer';
        usernameStrong.onclick = () => showProfile(post.username);
        postCaption.appendChild(usernameStrong);
        postCaption.appendChild(document.createTextNode(` ${escapeHtml(post.caption || '')}`));
        
        postElement.appendChild(postHeader);
        postElement.appendChild(postImage);
        postElement.appendChild(postActions);
        postElement.appendChild(postStats);
        postElement.appendChild(postCaption);
        
        container.appendChild(postElement);
    });
}

async function createPost(e) {
    e.preventDefault();
    
    const imageUrl = document.getElementById('image-url').value;
    const caption = document.getElementById('caption').value;
    
    const response = await fetch(API_BASE + '/posts/', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'X-CSRFToken': getCSRFToken()
        },
        credentials: 'include',
        body: JSON.stringify({ image_url: imageUrl, caption: caption })
    });
    
    if (response.ok) {
        document.getElementById('create-form').reset();
        showFeed();
    }
}

async function likePost(postId) {
    await fetch(API_BASE + `/posts/${postId}/like/`, {
        method: 'POST',
        headers: { 'X-CSRFToken': getCSRFToken() },
        credentials: 'include'
    });
    loadFeed();
}

async function showPostDetail(postId) {
    currentPostId = postId;
    
    const response = await fetch(API_BASE + `/posts/${postId}/`, { credentials: 'include' });
    const data = await response.json();
    
    const modalPost = document.getElementById('modal-post');
    modalPost.innerHTML = '';
    
    const postDiv = document.createElement('div');
    postDiv.className = 'post';
    
    const postHeader = document.createElement('div');
    postHeader.className = 'post-header';
    postHeader.textContent = `@${escapeHtml(data.post.username)}`;
    postHeader.style.cursor = 'pointer';
    postHeader.onclick = () => showProfile(data.post.username);
    
    const postImage = document.createElement('img');
    postImage.src = data.post.image_url;
    postImage.className = 'post-image';
    
    const postCaption = document.createElement('div');
    postCaption.className = 'post-caption';
    const usernameStrong = document.createElement('strong');
    usernameStrong.textContent = `@${escapeHtml(data.post.username)}`;
    usernameStrong.style.cursor = 'pointer';
    usernameStrong.onclick = () => showProfile(data.post.username);
    postCaption.appendChild(usernameStrong);
    postCaption.appendChild(document.createTextNode(` ${escapeHtml(data.post.caption || '')}`));
    
    postDiv.appendChild(postHeader);
    postDiv.appendChild(postImage);
    postDiv.appendChild(postCaption);
    modalPost.appendChild(postDiv);
    
    const modalComments = document.getElementById('modal-comments');
    modalComments.innerHTML = '';
    
    data.comments.forEach(comment => {
        const commentDiv = document.createElement('div');
        commentDiv.className = 'comment';
        const usernameStrong = document.createElement('strong');
        usernameStrong.textContent = `@${escapeHtml(comment.username)}`;
        usernameStrong.style.cursor = 'pointer';
        usernameStrong.onclick = () => showProfile(comment.username);
        commentDiv.appendChild(usernameStrong);
        commentDiv.appendChild(document.createTextNode(` ${escapeHtml(comment.text || '')}`));
        modalComments.appendChild(commentDiv);
    });
    
    document.getElementById('post-modal').style.display = 'block';
}

async function addComment(e) {
    e.preventDefault();
    
    const text = document.getElementById('comment-text').value;
    
    const response = await fetch(API_BASE + `/posts/${currentPostId}/comment/`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'X-CSRFToken': getCSRFToken()
        },
        credentials: 'include',
        body: JSON.stringify({ text: text })
    });
    
    if (response.ok) {
        document.getElementById('comment-text').value = '';
        showPostDetail(currentPostId);
    }
}

function closeModal() {
    document.getElementById('post-modal').style.display = 'none';
}

let currentProfileUser = null;

async function loadProfile(username) {
    const response = await fetch(API_BASE + `/auth/profile/${username}/`, { credentials: 'include' });
    const profile = await response.json();
    
    currentProfileUser = profile;
    
    document.getElementById('profile-username').textContent = `@${escapeHtml(profile.username)}`;
    document.getElementById('posts-count').textContent = `${profile.posts_count} posts`;
    document.getElementById('followers-count').textContent = `${profile.followers_count} followers`;
    document.getElementById('following-count').textContent = `${profile.following_count} following`;
    
    const followBtn = document.getElementById('follow-btn');
    if (currentUser && currentUser.username !== username) {
        followBtn.style.display = 'block';
        followBtn.textContent = profile.is_following ? 'Unfollow' : 'Follow';
        followBtn.className = profile.is_following ? 'following' : '';
    } else {
        followBtn.style.display = 'none';
    }
    
    displayProfilePosts(profile.posts);
}

function displayProfilePosts(posts) {
    const container = document.getElementById('profile-posts-grid');
    container.innerHTML = '';
    
    posts.forEach(post => {
        const postElement = document.createElement('div');
        postElement.className = 'profile-post';
        postElement.onclick = () => showPostDetail(post.id);
        
        const postImage = document.createElement('img');
        postImage.src = post.image_url;
        
        const overlay = document.createElement('div');
        overlay.className = 'profile-post-overlay';
        
        const stats = document.createElement('span');
        stats.textContent = `❤️ ${post.likes_count} 💬 ${post.comments_count}`;
        
        overlay.appendChild(stats);
        postElement.appendChild(postImage);
        postElement.appendChild(overlay);
        container.appendChild(postElement);
    });
}

async function toggleFollow() {
    const response = await fetch(API_BASE + '/auth/follow/', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'X-CSRFToken': getCSRFToken()
        },
        credentials: 'include',
        body: JSON.stringify({ username: currentProfileUser.username })
    });
    
    if (response.ok) {
        loadProfile(currentProfileUser.username);
    }
}