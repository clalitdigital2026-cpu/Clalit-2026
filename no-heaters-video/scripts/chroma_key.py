import sys, numpy as np
from PIL import Image
from scipy import ndimage
src, dst = sys.argv[1], sys.argv[2]
im = np.asarray(Image.open(src).convert('RGB')).astype(np.float32)
c = np.concatenate([im[:24,:24].reshape(-1,3), im[:24,-24:].reshape(-1,3), im[-24:,:24].reshape(-1,3), im[-24:,-24:].reshape(-1,3)])
bg = np.median(c,0)
R,G,B = im[...,0],im[...,1],im[...,2]
mx = np.maximum(np.maximum(R,G),B)+1
ratio = (np.minimum(R,B)-G)/mx            # magenta-ness, bg ~0.5
bgr = (min(bg[0],bg[2])-bg[1])/(max(bg)+1)
alpha = 1-np.clip((ratio-0.10)/(bgr*0.75-0.10),0,1)
# clean specks / holes
solid = alpha>0.5
lab,n = ndimage.label(solid)
sizes = ndimage.sum(solid, lab, range(1,n+1))
big = [i+1 for i,s in enumerate(sizes) if s>300]
keep = ndimage.binary_dilation(np.isin(lab,big), iterations=3)
alpha *= keep
inner = ndimage.binary_erosion(ndimage.binary_fill_holes(alpha>0.5), iterations=5)
alpha = np.where(inner, np.maximum(alpha, 1.0), alpha)
alpha = np.clip(ndimage.gaussian_filter(alpha,0.7),0,1)
# unmix bg from edges
a3 = np.clip(alpha,0.05,1)[...,None]
fg = (im - (1-a3)*bg)/a3
fg = np.where(alpha[...,None]>0.97, im, fg)
fg = np.clip(fg,0,255)
# despill magenta
R,G,B = fg[...,0],fg[...,1],fg[...,2]
spill = np.clip(np.minimum(R,B)-G,0,None)
fg[...,0]-=spill*0.9; fg[...,2]-=spill*0.9
fg = np.clip(fg,0,255)
rgba = np.dstack([fg, alpha*255]).astype(np.uint8)
ys,xs = np.where(alpha>0.03); pad=6
rgba = rgba[max(ys.min()-pad,0):ys.max()+pad, max(xs.min()-pad,0):xs.max()+pad]
Image.fromarray(rgba,'RGBA').save(dst); print(dst, rgba.shape)
