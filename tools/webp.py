"""Turns the PNG renders from stills.mjs and layerstills.mjs into the WebP files the site uses.
Lifts pure black to the page colour (#080808) so no rectangle shows around the mark. Needs Pillow and numpy."""
import glob, os, numpy as np
from PIL import Image
A=os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),'site','assets')
for p in sorted(glob.glob(A+'/*.png')):
    im=Image.open(p).convert('RGB').resize((900,700) if 'layer-' in p else (1600,1510),Image.LANCZOS)
    Image.fromarray(np.maximum(np.asarray(im),8)).save(p[:-4]+'.webp',quality=88,method=6); os.remove(p); print('wrote',os.path.basename(p)[:-4]+'.webp')
