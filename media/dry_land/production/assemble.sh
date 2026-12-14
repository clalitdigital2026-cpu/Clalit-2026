#!/bin/bash
# Usage: assemble.sh AUDIO_FILE OUTPUT.mp4
set -e
cd "$(dirname "$0")"
AUDIO="$1"; OUT="$2"
FONT="$PWD/fonts/Oswald-Bold.ttf"
mkdir -p norm
: > concat.txt
python3 -I -c "
import sys; sys.path.insert(0,'.')
from storyboard import SHOTS
for s in SHOTS: print(s[0], s[1])
" | while read sid dur; do
  # crop 1088->1080, 30fps, exact length, no audio
  ffmpeg -nostdin -v error -y -i clips/$sid.mp4 -an \
    -vf "crop=1920:1080:0:4,fps=30,tpad=stop_mode=clone:stop_duration=2,trim=duration=$dur,setpts=PTS-STARTPTS,format=yuv420p" \
    -c:v libx264 -preset medium -crf 16 norm/$sid.mp4
  echo "file '$PWD/norm/$sid.mp4'" >> concat.txt
done
ffmpeg -nostdin -v error -y -f concat -safe 0 -i concat.txt -c copy video_only.mp4

# titles (open + close), fades, music
T1="drawtext=fontfile=$FONT:text='THE VISION BONES':fontsize=150:fontcolor=0xF3E3C3:borderw=4:bordercolor=0x2A1A0C:shadowx=6:shadowy=6:shadowcolor=black@0.6:x=(w-tw)/2:y=110"
T2="drawtext=fontfile=$FONT:text='DRY LAND':fontsize=96:fontcolor=0xF3E3C3:borderw=3:bordercolor=0x2A1A0C:shadowx=5:shadowy=5:shadowcolor=black@0.6:x=(w-tw)/2:y=h-220"
A1="alpha='if(lt(t,1),0,if(lt(t,2),t-1,if(lt(t,8.5),1,if(lt(t,9.5),9.5-t,0))))'"
A2="alpha='if(lt(t,262),0,if(lt(t,263.5),(t-262)/1.5,if(lt(t,268.5),1,if(lt(t,269.6),(269.6-t)/1.1,0))))'"
ffmpeg -nostdin -v error -y -i video_only.mp4 -i "$AUDIO" \
  -filter_complex "[0:v]$T1:$A1,$T2:$A1,$T1:$A2,$T2:$A2,fade=t=in:st=0:d=1,fade=t=out:st=268.8:d=1.2[v]" \
  -map "[v]" -map 1:a -c:v libx264 -preset slow -crf 17 -profile:v high -pix_fmt yuv420p \
  -c:a aac -b:a 320k -shortest -movflags +faststart "$OUT"
ffprobe -v error -show_entries format=duration:stream=width,height -of compact "$OUT"
