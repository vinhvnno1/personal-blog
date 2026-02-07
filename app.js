// ===== Blog Application =====

class Blog {
    constructor() {
        this.posts = [];
        this.currentPostId = null;
        this.editMode = false;
        this.isAdmin = false;

        this.init();
    }

    init() {
        this.loadPosts();
        this.checkAdminStatus();
        this.bindEvents();
        this.loadTheme();
        this.render();
        this.updateAdminUI();
        this.setCurrentYear();
    }

    // ===== Admin Authentication =====
    checkAdminStatus() {
        this.isAdmin = localStorage.getItem('blog_admin') === 'true';
    }

    login() {
        const password = prompt('Nhập mật khẩu admin:');
        // Default password: "admin123" - User should change this
        const correctPassword = localStorage.getItem('blog_admin_password') || 'admin123';

        if (password === correctPassword) {
            this.isAdmin = true;
            localStorage.setItem('blog_admin', 'true');
            this.updateAdminUI();
            alert('Đăng nhập thành công!');
        } else if (password !== null) {
            alert('Mật khẩu không đúng!');
        }
    }

    logout() {
        this.isAdmin = false;
        localStorage.removeItem('blog_admin');
        this.updateAdminUI();
        this.closeViewModal();
    }

    updateAdminUI() {
        const newPostBtn = document.getElementById('newPostBtn');
        const adminBtn = document.getElementById('adminBtn');
        const adminActions = document.getElementById('adminActions');

        if (this.isAdmin) {
            newPostBtn.style.display = 'flex';
            adminBtn.innerHTML = '🔓';
            adminBtn.title = 'Đăng xuất';
            if (adminActions) adminActions.style.display = 'flex';
        } else {
            newPostBtn.style.display = 'none';
            adminBtn.innerHTML = '🔐';
            adminBtn.title = 'Đăng nhập Admin';
            if (adminActions) adminActions.style.display = 'none';
        }
    }

    // ===== Storage =====
    loadPosts() {
        const stored = localStorage.getItem('blog_posts');
        this.posts = stored ? JSON.parse(stored) : this.getDefaultPosts();
    }

    savePosts() {
        localStorage.setItem('blog_posts', JSON.stringify(this.posts));
    }

    getDefaultPosts() {
        return [
            {
                id: this.generateId(),
                title: 'Chào mừng đến với Blog của tôi! 🎉',
                content: `Đây là bài viết đầu tiên trên blog cá nhân của tôi.

Tôi tạo blog này để chia sẻ những suy nghĩ, trải nghiệm và kiến thức của mình. Hy vọng bạn sẽ tìm thấy điều gì đó thú vị ở đây!

Hãy thoải mái khám phá và đừng ngần ngại để lại những suy nghĩ của bạn nhé.`,
                tags: ['welcome', 'introduction'],
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString()
            }
        ];
    }

    // ===== Theme =====
    loadTheme() {
        const theme = localStorage.getItem('blog_theme') || 'light';
        document.documentElement.setAttribute('data-theme', theme);
    }

    toggleTheme() {
        const current = document.documentElement.getAttribute('data-theme');
        const newTheme = current === 'dark' ? 'light' : 'dark';
        document.documentElement.setAttribute('data-theme', newTheme);
        localStorage.setItem('blog_theme', newTheme);
    }

    // ===== Events =====
    bindEvents() {
        // Theme toggle
        document.getElementById('themeToggle').addEventListener('click', () => {
            this.toggleTheme();
        });

        // Admin toggle
        document.getElementById('adminBtn').addEventListener('click', () => {
            if (this.isAdmin) {
                this.logout();
            } else {
                this.login();
            }
        });

        // New post button
        document.getElementById('newPostBtn').addEventListener('click', () => {
            if (this.isAdmin) {
                this.openPostModal();
            }
        });

        // Close modal
        document.getElementById('closeModal').addEventListener('click', () => {
            this.closePostModal();
        });

        document.getElementById('cancelBtn').addEventListener('click', () => {
            this.closePostModal();
        });

        // Form submit
        document.getElementById('postForm').addEventListener('submit', (e) => {
            e.preventDefault();
            if (this.isAdmin) {
                this.savePost();
            }
        });

        // View modal events
        document.getElementById('backBtn').addEventListener('click', () => {
            this.closeViewModal();
        });

        document.getElementById('editBtn').addEventListener('click', () => {
            if (this.isAdmin) {
                this.editCurrentPost();
            }
        });

        document.getElementById('deleteBtn').addEventListener('click', () => {
            if (this.isAdmin) {
                this.deleteCurrentPost();
            }
        });

        // Close modal on overlay click
        document.getElementById('postModal').addEventListener('click', (e) => {
            if (e.target.id === 'postModal') {
                this.closePostModal();
            }
        });

        document.getElementById('viewModal').addEventListener('click', (e) => {
            if (e.target.id === 'viewModal') {
                this.closeViewModal();
            }
        });

        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                this.closePostModal();
                this.closeViewModal();
            }
            // Ctrl/Cmd + N for new post (admin only)
            if ((e.ctrlKey || e.metaKey) && e.key === 'n' && this.isAdmin) {
                e.preventDefault();
                this.openPostModal();
            }
        });
    }

    // ===== Modal Controls =====
    openPostModal(post = null) {
        if (!this.isAdmin) return;

        const modal = document.getElementById('postModal');
        const title = document.getElementById('modalTitle');
        const form = document.getElementById('postForm');

        if (post) {
            this.editMode = true;
            this.currentPostId = post.id;
            title.textContent = 'Chỉnh sửa bài viết';
            document.getElementById('postTitle').value = post.title;
            document.getElementById('postContent').value = post.content;
            document.getElementById('postTags').value = post.tags.join(', ');
        } else {
            this.editMode = false;
            this.currentPostId = null;
            title.textContent = 'Viết bài mới';
            form.reset();
        }

        modal.classList.add('active');
        document.getElementById('postTitle').focus();
    }

    closePostModal() {
        document.getElementById('postModal').classList.remove('active');
        document.getElementById('postForm').reset();
        this.editMode = false;
        this.currentPostId = null;
    }

    openViewModal(post) {
        const modal = document.getElementById('viewModal');
        const detail = document.getElementById('postDetail');
        const adminActions = document.getElementById('adminActions');

        this.currentPostId = post.id;

        // Show/hide admin actions
        if (adminActions) {
            adminActions.style.display = this.isAdmin ? 'flex' : 'none';
        }

        const formattedDate = this.formatDate(post.createdAt);
        const tagsHtml = post.tags.map(tag => `<span class="tag">#${tag}</span>`).join('');

        detail.innerHTML = `
            <div class="post-detail-header">
                <h1>${this.escapeHtml(post.title)}</h1>
                <div class="post-detail-meta">
                    <span>📅 ${formattedDate}</span>
                    ${post.updatedAt !== post.createdAt ? `<span>✏️ Đã chỉnh sửa</span>` : ''}
                </div>
            </div>
            <div class="post-detail-content">
                ${this.escapeHtml(post.content)}
            </div>
            ${post.tags.length > 0 ? `
                <div class="post-detail-tags">
                    <div class="post-tags">${tagsHtml}</div>
                </div>
            ` : ''}
        `;

        modal.classList.add('active');
    }

    closeViewModal() {
        document.getElementById('viewModal').classList.remove('active');
        this.currentPostId = null;
    }

    // ===== Post CRUD =====
    savePost() {
        if (!this.isAdmin) return;

        const title = document.getElementById('postTitle').value.trim();
        const content = document.getElementById('postContent').value.trim();
        const tagsInput = document.getElementById('postTags').value.trim();
        const tags = tagsInput ? tagsInput.split(',').map(tag => tag.trim().toLowerCase()).filter(Boolean) : [];

        if (!title || !content) return;

        if (this.editMode && this.currentPostId) {
            // Update existing post
            const index = this.posts.findIndex(p => p.id === this.currentPostId);
            if (index !== -1) {
                this.posts[index] = {
                    ...this.posts[index],
                    title,
                    content,
                    tags,
                    updatedAt: new Date().toISOString()
                };
            }
        } else {
            // Create new post
            const post = {
                id: this.generateId(),
                title,
                content,
                tags,
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString()
            };
            this.posts.unshift(post);
        }

        this.savePosts();
        this.closePostModal();
        this.render();
    }

    editCurrentPost() {
        if (!this.isAdmin) return;

        const post = this.posts.find(p => p.id === this.currentPostId);
        if (post) {
            this.closeViewModal();
            setTimeout(() => this.openPostModal(post), 300);
        }
    }

    deleteCurrentPost() {
        if (!this.isAdmin) return;
        if (!confirm('Bạn có chắc muốn xóa bài viết này?')) return;

        this.posts = this.posts.filter(p => p.id !== this.currentPostId);
        this.savePosts();
        this.closeViewModal();
        this.render();
    }

    // ===== Rendering =====
    render() {
        const grid = document.getElementById('postsGrid');
        const empty = document.getElementById('emptyState');
        const count = document.getElementById('postCount');

        if (this.posts.length === 0) {
            grid.innerHTML = '';
            empty.classList.add('show');
            count.textContent = '0 bài';
            return;
        }

        empty.classList.remove('show');
        count.textContent = `${this.posts.length} bài`;

        grid.innerHTML = this.posts.map((post, index) => `
            <article class="post-card" data-id="${post.id}" style="animation-delay: ${index * 0.05}s">
                <div class="post-card-header">
                    <span class="post-date">${this.formatDate(post.createdAt)}</span>
                </div>
                <h4>${this.escapeHtml(post.title)}</h4>
                <p class="post-excerpt">${this.escapeHtml(post.content)}</p>
                ${post.tags.length > 0 ? `
                    <div class="post-tags">
                        ${post.tags.slice(0, 2).map(tag => `<span class="tag">#${tag}</span>`).join('')}
                        ${post.tags.length > 2 ? `<span class="tag">+${post.tags.length - 2}</span>` : ''}
                    </div>
                ` : ''}
            </article>
        `).join('');

        // Add click events to cards
        grid.querySelectorAll('.post-card').forEach(card => {
            card.addEventListener('click', () => {
                const id = card.dataset.id;
                const post = this.posts.find(p => p.id === id);
                if (post) this.openViewModal(post);
            });
        });
    }

    // ===== Utilities =====
    generateId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    }

    formatDate(dateString) {
        const date = new Date(dateString);
        return date.toLocaleDateString('vi-VN', {
            day: 'numeric',
            month: 'short',
            year: 'numeric'
        });
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    setCurrentYear() {
        document.getElementById('currentYear').textContent = new Date().getFullYear();
    }
}

// Initialize the blog
document.addEventListener('DOMContentLoaded', () => {
    window.blog = new Blog();
});
