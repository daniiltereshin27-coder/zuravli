"""Repair short in-shot discontinuities using bidirectional motion estimates.
Run with Python, NumPy and OpenCV; source generations are kept for comparison.
"""
from pathlib import Path
import subprocess
import cv2
import numpy as np

cv2.setNumThreads(3)
FOLDER = Path('production/clips')
FF = 'node_modules/@ffmpeg-installer/darwin-arm64/ffmpeg'
# Last frame before and first clean frame after each discontinuity, followed
# by the number of in-between frames and coarse worker correspondences (px).
SHOTS = [
    ('T01-1', 61, 62, 16, []),
    ('T03-2', 37, 38, 13, [(1090, 475, -12, 130, 55, 86)]),
    ('T04-1', 42, 48, 8, [(653, 305, -12, -26, 55, 82)]),
]
width, height = 1280, 720
grid = np.stack(np.meshgrid(np.arange(width), np.arange(height)), axis=-1).astype(np.float32)
def remap(img, coords):
    return cv2.remap(img, coords, None, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT_101)
def estimate(first, second, seeds):
    flow = np.zeros_like(grid)
    for x, y, dx, dy, rx, ry in seeds:
        dist = ((grid[:,:,0]-x)/rx)**2 + ((grid[:,:,1]-y)/ry)**2
        flow += (np.exp(-.5*dist)[:,:,None] * np.array([dx,dy],np.float32))
    a = cv2.cvtColor(first,cv2.COLOR_BGR2GRAY)
    b = cv2.cvtColor(remap(second,grid+flow),cv2.COLOR_BGR2GRAY)
    dis = cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM)
    residual = dis.calc(a,b,None)
    return residual + remap(flow,grid+residual)
def sample(img, flow, progress):
    # Invert the forward displacement at each target pixel.
    coords = grid - progress * flow
    for _ in range(3):
        coords = grid - progress * remap(flow,coords)
    return remap(img,coords)
def interpolate(a,b,count,seeds,tag):
    forward=estimate(a,b,seeds)
    backward=estimate(b,a,[(x+dx,y+dy,-dx,-dy,rx,ry) for x,y,dx,dy,rx,ry in seeds])
    for n in range(1,count+1):
        t=n/(count+1)
        aa=sample(a,forward,t)
        bb=sample(b,backward,1-t)
        weight=t*t*(3-2*t)
        if tag.startswith('T01'):
            # Let foam accumulate outwards from the lance, across the hood.
            x,y=grid[:,:,0],grid[:,:,1]
            distance=np.sqrt(((x-809)/195)**2+((y-147)/230)**2)
            delay=np.clip(distance,0,1.65)/1.65
            weight=np.clip((t-.45*delay)/.55,0,1)[:,:,None]
            weight=weight*weight*(3-2*weight)
        yield np.clip((1-weight)*aa+weight*bb,0,255).astype(np.uint8)
for tag,left,right,count,seeds in SHOTS:
    capture=cv2.VideoCapture(str(FOLDER / (tag+'.mp4')))
    target=FOLDER/(tag+'-smooth.mp4')
    encoder=subprocess.Popen([FF,'-loglevel','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s','1280x720','-r','24','-i','-','-an','-c:v','libx264','-crf','15','-preset','fast','-pix_fmt','yuv420p',str(target)],stdin=subprocess.PIPE)
    i=0
    while True:
        ok,frame=capture.read()
        if not ok: break
        if i==left: before=frame.copy()
        if i==right:
            for intermediate in interpolate(before,frame,count,seeds,tag):
                encoder.stdin.write(intermediate.tobytes())
        if i<=left or i>=right:encoder.stdin.write(frame.tobytes())
        i+=1
    capture.release()
    encoder.stdin.close()
    if encoder.wait()!=0: raise RuntimeError(str(target))
    print(tag, i, 'input frames ->', i+count-(right-left-1),flush=True)
