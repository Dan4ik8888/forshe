import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { BufferGeometry, Float32BufferAttribute, Points, PointsMaterial, ShaderMaterial, AdditiveBlending, Color, Vector3, MathUtils } from 'three';

// Heart-shaped particle system
function HeartParticles({ count = 2000, phase }) {
  const geometryRef = useRef(null);
  const materialRef = useRef(null);
  const positionsRef = useRef(null);
  const sizesRef = useRef(null);
  const colorsRef = useRef(null);
  const velocitiesRef = useRef(null);
  const phasesRef = useRef(null);

  useMemo(() => {
    const positions = new Float32Array(count * 3);
    const sizes = new Float32Array(count);
    const colors = new Float32Array(count * 3);
    const velocities = new Float32Array(count * 3);
    const phases = new Float32Array(count);

    const palette = [
      new Color('#FC89AC'), // pink
      new Color('#FFEDA8'), // cream
      new Color('#9FE2BF'), // mint
      new Color('#F07095'), // pink dark
      new Color('#F5E090'), // cream dark
      new Color('#8AD4AA'), // mint dark
    ];

    for (let i = 0; i < count; i++) {
      // Heart parametric equation
      const t = Math.random() * Math.PI * 2;
      const r = Math.random() * 0.5 + 0.5;

      // Heart shape: x = 16*sin^3(t), y = 13*cos(t) - 5*cos(2t) - 2*cos(3t) - cos(4t)
      const x = 16 * Math.pow(Math.sin(t), 3) * r * 0.5;
      const y = (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) * r * 0.5;
      const z = (Math.random() - 0.5) * 10;

      positions[i * 3] = x;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = z;

      sizes[i] = Math.random() * 0.5 + 0.3;

      const color = palette[Math.floor(Math.random() * palette.length)];
      colors[i * 3] = color.r;
      colors[i * 3 + 1] = color.g;
      colors[i * 3 + 2] = color.b;

      velocities[i * 3] = (Math.random() - 0.5) * 0.02;
      velocities[i * 3 + 1] = (Math.random() - 0.5) * 0.02;
      velocities[i * 3 + 2] = (Math.random() - 0.5) * 0.02;

      phases[i] = Math.random() * Math.PI * 2;
    }

    positionsRef.current = positions;
    sizesRef.current = sizes;
    colorsRef.current = colors;
    velocitiesRef.current = velocities;
    phasesRef.current = phases;

    const geometry = new BufferGeometry();
    geometry.setAttribute('position', new Float32BufferAttribute(positions, 3));
    geometry.setAttribute('size', new Float32BufferAttribute(sizes, 1));
    geometry.setAttribute('color', new Float32BufferAttribute(colors, 3));
    geometry.setAttribute('aPhase', new Float32BufferAttribute(phases, 1));
    geometryRef.current = geometry;

    const material = new ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uPhase: { value: 0 },
        uPixelRatio: { value: Math.min(window.devicePixelRatio, 2) },
      },
      vertexShader: `
        attribute float size;
        attribute vec3 color;
        attribute float aPhase;
        varying vec3 vColor;
        varying float vSize;
        varying float vAlpha;
        uniform float uTime;
        uniform float uPhase;
        uniform float uPixelRatio;

        void main() {
          vColor = color;
          vSize = size;

          // Phase-based animations
          float phase = uPhase;
          float t = uTime + aPhase;

          // Breathing animation
          float breathe = sin(t * 0.5) * 0.3 + 1.0;

          // Swirl motion
          vec3 pos = position;
          float swirl = sin(t * 0.3 + position.y * 0.5) * 0.5;
          pos.x += swirl * cos(t * 0.2);
          pos.z += swirl * sin(t * 0.2);

          // Phase transitions
          if (phase < 1.0) {
            // Intro: particles form heart from center
            float progress = smoothstep(0.0, 1.0, phase);
            pos *= progress;
            vAlpha = progress * 0.8 + 0.2;
          } else if (phase < 2.0) {
            // Main: floating heart
            float p = (phase - 1.0);
            pos.y += sin(t * 0.7) * 0.5;
            pos.x += cos(t * 0.5) * 0.3;
            vAlpha = 0.8 + sin(t) * 0.2;
          } else {
            // Finale: explode outward
            float p = (phase - 2.0);
            vec3 dir = normalize(position);
            pos += dir * p * 15.0;
            vAlpha = max(0.0, 1.0 - p * 2.0);
          }

          vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
          gl_PointSize = vSize * (300.0 / -mvPosition.z) * uPixelRatio * breathe;
          gl_Position = projectionMatrix * mvPosition;
        }
      `,
      fragmentShader: `
        varying vec3 vColor;
        varying float vSize;
        varying float vAlpha;
        uniform float uPixelRatio;

        void main() {
          float dist = length(gl_PointCoord - 0.5);
          float alpha = 1.0 - smoothstep(0.0, 0.5, dist);

          // Heart-shaped particles
          float heart = 1.0 - length(gl_PointCoord - 0.5) * 2.0;
          heart = max(0.0, heart);

          vec3 color = vColor;
          float finalAlpha = alpha * vAlpha * heart;

          gl_FragColor = vec4(color, finalAlpha);
        }
      `,
      transparent: true,
      blending: AdditiveBlending,
      depthWrite: false,
      vertexColors: true,
    });
    materialRef.current = material;

    return { geometry, material };
  }, [count]);

  // Animation loop
  useFrame((state, delta) => {
    if (materialRef.current) {
      materialRef.current.uniforms.uTime.value = state.clock.getElapsedTime();

      // Phase: 0=intro, 1=main, 2=finale
      const phaseMap = { intro: 0, main: 1, finale: 2 };
      const targetPhase = phaseMap[phase] || 0;
      materialRef.current.uniforms.uPhase.value += (targetPhase - materialRef.current.uniforms.uPhase.value) * 0.02;
    }
  });

  return (
    <Points
      geometry={geometryRef.current}
      material={materialRef.current}
      scale={5}
    />
  );
}

// Floating geometric shapes
function FloatingShapes({ phase }) {
  const shapesRef = useRef([]);
  const groupRef = useRef(null);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    const phaseMap = { intro: 0, main: 1, finale: 2 };
    const currentPhase = phaseMap[phase] || 0;

    shapesRef.current.forEach((shape, i) => {
      const { mesh, basePos, speed, axis, amplitude, rotationSpeed } = shape;

      if (currentPhase === 0) {
        // Intro: fade in and settle
        const progress = Math.min(t * 0.3, 1);
        mesh.scale.setScalar(progress);
        mesh.position.lerp(basePos, progress * 0.1);
      } else if (currentPhase === 1) {
        // Main: float and rotate
        mesh.position.x = basePos.x + Math.sin(t * speed + i) * amplitude;
        mesh.position.y = basePos.y + Math.cos(t * speed * 0.7 + i) * amplitude;
        mesh.position.z = basePos.z + Math.sin(t * speed * 0.5 + i) * amplitude;

        mesh.rotation.x += rotationSpeed.x * delta;
        mesh.rotation.y += rotationSpeed.y * delta;
        mesh.rotation.z += rotationSpeed.z * delta;
      } else {
        // Finale: fly outward
        const p = (t * 0.5) % 10;
        const dir = new Vector3().subVectors(mesh.position, new Vector3(0, 0, 0)).normalize();
        mesh.position.addScaledVector(dir, 0.5);
        mesh.scale.multiplyScalar(0.98);
        mesh.rotation.x += rotationSpeed.x * 2 * delta;
        mesh.rotation.y += rotationSpeed.y * 2 * delta;
      }
    });
  }, []);

  return (
    <group ref={groupRef}>
      {/* Shapes will be added via useMemo in parent */}
    </group>
  );
}

// Magical sparkle trails
function SparkleTrails({ count = 500, phase }) {
  const geometryRef = useRef(null);
  const materialRef = useRef(null);

  useMemo(() => {
    const positions = new Float32Array(count * 3);
    const sizes = new Float32Array(count);
    const alphas = new Float32Array(count);
    const colors = new Float32Array(count * 3);
    const lifetimes = new Float32Array(count);
    const delays = new Float32Array(count);

    const palette = [
      new Color('#FC89AC'),
      new Color('#FFEDA8'),
      new Color('#9FE2BF'),
      new Color('#FFFFFF'),
    ];

    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const radius = Math.random() * 20 + 5;
      const height = (Math.random() - 0.5) * 30;

      positions[i * 3] = Math.cos(angle) * radius;
      positions[i * 3 + 1] = height;
      positions[i * 3 + 2] = Math.sin(angle) * radius;

      sizes[i] = Math.random() * 2 + 1;
      alphas[i] = Math.random() * 0.5 + 0.3;

      const color = palette[Math.floor(Math.random() * palette.length)];
      colors[i * 3] = color.r;
      colors[i * 3 + 1] = color.g;
      colors[i * 3 + 2] = color.b;

      lifetimes[i] = Math.random() * 3 + 2;
      delays[i] = Math.random() * 5;
    }

    const geometry = new BufferGeometry();
    geometry.setAttribute('position', new Float32BufferAttribute(positions, 3));
    geometry.setAttribute('size', new Float32BufferAttribute(sizes, 1));
    geometry.setAttribute('alpha', new Float32BufferAttribute(alphas, 1));
    geometry.setAttribute('color', new Float32BufferAttribute(colors, 3));
    geometry.setAttribute('lifetime', new Float32BufferAttribute(lifetimes, 1));
    geometry.setAttribute('delay', new Float32BufferAttribute(delays, 1));
    geometryRef.current = geometry;

    const material = new ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uPhase: { value: 0 },
        uPixelRatio: { value: Math.min(window.devicePixelRatio, 2) },
      },
      vertexShader: `
        attribute float size;
        attribute float alpha;
        attribute vec3 color;
        attribute float lifetime;
        attribute float delay;
        varying vec3 vColor;
        varying float vAlpha;
        uniform float uTime;
        uniform float uPhase;
        uniform float uPixelRatio;

        void main() {
          vColor = color;
          float t = uTime + delay;
          float life = lifetime;

          // Sparkle animation
          float cycle = mod(t, life) / life;
          float sparkle = sin(cycle * 6.28) * 0.5 + 0.5;

          vec3 pos = position;
          pos.y += cycle * 30.0 - 15.0; // Rise up

          // Phase effects
          if (uPhase < 1.0) {
            vAlpha = alpha * sparkle * uPhase;
          } else if (uPhase < 2.0) {
            vAlpha = alpha * sparkle;
          } else {
            vAlpha = alpha * sparkle * max(0.0, 3.0 - uPhase);
          }

          vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
          gl_PointSize = size * (300.0 / -mvPosition.z) * uPixelRatio * (0.5 + sparkle * 0.5);
          gl_Position = projectionMatrix * mvPosition;
        }
      `,
      fragmentShader: `
        varying vec3 vColor;
        varying float vAlpha;

        void main() {
          float dist = length(gl_PointCoord - 0.5);
          float alpha = 1.0 - smoothstep(0.0, 0.5, dist);

          // Star shape
          vec2 uv = gl_PointCoord - 0.5;
          float star = max(abs(uv.x), abs(uv.y)) + min(abs(uv.x), abs(uv.y)) * 0.5;
          alpha = 1.0 - smoothstep(0.0, 0.5, star);

          gl_FragColor = vec4(vColor, alpha * vAlpha);
        }
      `,
      transparent: true,
      blending: AdditiveBlending,
      depthWrite: false,
      vertexColors: true,
    });
    materialRef.current = material;

    return { geometry, material };
  }, [count]);

  useFrame((state) => {
    if (materialRef.current) {
      materialRef.current.uniforms.uTime.value = state.clock.getElapsedTime();
      const phaseMap = { intro: 0, main: 1, finale: 2 };
      materialRef.current.uniforms.uPhase.value = phaseMap[phase] || 0;
    }
  });

  return (
    <Points
      geometry={geometryRef.current}
      material={materialRef.current}
    />
  );
}

// Main celebration scene composition
export default function CelebrationScene({ phase }) {
  const shapeData = useMemo(() => {
    const shapes = [];
    const geometries = [
      { type: 'tetrahedron', detail: 0 },
      { type: 'octahedron', detail: 0 },
      { type: 'icosahedron', detail: 0 },
      { type: 'torus', args: [1, 0.3, 8, 16] },
    ];

    const colors = ['#FC89AC', '#FFEDA8', '#9FE2BF', '#F07095', '#8AD4AA'];

    for (let i = 0; i < 12; i++) {
      const geo = geometries[Math.floor(Math.random() * geometries.length)];
      const color = colors[Math.floor(Math.random() * colors.length)];
      const size = Math.random() * 2 + 1;

      shapes.push({
        geometry: geo,
        color,
        size,
        basePos: new Vector3(
          (Math.random() - 0.5) * 30,
          (Math.random() - 0.5) * 30,
          (Math.random() - 0.5) * 30
        ),
        speed: Math.random() * 0.5 + 0.2,
        amplitude: Math.random() * 3 + 1,
        rotationSpeed: {
          x: (Math.random() - 0.5) * 0.02,
          y: (Math.random() - 0.5) * 0.02,
          z: (Math.random() - 0.5) * 0.02,
        },
      });
    }
    return shapes;
  }, []);

  return (
    <>
      {/* Heart particle system - the centerpiece */}
      <HeartParticles count={3000} phase={phase} />

      {/* Sparkle trails */}
      <SparkleTrails count={800} phase={phase} />

      {/* Floating geometric shapes */}
      {shapeData.map((shape, i) => (
        <FloatingShape
          key={i}
          {...shape}
          phase={phase}
        />
      ))}

      {/* Central pulsing heart */}
      <PulsingHeart phase={phase} />

      {/* Orbiting particles */}
      <OrbitingParticles count={200} phase={phase} />
    </>
  );
}

// Individual floating shape
function FloatingShape({ geometry, color, size, basePos, speed, amplitude, rotationSpeed, phase }) {
  const meshRef = useRef();
  const positionRef = useRef(basePos.clone());

  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime();
    const phaseMap = { intro: 0, main: 1, finale: 2 };
    const currentPhase = phaseMap[phase] || 0;

    if (!meshRef.current) return;

    if (currentPhase === 0) {
      const progress = Math.min(t * 0.3, 1);
      meshRef.current.scale.setScalar(progress * size);
      positionRef.current.lerp(basePos, progress * 0.1);
    } else if (currentPhase === 1) {
      positionRef.current.x = basePos.x + Math.sin(t * speed) * amplitude;
      positionRef.current.y = basePos.y + Math.cos(t * speed * 0.7) * amplitude;
      positionRef.current.z = basePos.z + Math.sin(t * speed * 0.5) * amplitude;

      meshRef.current.rotation.x += rotationSpeed.x;
      meshRef.current.rotation.y += rotationSpeed.y;
      meshRef.current.rotation.z += rotationSpeed.z;
    } else {
      const dir = positionRef.current.clone().normalize();
      positionRef.current.addScaledVector(dir, 0.3);
      meshRef.current.scale.multiplyScalar(0.99);
    }

    meshRef.current.position.copy(positionRef.current);
  });

  const GeoComponent = geometry.type === 'torus' ? 'torusGeometry' : `${geometry.type}Geometry`;

  return (
    <mesh ref={meshRef} position={basePos}>
      {geometry.type === 'torus' ? (
        <torusGeometry args={geometry.args} />
      ) : (
        <mesh>
          <tetrahedronGeometry args={[size]} />
        </mesh>
      )}
      <meshPhysicalMaterial
        color={color}
        metalness={0.1}
        roughness={0.3}
        transparent
        opacity={0.8}
        transmission={0.3}
        thickness={0.5}
        clearcoat={1}
        clearcoatRoughness={0.1}
      />
    </mesh>
  );
}

// Central pulsing heart
function PulsingHeart({ phase }) {
  const meshRef = useRef();
  const scaleRef = useRef(1);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    const phaseMap = { intro: 0, main: 1, finale: 2 };
    const currentPhase = phaseMap[phase] || 0;

    if (!meshRef.current) return;

    if (currentPhase === 0) {
      scaleRef.current = Math.min(t * 0.5, 1);
    } else if (currentPhase === 1) {
      scaleRef.current = 1 + Math.sin(t * 1.2) * 0.15 + Math.sin(t * 2.1) * 0.05;
    } else {
      scaleRef.current = Math.max(0, 1 - (t * 0.1) % 1);
    }

    meshRef.current.scale.setScalar(scaleRef.current * 3);
    meshRef.current.rotation.y = t * 0.2;
    meshRef.current.rotation.x = Math.sin(t * 0.5) * 0.2;
  });

  return (
    <mesh ref={meshRef} scale={3}>
      <tetrahedronGeometry args={[1, 1]} />
      <meshPhysicalMaterial
        color="#FC89AC"
        metalness={0.0}
        roughness={0.2}
        transparent
        opacity={0.9}
        transmission={0.5}
        thickness={0.8}
        clearcoat={1}
        clearcoatRoughness={0.0}
        emissive="#FC89AC"
        emissiveIntensity={0.3}
      />
    </mesh>
  );
}

// Orbiting particles around center
function OrbitingParticles({ count, phase }) {
  const geometryRef = useRef(null);
  const materialRef = useRef(null);
  const orbitsRef = useRef([]);

  useMemo(() => {
    const positions = new Float32Array(count * 3);
    const sizes = new Float32Array(count);
    const colors = new Float32Array(count * 3);
    const orbitData = [];

    const palette = [
      new Color('#FC89AC'),
      new Color('#FFEDA8'),
      new Color('#9FE2BF'),
    ];

    for (let i = 0; i < count; i++) {
      const radius = Math.random() * 15 + 5;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);

      positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
      positions[i * 3 + 2] = radius * Math.cos(phi);

      sizes[i] = Math.random() * 0.4 + 0.2;

      const color = palette[Math.floor(Math.random() * palette.length)];
      colors[i * 3] = color.r;
      colors[i * 3 + 1] = color.g;
      colors[i * 3 + 2] = color.b;

      orbitData.push({
        radius,
        theta,
        phi,
        speed: (Math.random() - 0.5) * 0.5 + 0.2,
        tilt: (Math.random() - 0.5) * 0.5,
      });
    }
    orbitsRef.current = orbitData;

    const geometry = new BufferGeometry();
    geometry.setAttribute('position', new Float32BufferAttribute(positions, 3));
    geometry.setAttribute('size', new Float32BufferAttribute(sizes, 1));
    geometry.setAttribute('color', new Float32BufferAttribute(colors, 3));
    geometryRef.current = geometry;

    const material = new PointsMaterial({
      size: 1,
      vertexColors: true,
      transparent: true,
      opacity: 0.8,
      blending: AdditiveBlending,
      depthWrite: false,
      sizeAttenuation: true,
    });
    materialRef.current = material;

    return { geometry, material };
  }, [count]);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    const positions = geometryRef.current.attributes.position.array;

    orbitsRef.current.forEach((orbit, i) => {
      orbit.theta += orbit.speed * 0.01;
      orbit.phi += orbit.tilt * 0.005;

      positions[i * 3] = orbit.radius * Math.sin(orbit.phi) * Math.cos(theta);
      positions[i * 3 + 1] = orbit.radius * Math.sin(orbit.phi) * Math.sin(theta);
      positions[i * 3 + 2] = orbit.radius * Math.cos(orbit.phi);
    });

    geometryRef.current.attributes.position.needsUpdate = true;
  });

  return (
    <Points
      geometry={geometryRef.current}
      material={materialRef.current}
    />
  );
}