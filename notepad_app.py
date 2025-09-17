#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
本地记事本编辑器
功能：创建、编辑、保存、删除文本文件，支持内存管理和回收站功能
"""

import os
import json
import shutil
import datetime
from pathlib import Path
from flask import Flask, render_template, request, jsonify, redirect, url_for
from werkzeug.utils import secure_filename

app = Flask(__name__)
app.config['SECRET_KEY'] = 'notepad_editor_secret_key'

# 配置路径
BASE_DIR = Path(__file__).parent
MEMORY_DIR = BASE_DIR / 'memory'
TEMPLATES_DIR = BASE_DIR / 'templates'
STATIC_DIR = BASE_DIR / 'static'
RECYCLE_BIN = BASE_DIR / 'recycle_bin'

# 确保目录存在
MEMORY_DIR.mkdir(exist_ok=True)
RECYCLE_BIN.mkdir(exist_ok=True)

class MemoryManager:
    """内存管理器，负责文件信息的留存和管理"""
    
    def __init__(self):
        self.memory_file = MEMORY_DIR / 'file_memory.json'
        self.recent_files = []
        self.file_cache = {}
        self.load_memory()
    
    def load_memory(self):
        """从文件中加载内存数据"""
        try:
            if self.memory_file.exists():
                with open(self.memory_file, 'r', encoding='utf-8') as f:
                    data = json.load(f)
                    self.recent_files = data.get('recent_files', [])
                    self.file_cache = data.get('file_cache', {})
        except Exception as e:
            print(f"加载内存数据失败: {e}")
            self.recent_files = []
            self.file_cache = {}
    
    def save_memory(self):
        """保存内存数据到文件"""
        try:
            data = {
                'recent_files': self.recent_files,
                'file_cache': self.file_cache,
                'last_updated': datetime.datetime.now().isoformat()
            }
            with open(self.memory_file, 'w', encoding='utf-8') as f:
                json.dump(data, f, ensure_ascii=False, indent=2)
        except Exception as e:
            print(f"保存内存数据失败: {e}")
    
    def add_recent_file(self, filename, content=None):
        """添加最近使用的文件"""
        file_info = {
            'filename': filename,
            'timestamp': datetime.datetime.now().isoformat(),
            'size': len(content) if content else 0
        }
        
        # 移除已存在的同名文件
        self.recent_files = [f for f in self.recent_files if f['filename'] != filename]
        
        # 添加到列表开头
        self.recent_files.insert(0, file_info)
        
        # 只保留最近20个文件
        self.recent_files = self.recent_files[:20]
        
        # 缓存文件内容
        if content is not None:
            self.file_cache[filename] = {
                'content': content,
                'cached_time': datetime.datetime.now().isoformat()
            }
        
        self.save_memory()
    
    def get_recent_files(self):
        """获取最近使用的文件列表"""
        return self.recent_files
    
    def get_cached_content(self, filename):
        """获取缓存的文件内容"""
        return self.file_cache.get(filename, {}).get('content', '')
    
    def remove_from_memory(self, filename):
        """从内存中移除文件"""
        self.recent_files = [f for f in self.recent_files if f['filename'] != filename]
        if filename in self.file_cache:
            del self.file_cache[filename]
        self.save_memory()

class RecycleBin:
    """回收站管理器"""
    
    def __init__(self):
        self.recycle_info_file = RECYCLE_BIN / 'recycle_info.json'
        self.load_recycle_info()
    
    def load_recycle_info(self):
        """加载回收站信息"""
        try:
            if self.recycle_info_file.exists():
                with open(self.recycle_info_file, 'r', encoding='utf-8') as f:
                    self.recycle_info = json.load(f)
            else:
                self.recycle_info = {}
        except Exception as e:
            print(f"加载回收站信息失败: {e}")
            self.recycle_info = {}
    
    def save_recycle_info(self):
        """保存回收站信息"""
        try:
            with open(self.recycle_info_file, 'w', encoding='utf-8') as f:
                json.dump(self.recycle_info, f, ensure_ascii=False, indent=2)
        except Exception as e:
            print(f"保存回收站信息失败: {e}")
    
    def move_to_recycle_bin(self, filename):
        """将文件移动到回收站"""
        try:
            source_path = MEMORY_DIR / filename
            if not source_path.exists():
                return False, "文件不存在"
            
            # 生成唯一的回收站文件名
            timestamp = datetime.datetime.now().strftime("%Y%m%d_%H%M%S")
            recycle_filename = f"{timestamp}_{filename}"
            recycle_path = RECYCLE_BIN / recycle_filename
            
            # 移动文件
            shutil.move(str(source_path), str(recycle_path))
            
            # 记录回收站信息
            self.recycle_info[recycle_filename] = {
                'original_name': filename,
                'deleted_time': datetime.datetime.now().isoformat(),
                'original_path': str(source_path)
            }
            
            self.save_recycle_info()
            return True, f"文件已移动到回收站: {recycle_filename}"
            
        except Exception as e:
            return False, f"移动到回收站失败: {e}"
    
    def restore_from_recycle_bin(self, recycle_filename):
        """从回收站恢复文件"""
        try:
            recycle_path = RECYCLE_BIN / recycle_filename
            if not recycle_path.exists():
                return False, "回收站中不存在该文件"
            
            info = self.recycle_info.get(recycle_filename)
            if not info:
                return False, "找不到文件信息"
            
            # 恢复到原始位置
            original_name = info['original_name']
            restore_path = MEMORY_DIR / original_name
            
            shutil.move(str(recycle_path), str(restore_path))
            
            # 从回收站信息中删除
            del self.recycle_info[recycle_filename]
            self.save_recycle_info()
            
            return True, f"文件已恢复: {original_name}"
            
        except Exception as e:
            return False, f"恢复文件失败: {e}"
    
    def get_recycle_bin_files(self):
        """获取回收站文件列表"""
        return self.recycle_info

# 创建全局实例
memory_manager = MemoryManager()
recycle_bin = RecycleBin()

class FileManager:
    """文件管理器"""
    
    @staticmethod
    def create_file(filename, content=""):
        """创建新文件"""
        try:
            filename = secure_filename(filename)
            if not filename.endswith('.txt'):
                filename += '.txt'
            
            file_path = MEMORY_DIR / filename
            
            if file_path.exists():
                return False, "文件已存在"
            
            with open(file_path, 'w', encoding='utf-8') as f:
                f.write(content)
            
            memory_manager.add_recent_file(filename, content)
            return True, f"文件创建成功: {filename}"
            
        except Exception as e:
            return False, f"创建文件失败: {e}"
    
    @staticmethod
    def save_file(filename, content):
        """保存文件"""
        try:
            filename = secure_filename(filename)
            if not filename.endswith('.txt'):
                filename += '.txt'
            
            file_path = MEMORY_DIR / filename
            
            with open(file_path, 'w', encoding='utf-8') as f:
                f.write(content)
            
            memory_manager.add_recent_file(filename, content)
            return True, f"文件保存成功: {filename}"
            
        except Exception as e:
            return False, f"保存文件失败: {e}"
    
    @staticmethod
    def load_file(filename):
        """加载文件内容"""
        try:
            # 首先尝试从缓存中获取
            cached_content = memory_manager.get_cached_content(filename)
            if cached_content:
                return True, cached_content
            
            file_path = MEMORY_DIR / filename
            if not file_path.exists():
                return False, "文件不存在"
            
            with open(file_path, 'r', encoding='utf-8') as f:
                content = f.read()
            
            memory_manager.add_recent_file(filename, content)
            return True, content
            
        except Exception as e:
            return False, f"加载文件失败: {e}"
    
    @staticmethod
    def delete_file(filename):
        """删除文件（移动到回收站）"""
        success, message = recycle_bin.move_to_recycle_bin(filename)
        if success:
            memory_manager.remove_from_memory(filename)
        return success, message
    
    @staticmethod
    def get_file_list():
        """获取文件列表"""
        try:
            files = []
            for file_path in MEMORY_DIR.glob('*.txt'):
                if file_path.is_file():
                    stat = file_path.stat()
                    files.append({
                        'name': file_path.name,
                        'size': stat.st_size,
                        'modified': datetime.datetime.fromtimestamp(stat.st_mtime).isoformat()
                    })
            return sorted(files, key=lambda x: x['modified'], reverse=True)
        except Exception as e:
            print(f"获取文件列表失败: {e}")
            return []

# 路由定义
@app.route('/')
def index():
    """主页"""
    files = FileManager.get_file_list()
    recent_files = memory_manager.get_recent_files()
    return render_template('index.html', files=files, recent_files=recent_files)

@app.route('/api/files', methods=['GET'])
def api_get_files():
    """获取文件列表API"""
    files = FileManager.get_file_list()
    recent_files = memory_manager.get_recent_files()
    return jsonify({
        'success': True,
        'files': files,
        'recent_files': recent_files
    })

@app.route('/api/file/<filename>', methods=['GET'])
def api_get_file(filename):
    """获取文件内容API"""
    success, content = FileManager.load_file(filename)
    if success:
        return jsonify({'success': True, 'content': content, 'filename': filename})
    else:
        return jsonify({'success': False, 'message': content}), 404

@app.route('/api/file', methods=['POST'])
def api_save_file():
    """保存文件API"""
    data = request.get_json()
    filename = data.get('filename', '')
    content = data.get('content', '')
    
    if not filename:
        return jsonify({'success': False, 'message': '文件名不能为空'}), 400
    
    success, message = FileManager.save_file(filename, content)
    return jsonify({'success': success, 'message': message})

@app.route('/api/file/create', methods=['POST'])
def api_create_file():
    """创建文件API"""
    data = request.get_json()
    filename = data.get('filename', '')
    content = data.get('content', '')
    
    if not filename:
        return jsonify({'success': False, 'message': '文件名不能为空'}), 400
    
    success, message = FileManager.create_file(filename, content)
    return jsonify({'success': success, 'message': message})

@app.route('/api/file/<filename>', methods=['DELETE'])
def api_delete_file(filename):
    """删除文件API"""
    success, message = FileManager.delete_file(filename)
    return jsonify({'success': success, 'message': message})

@app.route('/api/recycle-bin', methods=['GET'])
def api_get_recycle_bin():
    """获取回收站文件列表API"""
    recycle_files = recycle_bin.get_recycle_bin_files()
    return jsonify({'success': True, 'recycle_files': recycle_files})

@app.route('/api/recycle-bin/<recycle_filename>/restore', methods=['POST'])
def api_restore_file(recycle_filename):
    """从回收站恢复文件API"""
    success, message = recycle_bin.restore_from_recycle_bin(recycle_filename)
    return jsonify({'success': success, 'message': message})

if __name__ == '__main__':
    import sys
    
    # 检查是否在Electron环境中运行
    is_electron = '--electron' in sys.argv
    
    if is_electron:
        print("记事本编辑器 (Electron模式) 启动中...")
    else:
        print("记事本编辑器启动中...")
    
    print(f"数据目录: {MEMORY_DIR}")
    print(f"回收站目录: {RECYCLE_BIN}")
    print("访问地址: http://localhost:5000")
    
    # Electron模式下不启用调试模式，减少输出
    debug_mode = not is_electron
    
    app.run(debug=debug_mode, host='localhost', port=5000, use_reloader=False)