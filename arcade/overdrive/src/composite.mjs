import * as T from '../lib/three.module.min.js';

const vertex = `
varying vec2 screenUV;
void main() {
  screenUV = uv;
  gl_Position = vec4(position.xy, 0., 1.);
}`;

const luminance = `
float luminance(vec3 color) {
  return dot(color, vec3(.2126, .7152, .0722));
}`;

// Resolve the brightest highlights at quarter resolution before applying tone mapping.
const extract = `
uniform sampler2D source;
uniform vec2 inverseSize;
varying vec2 screenUV;
${luminance}
vec3 bright(vec2 offset) {
  vec3 color = texture2D(source, screenUV + offset * inverseSize).rgb;
  float level = max(luminance(color), max(color.r, max(color.g, color.b)) * .58);
  return min(color, vec3(6.0)) * smoothstep(.98, 2.05, level);
}
void main() {
  vec3 color = bright(vec2(-1.3,-1.3)) + bright(vec2(1.3,-1.3))
    + bright(vec2(-1.3,1.3)) + bright(vec2(1.3,1.3));
  gl_FragColor = vec4(color * .25, 1.);
}`;

const blur = `
uniform sampler2D source;
uniform vec2 offset;
varying vec2 screenUV;
void main() {
  vec3 color = texture2D(source, screenUV).rgb * .227027;
  color += (texture2D(source, screenUV + offset * 1.384615).rgb
    + texture2D(source, screenUV - offset * 1.384615).rgb) * .316216;
  color += (texture2D(source, screenUV + offset * 3.230769).rgb
    + texture2D(source, screenUV - offset * 3.230769).rgb) * .070270;
  gl_FragColor = vec4(color, 1.);
}`;

const present = `
uniform sampler2D source, glowMap;
uniform vec2 vanishingPoint;
uniform float speedSmear, bloom, warmth;
varying vec2 screenUV;
${luminance}
void main() {
  vec3 color = texture2D(source, screenUV).rgb;
  vec2 ray = screenUV - vanishingPoint;
  // Keep the lane, rivals and player car sharp and soften the edges of the frame.
  float edges = max(smoothstep(.27,.49,abs(screenUV.x-.5)) * .95,
    (1. - smoothstep(.015,.255,screenUV.y)) * .83);
  if (speedSmear > .001 && edges > .02) {
    vec2 streak = ray * (edges * speedSmear);
    vec3 trail = texture2D(source, screenUV - streak * .27).rgb * .35
      + texture2D(source, screenUV - streak * .53).rgb * .29
      + texture2D(source, screenUV - streak * .77).rgb * .22
      + texture2D(source, screenUV - streak).rgb * .14;
    color = mix(color, trail, edges * .70);
  }
  if (bloom > .001) color += texture2D(glowMap, screenUV).rgb * bloom;
  float shadow = 1. - smoothstep(.07,.6,luminance(color));
  vec3 grade = mix(vec3(.993,1.0,1.024), vec3(.967,1.002,1.052), warmth);
  color *= mix(vec3(1.), grade, shadow);
  color *= 1. + warmth * vec3(.024, .005, -.025);
  gl_FragColor = vec4(color, 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

function material(fragmentShader, uniforms, toneMapped = false) {
  return new T.ShaderMaterial({
    uniforms, vertexShader: vertex, fragmentShader, toneMapped, depthTest: false, depthWrite: false,
  });
}

export function createComposite(renderer) {
  const canRenderLinearHDR = renderer.getContext().getExtension('EXT_color_buffer_float') !== null;
  const gl = renderer.getContext();
  const samplesSupported = canRenderLinearHDR ?
    gl.getInternalformatParameter(gl.RENDERBUFFER, gl.RGBA16F, gl.SAMPLES) : [];
  const camera = new T.Camera();
  const mesh = new T.Mesh(new T.PlaneGeometry(2, 2));
  mesh.frustumCulled = false;
  const scene = new T.Scene();
  scene.add(mesh);
  const buffer = new T.WebGLRenderTarget(1, 1, {
    type: canRenderLinearHDR ? T.HalfFloatType : T.UnsignedByteType,
    depthBuffer: true,
  });
  const targets = Array.from({length: 2}, () => new T.WebGLRenderTarget(1, 1, {
    type: T.HalfFloatType, depthBuffer: false,
  }));

  const extraction = material(extract, {
    source: {value: buffer.texture},
    inverseSize: {value: new T.Vector2()},
  });
  const blurMaterial = material(blur, {source: {value: null}, offset: {value: new T.Vector2()}});
  const output = material(present, {
    source: {value: buffer.texture},
    glowMap: {value: targets[0].texture},
    speedSmear: {value: 0},
    bloom: {value: 0},
    warmth: {value: 0},
    vanishingPoint: {value: new T.Vector2(.5,.61)},
  }, true);

  function resize(width, height, samples) {
    if (!canRenderLinearHDR) return;
    const availableSamples = samplesSupported.find(count => count <= samples) ?? 0;
    if (buffer.samples !== availableSamples) {
      buffer.dispose();
      buffer.samples = availableSamples;
    }
    buffer.setSize(width, height);
    for (const target of targets) target.setSize(Math.max(1, width >> 2), Math.max(1, height >> 2));
    extraction.uniforms.inverseSize.value.set(1 / width, 1 / height);
  }

  function release() {
    buffer.dispose();
    for (const target of targets) target.dispose();
  }

  function pass(shader, target) {
    mesh.material = shader;
    renderer.setRenderTarget(target);
    renderer.render(scene, camera);
  }

  function draw(world, worldCamera, {enabled, glow, smear, sunset}) {
    if (!enabled || !canRenderLinearHDR) {
      renderer.render(world, worldCamera);
      return {postprocess: false, glow: false};
    }
    renderer.setRenderTarget(buffer);
    renderer.render(world, worldCamera);
    const calls = renderer.info.render.calls;
    const triangles = renderer.info.render.triangles;
    if (glow > 0) {
      pass(extraction, targets[0]);
      const settings = blurMaterial.uniforms;
      settings.source.value = targets[0].texture;
      settings.offset.value.set(1.28 / targets[0].width, 0);
      pass(blurMaterial, targets[1]);
      settings.source.value = targets[1].texture;
      settings.offset.value.set(0, 1.28 / targets[1].height);
      pass(blurMaterial, targets[0]);
    }
    output.uniforms.bloom.value = glow;
    output.uniforms.speedSmear.value = smear;
    output.uniforms.warmth.value = Number(sunset);
    pass(output, null);
    // Diagnostics reflect all submitted render passes for a single frame.
    renderer.info.render.calls += calls + (glow > 0 ? 3 : 0);
    renderer.info.render.triangles += triangles + (glow > 0 ? 6 : 0);
    return {postprocess: true, glow: glow > 0};
  }

  return {resize, release, draw};
}
