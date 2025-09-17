// 记事本编辑器JavaScript代码
// Electron集成版本

class NotepadEditor {
    constructor() {
        this.currentFile = null;
        this.hasUnsavedChanges = false;
        this.editor = document.getElementById('editor');
        this.fileList = document.getElementById('fileList');
        this.recentFileList = document.getElementById('recentFileList');
        this.currentFileTab = document.getElementById('currentFileTab');
        this.isElectron = typeof window.electronAPI !== 'undefined';
        
        this.initializeEventListeners();
        this.initializeElectronIntegration();
        this.loadFiles();
        this.updateEditorInfo();
    }

    // 初始化Electron集成
    initializeElectronIntegration() {
        if (!this.isElectron) return;
        
        // 监听菜单事件
        window.electronAPI.onMenuNewFile(() => {
            this.showNewFileModal();
        });
        
        window.electronAPI.onMenuSaveFile(() => {
            this.saveCurrentFile();
        });
        
        window.electronAPI.onMenuSaveAs(() => {
            this.showSaveAsModal();
        });
        
        window.electronAPI.onMenuRecycleBin(() => {
            this.showRecycleBinModal();
        });
        
        // 添加Electron特定的样式
        document.body.classList.add('electron-mode');
        
        console.log('Electron集成已启用');
    }

    // 初始化事件监听器
    initializeEventListeners() {
        // 编辑器事件
        this.editor.addEventListener('input', () => {
            this.hasUnsavedChanges = true;
            this.updateEditorInfo();
            this.updateSaveButtonState();
        });

        // 按钮事件
        document.getElementById('newFileBtn').addEventListener('click', () => {
            this.showNewFileModal();
        });

        document.getElementById('saveBtn').addEventListener('click', () => {
            this.saveCurrentFile();
        });

        document.getElementById('saveAsBtn').addEventListener('click', () => {
            this.showSaveAsModal();
        });

        document.getElementById('recycleBinBtn').addEventListener('click', () => {
            this.showRecycleBinModal();
        });

        // 模态框事件
        document.getElementById('createFileBtn').addEventListener('click', () => {
            this.createNewFile();
        });

        document.getElementById('saveAsConfirmBtn').addEventListener('click', () => {
            this.saveAsFile();
        });

        // 搜索事件
        document.getElementById('searchInput').addEventListener('input', (e) => {
            this.filterFiles(e.target.value);
        });

        // 模态框关闭事件
        document.querySelectorAll('.modal-close').forEach(closeBtn => {
            closeBtn.addEventListener('click', (e) => {
                this.closeModal(e.target.closest('.modal'));
            });
        });

        // 点击模态框外部关闭
        document.querySelectorAll('.modal').forEach(modal => {
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    this.closeModal(modal);
                }
            });
        });

        // 标签页关闭事件
        document.querySelector('.tab-close').addEventListener('click', (e) => {
            e.stopPropagation();
            this.closeCurrentFile();
        });

        // 键盘快捷键
        document.addEventListener('keydown', (e) => {
            if (e.ctrlKey) {
                switch (e.key) {
                    case 's':
                        e.preventDefault();
                        this.saveCurrentFile();
                        break;
                    case 'n':
                        e.preventDefault();
                        this.showNewFileModal();
                        break;
                    case 'o':
                        e.preventDefault();
                        // 可以添加打开文件对话框
                        break;
                }
            }
        });
    }

    // 加载文件列表
    async loadFiles() {
        try {
            const response = await fetch('/api/files');
            const data = await response.json();
            
            if (data.success) {
                this.renderFileList(data.files);
                this.renderRecentFileList(data.recent_files);
            } else {
                this.showToast('加载文件列表失败', 'error');
            }
        } catch (error) {
            console.error('加载文件列表失败:', error);
            this.showToast('加载文件列表失败', 'error');
        }
    }

    // 渲染文件列表
    renderFileList(files) {
        if (files.length === 0) {
            this.fileList.innerHTML = `
                <div class="empty-state">
                    <i class="bi bi-files"></i>
                    <p>暂无文件</p>
                </div>
            `;
            return;
        }

        this.fileList.innerHTML = files.map(file => `
            <div class="file-item" data-filename="${file.name}">
                <div class="file-name">${file.name}</div>
                <div class="file-info">
                    <span>${this.formatFileSize(file.size)}</span>
                    <span>${this.formatDate(file.modified)}</span>
                </div>
                <div class="file-actions">
                    <button class="btn btn-primary" onclick="notepadEditor.openFile('${file.name}')">
                        <i class="bi bi-file-text"></i> 打开
                    </button>
                    <button class="btn btn-danger" onclick="notepadEditor.deleteFile('${file.name}')">
                        <i class="bi bi-trash"></i> 删除
                    </button>
                </div>
            </div>
        `).join('');
    }

    // 渲染最近文件列表
    renderRecentFileList(recentFiles) {
        if (recentFiles.length === 0) {
            this.recentFileList.innerHTML = `
                <div class="empty-state">
                    <i class="bi bi-clock-history"></i>
                    <p>暂无最近文件</p>
                </div>
            `;
            return;
        }

        this.recentFileList.innerHTML = recentFiles.slice(0, 10).map(file => `
            <div class="recent-file-item" onclick="notepadEditor.openFile('${file.filename}')">
                <div class="file-name">${file.filename}</div>
                <div class="file-info">
                    <span>${this.formatFileSize(file.size)}</span>
                    <span>${this.formatDate(file.timestamp)}</span>
                </div>
            </div>
        `).join('');
    }

    // 过滤文件
    filterFiles(searchTerm) {
        const fileItems = this.fileList.querySelectorAll('.file-item');
        fileItems.forEach(item => {
            const fileName = item.dataset.filename.toLowerCase();
            const matches = fileName.includes(searchTerm.toLowerCase());
            item.style.display = matches ? 'block' : 'none';
        });
    }

    // 显示新建文件模态框
    showNewFileModal() {
        const modal = document.getElementById('newFileModal');
        const input = document.getElementById('newFileName');
        input.value = '';
        modal.style.display = 'block';
        setTimeout(() => input.focus(), 100);
    }

    // 创建新文件
    async createNewFile() {
        const filename = document.getElementById('newFileName').value.trim();
        if (!filename) {
            this.showToast('请输入文件名', 'warning');
            return;
        }

        try {
            const response = await fetch('/api/file/create', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    filename: filename,
                    content: ''
                })
            });

            const data = await response.json();
            
            if (data.success) {
                this.closeModal(document.getElementById('newFileModal'));
                this.openFile(filename + (filename.endsWith('.txt') ? '' : '.txt'));
                this.loadFiles();
                this.showToast(data.message, 'success');
            } else {
                this.showToast(data.message, 'error');
            }
        } catch (error) {
            console.error('创建文件失败:', error);
            this.showToast('创建文件失败', 'error');
        }
    }

    // 打开文件
    async openFile(filename) {
        if (this.hasUnsavedChanges && !confirm('当前文件有未保存的更改，确定要打开新文件吗？')) {
            return;
        }

        try {
            const response = await fetch(`/api/file/${filename}`);
            const data = await response.json();
            
            if (data.success) {
                this.currentFile = filename;
                this.editor.value = data.content;
                this.hasUnsavedChanges = false;
                this.updateCurrentFileTab(filename);
                this.updateEditorInfo();
                this.updateSaveButtonState();
                this.highlightCurrentFile(filename);
                this.showToast(`已打开文件: ${filename}`, 'success');
            } else {
                this.showToast(data.message, 'error');
            }
        } catch (error) {
            console.error('打开文件失败:', error);
            this.showToast('打开文件失败', 'error');
        }
    }

    // 保存当前文件
    async saveCurrentFile() {
        if (!this.currentFile) {
            this.showSaveAsModal();
            return;
        }

        await this.saveFile(this.currentFile, this.editor.value);
    }

    // 显示另存为模态框
    showSaveAsModal() {
        const modal = document.getElementById('saveAsModal');
        const input = document.getElementById('saveAsFileName');
        input.value = this.currentFile || '';
        modal.style.display = 'block';
        setTimeout(() => input.focus(), 100);
    }

    // 另存为文件
    async saveAsFile() {
        const filename = document.getElementById('saveAsFileName').value.trim();
        if (!filename) {
            this.showToast('请输入文件名', 'warning');
            return;
        }

        await this.saveFile(filename, this.editor.value);
        this.closeModal(document.getElementById('saveAsModal'));
    }

    // 保存文件
    async saveFile(filename, content) {
        try {
            const response = await fetch('/api/file', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    filename: filename,
                    content: content
                })
            });

            const data = await response.json();
            
            if (data.success) {
                this.currentFile = filename + (filename.endsWith('.txt') ? '' : '.txt');
                this.hasUnsavedChanges = false;
                this.updateCurrentFileTab(this.currentFile);
                this.updateSaveButtonState();
                this.loadFiles();
                this.showToast(data.message, 'success');
            } else {
                this.showToast(data.message, 'error');
            }
        } catch (error) {
            console.error('保存文件失败:', error);
            this.showToast('保存文件失败', 'error');
        }
    }

    // 删除文件
    async deleteFile(filename) {
        if (!confirm(`确定要删除文件 "${filename}" 吗？文件将被移动到回收站。`)) {
            return;
        }

        try {
            const response = await fetch(`/api/file/${filename}`, {
                method: 'DELETE'
            });

            const data = await response.json();
            
            if (data.success) {
                if (this.currentFile === filename) {
                    this.closeCurrentFile();
                }
                this.loadFiles();
                this.showToast(data.message, 'success');
            } else {
                this.showToast(data.message, 'error');
            }
        } catch (error) {
            console.error('删除文件失败:', error);
            this.showToast('删除文件失败', 'error');
        }
    }

    // 关闭当前文件
    closeCurrentFile() {
        if (this.hasUnsavedChanges && !confirm('当前文件有未保存的更改，确定要关闭吗？')) {
            return;
        }

        this.currentFile = null;
        this.editor.value = '';
        this.hasUnsavedChanges = false;
        this.currentFileTab.style.display = 'none';
        this.updateEditorInfo();
        this.updateSaveButtonState();
        this.removeFileHighlight();
    }

    // 显示回收站模态框
    async showRecycleBinModal() {
        const modal = document.getElementById('recycleBinModal');
        modal.style.display = 'block';
        await this.loadRecycleBin();
    }

    // 加载回收站
    async loadRecycleBin() {
        try {
            const response = await fetch('/api/recycle-bin');
            const data = await response.json();
            
            if (data.success) {
                this.renderRecycleBin(data.recycle_files);
            } else {
                this.showToast('加载回收站失败', 'error');
            }
        } catch (error) {
            console.error('加载回收站失败:', error);
            this.showToast('加载回收站失败', 'error');
        }
    }

    // 渲染回收站
    renderRecycleBin(recycleFiles) {
        const recycleBinList = document.getElementById('recycleBinList');
        
        if (Object.keys(recycleFiles).length === 0) {
            recycleBinList.innerHTML = `
                <div class="empty-state">
                    <i class="bi bi-trash"></i>
                    <p>回收站为空</p>
                </div>
            `;
            return;
        }

        recycleBinList.innerHTML = Object.entries(recycleFiles).map(([recycleFileName, info]) => `
            <div class="recycle-item">
                <div class="recycle-item-header">
                    <span class="recycle-item-name">${info.original_name}</span>
                    <div class="recycle-actions">
                        <button class="btn btn-success" onclick="notepadEditor.restoreFile('${recycleFileName}')">
                            <i class="bi bi-arrow-clockwise"></i> 恢复
                        </button>
                    </div>
                </div>
                <div class="recycle-item-info">
                    删除时间: ${this.formatDate(info.deleted_time)}
                </div>
            </div>
        `).join('');
    }

    // 恢复文件
    async restoreFile(recycleFileName) {
        try {
            const response = await fetch(`/api/recycle-bin/${recycleFileName}/restore`, {
                method: 'POST'
            });

            const data = await response.json();
            
            if (data.success) {
                this.loadRecycleBin();
                this.loadFiles();
                this.showToast(data.message, 'success');
            } else {
                this.showToast(data.message, 'error');
            }
        } catch (error) {
            console.error('恢复文件失败:', error);
            this.showToast('恢复文件失败', 'error');
        }
    }

    // 更新当前文件标签
    updateCurrentFileTab(filename) {
        const tabName = this.currentFileTab.querySelector('.tab-name');
        tabName.textContent = filename;
        this.currentFileTab.style.display = 'flex';
    }

    // 更新编辑器信息
    updateEditorInfo() {
        const content = this.editor.value;
        const wordCount = content.length;
        const lineCount = content.split('\n').length;
        
        document.getElementById('wordCount').textContent = `字数: ${wordCount}`;
        document.getElementById('lineCount').textContent = `行数: ${lineCount}`;
        document.getElementById('currentFile').textContent = 
            `当前文件: ${this.currentFile || '未保存'}${this.hasUnsavedChanges ? ' *' : ''}`;
    }

    // 更新保存按钮状态
    updateSaveButtonState() {
        const saveBtn = document.getElementById('saveBtn');
        const saveAsBtn = document.getElementById('saveAsBtn');
        
        saveBtn.disabled = !this.hasUnsavedChanges;
        saveAsBtn.disabled = this.editor.value.trim() === '';
    }

    // 高亮当前文件
    highlightCurrentFile(filename) {
        this.removeFileHighlight();
        const fileItem = this.fileList.querySelector(`[data-filename="${filename}"]`);
        if (fileItem) {
            fileItem.classList.add('active');
        }
    }

    // 移除文件高亮
    removeFileHighlight() {
        const activeItems = this.fileList.querySelectorAll('.file-item.active');
        activeItems.forEach(item => item.classList.remove('active'));
    }

    // 关闭模态框
    closeModal(modal) {
        modal.style.display = 'none';
    }

    // 显示消息提示
    showToast(message, type = 'info') {
        const toast = document.getElementById('messageToast');
        const toastMessage = document.getElementById('toastMessage');
        
        toastMessage.textContent = message;
        toast.className = `toast ${type}`;
        toast.classList.add('show');
        
        setTimeout(() => {
            toast.classList.remove('show');
        }, 3000);
    }

    // 格式化文件大小
    formatFileSize(bytes) {
        if (bytes === 0) return '0 B';
        const k = 1024;
        const sizes = ['B', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
    }

    // 格式化日期
    formatDate(dateString) {
        const date = new Date(dateString);
        return date.toLocaleString('zh-CN', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit'
        });
    }
}

// 初始化编辑器
let notepadEditor;
document.addEventListener('DOMContentLoaded', () => {
    notepadEditor = new NotepadEditor();
});

// 在页面卸载前提示保存
window.addEventListener('beforeunload', (e) => {
    if (notepadEditor && notepadEditor.hasUnsavedChanges) {
        e.preventDefault();
        e.returnValue = '您有未保存的更改，确定要离开吗？';
    }
});