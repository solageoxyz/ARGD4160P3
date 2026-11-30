const BASE_CANDIDATES = [
  "./image/perfect storm poster.png",
  "./image/perfect-storm-poster.png",
  "image/perfect storm poster.png",
  "image/perfect-storm-poster.png"
];

const LINES_CANDIDATES = [
  "./image/swirls.png",
  "image/swirls.png"
];

const W = 1340;
const H = 2060;

const posterFrame = document.getElementById("posterFrame");
const baseCanvas = document.getElementById("baseCanvas");
const stormCanvas = document.getElementById("stormShaderCanvas");
const errorBanner = document.getElementById("errorBanner");
const errorMessage = document.getElementById("errorMessage");

const state = {
  speed: 1.0,
  wave: 1.0,
  radius: 260,
  hueIntensity: 1.0,
  mouseX: 0.5,
  mouseY: 0.5,
  targetMouseX: 0.5,
  targetMouseY: 0.5,
  mouseActive: 0.0,
  targetMouseActive: 0.0,
  time: 0,
  lastFrame: performance.now(),
  glReady: false
};

const STATIC_RECTS = [
  [0.605, 0.398, 0.778, 0.520],
  [0.305, 0.015, 0.445, 0.042],
  [0.088, 0.105, 0.172, 0.130],
  [0.888, 0.090, 0.975, 0.120],
  [0.645, 0.105, 0.715, 0.125],
  [0.735, 0.145, 0.898, 0.172],
  [0.845, 0.242, 0.900, 0.262],
  [0.858, 0.306, 0.952, 0.338],
  [0.192, 0.322, 0.238, 0.344],
  [0.012, 0.425, 0.145, 0.450],
  [0.502, 0.458, 0.598, 0.484],
  [0.862, 0.582, 0.948, 0.612],
  [0.158, 0.638, 0.205, 0.662],
  [0.592, 0.738, 0.732, 0.768],
  [0.818, 0.772, 0.895, 0.805],
  [0.295, 0.812, 0.335, 0.835],
  [0.036, 0.904, 0.145, 0.932],
  [0.782, 0.900, 0.862, 0.932],
  [0.025, 0.045, 0.615, 0.192],
  [0.708, 0.918, 0.978, 0.952],
  [0.368, 0.952, 0.978, 0.985]
];

function buildBaseLayer(baseImage, linesImage) {
  const bCtx = baseCanvas.getContext("2d");

  const offBase = document.createElement("canvas");
  offBase.width = W;
  offBase.height = H;
  const obCtx = offBase.getContext("2d");
  obCtx.drawImage(baseImage, 0, 0, W, H);
  const baseData = obCtx.getImageData(0, 0, W, H);

  const offLines = document.createElement("canvas");
  offLines.width = W;
  offLines.height = H;
  const olCtx = offLines.getContext("2d");
  olCtx.drawImage(linesImage, 0, 0, W, H);
  const linesData = olCtx.getImageData(0, 0, W, H);

  const bd = baseData.data;
  const ld = linesData.data;
  const cleanData = bCtx.createImageData(W, H);
  const cd = cleanData.data;

  function isInsideStaticRect(nx, ny) {
    for (let i = 0; i < STATIC_RECTS.length; i++) {
      const r = STATIC_RECTS[i];
      if (nx >= r[0] && nx <= r[2] && ny >= r[1] && ny <= r[3]) return true;
    }
    return false;
  }

  for (let y = 0; y < H; y++) {
    const ny = y / H;
    for (let x = 0; x < W; x++) {
      const nx = x / W;
      const idx = (y * W + x) * 4;

      const br = bd[idx], bg = bd[idx + 1], bb = bd[idx + 2];
      const lr = ld[idx], lg = ld[idx + 1], lb = ld[idx + 2], la = ld[idx + 3];

      const lineStrength = (la / 255) * Math.max(lr, lg, lb);
      const isWhiteDisplayType = br > 215 && bg > 215 && bb > 215;
      const locked = isInsideStaticRect(nx, ny) || isWhiteDisplayType;

      if (!locked && lineStrength > 36) {
        const sx = Math.min(W - 1, Math.max(0, x + 6));
        const sy = Math.min(H - 1, Math.max(0, y + 6));
        const sIdx = (sy * W + sx) * 4;
        const sLineStrength = (ld[sIdx + 3] / 255) * Math.max(ld[sIdx], ld[sIdx + 1], ld[sIdx + 2]);

        if (sLineStrength <= 36) {
          cd[idx] = bd[sIdx];
          cd[idx + 1] = bd[sIdx + 1];
          cd[idx + 2] = bd[sIdx + 2];
          cd[idx + 3] = 255;
        } else {
          cd[idx] = Math.round(br * 0.25);
          cd[idx + 1] = Math.round(bg * 0.25);
          cd[idx + 2] = Math.round(bb * 0.25);
          cd[idx + 3] = 255;
        }
      } else {
        cd[idx] = br;
        cd[idx + 1] = bg;
        cd[idx + 2] = bb;
        cd[idx + 3] = 255;
      }
    }
  }

  bCtx.putImageData(cleanData, 0, 0);
}

const gl = stormCanvas.getContext("webgl", { alpha: true, premultipliedAlpha: false });

const VERTEX_SHADER = `
  attribute vec2 a_pos;
  varying vec2 v_uv;
  void main() {
    v_uv = a_pos * 0.5 + 0.5;
    v_uv.y = 1.0 - v_uv.y;
    gl_Position = vec4(a_pos, 0.0, 1.0);
  }
`;

const FRAGMENT_SHADER = `
  precision highp float;
  varying vec2 v_uv;

  uniform sampler2D u_linesTex;
  uniform sampler2D u_baseTex;
  uniform float u_time;
  uniform float u_waveAmp;
  uniform vec2 u_mouse;
  uniform float u_mouseActive;
  uniform float u_radiusNorm;
  uniform float u_hueIntensity;

  vec3 hueShift(vec3 color, float shift) {
    const vec3 k = vec3(0.57735, 0.57735, 0.57735);
    float cosAngle = cos(shift);
    return vec3(
      color * cosAngle +
      cross(k, color) * sin(shift) +
      k * dot(k, color) * (1.0 - cosAngle)
    );
  }

  bool isStaticZone(vec2 uv) {
    vec2 swirlCenter = vec2(0.691, 0.459);
    vec2 diff = (uv - swirlCenter) * vec2(1.0, 1.537);
    if (length(diff) < 0.088) return true;

    if (uv.x > 0.025 && uv.x < 0.615 && uv.y > 0.045 && uv.y < 0.192) return true;
    if (uv.x > 0.708 && uv.x < 0.978 && uv.y > 0.918 && uv.y < 0.952) return true;
    if (uv.x > 0.368 && uv.x < 0.978 && uv.y > 0.952 && uv.y < 0.985) return true;

    if (uv.x > 0.305 && uv.x < 0.445 && uv.y > 0.015 && uv.y < 0.042) return true;
    if (uv.x > 0.088 && uv.x < 0.172 && uv.y > 0.105 && uv.y < 0.130) return true;
    if (uv.x > 0.888 && uv.x < 0.975 && uv.y > 0.090 && uv.y < 0.120) return true;
    if (uv.x > 0.645 && uv.x < 0.715 && uv.y > 0.105 && uv.y < 0.125) return true;
    if (uv.x > 0.735 && uv.x < 0.898 && uv.y > 0.145 && uv.y < 0.172) return true;
    if (uv.x > 0.845 && uv.x < 0.900 && uv.y > 0.242 && uv.y < 0.262) return true;
    if (uv.x > 0.858 && uv.x < 0.952 && uv.y > 0.306 && uv.y < 0.338) return true;
    if (uv.x > 0.192 && uv.x < 0.238 && uv.y > 0.322 && uv.y < 0.344) return true;
    if (uv.x > 0.012 && uv.x < 0.145 && uv.y > 0.425 && uv.y < 0.450) return true;
    if (uv.x > 0.502 && uv.x < 0.598 && uv.y > 0.458 && uv.y < 0.484) return true;
    if (uv.x > 0.862 && uv.x < 0.948 && uv.y > 0.582 && uv.y < 0.612) return true;
    if (uv.x > 0.158 && uv.x < 0.205 && uv.y > 0.638 && uv.y < 0.662) return true;
    if (uv.x > 0.592 && uv.x < 0.732 && uv.y > 0.738 && uv.y < 0.768) return true;
    if (uv.x > 0.818 && uv.x < 0.895 && uv.y > 0.772 && uv.y < 0.805) return true;
    if (uv.x > 0.295 && uv.x < 0.335 && uv.y > 0.812 && uv.y < 0.835) return true;
    if (uv.x > 0.036 && uv.x < 0.145 && uv.y > 0.904 && uv.y < 0.932) return true;
    if (uv.x > 0.782 && uv.x < 0.862 && uv.y > 0.900 && uv.y < 0.932) return true;

    return false;
  }

  void main() {
    if (isStaticZone(v_uv)) {
      gl_FragColor = vec4(0.0);
      return;
    }

    vec3 baseSample = texture2D(u_baseTex, v_uv).rgb;
    if (baseSample.r > 0.84 && baseSample.g > 0.84 && baseSample.b > 0.84) {
      gl_FragColor = vec4(0.0);
      return;
    }

    vec2 eye = vec2(0.691, 0.459);
    vec2 toEye = v_uv - eye;
    float distEye = length(toEye * vec2(1.0, 1.537));
    float angleEye = atan(toEye.y, toEye.x);

    float eyeFade = smoothstep(0.085, 0.18, distEye);
    float wave1 = sin(distEye * 34.0 - u_time * 2.1 + angleEye * 2.0);
    float wave2 = cos(v_uv.y * 19.0 + u_time * 1.45 + sin(v_uv.x * 11.0 - u_time));
    vec2 flowOffset = vec2(wave1 * 0.0042, wave2 * 0.0036) * u_waveAmp * eyeFade;

    vec2 aspect = vec2(1.0, 1.537);
    vec2 dMouse = (v_uv - u_mouse) * aspect;
    float distMouse = length(dMouse);
    float influence = exp(-(distMouse * distMouse) / (u_radiusNorm * u_radiusNorm)) * u_mouseActive;

    vec2 swirlDir = vec2(-dMouse.y, dMouse.x);
    vec2 cursorOffset = (normalize(dMouse + vec2(1e-5)) * 0.012 + swirlDir * 0.045) * influence * eyeFade;

    vec2 sampleUv = clamp(v_uv - flowOffset - cursorOffset, 0.001, 0.999);
    if (isStaticZone(sampleUv)) {
      gl_FragColor = vec4(0.0);
      return;
    }

    vec4 lineTexel = texture2D(u_linesTex, sampleUv);
    vec3 lineCol = lineTexel.rgb;
    float lum = max(lineCol.r, max(lineCol.g, lineCol.b));

    float alpha = lineTexel.a * smoothstep(0.11, 0.34, lum);
    if (alpha <= 0.01) {
      gl_FragColor = vec4(0.0);
      return;
    }

    float ambientShift = sin(u_time * 0.9 + distEye * 8.0) * 0.22;
    float cursorShift = influence * (3.6 + sin(distMouse * 18.0 - u_time * 3.0) * 1.1) * u_hueIntensity;
    vec3 shifted = hueShift(lineCol * 1.25, ambientShift + cursorShift);

    shifted = mix(shifted, shifted * 1.32 + vec3(0.06, 0.04, 0.12), influence * 0.75);

    gl_FragColor = vec4(clamp(shifted, 0.0, 1.0), alpha);
  }
`;

let program = null, linesTex = null, baseTex = null, uniforms = {};

function compileShader(type, src) {
  const shader = gl.createShader(type);
  gl.shaderSource(shader, src);
  gl.compileShader(shader);
  return gl.getShaderParameter(shader, gl.COMPILE_STATUS) ? shader : null;
}

function initWebGL() {
  if (!gl) return;
  const vs = compileShader(gl.VERTEX_SHADER, VERTEX_SHADER);
  const fs = compileShader(gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
  program = gl.createProgram();
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  gl.useProgram(program);

  const quad = new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]);
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, quad, gl.STATIC_DRAW);

  const aPos = gl.getAttribLocation(program, "a_pos");
  gl.enableVertexAttribArray(aPos);
  gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

  uniforms = {
    u_linesTex: gl.getUniformLocation(program, "u_linesTex"),
    u_baseTex: gl.getUniformLocation(program, "u_baseTex"),
    u_time: gl.getUniformLocation(program, "u_time"),
    u_waveAmp: gl.getUniformLocation(program, "u_waveAmp"),
    u_mouse: gl.getUniformLocation(program, "u_mouse"),
    u_mouseActive: gl.getUniformLocation(program, "u_mouseActive"),
    u_radiusNorm: gl.getUniformLocation(program, "u_radiusNorm"),
    u_hueIntensity: gl.getUniformLocation(program, "u_hueIntensity")
  };

  gl.enable(gl.BLEND);
  gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
  state.glReady = true;
}

function createTextureFromImage(img, unit) {
  const tex = gl.createTexture();
  gl.activeTexture(gl.TEXTURE0 + unit);
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
  return tex;
}

function tryLoadFirstMatch(urls) {
  return new Promise(async (resolve, reject) => {
    for (const url of urls) {
      try {
        const img = await new Promise((res, rej) => {
          const i = new Image();
          i.onload = () => res(i);
          i.onerror = rej;
          i.src = encodeURI(url);
        });
        return resolve(img);
      } catch (_) {}
    }
    reject(new Error(`Could not find images in ./image/`));
  });
}

async function initPoster() {
  try {
    const [baseImg, linesImg] = await Promise.all([
      tryLoadFirstMatch(BASE_CANDIDATES),
      tryLoadFirstMatch(LINES_CANDIDATES)
    ]);

    buildBaseLayer(baseImg, linesImg);
    if (!state.glReady) initWebGL();

    linesTex = createTextureFromImage(linesImg, 0);
    baseTex = createTextureFromImage(baseImg, 1);

    gl.useProgram(program);
    gl.uniform1i(uniforms.u_linesTex, 0);
    gl.uniform1i(uniforms.u_baseTex, 1);

    errorBanner.classList.add("hidden");
  } catch (err) {
    errorMessage.textContent = `${err.message}. Check filenames and open with Live Server.`;
    errorBanner.classList.remove("hidden");
  }
}

function updatePointer(clientX, clientY) {
  const rect = posterFrame.getBoundingClientRect();
  state.targetMouseX = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
  state.targetMouseY = Math.min(1, Math.max(0, (clientY - rect.top) / rect.height));
  state.targetMouseActive = 1.0;
}

posterFrame.addEventListener("mousemove", (e) => updatePointer(e.clientX, e.clientY));
posterFrame.addEventListener("mouseleave", () => { state.targetMouseActive = 0.0; });
posterFrame.addEventListener("touchmove", (e) => {
  if (e.touches.length > 0) updatePointer(e.touches[0].clientX, e.touches[0].clientY);
}, { passive: true });
posterFrame.addEventListener("touchend", () => { state.targetMouseActive = 0.0; });

function render(now) {
  const dt = Math.min(0.05, (now - state.lastFrame) / 1000);
  state.lastFrame = now;

  state.time += dt * state.speed;
  state.mouseX += (state.targetMouseX - state.mouseX) * 0.14;
  state.mouseY += (state.targetMouseY - state.mouseY) * 0.14;
  state.mouseActive += (state.targetMouseActive - state.mouseActive) * 0.1;

  if (state.glReady && linesTex && baseTex) {
    gl.viewport(0, 0, W, H);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);

    gl.useProgram(program);
    gl.uniform1f(uniforms.u_time, state.time);
    gl.uniform1f(uniforms.u_waveAmp, state.wave);
    gl.uniform2f(uniforms.u_mouse, state.mouseX, state.mouseY);
    gl.uniform1f(uniforms.u_mouseActive, state.mouseActive);
    gl.uniform1f(uniforms.u_radiusNorm, state.radius / 1000.0);
    gl.uniform1f(uniforms.u_hueIntensity, state.hueIntensity);

    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }

  requestAnimationFrame(render);
}

initPoster();
requestAnimationFrame(render);