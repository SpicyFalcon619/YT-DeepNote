# Draws lesson.webm, the video the tests and the pictures in the README use. Needs matplotlib and ffmpeg.
import numpy as np, subprocess, matplotlib; matplotlib.use('Agg')
import matplotlib.pyplot as plt
fig=plt.figure(figsize=(9.6,5.4),dpi=100,facecolor='#10141c'); ax=fig.add_axes([.07,.12,.86,.7],facecolor='#10141c')
f=lambda x:.18*x**4-.9*x**2+.25*x+2.1; g=lambda x:.72*x**3-1.8*x+.25
x=np.linspace(-2.6,2.6,400); ax.plot(x,f(x),color='#7fb2ff',lw=4); ax.set_ylim(.2,5.2); ax.set_xlim(-2.6,2.6); ax.set_xticks([]); ax.set_yticks([])
for s in ax.spines.values(): s.set_color('#39435a'); s.set_linewidth(1.5)
ax.spines[['top','right']].set_visible(False); ax.set_xlabel('weight',color='#9fb0cc',size=17); ax.set_ylabel('loss',color='#9fb0cc',size=17)
ttl=fig.text(.07,.89,'',color='#f4f6fb',size=25,weight='bold'); tan,=ax.plot([],[],color='#ffcf5c',lw=3); trail,=ax.plot([],[],'o',color='#ff6b57',ms=8,alpha=.45); dot,=ax.plot([],[],'o',color='#ff6b57',ms=18)
p=subprocess.Popen(['ffmpeg','-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgba','-s','960x540','-r','4','-i','-','-pix_fmt','yuv420p','-c:v','libvpx','-b:v','60k','-crf','30','-g','40','-deadline','good','-cpu-used','5','lesson.webm'],stdin=subprocess.PIPE)
w=[-2.35]
while len(w)<60: w.append(w[-1]-.045*g(w[-1]))
for i in range(480):
    t=i/4; ttl.set_text('What is a gradient?' if t<30 else 'Step downhill' if t<70 else 'How big a step?')
    k=min(59,max(0,(t-8)/1.7)); a=int(k); c=w[a]+(w[min(59,a+1)]-w[a])*(k-a); d=.55/np.hypot(1,g(c)*.35)
    dot.set_data([c],[f(c)]); trail.set_data(w[:a+1],[f(v) for v in w[:a+1]]); tan.set_data([c-d,c+d],[f(c)-d*g(c),f(c)+d*g(c)])
    fig.canvas.draw(); p.stdin.write(bytes(fig.canvas.buffer_rgba()))
p.stdin.close(); p.wait()
