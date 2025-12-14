// Global variables with Token Authentication
let currentUser = null;
let currentPostId = null;
let authToken = localStorage.getItem('auth_token');

// API Base URL
const API_BASE = 'http://127.0.0.1:8000/api';

// Initialize app
document.addEventListener('DOMContentLoaded', function() {
    checkAuthStatus();
    
    // Event listeners
    document.getElementById('auth-form').addEventListener('submit', handleAuth);
    document.getElementById('create-form').addEventListener('submit', createPost);
});

// Authentication functions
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
    
    try {
        const response = await fetch(API_BASE + endpoint, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(data)
        });
        
        const result = await response.json();
        
        if (response.ok) {
            authToken = result.token;
            localStorage.setItem('auth_token', authToken);
            currentUser = result.user;
            
            showFeed();
            document.getElementById('navbar').style.display = 'block';
            document.getElementById('auth-page').style.display = 'none';
        } else {
            alert('Error: ' + JSON.stringify(result));
        }
    } catch (error) {
        alert('Network error: ' + error.message);
    }
}

function logout() {
    localStorage.removeItem('auth_token');
    authToken = null;
    currentUser = null;
    showAuthPage();
    document.getElementById('navbar').style.display = 'none';
}

function checkAuthStatus() {
    if (authToken) {
        // Verify token is still valid
        fetch(API_BASE + '/posts/', {
            headers: {
                'Authorization': `Token ${authToken}`
            }
        }).then(response => {
            if (response.ok) {
                document.getElementById('navbar').style.display = 'block';
                showFeed();
            } else {
                localStorage.removeItem('auth_token');
                authToken = null;
                showAuthPage();
            }
        }).catch(() => {
            localStorage.removeItem('auth_token');
            authToken = null;
            showAuthPage();
        });
    } else {
        showAuthPage();
    }
}

// Navigation functions
function showAuthPage() {
    document.getElementById('auth-page').style.display = 'block';
    document.getElementById('feed-page').style.display = 'none';
    document.getElementById('create-page').style.display = 'none';
    document.getElementById('navbar').style.display = 'none';
}

function showFeed() {
    document.getElementById('auth-page').style.display = 'none';
    document.getElementById('feed-page').style.display = 'block';
    document.getElementById('create-page').style.display = 'none';
    loadFeed();
}

function showCreatePost() {
    document.getElementById('auth-page').style.display = 'none';
    document.getElementById('feed-page').style.display = 'none';
    document.getElementById('create-page').style.display = 'block';
}

// Posts functions
async function loadFeed() {
    try {
        const response = await fetch(API_BASE + '/posts/', {
            headers: {
                'Authorization': `Token ${authToken}`
            }
        });
        
        const posts = await response.json();
        displayPosts(posts);
    } catch (error) {
        console.error('Error loading feed:', error);
    }
}

function displayPosts(posts) {
    const container = document.getElementById('posts-container');
    container.innerHTML = '';
    
    posts.forEach(post => {
        const postElement = document.createElement('div');
        postElement.className = 'post';
        
        const postHeader = document.createElement('div');
        postHeader.className = 'post-header';
        postHeader.textContent = `@${post.username}`;
        
        const postImage = document.createElement('img');
        postImage.src = post.image_url;
        postImage.alt = 'Post image';
        postImage.className = 'post-image';
        
        const postActions = document.createElement('div');
        postActions.className = 'post-actions';
        
        const likeBtn = document.createElement('button');
        likeBtn.textContent = '❤️ Like';
        likeBtn.onclick = () => likePost(post.id);
        postActions.appendChild(likeBtn);
        
        const postStats = document.createElement('div');
        postStats.className = 'post-stats';
        postStats.textContent = `${post.likes_count} likes • ${post.comments_count} comments`;
        
        const postCaption = document.createElement('div');
        postCaption.className = 'post-caption';
        const usernameStrong = document.createElement('strong');
        usernameStrong.textContent = `@${post.username}`;
        postCaption.appendChild(usernameStrong);
        postCaption.appendChild(document.createTextNode(` ${post.caption}`));
        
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
    
    if (!authToken) {
        alert('Please login first');
        return;
    }
    
    const imageUrl = document.getElementById('image-url').value.trim();
    const caption = document.getElementById('caption').value.trim();
    
    // Input validation
    if (!imageUrl) {
        alert('Please enter an image URL');
        return;
    }
    
    if (caption.length > 500) {
        alert('Caption must be less than 500 characters');
        return;
    }
    
    try {
        const response = await fetch(API_BASE + '/posts/', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Token ${authToken}`
            },
            body: JSON.stringify({ image_url: imageUrl, caption })
        });
        
        if (response.ok) {
            document.getElementById('create-form').reset();
            showFeed();
        } else {
            alert('Failed to create post');
        }
    } catch (error) {
        alert('Network error occurred');
    }
}

async function likePost(postId) {
    if (!authToken) {
        alert('Please login first');
        return;
    }
    
    try {
        const response = await fetch(API_BASE + `/posts/${postId}/like/`, {
            method: 'POST',
            headers: {
                'Authorization': `Token ${authToken}`
            }
        });
        
        if (response.ok) {
            loadFeed();
        }
    } catch (error) {
        console.error('Error liking post:', error);
    }
}