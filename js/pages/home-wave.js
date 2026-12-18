/**
 * VetLab Homepage — Native WebGL Luminous Particle Wave & Workflow Rail (ES6)
 * Dedicated exclusively to index.html; secondary pages remain unaffected.
 */
(() => {
  'use strict';

  const WAVE_VS = `
    attribute vec3 aBasePos;
    attribute float aIntensity;

    uniform mat4 uProjection;
    uniform mat4 uView;
    uniform float uTime;
    uniform vec2 uPointer;
    uniform float uPixelRatio;

    varying float vAlpha;

    void main() {
      vec3 p = aBasePos;

      // Flowing multi-frequency wave surface similar to scientific mesh topography
      float w1 = sin(p.x * 0.68 + uTime * 0.55) * cos(p.z * 0.62 - uTime * 0.35) * 0.62;
      float w2 = sin((p.x + p.z) * 1.15 - uTime * 0.42) * 0.24;
      float distPtr = length(p.xz - uPointer * 3.5);
      float ripple = exp(-distPtr * 0.45) * 0.48;

      p.y += w1 + w2 + ripple;

      vec4 mvPos = uView * vec4(p, 1.0);
      gl_Position = uProjection * mvPos;
      gl_PointSize = (3.4 + aIntensity * 3.6) * uPixelRatio / max(1.5, -mvPos.z * 0.24);
      vAlpha = clamp(0.18 + aIntensity * 0.72 + ripple * 0.45, 0.12, 0.92);
    }
  `;

  const WAVE_FS = `
    precision mediump float;
    varying float vAlpha;

    void main() {
      vec2 d = gl_PointCoord - vec2(0.5);
      float r = length(d);
      if (r > 0.5) discard;
      float core = smoothstep(0.5, 0.08, r);
      // Soft off-white / pale mint luminescence matching SaphoBio dark teal contrast
      vec3 col = mix(vec3(0.68, 0.85, 0.82), vec3(0.95, 0.99, 0.97), core);
      gl_FragColor = vec4(col, core * vAlpha);
    }
  `;

  const compile = (gl, type, src) => {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) return null;
    return s;
  };

  const initHeroWave = () => {
    const canvas = document.querySelector('[data-home-wave]');
    if (!canvas || !window.VetLab?.Math3D) return;

    const gl = canvas.getContext('webgl', { alpha: true, antialias: true });
    if (!gl) return;

    const vs = compile(gl, gl.VERTEX_SHADER, WAVE_VS);
    const fs = compile(gl, gl.FRAGMENT_SHADER, WAVE_FS);
    if (!vs || !fs) return;

    const prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;

    // Build flowing 3D particle grid mesh
    const cols = window.innerWidth < 768 ? 58 : 88;
    const rows = window.innerWidth < 768 ? 36 : 52;
    const count = cols * rows;
    const positions = new Float32Array(count * 3);
    const intensities = new Float32Array(count);

    let idx = 0;
    for (let z = 0; z < rows; z++) {
      for (let x = 0; x < cols; x++) {
        const u = x / (cols - 1) - 0.5;
        const v = z / (rows - 1) - 0.5;
        const px = u * 13.5 + 1.2;
        const pz = v * 8.5;
        // Diagonal ridge curvature across the dark hero
        const ridge = Math.exp(-Math.pow((u * 1.4 - v * 0.9) * 2.2, 2));
        const py = u * 1.9 + v * -0.8 + ridge * 0.75;

        positions[idx * 3] = px;
        positions[idx * 3 + 1] = py;
        positions[idx * 3 + 2] = pz;
        intensities[idx] = ridge * 0.85 + 0.15;
        idx++;
      }
    }

    const posBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, posBuf);
    gl.bufferData(gl.ARRAY_BUFFER, positions, gl.STATIC_DRAW);

    const intBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, intBuf);
    gl.bufferData(gl.ARRAY_BUFFER, intensities, gl.STATIC_DRAW);

    const loc = {
      aBasePos: gl.getAttribLocation(prog, 'aBasePos'),
      aIntensity: gl.getAttribLocation(prog, 'aIntensity'),
      uProjection: gl.getUniformLocation(prog, 'uProjection'),
      uView: gl.getUniformLocation(prog, 'uView'),
      uTime: gl.getUniformLocation(prog, 'uTime'),
      uPointer: gl.getUniformLocation(prog, 'uPointer'),
      uPixelRatio: gl.getUniformLocation(prog, 'uPixelRatio')
    };

    let ptrX = 0.25;
    let ptrY = 0.1;
    let targetPtrX = 0.25;
    let targetPtrY = 0.1;

    canvas.addEventListener('pointermove', (e) => {
      const r = canvas.getBoundingClientRect();
      targetPtrX = ((e.clientX - r.left) / Math.max(1, r.width)) * 2 - 1;
      targetPtrY = -(((e.clientY - r.top) / Math.max(1, r.height)) * 2 - 1);
    });

    const reduced =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let visible = true;
    let raf = null;

    if ('IntersectionObserver' in window) {
      new IntersectionObserver((entries) => {
        visible = entries[0].isIntersecting;
        if (visible && !raf && !reduced) loop();
      }).observe(canvas);
    }

    const { Mat4 } = window.VetLab.Math3D;
    const start = performance.now();

    const draw = (now) => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      const rect = canvas.getBoundingClientRect();
      const w = Math.max(1, Math.floor(rect.width * dpr));
      const h = Math.max(1, Math.floor(rect.height * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }

      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

      ptrX += (targetPtrX - ptrX) * 0.08;
      ptrY += (targetPtrY - ptrY) * 0.08;

      const proj = Mat4.perspective(Mat4.create(), (40 * Math.PI) / 180, w / Math.max(1, h), 0.1, 40);
      const view = Mat4.lookAt(Mat4.create(), [-0.4 + ptrX * 0.35, 2.35 + ptrY * 0.25, 7.6], [0.8, 0.2, 0], [0, 1, 0]);
      const t = reduced ? 0.5 : (now - start) / 1000;

      gl.useProgram(prog);
      gl.bindBuffer(gl.ARRAY_BUFFER, posBuf);
      gl.enableVertexAttribArray(loc.aBasePos);
      gl.vertexAttribPointer(loc.aBasePos, 3, gl.FLOAT, false, 0, 0);

      gl.bindBuffer(gl.ARRAY_BUFFER, intBuf);
      gl.enableVertexAttribArray(loc.aIntensity);
      gl.vertexAttribPointer(loc.aIntensity, 1, gl.FLOAT, false, 0, 0);

      gl.uniformMatrix4fv(loc.uProjection, false, proj);
      gl.uniformMatrix4fv(loc.uView, false, view);
      gl.uniform1f(loc.uTime, t);
      gl.uniform2f(loc.uPointer, ptrX, ptrY);
      gl.uniform1f(loc.uPixelRatio, dpr);

      gl.drawArrays(gl.POINTS, 0, count);
    };

    const loop = () => {
      if (!visible) {
        raf = null;
        return;
      }
      draw(performance.now());
      if (!reduced) raf = window.requestAnimationFrame(loop);
    };

    if (reduced) {
      draw(performance.now());
    } else {
      loop();
    }
    window.addEventListener('resize', () => draw(performance.now()), { passive: true });
  };

  const initWorkflowRail = () => {
    const fill = document.getElementById('sapho-rail-fill');
    const btns = document.querySelectorAll('[data-lifecycle-step]');
    if (!fill || !btns.length) return;

    const widths = { intake: '25%', stabilize: '50%', assay: '75%', archive: '100%' };
    btns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.getAttribute('data-lifecycle-step');
        fill.style.width = widths[key] || '25%';
        btns.forEach((b) => {
          const dot = b.querySelector('.sapho-rail-dot');
          if (dot) dot.textContent = b === btn ? '✓' : '';
        });
      });
    });
  };

  const initStickyNavPanel = () => {
    const navPanel = document.querySelector('.sapho-nav-panel');
    if (!navPanel) return;
    const sync = () => {
      navPanel.classList.toggle('is-scrolled', window.scrollY > 24);
    };
    window.addEventListener('scroll', sync, { passive: true });
    sync();
  };

  const boot = () => {
    initHeroWave();
    initWorkflowRail();
    initStickyNavPanel();
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
