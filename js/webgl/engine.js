/**
 * VetLab Native WebGL Renderer Engine - ES6
 * Supports Blinn-Phong + Fresnel rim lighting, x-ray/scanline shader mode,
 * GPU particle clouds, pointer orbit/drag, scroll progress, and auto-pausing.
 */
(() => {
  'use strict';

  const SOLID_VS = `
    attribute vec3 aPosition;
    attribute vec3 aNormal;

    uniform mat4 uProjection;
    uniform mat4 uView;
    uniform mat4 uModel;
    uniform mat3 uNormalMatrix;

    varying vec3 vNormal;
    varying vec3 vWorldPos;

    void main() {
      vec4 worldPos = uModel * vec4(aPosition, 1.0);
      vWorldPos = worldPos.xyz;
      vNormal = normalize(uNormalMatrix * aNormal);
      gl_Position = uProjection * uView * worldPos;
    }
  `;

  const SOLID_FS = `
    precision mediump float;

    varying vec3 vNormal;
    varying vec3 vWorldPos;

    uniform vec3 uCameraPos;
    uniform vec3 uBaseColor;
    uniform vec3 uRimColor;
    uniform vec3 uWarmLightPos;
    uniform float uAlpha;
    uniform float uShininess;
    uniform float uRimStrength;
    uniform float uXrayMode;
    uniform float uTime;

    void main() {
      vec3 N = normalize(vNormal);
      if (!gl_FrontFacing) N = -N;
      vec3 V = normalize(uCameraPos - vWorldPos);

      // Key cool cyan directional light
      vec3 L1 = normalize(vec3(3.5, 5.2, 4.0));
      float diff1 = max(dot(N, L1), 0.0);
      vec3 H1 = normalize(L1 + V);
      float spec1 = pow(max(dot(N, H1), 0.0), uShininess);

      // Interactive warm coral/amber accent point light
      vec3 L2 = normalize(uWarmLightPos - vWorldPos);
      float diff2 = max(dot(N, L2), 0.0);
      vec3 H2 = normalize(L2 + V);
      float spec2 = pow(max(dot(N, H2), 0.0), uShininess * 0.75);

      // Fresnel rim light
      float fresnel = pow(1.0 - max(dot(N, V), 0.0), 2.8);

      vec3 ambient = uBaseColor * 0.28;
      vec3 keyCol = uBaseColor * (0.78 * diff1) + vec3(0.45, 0.95, 1.0) * (spec1 * 0.55);
      vec3 fillCol = vec3(1.0, 0.48, 0.36) * (0.42 * diff2 + spec2 * 0.32);
      vec3 rimCol = uRimColor * fresnel * uRimStrength;

      vec3 color = ambient + keyCol + fillCol + rimCol;
      float alpha = uAlpha;

      // Scientific X-Ray / Fluorescence Scan Mode
      if (uXrayMode > 0.5) {
        float pulse = 0.72 + 0.28 * sin(vWorldPos.y * 9.0 - uTime * 3.2);
        color = mix(uBaseColor * 0.25, uRimColor * 1.45, fresnel) * pulse;
        alpha = clamp(0.18 + fresnel * 0.85, 0.16, 0.94);
      }

      gl_FragColor = vec4(color, alpha);
    }
  `;

  const PARTICLE_VS = `
    attribute vec3 aPosition;
    attribute float aSize;
    attribute vec3 aColor;

    uniform mat4 uProjection;
    uniform mat4 uView;
    uniform float uTime;
    uniform float uPixelRatio;

    varying vec3 vColor;

    void main() {
      vec3 pos = aPosition;
      pos.y += sin(uTime * 0.7 + aPosition.x * 1.8) * 0.14;
      pos.x += cos(uTime * 0.5 + aPosition.z * 1.5) * 0.12;
      vec4 mvPos = uView * vec4(pos, 1.0);
      gl_Position = uProjection * mvPos;
      gl_PointSize = (aSize * uPixelRatio) / max(1.2, -mvPos.z);
      vColor = aColor;
    }
  `;

  const PARTICLE_FS = `
    precision mediump float;
    varying vec3 vColor;

    void main() {
      vec2 d = gl_PointCoord - vec2(0.5);
      float r = length(d);
      if (r > 0.5) discard;
      float glow = smoothstep(0.5, 0.05, r);
      gl_FragColor = vec4(vColor, glow * 0.75);
    }
  `;

  const compileShader = (gl, type, source) => {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      console.error('VetLab WebGL shader error:', gl.getShaderInfoLog(shader));
      gl.deleteShader(shader);
      return null;
    }
    return shader;
  };

  const createProgram = (gl, vsSrc, fsSrc) => {
    const vs = compileShader(gl, gl.VERTEX_SHADER, vsSrc);
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, fsSrc);
    if (!vs || !fs) return null;
    const prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      console.error('VetLab WebGL link error:', gl.getProgramInfoLog(prog));
      return null;
    }
    return prog;
  };

  class VetLabWebGLRenderer {
    constructor(canvas, options = {}) {
      this.canvas = canvas;
      this.options = Object.assign(
        {
          alpha: true,
          cameraDistance: 7.2,
          cameraY: 0.4,
          autoRotateSpeed: 0.28,
          clearColor: null
        },
        options
      );

      this.gl = canvas.getContext('webgl', {
        alpha: this.options.alpha,
        antialias: true,
        powerPreference: 'high-performance'
      });

      if (!this.gl) {
        this.supported = false;
        return;
      }

      this.supported = true;
      this.meshes = new Map();
      this.particles = null;
      this.mode = options.initialMode || 'default';
      this.xray = false;
      this.isVisible = false;
      this.isDestroyed = false;

      this.rotX = options.initialRotX || 0.18;
      this.rotY = options.initialRotY || 0.35;
      this.targetRotX = this.rotX;
      this.targetRotY = this.rotY;
      this.zoom = this.options.cameraDistance;
      this.pointerLight = [4.0, 2.5, 4.5];
      this.scrollProgress = 0;

      this.reducedMotion =
        window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      this._initPrograms();
      this._bindInteractions();
      this._observeVisibility();
      this.resize();
    }

    _initPrograms() {
      const gl = this.gl;
      this.solidProg = createProgram(gl, SOLID_VS, SOLID_FS);
      this.particleProg = createProgram(gl, PARTICLE_VS, PARTICLE_FS);

      this.solidLocs = {
        aPosition: gl.getAttribLocation(this.solidProg, 'aPosition'),
        aNormal: gl.getAttribLocation(this.solidProg, 'aNormal'),
        uProjection: gl.getUniformLocation(this.solidProg, 'uProjection'),
        uView: gl.getUniformLocation(this.solidProg, 'uView'),
        uModel: gl.getUniformLocation(this.solidProg, 'uModel'),
        uNormalMatrix: gl.getUniformLocation(this.solidProg, 'uNormalMatrix'),
        uCameraPos: gl.getUniformLocation(this.solidProg, 'uCameraPos'),
        uBaseColor: gl.getUniformLocation(this.solidProg, 'uBaseColor'),
        uRimColor: gl.getUniformLocation(this.solidProg, 'uRimColor'),
        uWarmLightPos: gl.getUniformLocation(this.solidProg, 'uWarmLightPos'),
        uAlpha: gl.getUniformLocation(this.solidProg, 'uAlpha'),
        uShininess: gl.getUniformLocation(this.solidProg, 'uShininess'),
        uRimStrength: gl.getUniformLocation(this.solidProg, 'uRimStrength'),
        uXrayMode: gl.getUniformLocation(this.solidProg, 'uXrayMode'),
        uTime: gl.getUniformLocation(this.solidProg, 'uTime')
      };

      this.particleLocs = {
        aPosition: gl.getAttribLocation(this.particleProg, 'aPosition'),
        aSize: gl.getAttribLocation(this.particleProg, 'aSize'),
        aColor: gl.getAttribLocation(this.particleProg, 'aColor'),
        uProjection: gl.getUniformLocation(this.particleProg, 'uProjection'),
        uView: gl.getUniformLocation(this.particleProg, 'uView'),
        uTime: gl.getUniformLocation(this.particleProg, 'uTime'),
        uPixelRatio: gl.getUniformLocation(this.particleProg, 'uPixelRatio')
      };
    }

    uploadMesh(name, geom) {
      if (!this.supported) return;
      const gl = this.gl;
      const posBuf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, posBuf);
      gl.bufferData(gl.ARRAY_BUFFER, geom.positions, gl.STATIC_DRAW);

      const normBuf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, normBuf);
      gl.bufferData(gl.ARRAY_BUFFER, geom.normals, gl.STATIC_DRAW);

      const idxBuf = gl.createBuffer();
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, idxBuf);
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, geom.indices, gl.STATIC_DRAW);

      this.meshes.set(name, {
        posBuf,
        normBuf,
        idxBuf,
        count: geom.indices.length
      });
    }

    uploadParticles(count = 140, spread = 6.5) {
      if (!this.supported) return;
      const gl = this.gl;
      const positions = new Float32Array(count * 3);
      const sizes = new Float32Array(count);
      const colors = new Float32Array(count * 3);
      const palette = [
        [0.14, 0.88, 0.85],
        [0.18, 0.78, 0.98],
        [0.98, 0.44, 0.34],
        [0.95, 0.76, 0.32],
        [0.24, 0.84, 0.58]
      ];

      for (let i = 0; i < count; i++) {
        positions[i * 3] = (Math.random() - 0.5) * spread * 1.4;
        positions[i * 3 + 1] = (Math.random() - 0.5) * spread;
        positions[i * 3 + 2] = (Math.random() - 0.5) * spread;
        sizes[i] = 16 + Math.random() * 28;
        const col = palette[i % palette.length];
        colors[i * 3] = col[0];
        colors[i * 3 + 1] = col[1];
        colors[i * 3 + 2] = col[2];
      }

      const posBuf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, posBuf);
      gl.bufferData(gl.ARRAY_BUFFER, positions, gl.STATIC_DRAW);

      const sizeBuf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, sizeBuf);
      gl.bufferData(gl.ARRAY_BUFFER, sizes, gl.STATIC_DRAW);

      const colBuf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, colBuf);
      gl.bufferData(gl.ARRAY_BUFFER, colors, gl.STATIC_DRAW);

      this.particles = { posBuf, sizeBuf, colBuf, count };
    }

    resize() {
      if (!this.supported) return;
      const maxDpr = window.innerWidth < 768 ? 1.25 : 1.75;
      this.dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
      const rect = this.canvas.getBoundingClientRect();
      const w = Math.max(1, Math.floor(rect.width * this.dpr));
      const h = Math.max(1, Math.floor(rect.height * this.dpr));
      if (this.canvas.width !== w || this.canvas.height !== h) {
        this.canvas.width = w;
        this.canvas.height = h;
      }
      this.gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    }

    _bindInteractions() {
      let dragging = false;
      let lastX = 0;
      let lastY = 0;

      this.canvas.addEventListener('pointerdown', (e) => {
        dragging = true;
        lastX = e.clientX;
        lastY = e.clientY;
        this.canvas.setPointerCapture(e.pointerId);
      });

      this.canvas.addEventListener('pointermove', (e) => {
        const rect = this.canvas.getBoundingClientRect();
        const nx = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
        const ny = -(((e.clientY - rect.top) / Math.max(1, rect.height)) * 2 - 1);
        this.pointerLight = [nx * 5.0, ny * 4.0, 4.5];

        if (dragging) {
          const dx = e.clientX - lastX;
          const dy = e.clientY - lastY;
          lastX = e.clientX;
          lastY = e.clientY;
          this.targetRotY += dx * 0.0085;
          this.targetRotX = Math.max(-1.15, Math.min(1.15, this.targetRotX + dy * 0.0065));
        }
      });

      const stopDrag = () => {
        dragging = false;
      };
      this.canvas.addEventListener('pointerup', stopDrag);
      this.canvas.addEventListener('pointercancel', stopDrag);

      this.canvas.addEventListener('webglcontextlost', (e) => {
        e.preventDefault();
        this.isVisible = false;
      });

      window.addEventListener('resize', () => this.resize(), { passive: true });
    }

    _observeVisibility() {
      if (!('IntersectionObserver' in window)) {
        this.isVisible = true;
        return;
      }
      const obs = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            this.isVisible = entry.isIntersecting;
            if (this.isVisible && !this._rafId) {
              this._startLoop();
            }
          });
        },
        { threshold: 0.04 }
      );
      obs.observe(this.canvas);
    }

    setMode(mode) {
      this.mode = mode;
      if (this.reducedMotion) this.renderFrame(0.016, 1.0);
    }

    setXray(flag) {
      this.xray = Boolean(flag);
      if (this.reducedMotion) this.renderFrame(0.016, 1.0);
    }

    resetView() {
      this.targetRotX = this.options.initialRotX || 0.18;
      this.targetRotY = this.options.initialRotY || 0.35;
      this.zoom = this.options.cameraDistance;
      if (this.reducedMotion) this.renderFrame(0.016, 1.0);
    }

    onDraw(drawCallback) {
      this._drawCallback = drawCallback;
      this._startLoop();
    }

    _startLoop() {
      if (this._rafId || this.isDestroyed) return;
      let startTime = performance.now();
      let lastTime = startTime;

      const tick = (now) => {
        if (!this.isVisible || this.isDestroyed) {
          this._rafId = null;
          return;
        }
        const dt = Math.min(0.05, (now - lastTime) / 1000);
        lastTime = now;
        const elapsed = (now - startTime) / 1000;

        this.renderFrame(dt, elapsed);

        if (!this.reducedMotion) {
          this._rafId = window.requestAnimationFrame(tick);
        } else {
          this._rafId = null;
        }
      };

      this._rafId = window.requestAnimationFrame(tick);
    }

    renderFrame(dt, elapsed) {
      if (!this.supported || !this._drawCallback) return;
      const gl = this.gl;
      const { Mat4 } = window.VetLab.Math3D;

      this.resize();
      if (!this.reducedMotion) {
        this.targetRotY += this.options.autoRotateSpeed * dt;
      }
      this.rotX += (this.targetRotX - this.rotX) * 0.1;
      this.rotY += (this.targetRotY - this.rotY) * 0.1;

      const rect = this.canvas.getBoundingClientRect();
      const vh = window.innerHeight || 800;
      this.scrollProgress = Math.max(-1, Math.min(1, (rect.top + rect.height * 0.5 - vh * 0.5) / vh));

      if (this.options.clearColor) {
        const [r, g, b, a] = this.options.clearColor;
        gl.clearColor(r, g, b, a);
      } else {
        gl.clearColor(0, 0, 0, 0);
      }
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.enable(gl.DEPTH_TEST);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

      const aspect = this.canvas.width / Math.max(1, this.canvas.height);
      const proj = Mat4.perspective(Mat4.create(), (42 * Math.PI) / 180, aspect, 0.1, 60);
      const camPos = [0, this.options.cameraY, this.zoom];
      const view = Mat4.lookAt(Mat4.create(), camPos, [0, 0, 0], [0, 1, 0]);

      const context = {
        gl,
        elapsed,
        proj,
        view,
        camPos,
        rotX: this.rotX,
        rotY: this.rotY,
        scrollProgress: this.scrollProgress,
        mode: this.mode,
        xray: this.xray,
        drawMesh: (meshName, modelMat, mat = {}) => {
          const mesh = this.meshes.get(meshName);
          if (!mesh) return;

          gl.useProgram(this.solidProg);
          const locs = this.solidLocs;

          gl.bindBuffer(gl.ARRAY_BUFFER, mesh.posBuf);
          gl.enableVertexAttribArray(locs.aPosition);
          gl.vertexAttribPointer(locs.aPosition, 3, gl.FLOAT, false, 0, 0);

          gl.bindBuffer(gl.ARRAY_BUFFER, mesh.normBuf);
          gl.enableVertexAttribArray(locs.aNormal);
          gl.vertexAttribPointer(locs.aNormal, 3, gl.FLOAT, false, 0, 0);

          gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, mesh.idxBuf);

          const normMat = Mat4.normalMat3(new Float32Array(9), modelMat);
          gl.uniformMatrix4fv(locs.uProjection, false, proj);
          gl.uniformMatrix4fv(locs.uView, false, view);
          gl.uniformMatrix4fv(locs.uModel, false, modelMat);
          gl.uniformMatrix3fv(locs.uNormalMatrix, false, normMat);
          gl.uniform3fv(locs.uCameraPos, camPos);
          gl.uniform3fv(locs.uWarmLightPos, this.pointerLight);
          gl.uniform3fv(locs.uBaseColor, mat.color || [0.1, 0.78, 0.78]);
          gl.uniform3fv(locs.uRimColor, mat.rim || [0.22, 0.92, 0.98]);
          gl.uniform1f(locs.uAlpha, mat.alpha !== undefined ? mat.alpha : 1.0);
          gl.uniform1f(locs.uShininess, mat.shininess || 48.0);
          gl.uniform1f(locs.uRimStrength, mat.rimStrength !== undefined ? mat.rimStrength : 0.85);
          gl.uniform1f(locs.uXrayMode, (mat.xray !== undefined ? mat.xray : this.xray) ? 1.0 : 0.0);
          gl.uniform1f(locs.uTime, elapsed);

          gl.depthMask((mat.alpha !== undefined ? mat.alpha : 1.0) > 0.95 && !this.xray);
          gl.drawElements(gl.TRIANGLES, mesh.count, gl.UNSIGNED_SHORT, 0);
          gl.depthMask(true);
        },
        drawParticles: () => {
          if (!this.particles) return;
          gl.useProgram(this.particleProg);
          const locs = this.particleLocs;

          gl.bindBuffer(gl.ARRAY_BUFFER, this.particles.posBuf);
          gl.enableVertexAttribArray(locs.aPosition);
          gl.vertexAttribPointer(locs.aPosition, 3, gl.FLOAT, false, 0, 0);

          gl.bindBuffer(gl.ARRAY_BUFFER, this.particles.sizeBuf);
          gl.enableVertexAttribArray(locs.aSize);
          gl.vertexAttribPointer(locs.aSize, 1, gl.FLOAT, false, 0, 0);

          gl.bindBuffer(gl.ARRAY_BUFFER, this.particles.colBuf);
          gl.enableVertexAttribArray(locs.aColor);
          gl.vertexAttribPointer(locs.aColor, 3, gl.FLOAT, false, 0, 0);

          gl.uniformMatrix4fv(locs.uProjection, false, proj);
          gl.uniformMatrix4fv(locs.uView, false, view);
          gl.uniform1f(locs.uTime, elapsed);
          gl.uniform1f(locs.uPixelRatio, this.dpr || 1);

          gl.depthMask(false);
          gl.drawArrays(gl.POINTS, 0, this.particles.count);
          gl.depthMask(true);
        }
      };

      this._drawCallback(context);
    }
  }

  window.VetLab = window.VetLab || {};
  window.VetLab.WebGLRenderer = VetLabWebGLRenderer;
})();
