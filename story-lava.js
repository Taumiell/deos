(() => {
  const tau = Math.PI * 2;
  const clamp = (x) => Math.min(1, Math.max(0, x));
  const mix = (a, b, t) => a + (b - a) * t;

  function problemBeat(p, stops, still) {
    const transitions = [[.13, .27], [.32, .46]];
    for (let i = 0; i < transitions.length; i++) {
      const [start, end] = transitions[i];
      if (p < start) return [stops[i], stops[i], 0];
      if (p < end) {
        const u = clamp((p - start) / (end - start));
        if (still) {
          const point = stops[i + Number(u >= .5)];
          return [point, point, 0];
        }
        return [stops[i], stops[i + 1], u];
      }
    }
    return [stops[2], stops[2], 0];
  }

  function shapeEase(x) {
    const t = clamp(x);
    return t * t * (3 - 2 * t);
  }

  function buildShape(width, height, stops, progress, time, still) {
    const vertical = Math.abs(stops[2][1] - stops[0][1]) > Math.max(90, height * .13) &&
      Math.abs(stops[2][1] - stops[0][1]) > Math.abs(stops[2][0] - stops[0][0]);
    const axis = vertical ? [0, 1] : [1, 0];
    const along = vertical ? Math.min(height * .15, width * .31) : Math.min(width * .162, height * .305);
    const across = vertical ? Math.min(width * .44, height * .205) : Math.min(width * .121, height * .19);
    const [from, to, phase] = problemBeat(progress, stops, still);
    const stretch = Math.sin(Math.PI * phase) ** 2;
    const headT = shapeEase(phase / .89);
    const tailT = shapeEase((phase - .18) / .82);
    const breathing = still ? 0 : Math.sin(time * .92);
    const bend = still ? 0 : Math.sin(time * .83 + phase * tau * .62) * 7 * stretch;
    const head = [mix(from[0], to[0], headT) - axis[1] * bend,
      mix(from[1], to[1], headT) + axis[0] * bend];
    const tail = [mix(from[0], to[0], tailT) - axis[0] * 16 * stretch + axis[1] * bend * .62,
      mix(from[1], to[1], tailT) - axis[1] * 16 * stretch - axis[0] * bend * .62];
    return { axis, head, tail, stretch, time: still ? 0 : time,
      headSize: [along * (1 + .025 * breathing), across * (1 + .065 * breathing - stretch * .23)],
      tailSize: [along * (1 - .30 * stretch), across * (1 - .73 * stretch)],
      core: [mix(tail[0], head[0], .37), mix(tail[1], head[1], .37)],
      edge: Math.max(14, Math.min(38, across * .24)) };
  }

  // The field lives on one persistent layer. Geometry only updates uniforms;
  // neither an SVG filter nor its rasterization bounds can blink between frames.
  const vertexSource = [
    "precision mediump float;",
    "attribute vec2 aPoint;",
    "varying vec2 vUV;",
    "void main(){vUV=aPoint*.5+.5;gl_Position=vec4(aPoint,0.,1.);}"
  ].join("\n");
  const fragmentSource = [
    "precision mediump float;",
    "varying vec2 vUV;",
    "uniform vec2 uStage,uAxis,uHead,uTail,uHeadSize,uTailSize,uCore;",
    "uniform float uStretch,uTime,uEdge;",
    "float oval(vec2 p,vec2 c,vec2 f){",
    "  vec2 q=p-c;vec2 side=vec2(-uAxis.y,uAxis.x);",
    "  q=vec2(dot(q,uAxis),dot(q,side))/f;",
    "  float a=atan(q.y,q.x);",
    "  float wave=(sin(a*3.0+uTime*17.0)+.42*sin(a*5.0-uTime*21.0))*2.4;",
    "  return (length(q)-1.0)*min(f.x,f.y)+wave;",
    "}",
    "float softMin(float a,float b,float k){",
    "  float h=max(k-abs(a-b),0.0)/k;",
    "  return min(a,b)-h*h*k*.25;",
    "}",
    "void main(){",
    "  vec2 p=vec2(vUV.x,1.0-vUV.y)*uStage;",
    "  float a=oval(p,uHead,uHeadSize),b=oval(p,uTail,uTailSize);",
    "  float distanceToBody=softMin(a,b,1.0+20.0*uStretch);",
    "  vec2 between=uHead-uTail;",
    "  float ratio=clamp(dot(p-uTail,between)/max(1.0,dot(between,between)),0.0,1.0);",
    "  float waist=mix(uTailSize.y,uHeadSize.y,ratio*.72)*(.14+.23*uStretch);",
    "  float bridge=length(p-uTail-between*ratio)-waist;",
    "  distanceToBody=softMin(distanceToBody,bridge,1.0+25.0*uStretch);",
    "  float alpha=.88*(1.0-smoothstep(-uEdge*.33,uEdge*1.73,distanceToBody));",
    "  vec2 focus=(p-uCore)/vec2(max(uHeadSize.x,uHeadSize.y)*1.46,max(uHeadSize.x,uHeadSize.y)*1.31);",
    "  float core=exp2(-2.2*dot(focus,focus));",
    "  vec3 honey=vec3(.959,.837,.477), apricot=vec3(.918,.562,.459);",
    "  vec3 color=mix(honey,apricot,.92*core);",
    "  gl_FragColor=vec4(color*alpha,alpha);",
    "}"
  ].join("\n");

  function createGL(canvas) {
    const gl = canvas.getContext("webgl", {
      alpha: true, antialias: false, premultipliedAlpha: true, depth: false,
      stencil: false, powerPreference: "low-power"
    });
    if (!gl) return null;
    const shader = (type, source) => {
      const object = gl.createShader(type);
      gl.shaderSource(object, source);
      gl.compileShader(object);
      if (!gl.getShaderParameter(object, gl.COMPILE_STATUS)) {
        const message = gl.getShaderInfoLog(object);
        gl.deleteShader(object);
        throw Error(message);
      }
      return object;
    };
    const vert = shader(gl.VERTEX_SHADER, vertexSource);
    const frag = shader(gl.FRAGMENT_SHADER, fragmentSource);
    const program = gl.createProgram();
    gl.attachShader(program, vert);
    gl.attachShader(program, frag);
    gl.linkProgram(program);
    gl.deleteShader(vert);
    gl.deleteShader(frag);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      const message = gl.getProgramInfoLog(program);
      gl.deleteProgram(program);
      throw Error(message);
    }
    gl.useProgram(program);
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const point = gl.getAttribLocation(program, "aPoint");
    gl.enableVertexAttribArray(point);
    gl.vertexAttribPointer(point, 2, gl.FLOAT, false, 0, 0);
    const uniforms = Object.fromEntries(
      ["Stage", "Axis", "Head", "Tail", "HeadSize", "TailSize", "Core", "Stretch", "Time", "Edge"]
        .map((key) => [key, gl.getUniformLocation(program, "u" + key)])
    );
    return {
      resize(w, h) {
        const ratio = Math.min(1, Math.sqrt(560000 / (w * h)));
        canvas.width = Math.max(1, Math.round(w * ratio));
        canvas.height = Math.max(1, Math.round(h * ratio));
        gl.viewport(0, 0, canvas.width, canvas.height);
        gl.uniform2f(uniforms.Stage, w, h);
      },
      draw({ axis, head, tail, headSize, tailSize, stretch, core, edge, time }) {
        gl.uniform2fv(uniforms.Axis, axis);
        gl.uniform2fv(uniforms.Head, head);
        gl.uniform2fv(uniforms.Tail, tail);
        gl.uniform2fv(uniforms.HeadSize, headSize);
        gl.uniform2fv(uniforms.TailSize, tailSize);
        gl.uniform2fv(uniforms.Core, core);
        gl.uniform1f(uniforms.Stretch, stretch);
        gl.uniform1f(uniforms.Time, (time % 120) * tau / 120);
        gl.uniform1f(uniforms.Edge, edge);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      }
    };
  }

  function create2D(canvas) {
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return null;
    const sprite = document.createElement("canvas");
    sprite.width = sprite.height = 256;
    const brush = sprite.getContext("2d");
    const gradient = brush.createRadialGradient(128, 128, 0, 128, 128, 128);
    gradient.addColorStop(0, "rgba(235,150,119,.86)");
    gradient.addColorStop(.51, "rgba(236,161,118,.81)");
    gradient.addColorStop(.72, "rgba(239,185,110,.74)");
    gradient.addColorStop(.85, "rgba(243,208,116,.36)");
    gradient.addColorStop(1, "rgba(243,211,119,0)");
    brush.fillStyle = gradient;
    brush.fillRect(0, 0, 256, 256);
    let scaleX = 1;
    let scaleY = 1;
    const dab = (xy, radius, axis) => {
      const a = radius[0] * 1.24, b = radius[1] * 1.24;
      const x = axis[0] ? a : b, y = axis[0] ? b : a;
      ctx.drawImage(sprite, xy[0] - x, xy[1] - y, 2 * x, 2 * y);
    };
    return {
      resize(w, h) {
        const ratio = Math.min(.82, Math.sqrt(440000 / (w * h)));
        canvas.width = Math.max(1, Math.round(w * ratio));
        canvas.height = Math.max(1, Math.round(h * ratio));
        scaleX = canvas.width / w;
        scaleY = canvas.height / h;
      },
      draw({ axis, head, tail, headSize, tailSize, stretch }) {
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.setTransform(scaleX, 0, 0, scaleY, 0, 0);
        if (stretch > .002) {
          ctx.globalAlpha = stretch * .72;
          dab(tail, tailSize, axis);
          const center = [mix(tail[0], head[0], .5), mix(tail[1], head[1], .5)];
          const length = Math.hypot(head[0] - tail[0], head[1] - tail[1]);
          dab(center, [Math.max(headSize[0] * .38, length * .59), headSize[1] * .43], axis);
        }
        ctx.globalAlpha = 1;
        dab(head, headSize, axis);
      }
    };
  }

  window.createDeosLavaStory = function (stage, problemItems, reducedMotion) {
    const oldProblem = stage.querySelector(".problem-glow");
    const oldSolution = stage.querySelector(".solution-glow");
    if (!oldProblem || !oldSolution || problemItems.length !== 3) return null;
    const makeLayer = () => {
      const layer = document.createElement("canvas");
      layer.className = "story-lava story-lava--problems";
      layer.setAttribute("aria-hidden", "true");
      return layer;
    };
    let canvas = makeLayer();
    let renderer;
    try {
      renderer = createGL(canvas);
    } catch (error) {
      renderer = null;
      canvas = makeLayer();
    }
    if (renderer) canvas.dataset.renderer = "webgl";
    else {
      renderer = create2D(canvas);
      canvas.dataset.renderer = "canvas2d";
    }
    if (!renderer) return null;
    oldProblem.before(canvas);

    // Keep the solution in its original art and position. Its existing parent
    // fade remains responsible for revealing it and holding it through the exit.
    oldSolution.classList.remove("solution-glow");
    oldSolution.classList.add("story-lava", "story-lava--solution");
    stage.classList.add("has-lava");

    let width = 0;
    let height = 0;
    let stops = [];
    let progress = 0;
    let displayedProgress = 0;
    let velocity = 0;
    let visible = false;
    let warmth = 0;
    let request = 0;
    let lastFrame = 0;
    let lastPaint = -Infinity;
    let dirty = true;
    const started = performance.now();

    function fit() {
      const w = stage.clientWidth;
      const h = stage.clientHeight;
      if (!w || !h) return;
      if (w !== width || h !== height) {
        width = w;
        height = h;
        renderer.resize(width, height);
      }
      stops = problemItems.map((item) => [
        item.offsetLeft + item.offsetWidth / 2,
        item.offsetTop + item.offsetHeight * .42
      ]);
      dirty = true;
      if (visible && warmth > .002) {
        renderer.draw(buildShape(width, height, stops, displayedProgress,
          (performance.now() - started) / 1000, reducedMotion.matches));
      }
    }

    function queue() {
      if (!request) request = window.requestAnimationFrame(frame);
    }

    function advance(dt) {
      const rate = 19;
      const delta = displayedProgress - progress;
      const travel = velocity + rate * delta;
      const decay = Math.exp(-rate * dt);
      const next = clamp(progress + (delta + travel * dt) * decay);
      const shift = next - displayedProgress;
      const maxRate = .53;
      const limit = maxRate * Math.min(dt, .022);
      const limited = Math.abs(shift) > limit;
      displayedProgress = limited ? displayedProgress + Math.sign(shift) * limit : next;
      velocity = limited ? Math.sign(shift) * maxRate : (velocity - travel * rate * dt) * decay;
      if (Math.abs(displayedProgress - progress) < .00015 && Math.abs(velocity) < .004) {
        displayedProgress = progress;
        velocity = 0;
      }
    }

    function frame(now) {
      request = 0;
      if (!visible || warmth <= .002 || !width || !height || document.hidden) {
        lastFrame = 0;
        return;
      }
      const still = reducedMotion.matches;
      const time = (now - started) / 1000;
      const dt = lastFrame ? Math.min(.05, (now - lastFrame) / 1000) : .016;
      lastFrame = now;
      if (still) {
        displayedProgress = progress;
        velocity = 0;
      } else {
        advance(dt);
      }
      const moving = displayedProgress !== progress || velocity !== 0;
      if (dirty || (!still && (moving || now - lastPaint >= 29))) {
        dirty = false;
        lastPaint = now;
        renderer.draw(buildShape(width, height, stops, displayedProgress, time, still));
      }
      if (!still) queue();
    }

    function setState(next, isVisible, nextWarmth) {
      if (next !== progress || visible !== isVisible || warmth !== nextWarmth) dirty = true;
      if (!visible || !isVisible || nextWarmth <= .002) {
        displayedProgress = next;
        velocity = 0;
        lastFrame = 0;
      }
      progress = next;
      visible = isVisible;
      warmth = nextWarmth;
      if (visible && warmth > .002) queue();
      else if (request) {
        window.cancelAnimationFrame(request);
        request = 0;
      }
    }

    canvas.addEventListener("webglcontextlost", (event) => {
      event.preventDefault();
      const fallback = makeLayer();
      const fallbackRenderer = create2D(fallback);
      if (!fallbackRenderer) return;
      fallback.dataset.renderer = "canvas2d";
      canvas.replaceWith(fallback);
      canvas = fallback;
      renderer = fallbackRenderer;
      if (width && height) renderer.resize(width, height);
      dirty = true;
      if (visible) queue();
    });
    fit();
    const resize = () => { fit(); if (visible) queue(); };
    if ("ResizeObserver" in window) {
      const observer = new ResizeObserver(resize);
      observer.observe(stage);
      problemItems.forEach((item) => observer.observe(item));
    } else {
      window.addEventListener("resize", resize, { passive: true });
    }
    reducedMotion.addEventListener("change", resize);
    document.addEventListener("visibilitychange", () => { if (!document.hidden && visible) queue(); });
    return { setState };
  };
})();
