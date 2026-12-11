/**
 * VetLab Procedural 3D Scientific Geometry Builders - ES6
 * Generates indexed meshes (positions, normals, indices) for native WebGL
 */
(() => {
  'use strict';

  const createSphere = (radius = 1, latBands = 24, lonBands = 28) => {
    const positions = [];
    const normals = [];
    const indices = [];

    for (let lat = 0; lat <= latBands; lat++) {
      const theta = (lat * Math.PI) / latBands;
      const sinT = Math.sin(theta);
      const cosT = Math.cos(theta);

      for (let lon = 0; lon <= lonBands; lon++) {
        const phi = (lon * 2 * Math.PI) / lonBands;
        const x = Math.cos(phi) * sinT;
        const y = cosT;
        const z = Math.sin(phi) * sinT;

        normals.push(x, y, z);
        positions.push(radius * x, radius * y, radius * z);
      }
    }

    for (let lat = 0; lat < latBands; lat++) {
      for (let lon = 0; lon < lonBands; lon++) {
        const first = lat * (lonBands + 1) + lon;
        const second = first + lonBands + 1;
        indices.push(first, second, first + 1);
        indices.push(second, second + 1, first + 1);
      }
    }

    return {
      positions: new Float32Array(positions),
      normals: new Float32Array(normals),
      indices: new Uint16Array(indices)
    };
  };

  const createCylinder = (rTop = 0.5, rBottom = 0.5, height = 1, radialSegs = 20, capped = true) => {
    const positions = [];
    const normals = [];
    const indices = [];
    const halfH = height * 0.5;
    const slope = rBottom - rTop;

    for (let yStep = 0; yStep <= 1; yStep++) {
      const y = yStep === 0 ? -halfH : halfH;
      const r = yStep === 0 ? rBottom : rTop;
      for (let i = 0; i <= radialSegs; i++) {
        const angle = (i / radialSegs) * Math.PI * 2;
        const cx = Math.cos(angle);
        const cz = Math.sin(angle);
        positions.push(r * cx, y, r * cz);
        const len = Math.hypot(cx, slope / height, cz) || 1;
        normals.push(cx / len, (slope / height) / len, cz / len);
      }
    }

    const row = radialSegs + 1;
    for (let i = 0; i < radialSegs; i++) {
      const a = i;
      const b = i + row;
      indices.push(a, b, a + 1);
      indices.push(b, b + 1, a + 1);
    }

    if (capped) {
      // Top & bottom caps
      const addCap = (isTop) => {
        const y = isTop ? halfH : -halfH;
        const r = isTop ? rTop : rBottom;
        const ny = isTop ? 1 : -1;
        const centerIdx = positions.length / 3;
        positions.push(0, y, 0);
        normals.push(0, ny, 0);
        for (let i = 0; i <= radialSegs; i++) {
          const angle = (i / radialSegs) * Math.PI * 2;
          positions.push(r * Math.cos(angle), y, r * Math.sin(angle));
          normals.push(0, ny, 0);
        }
        for (let i = 0; i < radialSegs; i++) {
          if (isTop) {
            indices.push(centerIdx, centerIdx + i + 2, centerIdx + i + 1);
          } else {
            indices.push(centerIdx, centerIdx + i + 1, centerIdx + i + 2);
          }
        }
      };
      if (rTop > 0.001) addCap(true);
      if (rBottom > 0.001) addCap(false);
    }

    return {
      positions: new Float32Array(positions),
      normals: new Float32Array(normals),
      indices: new Uint16Array(indices)
    };
  };

  const createTorus = (majorR = 1, minorR = 0.25, majorSegs = 36, minorSegs = 16) => {
    const positions = [];
    const normals = [];
    const indices = [];

    for (let j = 0; j <= minorSegs; j++) {
      const v = (j / minorSegs) * Math.PI * 2;
      const cv = Math.cos(v);
      const sv = Math.sin(v);

      for (let i = 0; i <= majorSegs; i++) {
        const u = (i / majorSegs) * Math.PI * 2;
        const cu = Math.cos(u);
        const su = Math.sin(u);

        const x = (majorR + minorR * cv) * cu;
        const y = minorR * sv;
        const z = (majorR + minorR * cv) * su;

        positions.push(x, y, z);
        normals.push(cv * cu, sv, cv * su);
      }
    }

    const row = majorSegs + 1;
    for (let j = 0; j < minorSegs; j++) {
      for (let i = 0; i < majorSegs; i++) {
        const a = j * row + i;
        const b = (j + 1) * row + i;
        indices.push(a, b, a + 1);
        indices.push(b, b + 1, a + 1);
      }
    }

    return {
      positions: new Float32Array(positions),
      normals: new Float32Array(normals),
      indices: new Uint16Array(indices)
    };
  };

  const createBox = (w = 1, h = 1, d = 1) => {
    const hw = w * 0.5, hh = h * 0.5, hd = d * 0.5;
    const faces = [
      { n: [0, 0, 1], v: [[-hw, -hh, hd], [hw, -hh, hd], [hw, hh, hd], [-hw, hh, hd]] },
      { n: [0, 0, -1], v: [[hw, -hh, -hd], [-hw, -hh, -hd], [-hw, hh, -hd], [hw, hh, -hd]] },
      { n: [0, 1, 0], v: [[-hw, hh, hd], [hw, hh, hd], [hw, hh, -hd], [-hw, hh, -hd]] },
      { n: [0, -1, 0], v: [[-hw, -hh, -hd], [hw, -hh, -hd], [hw, -hh, hd], [-hw, -hh, hd]] },
      { n: [1, 0, 0], v: [[hw, -hh, hd], [hw, -hh, -hd], [hw, hh, -hd], [hw, hh, hd]] },
      { n: [-1, 0, 0], v: [[-hw, -hh, -hd], [-hw, -hh, hd], [-hw, hh, hd], [-hw, hh, -hd]] }
    ];

    const positions = [];
    const normals = [];
    const indices = [];

    faces.forEach((f, fi) => {
      const base = fi * 4;
      f.v.forEach((pt) => {
        positions.push(pt[0], pt[1], pt[2]);
        normals.push(f.n[0], f.n[1], f.n[2]);
      });
      indices.push(base, base + 1, base + 2, base, base + 2, base + 3);
    });

    return {
      positions: new Float32Array(positions),
      normals: new Float32Array(normals),
      indices: new Uint16Array(indices)
    };
  };

  const createIcosahedron = (radius = 1, flat = true) => {
    const t = (1 + Math.sqrt(5)) / 2;
    const rawVerts = [
      [-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0],
      [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t],
      [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1]
    ].map(([x, y, z]) => {
      const len = Math.hypot(x, y, z);
      return [(x / len) * radius, (y / len) * radius, (z / len) * radius];
    });

    const faces = [
      [0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11],
      [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8],
      [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9],
      [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]
    ];

    const positions = [];
    const normals = [];
    const indices = [];

    if (flat) {
      faces.forEach((f, fi) => {
        const a = rawVerts[f[0]], b = rawVerts[f[1]], c = rawVerts[f[2]];
        const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2];
        const vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
        const nx = uy * vz - uz * vy;
        const ny = uz * vx - ux * vz;
        const nz = ux * vy - uy * vx;
        const len = Math.hypot(nx, ny, nz) || 1;
        const base = fi * 3;
        [a, b, c].forEach((p) => {
          positions.push(p[0], p[1], p[2]);
          normals.push(nx / len, ny / len, nz / len);
        });
        indices.push(base, base + 1, base + 2);
      });
    } else {
      rawVerts.forEach((p) => {
        positions.push(p[0], p[1], p[2]);
        const len = Math.hypot(p[0], p[1], p[2]) || 1;
        normals.push(p[0] / len, p[1] / len, p[2] / len);
      });
      faces.forEach((f) => indices.push(f[0], f[1], f[2]));
    }

    return {
      positions: new Float32Array(positions),
      normals: new Float32Array(normals),
      indices: new Uint16Array(indices)
    };
  };

  /**
   * Extrude a smooth cylindrical tube along an array of [x, y, z] 3D points
   * Ideal for helical DNA strands, circulatory curves, and anatomical rib arches.
   */
  const createTubeFromPoints = (points, radius = 0.08, radialSegs = 12) => {
    const positions = [];
    const normals = [];
    const indices = [];
    const n = points.length;

    for (let i = 0; i < n; i++) {
      const prev = points[Math.max(0, i - 1)];
      const next = points[Math.min(n - 1, i + 1)];
      let tx = next[0] - prev[0];
      let ty = next[1] - prev[1];
      let tz = next[2] - prev[2];
      const tLen = Math.hypot(tx, ty, tz) || 1;
      tx /= tLen; ty /= tLen; tz /= tLen;

      // Pick reference up vector not colinear with tangent
      let ux = 0, uy = 1, uz = 0;
      if (Math.abs(ty) > 0.9) {
        ux = 1; uy = 0; uz = 0;
      }

      // Binormal = tangent x up
      let bx = ty * uz - tz * uy;
      let by = tz * ux - tx * uz;
      let bz = tx * uy - ty * ux;
      const bLen = Math.hypot(bx, by, bz) || 1;
      bx /= bLen; by /= bLen; bz /= bLen;

      // Normal = binormal x tangent
      const nx0 = by * tz - bz * ty;
      const ny0 = bz * tx - bx * tz;
      const nz0 = bx * ty - by * tx;

      const p = points[i];
      for (let j = 0; j <= radialSegs; j++) {
        const theta = (j / radialSegs) * Math.PI * 2;
        const c = Math.cos(theta);
        const s = Math.sin(theta);
        const nx = nx0 * c + bx * s;
        const ny = ny0 * c + by * s;
        const nz = nz0 * c + bz * s;
        positions.push(p[0] + radius * nx, p[1] + radius * ny, p[2] + radius * nz);
        normals.push(nx, ny, nz);
      }
    }

    const row = radialSegs + 1;
    for (let i = 0; i < n - 1; i++) {
      for (let j = 0; j < radialSegs; j++) {
        const a = i * row + j;
        const b = (i + 1) * row + j;
        indices.push(a, b, a + 1);
        indices.push(b, b + 1, a + 1);
      }
    }

    return {
      positions: new Float32Array(positions),
      normals: new Float32Array(normals),
      indices: new Uint16Array(indices)
    };
  };

  /**
   * Sculpted cellular / tissue topography plane
   */
  const createHeightField = (width = 4, depth = 4, segs = 28, heightFn) => {
    const positions = [];
    const normals = [];
    const indices = [];

    const eps = 0.05;
    for (let z = 0; z <= segs; z++) {
      for (let x = 0; x <= segs; x++) {
        const px = (x / segs - 0.5) * width;
        const pz = (z / segs - 0.5) * depth;
        const py = heightFn ? heightFn(px, pz) : 0;
        positions.push(px, py, pz);

        const hx = heightFn ? (heightFn(px + eps, pz) - heightFn(px - eps, pz)) / (2 * eps) : 0;
        const hz = heightFn ? (heightFn(px, pz + eps) - heightFn(px, pz - eps)) / (2 * eps) : 0;
        const len = Math.hypot(-hx, 1, -hz) || 1;
        normals.push(-hx / len, 1 / len, -hz / len);
      }
    }

    const row = segs + 1;
    for (let z = 0; z < segs; z++) {
      for (let x = 0; x < segs; x++) {
        const a = z * row + x;
        const b = (z + 1) * row + x;
        indices.push(a, b, a + 1);
        indices.push(b, b + 1, a + 1);
      }
    }

    return {
      positions: new Float32Array(positions),
      normals: new Float32Array(normals),
      indices: new Uint16Array(indices)
    };
  };

  window.VetLab = window.VetLab || {};
  window.VetLab.Geometry = {
    createSphere,
    createCylinder,
    createTorus,
    createBox,
    createIcosahedron,
    createTubeFromPoints,
    createHeightField
  };
})();
