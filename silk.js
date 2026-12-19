(() => {
  if(!window.roSilk)return;
  const hero = document.querySelector("header"),
    canvas = document.createElement("canvas");
  const gl = canvas.getContext("webgl", { alpha: false, antialias: false });
  if (!gl) return;
  const program = gl.createProgram();
  function shader(type, source) {
    const s = gl.createShader(type);
    gl.shaderSource(s, source);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS))
      throw Error(gl.getShaderInfoLog(s));
    gl.attachShader(program, s);
  }
  shader(
    gl.VERTEX_SHADER,
    `attribute vec2 uv;
    void main(){ gl_Position=vec4(uv,0.,1.); }`,
  );
  shader(
    gl.FRAGMENT_SHADER,
    `precision highp float;
    uniform sampler2D art;
    uniform vec2 size,scale;
    uniform vec4 box,waves[7];
    uniform vec2 cut[26];
    uniform int n;
    uniform float opening;
    float random(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.545);}
    void main(){
      vec2 p=vec2(gl_FragCoord.x/scale.x,size.y-gl_FragCoord.y/scale.y);
      vec2 q=p;
      float light=0.;
      for(int i=0;i<7;i++){
        vec4 w=waves[i];
        if(w.w>0.){
          vec2 v=p-w.xy;
          float d=length(v);
          float t=w.z;
          float offset=d-260.*t;
          float a=w.w*exp(-offset*offset/12500.)*max(0.,1.-t/1.35);
          q+=v/(1.+d)*sin(offset*.049)*a*10.;
          light+=cos(offset*.049)*a*.14;
        }
      }
      float gap=0.;
      if(n>1){
        float best=1000000.;
        vec2 delta=vec2(0.);
        float along=0.;
        for(int j=1;j<26;j++){
          if(j>=n)break;
          vec2 v=cut[j]-cut[j-1], z=p-cut[j-1];
          float u=clamp(dot(v,z)/max(.01,dot(v,v)),0.,1.);
          vec2 r=z-v*u;
          if(dot(r,r)<best){best=dot(r,r);delta=r;along=(float(j-1)+u)/float(n-1);}
        }
        float d=sqrt(best);
        float width=opening*(2.+26.*pow(max(0.,sin(along*3.14159)),.7));
        float fibers=random(floor(p*vec2(.55,1.4)));
        float edge=d-width+opening*(fibers*4.+2.*sin(p.x*.37+p.y*.09)-2.);
        gap=1.-smoothstep(-.6,.6,edge);
        float bend=exp(-max(0.,edge)/23.)*opening;
        q-=delta/(d+.1)*width*bend;
        light+=bend*(.29*cos(edge*.155)+.10*sin(along*75.));
        light+=.45*bend*(1.-smoothstep(0.,3.,edge));
        if(gap>0.){
          vec3 inside=mix(vec3(.032,.067,.14),vec3(.14,.25,.35),smoothstep(0.,22.,-edge));
          if(fibers>.96 && edge> -6.)inside+=vec3(.46,.53,.58);
          gl_FragColor=vec4(inside,1.);return;
        }
      }
      vec2 st=(q-box.xy)/box.zw;
      vec3 color=texture2D(art,clamp(st,0.,1.)).rgb;
      if(st.y<0.)color=vec3(174.,222.,248.)/255.;
      float thread=sin((q.x+q.y)*2.65)*sin((q.y-q.x)*2.1);
      color+=vec3(light+.012*thread+.012*(random(floor(q))-.5));
      gl_FragColor=vec4(color,1.);
    }`,
  );
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS))
    throw Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  const uniform = (name) => gl.getUniformLocation(program, name);
  const loc = Object.fromEntries(
    ["size", "scale", "box", "waves", "cut", "n", "opening"].map((k) => [
      k,
      uniform(k),
    ]),
  );
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 3, -1, -1, 3]),
    gl.STATIC_DRAW,
  );
  const pos = gl.getAttribLocation(program, "uv");
  gl.enableVertexAttribArray(pos);
  gl.vertexAttribPointer(pos, 2, gl.FLOAT, false, 0, 0);
  const image = new Image();
  image.onload = () => {
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    for (const key of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER])
      gl.texParameteri(gl.TEXTURE_2D, key, gl.NEAREST);
    for (const key of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T])
      gl.texParameteri(gl.TEXTURE_2D, key, gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
    canvas.style.cssText =
      "position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:-1";
    canvas.setAttribute("aria-hidden", "true");
    hero.prepend(canvas);
    let waves = [],
      path = [],
      pointer = null,
      release = 0,
      frame = 0,
      last = null;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const data = new Float32Array(28),
      points = new Float32Array(52);
    function schedule() {
      if (!frame) frame = requestAnimationFrame(draw);
    }
    function draw(now) {
      frame = 0;
      waves = waves.filter((w) => now - w[2] < 1350);
      data.fill(0);
      waves.forEach(([x, y, start, a], i) =>
        data.set([x, y, (now - start) / 1000, a], 4 * i),
      );
      const k =
        pointer !== null
          ? 1
          : Math.min(1, Math.max(0, (release + 2800 - now) / 1400));
      if (!k) path = [];
      const count = Math.min(path.length, 26);
      for (let i = 0; i < count; i++)
        points.set(
          path[Math.round((i * (path.length - 1)) / Math.max(1, count - 1))],
          2 * i,
        );
      gl.uniform4fv(loc.waves, data);
      gl.uniform2fv(loc.cut, points);
      gl.uniform1i(loc.n, count);
      gl.uniform1f(
        loc.opening,
        k * k * (3 - 2 * k) * Math.min(1, path.length / 10),
      );
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (waves.length || (path.length && pointer === null)) schedule();
    }
    new ResizeObserver(() => {
      let w = hero.clientWidth,
        h = hero.clientHeight,
        r = Math.min(devicePixelRatio, 1.5);
      canvas.width = Math.round(w * r);
      canvas.height = Math.round(h * r);
      gl.viewport(0, 0, canvas.width, canvas.height);
      const [bw, bh] = matchMedia("(max-width:800px)").matches
        ? [Math.max(677, w), 310]
        : matchMedia("(max-width:1150px)").matches
          ? [Math.max(917, w), 420]
          : [w, h];
      gl.uniform2f(loc.size, w, h);
      gl.uniform2f(loc.scale, canvas.width / w, canvas.height / h);
      gl.uniform4f(
        loc.box,
        ((w - bw) * parseFloat(getComputedStyle(hero).backgroundPositionX)) /
          100,
        h - bh,
        bw,
        bh,
      );
      waves = [];
      path = [];
      schedule();
    }).observe(hero);
    const xy = (e) => {
      const rect = hero.getBoundingClientRect();
      return [e.clientX - rect.left, e.clientY - rect.top];
    };
    hero.addEventListener("pointerdown", (e) => {
      if (e.button !== 0 || !e.isPrimary || e.target.closest("a,button,nav"))
        return;
      if (e.target.matches("h1,p")) {
        const range = document.createRange();
        range.selectNodeContents(e.target);
        if (
          [...range.getClientRects()].some(
            (rect) => e.clientX >= rect.left && e.clientX <= rect.right,
          )
        )
          return;
      }
      e.preventDefault();
      pointer = e.pointerId;
      path = [xy(e)];
      hero.setPointerCapture(pointer);
      schedule();
    });
    hero.addEventListener("pointermove", (e) => {
      if (!e.isPrimary) return;
      const [x, y] = xy(e),
        now = performance.now();
      if (pointer === e.pointerId) {
        const a = path[path.length - 1];
        if (a && Math.hypot(x - a[0], y - a[1]) > 6) {
          path.push([x, y]);
          schedule();
        }
      }
      if (reduced.matches || e.target.closest("a,button")) return;
      if (last && now - last[2] < 50) return;
      const speed = last
        ? Math.hypot(x - last[0], y - last[1]) / Math.max(1, now - last[2])
        : 0.6;
      last = [x, y, now];
      waves.push([x, y, now, 0.18 + Math.min(0.65, speed * 0.48)]);
      waves = waves.slice(-7);
      schedule();
    });
    function end(e) {
      if (pointer === e.pointerId) {
        pointer = null;
        release = performance.now();
        schedule();
      }
    }
    for (const name of ["pointerup", "pointercancel", "lostpointercapture"])
      hero.addEventListener(name, end);
    canvas.addEventListener("webglcontextlost", () => canvas.remove());
  };
  image.src = window.roSilk;
})();
