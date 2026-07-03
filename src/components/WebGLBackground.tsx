import React, { useEffect, useRef, useState } from 'react';

interface WebGLBackgroundProps {
  songId: string;
}

// Map song ID to physical Apple-style Liquid Glass RGB float values [r, g, b] (0.0 to 1.0)
const PALETTES: Record<string, {
  c1: [number, number, number];
  c2: [number, number, number];
  c3: [number, number, number];
  c4: [number, number, number];
}> = {
  'good-feelings': {
    c1: [0.25, 0.38, 0.63],  // Rich slate periwinkle blue
    c2: [0.75, 0.63, 0.50],  // Sunset peach/rose gold
    c3: [0.13, 0.25, 0.50],  // Deep sunset navy
    c4: [0.50, 0.50, 0.63],  // Dusty slate lavender
  },
  'kill-bill': {
    c1: [0.63, 0.75, 0.75],  // Sage green / pastel teal
    c2: [0.75, 0.75, 0.88],  // Soft cool lavender-grey
    c3: [0.12, 0.25, 0.38],  // Deep steel navy-grey
    c4: [0.00, 0.13, 0.25],  // Midnight navy
  },
  'drivers-license': {
    c1: [0.63, 0.63, 0.75],  // Olivia soft periwinkle lavender
    c2: [0.75, 0.63, 0.75],  // Dusty rose mauve
    c3: [0.63, 0.50, 0.63],  // Amethyst purple
    c4: [0.25, 0.13, 0.00],  // Earthy deep copper-brown shadow
  },
};

const VERTEX_SHADER_SRC = `
  attribute vec2 position;
  varying vec2 v_uv;
  void main() {
    v_uv = position * 0.5 + 0.5;
    gl_Position = vec4(position, 0.0, 1.0);
  }
`;

const FRAGMENT_SHADER_SRC = `
  precision highp float;
  varying vec2 v_uv;
  uniform float u_time;
  uniform vec2 u_resolution;
  uniform vec2 u_mouse;
  
  // Dynamic color uniforms passed from JS (smoothly interpolated)
  uniform vec3 u_color1;
  uniform vec3 u_color2;
  uniform vec3 u_color3;
  uniform vec3 u_color4;

  // Helper wave function for organic fluid distortion
  float wave(vec2 p, float speed, float freq) {
    float v = sin(p.x * freq + u_time * speed) * cos(p.y * freq + u_time * speed);
    return v * 0.5 + 0.5;
  }

  // Calculate high-fidelity heightmap of the fluid glass blobs
  float getHeight(vec2 uv) {
    vec2 p = uv - 0.5;
    p.x *= u_resolution.x / u_resolution.y;

    // Interactive mouse displacement calculation
    vec2 m = u_mouse - 0.5;
    m.x *= u_resolution.x / u_resolution.y;
    
    float distToMouse = length(p - m);
    // Smooth magnetic mouse displacement
    float mouseForce = smoothstep(0.42, 0.0, distToMouse) * 0.14;

    // Organic orbiting paths for the 4 core liquid blobs
    vec2 orbit1 = vec2(sin(u_time * 0.18) * 0.35, cos(u_time * 0.15) * 0.22);
    vec2 orbit2 = vec2(cos(u_time * 0.22) * 0.32, sin(u_time * 0.26) * 0.18);
    vec2 orbit3 = vec2(sin(u_time * 0.13 + 2.0) * 0.38, cos(u_time * 0.19 - 1.0) * 0.26);
    vec2 orbit4 = vec2(cos(u_time * 0.10 - 3.0) * 0.33, sin(u_time * 0.23 + 1.5) * 0.22);

    // Dynamic wave distortion to simulate viscosity
    p += vec2(
      wave(p * 2.2, 0.35, 1.4) * 0.09,
      wave(p * 2.6 + vec2(1.2), 0.42, 1.1) * 0.09
    );

    // Calculate metaball field densities
    float b1 = 1.0 - smoothstep(0.0, 0.68, length(p - orbit1));
    float b2 = 1.0 - smoothstep(0.0, 0.72, length(p - orbit2));
    float b3 = 1.0 - smoothstep(0.0, 0.62, length(p - orbit3));
    float b4 = 1.0 - smoothstep(0.0, 0.78, length(p - orbit4));

    // Combine metaballs with smooth mouse force
    float mouseBlob = mouseForce > 0.0 ? (1.0 - smoothstep(0.0, 0.3, distToMouse)) * mouseForce * 4.5 : 0.0;

    return b1 * 0.32 + b2 * 0.36 + b3 * 0.26 + b4 * 0.32 + mouseBlob;
  }

  void main() {
    vec2 uv = v_uv;

    // Finite difference to compute highly precise surface normal of the liquid glass sheet
    float eps = 0.006;
    float h = getHeight(uv);
    float h_r = getHeight(uv + vec2(eps, 0.0));
    float h_u = getHeight(uv + vec2(0.0, eps));

    // Calculate 2D gradient of the slope
    vec2 grad = vec2(h_r - h, h_u - h) / eps;

    // Construct 3D normal vector (bump factor is dialed up to 2.8 for rich visual depth)
    vec3 normal = normalize(vec3(-grad * 2.8, 1.0));

    // Define light source direction (Apple-style studio light from top-left front)
    vec3 lightPos = normalize(vec3(-0.55, 0.75, 1.4));
    vec3 viewDir = vec3(0.0, 0.0, 1.0);

    // Calculate organic blending weights for colors
    vec2 p = uv - 0.5;
    p.x *= u_resolution.x / u_resolution.y;

    vec2 orbit1 = vec2(sin(u_time * 0.18) * 0.35, cos(u_time * 0.15) * 0.22);
    vec2 orbit2 = vec2(cos(u_time * 0.22) * 0.32, sin(u_time * 0.26) * 0.18);
    vec2 orbit3 = vec2(sin(u_time * 0.13 + 2.0) * 0.38, cos(u_time * 0.19 - 1.0) * 0.26);
    vec2 orbit4 = vec2(cos(u_time * 0.10 - 3.0) * 0.33, sin(u_time * 0.23 + 1.5) * 0.22);

    float w1 = 1.0 - smoothstep(0.0, 0.95, length(p - orbit1));
    float w2 = 1.0 - smoothstep(0.0, 1.05, length(p - orbit2));
    float w3 = 1.0 - smoothstep(0.0, 0.85, length(p - orbit3));
    float w4 = 1.0 - smoothstep(0.0, 1.15, length(p - orbit4));

    float sumW = w1 + w2 + w3 + w4 + 0.001;
    vec3 fluidColor = (w1 * u_color1 + w2 * u_color2 + w3 * u_color3 + w4 * u_color4) / sumW;

    // Rich cosmic space dark base layer
    vec3 baseBg = mix(vec3(0.015, 0.02, 0.05), vec3(0.04, 0.05, 0.10), uv.y);
    vec3 colorMix = mix(baseBg, fluidColor, smoothstep(0.03, 0.38, h));

    // --- High-Gloss Liquid Shading Model ---
    // 1. Wrap diffuse lighting
    float diffuse = max(dot(normal, lightPos), 0.0);

    // 2. Specular gloss highlighting (glistening physical glass finish)
    vec3 halfDir = normalize(lightPos + viewDir);
    float spec = pow(max(dot(normal, halfDir), 0.0), 40.0);

    // 3. Fresnel edge lighting (simulates translucent curved boundaries)
    float fresnel = pow(1.0 - max(dot(normal, viewDir), 0.0), 3.5);

    // Combine shading layers
    vec3 finalColor = colorMix * (0.55 + 0.45 * diffuse);
    finalColor += vec3(0.96, 0.98, 1.0) * spec * 0.55; // Specular highlights
    finalColor += vec3(1.0) * fresnel * 0.25;           // Rim light halo

    // Subtle micro-frost tactile noise
    float noise = fract(sin(dot(uv.xy, vec2(12.9898, 78.233))) * 43758.5453);
    finalColor += (noise - 0.5) * 0.022;

    gl_FragColor = vec4(finalColor, 1.0);
  }
`;

export default function WebGLBackground({ songId }: WebGLBackgroundProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [webglSupported, setWebglSupported] = useState(true);

  // References to track color interpolation across frames
  const targetColorsRef = useRef(PALETTES[songId] || PALETTES['drivers-license']);
  const currentColorsRef = useRef({
    c1: [...targetColorsRef.current.c1] as [number, number, number],
    c2: [...targetColorsRef.current.c2] as [number, number, number],
    c3: [...targetColorsRef.current.c3] as [number, number, number],
    c4: [...targetColorsRef.current.c4] as [number, number, number],
  });

  // Mouse coords ref (with lazy smooth interpolation)
  const targetMouseRef = useRef({ x: 0.5, y: 0.5 });
  const currentMouseRef = useRef({ x: 0.5, y: 0.5 });

  // Update target palette when active song changes
  useEffect(() => {
    targetColorsRef.current = PALETTES[songId] || PALETTES['drivers-license'];
  }, [songId]);

  // Track Mouse Movement over the container
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      targetMouseRef.current = {
        x: e.clientX / window.innerWidth,
        y: 1.0 - e.clientY / window.innerHeight, // Flip Y for WebGL
      };
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    // Try standard WebGL or experimental
    const gl = canvas.getContext('webgl', { antialias: true, alpha: false }) || 
               (canvas.getContext('experimental-webgl') as WebGLRenderingContext | null);

    if (!gl) {
      console.warn("WebGL not supported by client device, reverting to premium fallback.");
      setWebglSupported(false);
      return;
    }

    // Helper: Create and compile shader
    function createShader(gl: WebGLRenderingContext, type: number, source: string): WebGLShader | null {
      const shader = gl.createShader(type);
      if (!shader) return null;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        console.error("Shader compilation error:", gl.getShaderInfoLog(shader));
        gl.deleteShader(shader);
        return null;
      }
      return shader;
    }

    // Compile & Link shaders
    const vs = createShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER_SRC);
    const fs = createShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER_SRC);
    if (!vs || !fs) return;

    const program = gl.createProgram();
    if (!program) return;
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);

    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      console.error("Program linking failed:", gl.getProgramInfoLog(program));
      return;
    }

    gl.useProgram(program);

    // Simple quad covering full viewport
    const vertices = new Float32Array([
      -1.0, -1.0,
       1.0, -1.0,
      -1.0,  1.0,
      -1.0,  1.0,
       1.0, -1.0,
       1.0,  1.0,
    ]);

    const vertexBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, vertexBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.STATIC_DRAW);

    const positionLoc = gl.getAttribLocation(program, 'position');
    gl.enableVertexAttribArray(positionLoc);
    gl.vertexAttribPointer(positionLoc, 2, gl.FLOAT, false, 0, 0);

    // Uniform locations
    const uTimeLoc = gl.getUniformLocation(program, 'u_time');
    const uResolutionLoc = gl.getUniformLocation(program, 'u_resolution');
    const uMouseLoc = gl.getUniformLocation(program, 'u_mouse');
    const uColor1Loc = gl.getUniformLocation(program, 'u_color1');
    const uColor2Loc = gl.getUniformLocation(program, 'u_color2');
    const uColor3Loc = gl.getUniformLocation(program, 'u_color3');
    const uColor4Loc = gl.getUniformLocation(program, 'u_color4');

    let animationFrameId: number;
    let startTime = performance.now();

    // Responsive Canvas Resizing using ResizeObserver
    const resizeCanvas = () => {
      const width = containerRef.current?.clientWidth || window.innerWidth;
      const height = containerRef.current?.clientHeight || window.innerHeight;
      
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
        gl.viewport(0, 0, width, height);
      }
    };

    const resizeObserver = new ResizeObserver(() => {
      resizeCanvas();
    });

    if (containerRef.current) {
      resizeObserver.observe(containerRef.current);
    }
    resizeCanvas();

    // Render loop
    const render = () => {
      const time = (performance.now() - startTime) / 1000.0;

      // Smooth color transitions (lerping towards targets across frames)
      const cur = currentColorsRef.current;
      const tar = targetColorsRef.current;
      const lerpSpeed = 0.015; // Slow, luxurious color blend

      for (let i = 0; i < 3; i++) {
        cur.c1[i] += (tar.c1[i] - cur.c1[i]) * lerpSpeed;
        cur.c2[i] += (tar.c2[i] - cur.c2[i]) * lerpSpeed;
        cur.c3[i] += (tar.c3[i] - cur.c3[i]) * lerpSpeed;
        cur.c4[i] += (tar.c4[i] - cur.c4[i]) * lerpSpeed;
      }

      // Smooth mouse coordinates lerp
      currentMouseRef.current.x += (targetMouseRef.current.x - currentMouseRef.current.x) * 0.05;
      currentMouseRef.current.y += (targetMouseRef.current.y - currentMouseRef.current.y) * 0.05;

      // Draw
      gl.clearColor(0, 0, 0, 1);
      gl.clear(gl.COLOR_BUFFER_BIT);

      gl.uniform1f(uTimeLoc, time);
      gl.uniform2f(uResolutionLoc, canvas.width, canvas.height);
      gl.uniform2f(uMouseLoc, currentMouseRef.current.x, currentMouseRef.current.y);

      // Pass color vectors
      gl.uniform3fv(uColor1Loc, cur.c1);
      gl.uniform3fv(uColor2Loc, cur.c2);
      gl.uniform3fv(uColor3Loc, cur.c3);
      gl.uniform3fv(uColor4Loc, cur.c4);

      gl.drawArrays(gl.TRIANGLES, 0, 6);

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    // Cleanup
    return () => {
      cancelAnimationFrame(animationFrameId);
      resizeObserver.disconnect();
      gl.deleteBuffer(vertexBuffer);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, []);

  if (!webglSupported) {
    // Beautiful fallback gradient if client is running a sandbox with WebGL disabled
    return (
      <div className="absolute inset-0 -z-10 bg-slate-950 overflow-hidden">
        <div className="absolute -inset-[50px] opacity-40 filter blur-[100px] animate-[spin-very-slow_25s_infinite_linear]">
          <div className="absolute top-[10%] left-[10%] w-[60%] h-[60%] bg-pink-500 rounded-full mix-blend-screen" />
          <div className="absolute bottom-[15%] right-[10%] w-[55%] h-[55%] bg-blue-500 rounded-full mix-blend-screen" />
          <div className="absolute top-[40%] right-[25%] w-[40%] h-[40%] bg-purple-500 rounded-full mix-blend-screen" />
        </div>
      </div>
    );
  }

  return (
    <div 
      ref={containerRef} 
      className="absolute inset-0 w-full h-full -z-10 bg-slate-950 overflow-hidden select-none pointer-events-none"
    >
      <canvas 
        ref={canvasRef} 
        className="absolute inset-0 w-full h-full block"
      />
    </div>
  );
}
