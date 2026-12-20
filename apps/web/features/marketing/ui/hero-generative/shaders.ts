export const HERO_VERTEX_SHADER = /* glsl */ `
  attribute vec3 aPosBuild;
  attribute vec3 aPosConnect;
  attribute vec3 aPosTransform;
  attribute float aSeed;
  attribute float aColorMix;
  attribute float aSize;

  uniform float uTime;
  uniform float uPhase; // 0..3 continuous cycle
  uniform float uPixelRatio;
  uniform vec2 uPointer;
  uniform float uPointerStrength;

  varying float vColorMix;
  varying float vDepth;
  varying float vSeed;

  float easeInOutCubic(float t) {
    return t < 0.5 ? 4.0 * t * t * t : 1.0 - pow(-2.0 * t + 2.0, 3.0) / 2.0;
  }

  void main() {
    vColorMix = aColorMix;
    vSeed = aSeed;

    // Continuous 3-phase morph:
    // 0 -> 1: Build -> Connect
    // 1 -> 2: Connect -> Transform
    // 2 -> 3: Transform -> Build
    vec3 pos;
    if (uPhase < 1.0) {
      float t = easeInOutCubic(clamp(uPhase, 0.0, 1.0));
      pos = mix(aPosBuild, aPosConnect, t);
    } else if (uPhase < 2.0) {
      float t = easeInOutCubic(clamp(uPhase - 1.0, 0.0, 1.0));
      pos = mix(aPosConnect, aPosTransform, t);
    } else {
      float t = easeInOutCubic(clamp(uPhase - 2.0, 0.0, 1.0));
      pos = mix(aPosTransform, aPosBuild, t);
    }

    // Subtle organic breathing
    float wave = sin(uTime * 0.7 + aSeed * 6.2831) * 0.045;
    pos.x += cos(uTime * 0.45 + aSeed * 12.56) * 0.035;
    pos.y += wave;
    pos.z += sin(uTime * 0.5 + aSeed * 9.42) * 0.035;

    // Restrained pointer parallax
    pos.x += uPointer.x * uPointerStrength * (0.35 + aSeed * 0.45);
    pos.y += uPointer.y * uPointerStrength * (0.35 + aSeed * 0.45);

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    vDepth = clamp((-mvPosition.z - 2.0) / 6.0, 0.0, 1.0);

    gl_PointSize = aSize * uPixelRatio * (28.0 / max(1.5, -mvPosition.z));
    gl_Position = projectionMatrix * mvPosition;
  }
`

export const HERO_FRAGMENT_SHADER = /* glsl */ `
  uniform vec3 uColorPrimary;
  uniform vec3 uColorSecondary;
  uniform vec3 uColorAccent;
  uniform float uAlpha;

  varying float vColorMix;
  varying float vDepth;
  varying float vSeed;

  void main() {
    vec2 uv = gl_PointCoord - vec2(0.5);
    float dist = length(uv);
    if (dist > 0.5) discard;

    // Soft anti-aliased optical core
    float core = smoothstep(0.5, 0.14, dist);
    vec3 baseColor = mix(uColorPrimary, uColorSecondary, vColorMix);
    baseColor = mix(baseColor, uColorAccent, smoothstep(0.65, 1.0, vSeed) * 0.5);

    float depthFade = mix(1.0, 0.48, vDepth);
    gl_FragColor = vec4(baseColor, core * uAlpha * depthFade);
  }
`
