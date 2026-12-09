#!/usr/bin/env bash
# Regenerates the original SFX library in public/sfx with ffmpeg (no third-party samples).
set -euo pipefail
cd "$(dirname "$0")/../public/sfx"
R=48000
F="ffmpeg -hide_banner -loglevel error -y"
$F -f lavfi -i "anoisesrc=d=0.8:c=pink:a=0.8:r=$R" -af "highpass=f=250,lowpass=f=3200,afade=t=in:d=0.4:curve=exp,afade=t=out:st=0.4:d=0.4:curve=exp,volume=1.4" whoosh.wav
$F -f lavfi -i "anoisesrc=d=1.4:c=pink:a=0.7:r=$R" -af "highpass=f=150,lowpass=f=1800,afade=t=in:d=0.9:curve=exp,afade=t=out:st=0.9:d=0.5,volume=1.2" whoosh-long.wav
$F -f lavfi -i "aevalsrc='0.7*sin(2*PI*(500+900*exp(-t*35))*t)*exp(-t*22)':d=0.3:s=$R" pop.wav
$F -f lavfi -i "aevalsrc='0.5*sin(2*PI*2300*t)*exp(-t*260)':d=0.06:s=$R" tick.wav
$F -f lavfi -i "aevalsrc='0.95*sin(2*PI*(48+90*exp(-t*18))*t)*exp(-t*5)':d=0.9:s=$R" -af "lowpass=f=400" thud.wav
$F -f lavfi -i "aevalsrc='0.9*sin(2*PI*(70+120*exp(-t*30))*t)*exp(-t*14)':d=0.35:s=$R" -f lavfi -i "anoisesrc=d=0.08:c=white:a=0.5:r=$R" -filter_complex "[1]highpass=f=1500,afade=t=out:d=0.08[n];[0][n]amix=inputs=2:normalize=0" stamp.wav
$F -f lavfi -i "aevalsrc='0.35*(sin(2*PI*1320*t)+0.5*sin(2*PI*2640*t)+0.2*sin(2*PI*3960*t))*exp(-t*3.5)':d=1.6:s=$R" ding.wav
$F -f lavfi -i "anoisesrc=d=0.7:c=white:a=0.6:r=$R" -af "bandpass=f=4200:w=3500,volume='0.9*(0.4+0.6*abs(sin(2*PI*9*t)))*exp(-t*2.5)':eval=frame,afade=t=in:d=0.03" paper.wav
$F -f lavfi -i "anoisesrc=d=0.3:c=white:a=0.6:r=$R" -af "highpass=f=1800,lowpass=f=7000,afade=t=in:d=0.05,afade=t=out:st=0.08:d=0.22:curve=exp" strike.wav
$F -f lavfi -i "anoisesrc=d=2.6:c=brown:a=0.9:r=$R" -af "highpass=f=500,lowpass=f=2600,tremolo=f=11:d=0.7,afade=t=in:d=0.3,afade=t=out:st=2.0:d=0.6,volume=1.6" water.wav
$F -f lavfi -i "anoisesrc=d=4:c=brown:a=0.9:r=$R" -af "highpass=f=90,lowpass=f=900,tremolo=f=2.2:d=0.6,afade=t=in:d=0.4,afade=t=out:st=3.4:d=0.6,volume=1.5" sand-drag.wav
$F -f lavfi -i "anoisesrc=d=30:c=pink:a=0.5:r=$R" -af "lowpass=f=600,highpass=f=60,tremolo=f=0.13:d=0.7,afade=t=in:d=2,afade=t=out:st=28:d=2" wind.wav
$F -f lavfi -i "anoisesrc=d=30:c=brown:a=0.6:r=$R" -af "lowpass=f=450,tremolo=f=0.45:d=0.6,afade=t=in:d=2,afade=t=out:st=28:d=2" river.wav
$F -f lavfi -i "anoisesrc=d=0.35:c=white:a=0.9:r=$R" -f lavfi -i "aevalsrc='0.8*sin(2*PI*(90+60*exp(-t*25))*t)*exp(-t*9)':d=0.5:s=$R" -filter_complex "[0]bandpass=f=1800:w=2500,afade=t=out:d=0.35:curve=exp[a];[a][1]amix=inputs=2:normalize=0" crack.wav
$F -f lavfi -i "aevalsrc='0.28*sin(2*PI*(180*t+260*t*t))*(t/1.6)':d=1.6:s=$R" -f lavfi -i "anoisesrc=d=1.6:c=pink:a=0.25:r=$R" -filter_complex "[1]highpass=f=400,afade=t=in:d=1.5:curve=exp[n];[0][n]amix=inputs=2:normalize=0,afade=t=out:st=1.5:d=0.1" riser.wav
$F -f lavfi -i "aevalsrc='0.45*sin(2*PI*2000*t)*exp(-mod(t,0.5)*220)':d=6:s=$R" clock.wav
$F -f lavfi -i "aevalsrc='0.25*sin(2*PI*2600*t)*exp(-mod(t,0.055)*380)*(1-t/2.2)':d=2.2:s=$R" counter.wav
$F -f lavfi -i "aevalsrc='0.25*sin(2*PI*82*t)*(0.6+0.4*sin(2*PI*0.2*t))+0.18*sin(2*PI*123*t)+0.12*sin(2*PI*164.8*t)':d=20:s=$R" -af "lowpass=f=700,afade=t=in:d=3,afade=t=out:st=16:d=4" drone.wav
echo "SFX regenerated."
