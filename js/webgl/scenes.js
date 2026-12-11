/**
 * VetLab Context-Specific Native WebGL 3D Scientific Scenes - ES6
 * Each scene mounts to a <canvas data-webgl-scene="..."> and wires HUD controls.
 */
(() => {
  'use strict';

  const makeHelixPoints = (turns, radius, height, phase, steps = 64) => {
    const pts = [];
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const a = t * turns * Math.PI * 2 + phase;
      const y = (t - 0.5) * height;
      pts.push([Math.cos(a) * radius, y, Math.sin(a) * radius]);
    }
    return pts;
  };

  const makeRibArchPoints = (side, width, depth, yOffset, steps = 20) => {
    const pts = [];
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const theta = t * Math.PI * 0.92;
      const x = side * Math.sin(theta) * width;
      const z = Math.cos(theta) * depth;
      const y = yOffset - Math.sin(theta) * 0.28;
      pts.push([x, y, z]);
    }
    return pts;
  };

  const makeMitoRibbon = (radius, twist, steps = 36) => {
    const pts = [];
    for (let i = 0; i <= steps; i++) {
      const t = (i / steps) * Math.PI * 2;
      pts.push([
        Math.cos(t) * radius,
        Math.sin(t * twist) * 0.35,
        Math.sin(t) * radius * 0.68
      ]);
    }
    return pts;
  };

  const bindSceneControls = (canvas, renderer, onStateChange) => {
    const stage = canvas.closest('[data-webgl-host]') || canvas.parentElement;
    if (!stage) return;

    stage.querySelectorAll('[data-scene-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const mode = btn.getAttribute('data-scene-mode');
        stage.querySelectorAll('[data-scene-mode]').forEach((b) => {
          b.classList.toggle('is-active', b === btn);
          b.setAttribute('aria-pressed', String(b === btn));
        });
        renderer.setMode(mode);
        if (onStateChange) onStateChange(mode);
      });
    });

    const xrayBtn = stage.querySelector('[data-scene-xray]');
    if (xrayBtn) {
      xrayBtn.addEventListener('click', () => {
        const next = !renderer.xray;
        renderer.setXray(next);
        xrayBtn.classList.toggle('is-active', next);
        xrayBtn.setAttribute('aria-pressed', String(next));
      });
    }

    const resetBtn = stage.querySelector('[data-scene-reset]');
    if (resetBtn) {
      resetBtn.addEventListener('click', () => renderer.resetView());
    }
  };

  const SceneBuilders = {
    /* 1. HOME HERO: DNA Double Helix + Capsid + Bio-Particles */
    'hero-dna': (canvas) => {
      const { Mat4 } = window.VetLab.Math3D;
      const { Geometry, WebGLRenderer } = window.VetLab;

      const renderer = new WebGLRenderer(canvas, {
        cameraDistance: 7.4,
        cameraY: 0.2,
        autoRotateSpeed: 0.26,
        initialMode: 'helix',
        initialRotX: 0.14,
        initialRotY: 0.4
      });
      if (!renderer.supported) return null;

      renderer.uploadMesh('strandA', Geometry.createTubeFromPoints(makeHelixPoints(2.2, 1.05, 5.4, 0, 72), 0.085, 10));
      renderer.uploadMesh('strandB', Geometry.createTubeFromPoints(makeHelixPoints(2.2, 1.05, 5.4, Math.PI, 72), 0.085, 10));
      renderer.uploadMesh('rung', Geometry.createCylinder(0.045, 0.045, 2.0, 12));
      renderer.uploadMesh('node', Geometry.createSphere(0.14, 14, 16));
      renderer.uploadMesh('capsid', Geometry.createIcosahedron(1.55, true));
      renderer.uploadMesh('ring', Geometry.createTorus(2.2, 0.045, 42, 12));
      renderer.uploadParticles(150, 7.2);

      bindSceneControls(canvas, renderer);

      renderer.onDraw((ctx) => {
        ctx.drawParticles();

        const base = Mat4.create();
        Mat4.translate(base, base, [0.95, -ctx.scrollProgress * 0.65, 0]);
        Mat4.rotateX(base, base, ctx.rotX);
        Mat4.rotateY(base, base, ctx.rotY);
        Mat4.rotateZ(base, base, 0.24);

        if (ctx.mode === 'capsid') {
          // Outer viral/molecular icosahedral capsid + orbital rings
          const mCap = Mat4.multiply(Mat4.create(), base, Mat4.scale(Mat4.create(), Mat4.create(), [1.1, 1.1, 1.1]));
          ctx.drawMesh('capsid', mCap, { color: [0.06, 0.56, 0.64], rim: [0.22, 0.96, 0.98], alpha: 0.86, shininess: 68 });

          for (let r = 0; r < 3; r++) {
            const mr = new Float32Array(base);
            Mat4.rotateX(mr, mr, r * 1.05 + ctx.elapsed * 0.35);
            Mat4.rotateY(mr, mr, r * 0.7);
            ctx.drawMesh('ring', mr, { color: r === 1 ? [0.96, 0.44, 0.34] : [0.16, 0.88, 0.86], rim: [1, 0.9, 0.7] });
          }
          return;
        }

        // Draw helical strands (helix & lattice modes)
        ctx.drawMesh('strandA', base, { color: [0.06, 0.76, 0.76], rim: [0.3, 0.96, 1.0], shininess: 64 });
        ctx.drawMesh('strandB', base, { color: [0.95, 0.42, 0.34], rim: [1.0, 0.78, 0.52], shininess: 64 });

        const rungCount = 15;
        for (let i = 0; i < rungCount; i++) {
          const t = i / (rungCount - 1);
          const y = (t - 0.5) * 4.9;
          const angle = t * 2.2 * Math.PI * 2;
          const mRung = new Float32Array(base);
          Mat4.translate(mRung, mRung, [0, y, 0]);
          Mat4.rotateY(mRung, mRung, -angle);
          Mat4.rotateZ(mRung, mRung, Math.PI * 0.5);

          const isWarm = i % 3 === 0;
          ctx.drawMesh('rung', mRung, {
            color: isWarm ? [0.95, 0.68, 0.28] : [0.18, 0.85, 0.64],
            rim: [0.5, 0.98, 0.95],
            alpha: 0.92
          });

          // End phosphate spheres
          const n1 = new Float32Array(base);
          Mat4.translate(n1, n1, [Math.cos(angle) * 1.05, y, Math.sin(angle) * 1.05]);
          ctx.drawMesh('node', n1, { color: [0.22, 0.92, 0.96], rim: [0.8, 1.0, 1.0] });

          const n2 = new Float32Array(base);
          Mat4.translate(n2, n2, [-Math.cos(angle) * 1.05, y, -Math.sin(angle) * 1.05]);
          ctx.drawMesh('node', n2, { color: [0.98, 0.48, 0.38], rim: [1.0, 0.85, 0.7] });
        }

        if (ctx.mode === 'lattice') {
          const mRing = new Float32Array(base);
          Mat4.rotateX(mRing, mRing, Math.PI * 0.42 + Math.sin(ctx.elapsed) * 0.15);
          ctx.drawMesh('ring', mRing, { color: [0.2, 0.88, 0.85], rim: [0.5, 1, 1], alpha: 0.68 });
        }
      });

      return renderer;
    },

    /* 2. HOME SECTION 4: Centrifuge & Cryo-Vial Lifecycle Rotor */
    'centrifuge-lifecycle': (canvas) => {
      const { Mat4 } = window.VetLab.Math3D;
      const { Geometry, WebGLRenderer } = window.VetLab;

      const renderer = new WebGLRenderer(canvas, {
        cameraDistance: 6.4,
        cameraY: 1.5,
        autoRotateSpeed: 0.45,
        initialMode: 'intake',
        initialRotX: 0.35
      });
      if (!renderer.supported) return null;

      renderer.uploadMesh('hub', Geometry.createCylinder(0.75, 0.95, 0.6, 28));
      renderer.uploadMesh('ring', Geometry.createTorus(1.85, 0.08, 42, 14));
      renderer.uploadMesh('vial', Geometry.createCylinder(0.16, 0.14, 1.05, 18));
      renderer.uploadMesh('cap', Geometry.createCylinder(0.18, 0.18, 0.16, 18));
      renderer.uploadMesh('core', Geometry.createSphere(0.42, 18, 20));
      renderer.uploadParticles(70, 5.0);

      // Hook step buttons on Home S4
      const section = canvas.closest('section');
      if (section) {
        section.querySelectorAll('[data-lifecycle-step]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const step = btn.getAttribute('data-lifecycle-step');
            section.querySelectorAll('[data-lifecycle-step]').forEach((b) => {
              b.classList.toggle('is-active', b === btn);
              b.setAttribute('aria-pressed', String(b === btn));
            });
            renderer.setMode(step);
          });
        });
      }
      bindSceneControls(canvas, renderer);

      renderer.onDraw((ctx) => {
        ctx.drawParticles();

        const spinBoost =
          ctx.mode === 'assay' ? 2.4 : ctx.mode === 'stabilize' ? 1.15 : ctx.mode === 'archive' ? 0.3 : 0.7;
        const vialTilt =
          ctx.mode === 'assay' ? 0.85 : ctx.mode === 'stabilize' ? 0.55 : ctx.mode === 'archive' ? 0.12 : 0.38;

        const base = Mat4.create();
        Mat4.rotateX(base, base, ctx.rotX);
        Mat4.rotateY(base, base, ctx.rotY + ctx.elapsed * spinBoost * 0.45);

        ctx.drawMesh('hub', base, { color: [0.1, 0.32, 0.4], rim: [0.2, 0.92, 0.95], shininess: 80 });
        const mCore = Mat4.translate(Mat4.create(), base, [0, 0.42, 0]);
        ctx.drawMesh('core', mCore, {
          color: ctx.mode === 'assay' ? [0.12, 0.9, 0.88] : [0.95, 0.46, 0.36],
          rim: [0.9, 1.0, 1.0]
        });

        const mRing = Mat4.translate(Mat4.create(), base, [0, -0.1, 0]);
        ctx.drawMesh('ring', mRing, { color: [0.18, 0.78, 0.82], rim: [0.4, 0.98, 1], alpha: 0.78 });

        const count = 8;
        for (let i = 0; i < count; i++) {
          const ang = (i / count) * Math.PI * 2;
          const mVial = new Float32Array(base);
          Mat4.rotateY(mVial, mVial, ang);
          Mat4.translate(mVial, mVial, [1.45, 0.1, 0]);
          Mat4.rotateZ(mVial, mVial, -vialTilt);

          const isActiveSample = i % 2 === 0;
          const vialCol =
            ctx.mode === 'archive'
              ? [0.22, 0.75, 0.95]
              : isActiveSample
              ? [0.1, 0.84, 0.78]
              : [0.96, 0.58, 0.32];

          ctx.drawMesh('vial', mVial, { color: vialCol, rim: [0.6, 1.0, 1.0], alpha: 0.82, shininess: 92 });
          const mCap = Mat4.translate(Mat4.create(), mVial, [0, 0.6, 0]);
          ctx.drawMesh('cap', mCap, {
            color: isActiveSample ? [0.96, 0.42, 0.34] : [0.95, 0.76, 0.32],
            rim: [1, 0.9, 0.8]
          });
        }
      });

      return renderer;
    },

    /* 3. ABOUT PAGE: Eukaryotic Animal Cell & Organelles */
    'eukaryotic-cell': (canvas) => {
      const { Mat4 } = window.VetLab.Math3D;
      const { Geometry, WebGLRenderer } = window.VetLab;

      const renderer = new WebGLRenderer(canvas, {
        cameraDistance: 5.8,
        cameraY: 0.2,
        autoRotateSpeed: 0.24,
        initialMode: 'cell'
      });
      if (!renderer.supported) return null;

      renderer.uploadMesh('membrane', Geometry.createSphere(1.95, 28, 32));
      renderer.uploadMesh('nucleus', Geometry.createSphere(0.78, 22, 24));
      renderer.uploadMesh('nucleolus', Geometry.createSphere(0.32, 16, 18));
      renderer.uploadMesh('mito', Geometry.createTubeFromPoints(makeMitoRibbon(1.25, 2.0, 44), 0.085, 10));
      renderer.uploadMesh('organelle', Geometry.createTorus(0.32, 0.1, 20, 12));
      renderer.uploadParticles(90, 5.5);

      bindSceneControls(canvas, renderer);

      renderer.onDraw((ctx) => {
        ctx.drawParticles();

        const base = Mat4.create();
        Mat4.rotateX(base, base, ctx.rotX);
        Mat4.rotateY(base, base, ctx.rotY);

        // Inner nucleolus + nucleus
        const pulse = 1 + Math.sin(ctx.elapsed * 2.1) * 0.04;
        const mNuc = Mat4.scale(Mat4.create(), base, [pulse, pulse, pulse]);
        ctx.drawMesh('nucleolus', mNuc, { color: [0.98, 0.72, 0.25], rim: [1, 0.95, 0.7] });
        ctx.drawMesh('nucleus', mNuc, {
          color: [0.92, 0.38, 0.35],
          rim: [1.0, 0.72, 0.55],
          alpha: ctx.mode === 'nucleus' ? 0.65 : 0.86
        });

        // Mitochondria ribbons
        for (let i = 0; i < 3; i++) {
          const mr = new Float32Array(base);
          Mat4.rotateX(mr, mr, i * 1.15);
          Mat4.rotateZ(mr, mr, i * 0.85 + ctx.elapsed * 0.15);
          ctx.drawMesh('mito', mr, { color: [0.16, 0.84, 0.62], rim: [0.5, 1.0, 0.82] });
        }

        // Orbiting vesicles
        for (let j = 0; j < 5; j++) {
          const a = (j / 5) * Math.PI * 2 + ctx.elapsed * 0.35;
          const mv = Mat4.translate(Mat4.create(), base, [Math.cos(a) * 1.32, Math.sin(a * 2) * 0.45, Math.sin(a) * 1.18]);
          Mat4.rotateX(mv, mv, a);
          ctx.drawMesh('organelle', mv, { color: [0.18, 0.82, 0.96], rim: [0.7, 1.0, 1.0] });
        }

        // Outer translucent lipid membrane
        if (ctx.mode !== 'nucleus') {
          ctx.drawMesh('membrane', base, {
            color: [0.08, 0.68, 0.74],
            rim: [0.25, 0.96, 1.0],
            alpha: 0.24,
            shininess: 96,
            rimStrength: 1.35
          });
        }
      });

      return renderer;
    },

    /* 4. RESEARCH AREAS: 5-Discipline Interactive 3D Specimen Switcher */
    'research-specimens': (canvas) => {
      const { Mat4 } = window.VetLab.Math3D;
      const { Geometry, WebGLRenderer } = window.VetLab;

      const renderer = new WebGLRenderer(canvas, {
        cameraDistance: 6.2,
        cameraY: 0.55,
        autoRotateSpeed: 0.3,
        initialMode: 'pathology',
        initialRotX: 0.32
      });
      if (!renderer.supported) return null;

      // Pathology topography
      renderer.uploadMesh(
        'tissuePlane',
        Geometry.createHeightField(3.6, 3.6, 26, (x, z) => {
          return Math.sin(x * 1.7) * Math.cos(z * 1.7) * 0.45 + Math.exp(-(x * x + z * z) * 0.9) * 0.65;
        })
      );
      // Microbiology capsid & spikes
      renderer.uploadMesh('capsid', Geometry.createIcosahedron(1.15, true));
      renderer.uploadMesh('spikeStem', Geometry.createCylinder(0.05, 0.08, 0.65, 10));
      renderer.uploadMesh('spikeHead', Geometry.createSphere(0.14, 12, 14));
      renderer.uploadMesh('flagellum', Geometry.createTubeFromPoints(makeHelixPoints(1.8, 0.4, 2.8, 0, 36), 0.055, 8));
      // Genetics chromosome X
      renderer.uploadMesh('chromA', Geometry.createTubeFromPoints([[-0.9, 1.5, 0], [-0.25, 0.2, 0.15], [0.25, -0.2, 0.15], [0.95, -1.5, 0]], 0.24, 14));
      renderer.uploadMesh('chromB', Geometry.createTubeFromPoints([[0.9, 1.5, 0], [0.25, 0.2, -0.15], [-0.25, -0.2, -0.15], [-0.95, -1.5, 0]], 0.24, 14));
      renderer.uploadMesh('locus', Geometry.createTorus(0.45, 0.09, 28, 12));
      // Disease receptor + ligand
      renderer.uploadMesh('receptor', Geometry.createTorus(1.1, 0.32, 32, 16));
      renderer.uploadMesh('ligand', Geometry.createSphere(0.48, 20, 22));
      // Diagnostics microfluidic bio-chip
      renderer.uploadMesh('chip', Geometry.createBox(3.4, 0.24, 2.2));
      renderer.uploadMesh('channel', Geometry.createTubeFromPoints([[-1.3, 0.16, -0.6], [-0.4, 0.16, 0.6], [0.4, 0.16, -0.6], [1.3, 0.16, 0.5]], 0.07, 10));
      renderer.uploadMesh('laser', Geometry.createCylinder(0.05, 0.05, 2.4, 12));

      renderer.uploadParticles(85, 5.5);

      const descEl = document.querySelector('[data-research-3d-desc]');
      const titleEl = document.querySelector('[data-research-3d-title]');
      const metaMap = {
        pathology: {
          title: 'Veterinary Pathology — Cellular Tissue Morphology',
          desc: '3D topographic tissue matrix illustrating cellular boundary relief, stained nuclei clusters, and structural lesion depth mapping.'
        },
        microbiology: {
          title: 'Veterinary Microbiology — Viral Capsid & Surface Proteins',
          desc: 'Icosahedral viral capsid geometry with radially arranged surface spike glycoproteins and helical bacterial motility filament.'
        },
        genetics: {
          title: 'Animal Genetics — Chromosomal Scaffold & Loci Mapping',
          desc: 'Paired chromatid scaffold with centromeric junction and glowing target gene locus ring for hereditary marker studies.'
        },
        disease: {
          title: 'Animal Disease Studies — Host-Pathogen Receptor Docking',
          desc: 'Conceptual 3D structural representation of host cellular receptor architecture interacting with pathogen ligand domains.'
        },
        diagnostics: {
          title: 'Diagnostic Research — Microfluidic Bio-Chip & Optical Readout',
          desc: 'Translucent microfluidic analytical substrate with serpentine reagent channel illuminated by an excitation optical beam.'
        }
      };

      bindSceneControls(canvas, renderer, (mode) => {
        const info = metaMap[mode];
        if (info && titleEl && descEl) {
          titleEl.textContent = info.title;
          descEl.textContent = info.desc;
        }
      });

      renderer.onDraw((ctx) => {
        ctx.drawParticles();

        const base = Mat4.create();
        Mat4.rotateX(base, base, ctx.rotX);
        Mat4.rotateY(base, base, ctx.rotY);

        if (ctx.mode === 'pathology') {
          ctx.drawMesh('tissuePlane', base, { color: [0.1, 0.68, 0.72], rim: [0.98, 0.46, 0.42], shininess: 52 });
          for (let i = -1; i <= 1; i++) {
            for (let j = -1; j <= 1; j++) {
              const m = Mat4.translate(Mat4.create(), base, [i * 0.85, 0.42 + (i === 0 && j === 0 ? 0.35 : 0), j * 0.85]);
              ctx.drawMesh('spikeHead', m, { color: [0.95, 0.42, 0.48], rim: [1, 0.85, 0.8] });
            }
          }
        } else if (ctx.mode === 'microbiology') {
          ctx.drawMesh('capsid', base, { color: [0.08, 0.76, 0.78], rim: [0.4, 1, 1] });
          const dirs = [[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1],[0.7,0.7,0],[-0.7,0.7,0],[0,0.7,0.7],[0,-0.7,0.7]];
          dirs.forEach(([dx, dy, dz]) => {
            const ms = new Float32Array(base);
            Mat4.translate(ms, ms, [dx * 1.25, dy * 1.25, dz * 1.25]);
            ctx.drawMesh('spikeHead', ms, { color: [0.96, 0.46, 0.34], rim: [1, 0.85, 0.6] });
          });
          const mf = Mat4.translate(Mat4.create(), base, [0, -1.8, 0]);
          ctx.drawMesh('flagellum', mf, { color: [0.24, 0.88, 0.64], rim: [0.6, 1, 0.8] });
        } else if (ctx.mode === 'genetics') {
          ctx.drawMesh('chromA', base, { color: [0.12, 0.82, 0.86], rim: [0.5, 1, 1] });
          ctx.drawMesh('chromB', base, { color: [0.94, 0.44, 0.36], rim: [1, 0.8, 0.6] });
          const ml = new Float32Array(base);
          Mat4.translate(ml, ml, [0, 0.55, 0]);
          Mat4.rotateX(ml, ml, Math.PI * 0.35);
          ctx.drawMesh('locus', ml, { color: [0.96, 0.78, 0.25], rim: [1, 1, 0.8] });
        } else if (ctx.mode === 'disease') {
          const mr = Mat4.rotateX(Mat4.create(), base, Math.PI * 0.3);
          ctx.drawMesh('receptor', mr, { color: [0.14, 0.76, 0.68], rim: [0.4, 1, 0.9] });
          const dockY = Math.sin(ctx.elapsed * 1.4) * 0.35 + 0.35;
          const ml = Mat4.translate(Mat4.create(), base, [0, dockY, 0]);
          ctx.drawMesh('ligand', ml, { color: [0.96, 0.44, 0.34], rim: [1, 0.85, 0.6] });
        } else {
          ctx.drawMesh('chip', base, { color: [0.16, 0.65, 0.78], rim: [0.35, 0.98, 1.0], alpha: 0.45, shininess: 96 });
          ctx.drawMesh('channel', base, { color: [0.96, 0.52, 0.32], rim: [1, 0.9, 0.7] });
          const ml = Mat4.translate(Mat4.create(), base, [Math.sin(ctx.elapsed) * 0.7, 1.15, 0]);
          ctx.drawMesh('laser', ml, { color: [0.18, 0.96, 1.0], rim: [0.9, 1.0, 1.0], alpha: 0.72 });
        }
      });

      return renderer;
    },

    /* 5. LABORATORY SERVICES: Optical Spectrophotometry Cuvette Chamber */
    'optical-spectrometry': (canvas) => {
      const { Mat4 } = window.VetLab.Math3D;
      const { Geometry, WebGLRenderer } = window.VetLab;

      const renderer = new WebGLRenderer(canvas, {
        cameraDistance: 6.2,
        cameraY: 1.25,
        autoRotateSpeed: 0.22,
        initialMode: 'hematology',
        initialRotX: 0.28
      });
      if (!renderer.supported) return null;

      renderer.uploadMesh('stage', Geometry.createCylinder(1.85, 1.95, 0.22, 36));
      renderer.uploadMesh('cuvette', Geometry.createBox(0.36, 1.1, 0.36));
      renderer.uploadMesh('fluid', Geometry.createBox(0.26, 0.72, 0.26));
      renderer.uploadMesh('laserBeam', Geometry.createCylinder(0.04, 0.04, 3.8, 12));
      renderer.uploadMesh('emitter', Geometry.createCylinder(0.24, 0.16, 0.45, 20));
      renderer.uploadParticles(60, 5.0);

      bindSceneControls(canvas, renderer);

      renderer.onDraw((ctx) => {
        ctx.drawParticles();

        const base = Mat4.create();
        Mat4.rotateX(base, base, ctx.rotX);
        Mat4.rotateY(base, base, ctx.rotY);

        ctx.drawMesh('stage', Mat4.translate(Mat4.create(), base, [0, -0.7, 0]), {
          color: [0.1, 0.24, 0.32],
          rim: [0.25, 0.9, 0.95]
        });

        const beamColor =
          ctx.mode === 'pcr'
            ? [0.98, 0.45, 0.34]
            : ctx.mode === 'culture'
            ? [0.22, 0.88, 0.58]
            : ctx.mode === 'histo'
            ? [0.95, 0.76, 0.28]
            : [0.16, 0.92, 1.0];

        const mBeam = Mat4.rotateZ(Mat4.create(), base, Math.PI * 0.5);
        ctx.drawMesh('laserBeam', mBeam, { color: beamColor, rim: [1, 1, 1], alpha: 0.72 });

        const mEmit = Mat4.translate(Mat4.create(), base, [-2.0, 0, 0]);
        Mat4.rotateZ(mEmit, mEmit, -Math.PI * 0.5);
        ctx.drawMesh('emitter', mEmit, { color: [0.14, 0.35, 0.42], rim: beamColor });

        for (let i = 0; i < 6; i++) {
          const a = (i / 6) * Math.PI * 2;
          const mc = Mat4.translate(Mat4.create(), base, [Math.cos(a) * 1.28, -0.05, Math.sin(a) * 1.28]);
          Mat4.rotateY(mc, mc, -a);
          ctx.drawMesh('fluid', mc, { color: i % 2 === 0 ? beamColor : [0.12, 0.78, 0.82], rim: [1, 1, 1] });
          ctx.drawMesh('cuvette', mc, { color: [0.6, 0.95, 1.0], rim: [0.4, 0.98, 1.0], alpha: 0.26, shininess: 96 });
        }
      });

      return renderer;
    },

    /* 6. ANIMAL RESEARCH: Parametric Bio-Anatomical Ribcage & Harmonic Pulse */
    'anatomical-harmony': (canvas) => {
      const { Mat4 } = window.VetLab.Math3D;
      const { Geometry, WebGLRenderer } = window.VetLab;

      const renderer = new WebGLRenderer(canvas, {
        cameraDistance: 6.2,
        cameraY: 0.3,
        autoRotateSpeed: 0.25,
        initialMode: 'skeletal',
        initialRotX: 0.22
      });
      if (!renderer.supported) return null;

      renderer.uploadMesh('vertebra', Geometry.createCylinder(0.18, 0.2, 0.24, 16));
      renderer.uploadMesh('ribL', Geometry.createTubeFromPoints(makeRibArchPoints(-1, 1.05, 0.9, 0), 0.055, 10));
      renderer.uploadMesh('ribR', Geometry.createTubeFromPoints(makeRibArchPoints(1, 1.05, 0.9, 0), 0.055, 10));
      renderer.uploadMesh('pulseCore', Geometry.createSphere(0.46, 20, 22));
      renderer.uploadMesh('halo', Geometry.createTorus(1.85, 0.035, 40, 10));
      renderer.uploadParticles(90, 5.5);

      bindSceneControls(canvas, renderer);

      renderer.onDraw((ctx) => {
        ctx.drawParticles();

        const base = Mat4.create();
        Mat4.rotateX(base, base, ctx.rotX);
        Mat4.rotateY(base, base, ctx.rotY);

        // Gentle breathing harmonic scale
        const breath = 1 + Math.sin(ctx.elapsed * 1.8) * 0.045;
        const mPulse = Mat4.scale(Mat4.create(), base, [breath, breath, breath]);
        ctx.drawMesh('pulseCore', mPulse, {
          color: ctx.mode === 'circulatory' ? [0.96, 0.44, 0.36] : [0.16, 0.85, 0.6],
          rim: [0.5, 1, 0.85],
          alpha: 0.88
        });

        for (let i = -3; i <= 3; i++) {
          const y = i * 0.38;
          const sc = 1.0 - Math.abs(i) * 0.11;
          const mv = Mat4.translate(Mat4.create(), base, [0, y, -0.5]);
          ctx.drawMesh('vertebra', mv, { color: [0.76, 0.9, 0.92], rim: [0.3, 0.96, 0.96] });

          const mr = Mat4.translate(Mat4.create(), base, [0, y, -0.45]);
          Mat4.scale(mr, mr, [sc * breath, 1, sc * breath]);
          const ribCol = ctx.mode === 'biometric' ? [0.2, 0.92, 0.98] : [0.85, 0.93, 0.92];
          ctx.drawMesh('ribL', mr, { color: ribCol, rim: [0.25, 0.95, 0.82], alpha: ctx.mode === 'circulatory' ? 0.35 : 0.92 });
          ctx.drawMesh('ribR', mr, { color: ribCol, rim: [0.25, 0.95, 0.82], alpha: ctx.mode === 'circulatory' ? 0.35 : 0.92 });
        }

        const mh = Mat4.rotateX(Mat4.create(), base, Math.PI * 0.5);
        ctx.drawMesh('halo', mh, { color: [0.22, 0.84, 0.65], rim: [0.6, 1, 0.85], alpha: 0.65 });
      });

      return renderer;
    },

    /* 7. FACILITIES: Multi-Wing Architectural Research Compound Diorama */
    'facility-diorama': (canvas) => {
      const { Mat4 } = window.VetLab.Math3D;
      const { Geometry, WebGLRenderer } = window.VetLab;

      const renderer = new WebGLRenderer(canvas, {
        cameraDistance: 7.4,
        cameraY: 2.1,
        autoRotateSpeed: 0.18,
        initialMode: 'containment',
        initialRotX: 0.35,
        initialRotY: 0.6
      });
      if (!renderer.supported) return null;

      renderer.uploadMesh('plinth', Geometry.createBox(4.8, 0.16, 4.2));
      renderer.uploadMesh('podShell', Geometry.createBox(1.5, 0.95, 1.3));
      renderer.uploadMesh('podCore', Geometry.createBox(0.95, 0.55, 0.82));
      renderer.uploadMesh('bridge', Geometry.createBox(1.1, 0.24, 0.32));
      renderer.uploadMesh('airRing', Geometry.createTorus(2.6, 0.03, 44, 10));
      renderer.uploadParticles(70, 6.2);

      bindSceneControls(canvas, renderer);

      const wings = [
        { id: 'containment', pos: [-1.25, 0.58, -0.95], col: [0.95, 0.45, 0.36] },
        { id: 'molecular', pos: [1.25, 0.58, -0.95], col: [0.16, 0.9, 0.98] },
        { id: 'microscopy', pos: [-1.25, 0.58, 0.95], col: [0.95, 0.76, 0.28] },
        { id: 'cryobank', pos: [1.25, 0.58, 0.95], col: [0.22, 0.86, 0.62] }
      ];

      renderer.onDraw((ctx) => {
        ctx.drawParticles();

        const base = Mat4.create();
        Mat4.rotateX(base, base, ctx.rotX);
        Mat4.rotateY(base, base, ctx.rotY);

        ctx.drawMesh('plinth', base, { color: [0.08, 0.2, 0.28], rim: [0.2, 0.85, 0.9] });
        ctx.drawMesh('bridge', Mat4.translate(Mat4.create(), base, [0, 0.42, -0.95]), { color: [0.3, 0.75, 0.85], rim: [0.5, 1, 1] });
        ctx.drawMesh('bridge', Mat4.translate(Mat4.create(), base, [0, 0.42, 0.95]), { color: [0.3, 0.75, 0.85], rim: [0.5, 1, 1] });

        wings.forEach((w) => {
          const active = ctx.mode === w.id;
          const lift = active ? 0.22 + Math.sin(ctx.elapsed * 2.5) * 0.05 : 0;
          const mp = Mat4.translate(Mat4.create(), base, [w.pos[0], w.pos[1] + lift, w.pos[2]]);
          ctx.drawMesh('podCore', mp, { color: w.col, rim: [1, 1, 1], alpha: active ? 0.95 : 0.6 });
          ctx.drawMesh('podShell', mp, {
            color: active ? w.col : [0.4, 0.75, 0.82],
            rim: w.col,
            alpha: active ? 0.36 : 0.22,
            shininess: 96
          });
        });

        ctx.drawMesh('airRing', Mat4.translate(Mat4.create(), base, [0, 0.2, 0]), {
          color: [0.16, 0.88, 0.88],
          rim: [0.5, 1, 1],
          alpha: 0.55
        });
      });

      return renderer;
    }
  };

  const initAllScenes = () => {
    document.querySelectorAll('canvas[data-webgl-scene]').forEach((canvas) => {
      const sceneName = canvas.getAttribute('data-webgl-scene');
      const builder = SceneBuilders[sceneName];
      if (!builder) return;
      const instance = builder(canvas);
      if (!instance || !instance.supported) {
        canvas.setAttribute('data-webgl-fallback', 'true');
      }
    });
  };

  window.VetLab = window.VetLab || {};
  window.VetLab.Scenes = {
    init: initAllScenes,
    builders: SceneBuilders
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initAllScenes);
  } else {
    initAllScenes();
  }
})();
