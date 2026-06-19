from PIL import Image
import os

imagens = [
    ('public/deluxe.jpeg', 'Deluxe'),
    ('public/essential.jpeg', 'Essential')
]

for img_path, nome in imagens:
    if os.path.exists(img_path):
        img = Image.open(img_path)
        original_size = os.path.getsize(img_path) / 1024
        print(f'\n{nome}:')
        print(f'  Original: {original_size:.2f} KB, {img.size}')
        
        # Redimensionar se muito grande (máx 1000px de largura)
        if img.width > 1000:
            new_height = int(img.height * (1000 / img.width))
            img_resized = img.resize((1000, new_height), Image.Resampling.LANCZOS)
        else:
            img_resized = img
        
        # Salvar como JPEG otimizado
        img_resized.save(img_path, 'JPEG', quality=85, optimize=True)
        jpeg_size = os.path.getsize(img_path) / 1024
        print(f'  JPEG otimizado: {jpeg_size:.2f} KB')
        
        # Salvar como WebP
        webp_path = img_path.replace('.jpeg', '.webp').replace('.jpg', '.webp')
        img_resized.save(webp_path, 'WEBP', quality=80)
        webp_size = os.path.getsize(webp_path) / 1024
        print(f'  WebP: {webp_size:.2f} KB')
        print(f'  Economia: {((original_size - webp_size) / original_size * 100):.1f}%')
