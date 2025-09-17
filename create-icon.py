#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
简单图标生成器 - 为记事本编辑器创建图标
"""

try:
    from PIL import Image, ImageDraw, ImageFont
    import os
    
    def create_simple_icon():
        # 创建512x512的图标
        size = 512
        img = Image.new('RGBA', (size, size), (0, 0, 0, 0))
        draw = ImageDraw.Draw(img)
        
        # 背景渐变色 (蓝紫色)
        for y in range(size):
            alpha = int(255 * (1 - y / size * 0.3))
            color = (102, 126, 234, alpha)
            draw.line([(0, y), (size, y)], fill=color)
        
        # 记事本主体
        margin = size // 6
        width = size - 2 * margin
        height = int(size * 0.7)
        top = (size - height) // 2
        
        # 白色记事本背景
        draw.rectangle([margin, top, margin + width, top + height], 
                      fill=(255, 255, 255, 240), outline=(200, 200, 200))
        
        # 螺旋环
        ring_y = top + height // 8
        ring_size = size // 40
        for i in range(6):
            x = margin + width // 8 + i * width // 8
            draw.ellipse([x - ring_size, ring_y - ring_size, 
                         x + ring_size, ring_y + ring_size], 
                        outline=(180, 180, 180), width=3)
        
        # 文本行
        line_margin = margin + width // 10
        line_width = width - width // 5
        line_height = size // 80
        
        for i in range(6):
            y = top + height // 3 + i * height // 12
            line_w = line_width - (i % 3) * width // 8
            draw.rectangle([line_margin, y, line_margin + line_w, y + line_height], 
                          fill=(80, 80, 80))
        
        # 编辑笔图标
        pen_size = size // 8
        pen_x = margin + width - pen_size
        pen_y = top + height - pen_size
        
        # 笔身
        draw.ellipse([pen_x, pen_y, pen_x + pen_size, pen_y + pen_size], 
                    fill=(255, 107, 107))
        
        # 笔尖
        tip_size = pen_size // 3
        draw.ellipse([pen_x + pen_size - tip_size, pen_y + pen_size - tip_size,
                     pen_x + pen_size, pen_y + pen_size], fill=(200, 50, 50))
        
        return img
    
    def save_icon_formats(img):
        # 保存不同格式的图标
        assets_dir = "assets"
        if not os.path.exists(assets_dir):
            os.makedirs(assets_dir)
        
        # PNG格式 (Linux/通用)
        img.save(os.path.join(assets_dir, "icon.png"), "PNG")
        print("✅ 已创建 icon.png")
        
        # 尝试创建ICO格式 (Windows)
        try:
            # 创建多尺寸ICO
            sizes = [(256, 256), (128, 128), (64, 64), (48, 48), (32, 32), (16, 16)]
            ico_images = []
            for size in sizes:
                ico_img = img.resize(size, Image.Resampling.LANCZOS)
                ico_images.append(ico_img)
            
            ico_images[0].save(os.path.join(assets_dir, "icon.ico"), 
                              format='ICO', sizes=[(img.width, img.height) for img in ico_images])
            print("✅ 已创建 icon.ico")
        except Exception as e:
            print(f"⚠️  ICO创建失败: {e}")
        
        print(f"\n图标文件已保存到 {assets_dir}/ 目录")
    
    if __name__ == "__main__":
        print("正在生成记事本编辑器图标...")
        icon = create_simple_icon()
        save_icon_formats(icon)
        print("图标生成完成！")

except ImportError:
    print("需要安装Pillow库来生成图标:")
    print("pip install Pillow")
    print("\n或者您可以手动创建图标文件:")
    print("- assets/icon.png (512x512)")
    print("- assets/icon.ico (Windows)")
    print("- assets/icon.icns (macOS)")