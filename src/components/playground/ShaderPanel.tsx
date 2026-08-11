"use client";

import { useEffect, useRef } from "react";

const VERTEX_SRC = `
  attribute vec2 a_position;
  void main(){ gl_Position = vec4(a_position, 0.0, 1.0); }
`;

const FRAGMENT_SRC = `
  precision highp float;
  uniform vec2 u_resolution;
  uniform float u_time;
  uniform vec2 u_mouse;

  float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453123); }

  float noise(vec2 p){
    vec2 i = floor(p), f = fract(p);
    float a = hash(i), b = hash(i+vec2(1.0,0.0));
    float c = hash(i+vec2(0.0,1.0)), d = hash(i+vec2(1.0,1.0));
    vec2 u = f*f*(3.0-2.0*f);
    return mix(a,b,u.x) + (c-a)*u.y*(1.0-u.x) + (d-b)*u.x*u.y;
  }

  float fbm(vec2 p){
    float v = 0.0, amp = 0.5;
    for(int i=0;i<5;i++){ v += amp*noise(p); p *= 2.02; amp *= 0.5; }
    return v;
  }

  void main(){
    vec2 uv = gl_FragCoord.xy / u_resolution.xy;
    vec2 p = uv * 3.0;
    vec2 mouse = u_mouse / u_resolution.xy;
    p += (mouse - 0.5) * 1.4;

    float t = u_time * 0.09;
    vec2 q = vec2( fbm(p + t), fbm(p + vec2(1.3,4.1) - t) );
    vec2 r = vec2( fbm(p + 2.0*q + vec2(1.7,9.2) + 0.15*t),
                    fbm(p + 2.0*q + vec2(8.3,2.8) + 0.12*t) );
    float f = fbm(p + 2.0*r);

    vec3 paper = vec3(0.980,0.973,0.949);
    vec3 ink   = vec3(0.067,0.063,0.031);
    vec3 lime  = vec3(0.804,0.984,0.310);
    vec3 coral = vec3(1.0,0.302,0.239);

    vec3 col = mix(paper, ink, smoothstep(0.15,0.6,f) * 0.14);
    col = mix(col, lime,  smoothstep(0.55,0.78,r.x) * 0.4);
    col = mix(col, coral, smoothstep(0.62,0.85,r.y) * 0.28);

    gl_FragColor = vec4(col, 1.0);
  }
`;

function compileShader(gl: WebGLRenderingContext, type: number, src: string): WebGLShader {
  const shader = gl.createShader(type)!;
  gl.shaderSource(shader, src);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    console.error("shader compile error:", gl.getShaderInfoLog(shader));
  }
  return shader;
}

export default function ShaderPanel() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const gl = (canvas.getContext("webgl") || canvas.getContext("experimental-webgl")) as WebGLRenderingContext | null;
    if (!gl) return;

    const program = gl.createProgram()!;
    gl.attachShader(program, compileShader(gl, gl.VERTEX_SHADER, VERTEX_SRC));
    gl.attachShader(program, compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SRC));
    gl.linkProgram(program);
    gl.useProgram(program);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW,
    );
    const posLoc = gl.getAttribLocation(program, "a_position");
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

    const uResolution = gl.getUniformLocation(program, "u_resolution");
    const uTime = gl.getUniformLocation(program, "u_time");
    const uMouse = gl.getUniformLocation(program, "u_mouse");

    let mouseX = 0;
    let mouseY = 0;
    const onMove = (e: MouseEvent) => {
      const r = canvas.getBoundingClientRect();
      mouseX = e.clientX - r.left;
      mouseY = r.height - (e.clientY - r.top);
    };
    canvas.addEventListener("mousemove", onMove);

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = canvas.clientWidth * dpr;
      const h = canvas.clientHeight * dpr;
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
        gl.viewport(0, 0, w, h);
      }
    };
    window.addEventListener("resize", resize);

    const start = performance.now();
    let raf = 0;
    function render() {
      resize();
      gl!.uniform2f(uResolution, canvas!.width, canvas!.height);
      gl!.uniform1f(uTime, (performance.now() - start) / 1000);
      gl!.uniform2f(
        uMouse,
        mouseX * (canvas!.width / canvas!.clientWidth || 1),
        mouseY * (canvas!.height / canvas!.clientHeight || 1),
      );
      gl!.drawArrays(gl!.TRIANGLES, 0, 6);
      raf = requestAnimationFrame(render);
    }
    raf = requestAnimationFrame(render);

    return () => {
      canvas.removeEventListener("mousemove", onMove);
      window.removeEventListener("resize", resize);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div className="pg-panel">
      <div className="pg-bar">
        <span className="pg-title">
          <span className="pg-led" /> shader.glsl - raw WebGL
        </span>
      </div>
      <canvas ref={canvasRef} className="shader-canvas" />
      <div className="pg-caption">hand-written fragment shader &middot; domain-warped fbm noise &middot; no three.js, no library</div>
    </div>
  );
}
