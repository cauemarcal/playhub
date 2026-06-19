from PIL import Image
import os

# Carregar imagem original
img = Image.open('public/header-semana.png')
original_size = os.path.getsize('public/header-semana.png') / 1024
print(f'Original: {original_size:.2f} KB, {img.size}')

# Redimensionar para 1920x667 (mantendo proporção)
img_resized = img.resize((1920, 667), Image.Resampling.LANCZOS)

# Salvar como PNG otimizado
img_resized.save('public/header-semana.png', 'PNG', optimize=True)
png_size = os.path.getsize('public/header-semana.png') / 1024
print(f'PNG otimizado: {png_size:.2f} KB')

# Salvar como WebP (melhor compressão)
img_resized.save('public/header-semana.webp', 'WEBP', quality=85)
webp_size = os.path.getsize('public/header-semana.webp') / 1024
print(f'WebP: {webp_size:.2f} KB')

print(f'\nRedução: {original_size:.0f}KB -> {png_size:.0f}KB PNG (ou {webp_size:.0f}KB WebP)')
print(f'Economia: {((original_size - webp_size) / original_size * 100):.1f}% com WebP')
