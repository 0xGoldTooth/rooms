"""Check a completed local cut. Pass a new directory for visual review sheets."""
from pathlib import Path
import array, json, re, subprocess as sp, sys

movie = Path(sys.argv[1])
info = json.loads(sp.check_output(['ffprobe','-v','error','-show_streams','-show_format','-of','json',movie]))
v = info['streams'][0]
assert (v['width'],v['height'],v['pix_fmt'],v['codec_name']) == (1440,1080,'yuv420p','h264'), 'Need 4:3 H.264 at 1440x1080'
assert len(info['streams']) == 2
_, a = info['streams']
assert (a['codec_name'],a['channels'],a['sample_rate']) == ('aac',2,'48000')
assert v['avg_frame_rate']=='30/1' and v['nb_frames']=='840', 'Expected 840 frames for the 28 second cut'
for s in (v,a,info['format']):
    assert abs(float(s['duration'])-28)<.01
    assert not re.search('location|make|model|/Users/|creation_time|IMG_',str(s.get('tags')),re.I)
with movie.open('rb') as f: assert b'moov' in f.read(5000)
def decode(*args):
    return sp.check_output(['ffmpeg','-xerror','-v','error','-i',movie,*args,'pipe:1'])
sound = array.array('h',decode('-vn','-ac','1','-f','s16le'))
assert len(sound)>=28*48000 and max(map(abs,sound))<32000
for start,end in [(.92,3),(6.4,7.7),(8,9.5),(10,11.25),(11.5,12.8),(13,13.9),(14.7,16.1),(16.1,17.6),(17.8,19.4),(20.1,21.7),(22,24),(24.6,27)]:
    assert max(map(abs,sound[int(start*48000):int(end*48000)]))>250, start
assert max(map(abs,sound[:37000]))<10 and max(map(abs,sound[-8000:]))<10
pixels=decode('-an','-vf','scale=96:72:flags=area,format=gray','-f','rawvideo')
n=96*72
assert len(pixels)==840*n
jumps=[]; means=[]
for i in range(840):
    frame=pixels[i*n:(i+1)*n]
    if i<833: assert max(frame)-min(frame)>25, ('empty frame',i)
    if i:
        delta=sum(abs(x-y) for x,y in zip(frame,prev))/n
        if delta>14: jumps.append((i,round(delta,1)))
    means.append(sum(frame)/n); prev=frame
assert min(means[655:660])>=min(means[654],means[660])-5, ('Room brightness dipped during handoff',means[654:661])
assert means[839]<4 and all(y<=x+1 for x,y in zip(means[832:],means[833:]))
# Two bright lines separated by dark space on the title card.
end=pixels[804*n:805*n]
rows=[i for i in range(72) if max(end[i*96:(i+1)*96])>104]
assert rows and 18<=min(rows)<35 and 37<max(rows)<54 and any(y-x>2 for x,y in zip(rows,rows[1:])),rows
print('28 seconds, all 840 frames decoded, both title lines, stereo cues, metadata and closing fade OK. Larger changes:',jumps)
if len(sys.argv)>2:
    dest=Path(sys.argv[2]); dest.mkdir()
    for name,times in [('opening',[0,.9,1.5,2.1,2.65,3.1,4,5,5.65,6.25,6.8,7.18]),('desk',[7.52,7.95,8.28,8.73,9.53,10.25,10.92,11.63,12.05,12.47,13.31,13.83]),('shelf',[14.3,14.9,15.5,16.1,16.6,17,17.5,18,18.5,19,19.6,20.36]),('finish',[20.75,21.14,21.6,22,22.4,22.83,23.46,24.14,24.93,25.34,25.82,26.7])]:
        sel='+'.join('eq(n\\,%d)'%round(t*30) for t in times)
        sp.run(['ffmpeg','-v','error','-n','-i',movie,'-vf',f'select={sel},scale=360:270:flags=area,tile=3x4:padding=2','-frames:v','1','-q:v','2',dest/(name+'.jpg')],check=True)
