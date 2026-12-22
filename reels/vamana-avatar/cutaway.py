"""Close-up of the boy with the golden Vishnu behind him, cut from s11_warn and repainted. Usage: E:/AI/ComfyUI/venv/Scripts/python.exe cutaway.py -> frames/s11_vishnu.png"""
from PIL import Image
import repaint as r, shots as sh
r.paint(Image.open(sh.P / 'frames/s11_warn.png').crop((316, 150, 832, 1063)), f'{sh.BOY} stands in front and smiles knowingly. Behind him rises a tall see-through golden light figure of Lord Vishnu with a crown and four arms. Blue river, green trees and bright sky.', sh.P / 'frames/s11_vishnu.png', .42, 3)
