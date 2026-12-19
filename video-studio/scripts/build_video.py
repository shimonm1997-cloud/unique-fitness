import subprocess, os, sys
import os as _os
U = _os.environ.get("FIT_SRC", "./raw/").rstrip("/") + "/"   # folder with the raw clips
W = _os.environ.get("FIT_WORK", "./work/").rstrip("/") + "/"  # working folder
SEG = W + "seg/"
os.makedirs(SEG, exist_ok=True)
F = {"5132": "IMG_5132.mp4", "5540": "IMG_5540.mp4", "5579": "IMG_5579.mp4",
     "5582": "IMG_5582.mov", "5971": "IMG_5971.mp4", "5978": "IMG_5978.mp4"}
NATIVE60 = {"5132"}
GRADE = ("eq=contrast=1.10:saturation=1.10:gamma=0.97,"
         "curves=master='0/0.015 0.2/0.155 0.5/0.49 0.8/0.83 0.93/0.92 1/0.96',"
         "colorbalance=rs=-0.02:bs=0.035:rm=0.01:bm=-0.01:rh=0.035:gh=0.012:bh=-0.03,"
         "vignette=angle=PI/4.5")
HDR = "zscale=t=linear:npl=203,format=gbrpf32le,zscale=p=bt709,tonemap=hable:desat=0:peak=4,zscale=t=bt709:m=bt709:r=tv,format=yuv420p,"

def piece(name, clip, ss, src_dur, speed=1.0):
    """Render src [ss, ss+src_dur] at `speed`, graded, 1080x1920@30."""
    out = SEG + name + ".mp4"
    if os.path.exists(out):
        return out
    out_dur = src_dur / speed
    pre = HDR if clip == "5582" else ""
    if speed < 1 and clip not in NATIVE60:
        mi = f"minterpolate=fps={30/speed:.0f}:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1,"
    elif clip in NATIVE60 and speed >= 1:
        mi = ""
    else:
        mi = ""
    vf = (f"{pre}{mi}setpts=(PTS-STARTPTS)/{speed},fps=30,scale=1080:1920:flags=lanczos,{GRADE},"
          f"trim=duration={out_dur:.4f},setsar=1,format=yuv420p")
    cmd = ["ffmpeg", "-v", "error", "-y", "-ss", f"{ss}", "-t", f"{src_dur + 0.3}", "-i", U + F[clip],
           "-vf", vf, "-an", "-c:v", "libx264", "-preset", "veryfast", "-crf", "8", "-r", "30", out]
    subprocess.run(cmd, check=True)
    return out

# (name, clip, ss, src_dur, speed)  -> output duration = src_dur/speed
PLAN = [
    ("01_open", "5132", 1.9, 1.8, 0.5),            # 0.00-3.60
    ("02a", "5540", 4.0, 0.45, 1), ("02b", "5579", 2.8, 0.45, 1), ("02c", "5978", 1.0, 0.45, 1),
    ("02d", "5582", 0.2, 0.45, 1), ("02e", "5132", 6.0, 0.45, 1),   # 3.60-5.85
    ("03a", "5540", 0.4, 1.6, 1), ("03b", "5540", 2.0, 1.0, 0.5), ("03c", "5540", 3.0, 2.15, 1),  # 5.85-11.60
    ("04a", "5579", 1.0, 2.0, 1), ("04b", "5579", 3.0, 1.2, 0.5), ("04c", "5579", 4.2, 1.0, 1),   # 11.60-17.00
    ("05a", "5971", 0.6, 1.4, 1), ("05b", "5971", 2.0, 1.8, 0.5),                                  # 17.00-22.00
    ("06", "5978", 3.5, 4.0, 1),                                                                    # 22.00-26.00
    ("07a", "5540", 3.4, 0.5, 1), ("07b", "5579", 3.5, 0.5, 1), ("07c", "5132", 2.4, 0.5, 1),
    ("07d", "5971", 4.4, 0.5, 1), ("07e", "5978", 4.3, 0.5, 1), ("07f", "5540", 7.4, 0.5, 1),
    ("07g", "5579", 7.5, 0.5, 1), ("07h", "5132", 5.4, 0.5, 1), ("07i", "5978", 7.4, 0.5, 1),      # 26.00-30.50
]

if __name__ == "__main__":
    only = sys.argv[1:]
    for p in PLAN:
        if not only or p[0] in only:
            piece(*p); print("done", p[0], flush=True)
