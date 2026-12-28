import React, { Component, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { ContactShadows, Float, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { CraftShape3D, GlazeFinish } from '../types';
import { Box, Rotate3d } from 'lucide-react';

interface CraftStage3DProps {
  shape: CraftShape3D;
  color: string;
  finish: GlazeFinish;
  showPackaging?: boolean;
  engravingText?: string;
  imageUrl?: string;
  customPatternUrl?: string;
  heightClass?: string;
  compact?: boolean;
}

class CanvasErrorBoundary extends Component<
  { children: React.ReactNode; fallbackColor: string },
  { hasError: boolean }
> {
  constructor(props: { children: React.ReactNode; fallbackColor: string }) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="flex h-full w-full flex-col items-center justify-center rounded-2xl bg-[#EFF2D8] p-6 text-center">
          <div
            className="mb-3 h-20 w-20 rounded-full border-4 border-white shadow-sm"
            style={{ backgroundColor: this.props.fallbackColor }}
          />
          <p className="text-sm font-semibold text-[#132A2E]">
            Chế độ xem mẫu thủ công 3D
          </p>
          <p className="mt-1 text-xs text-[#496267]">
            Trình duyệt hiện tại không bật WebGL; màu men và thông số vẫn được lưu đầy đủ.
          </p>
        </div>
      );
    }
    return this.props.children;
  }
}

function useMaterialProps(finish: GlazeFinish) {
  return useMemo(() => {
    if (finish === 'gloss') {
      return { roughness: 0.16, metalness: 0.08, clearcoat: 0.85, clearcoatRoughness: 0.12 };
    }
    if (finish === 'crackle') {
      return { roughness: 0.42, metalness: 0.04, clearcoat: 0.35, clearcoatRoughness: 0.35 };
    }
    return { roughness: 0.82, metalness: 0.02, clearcoat: 0.05, clearcoatRoughness: 0.7 };
  }, [finish]);
}

function useArtisanCeramicTexture(finish: GlazeFinish) {
  return useMemo(() => {
    if (typeof document === 'undefined') return null;
    const size = 256;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    // Neutral white base so Three.js material color tints it accurately
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, size, size);

    // Subtle hand-thrown pottery wheel horizontal rings
    for (let y = 0; y < size; y += 3) {
      const alpha = 0.025 + Math.sin(y * 0.35) * 0.015;
      ctx.fillStyle = `rgba(20, 35, 38, ${alpha})`;
      ctx.fillRect(0, y, size, 1);
    }

    // Natural mineral iron speckles (signature artisan stoneware look)
    const speckCount = finish === 'matte' ? 420 : finish === 'crackle' ? 320 : 180;
    let seed = 42;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    for (let i = 0; i < speckCount; i++) {
      const x = rand() * size;
      const y = rand() * size;
      const r = 0.5 + rand() * 1.3;
      ctx.fillStyle = `rgba(38, 32, 26, ${0.14 + rand() * 0.22})`;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(2, 2);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }, [finish]);
}

function useLoadedTexture(url?: string) {
  const [texture, setTexture] = useState<THREE.Texture | null>(null);
  useEffect(() => {
    if (!url) {
      setTexture(null);
      return;
    }
    let cancelled = false;
    const loader = new THREE.TextureLoader();
    loader.setCrossOrigin('anonymous');
    loader.load(
      url,
      (loaded) => {
        if (cancelled) {
          loaded.dispose();
          return;
        }
        loaded.colorSpace = THREE.SRGBColorSpace;
        loaded.wrapS = THREE.RepeatWrapping;
        loaded.wrapT = THREE.ClampToEdgeWrapping;
        loaded.needsUpdate = true;
        setTexture(loaded);
      },
      undefined,
      () => {
        if (!cancelled) setTexture(null);
      }
    );
    return () => {
      cancelled = true;
    };
  }, [url]);
  return texture;
}

function CeramicVase({
  color,
  finish,
  customPatternUrl,
}: {
  color: string;
  finish: GlazeFinish;
  customPatternUrl?: string;
}) {
  const mat = useMaterialProps(finish);
  const ceramicTex = useArtisanCeramicTexture(finish);
  const customTex = useLoadedTexture(customPatternUrl);

  // Smooth spline-interpolated tall stoneware bottle vase matching product photography
  const geometry = useMemo(() => {
    const controlPts = [
      new THREE.Vector2(0.0, -1.06),
      new THREE.Vector2(0.46, -1.06),
      new THREE.Vector2(0.5, -0.92),
      new THREE.Vector2(0.53, -0.45),
      new THREE.Vector2(0.54, 0.12),
      new THREE.Vector2(0.52, 0.44),
      new THREE.Vector2(0.38, 0.72),
      new THREE.Vector2(0.22, 0.9),
      new THREE.Vector2(0.23, 1.06),
      new THREE.Vector2(0.19, 1.06),
      new THREE.Vector2(0.18, 0.88),
    ];
    const spline = new THREE.SplineCurve(controlPts);
    return new THREE.LatheGeometry(spline.getPoints(72), 64);
  }, []);

  return (
    <group>
      <mesh geometry={geometry} castShadow receiveShadow>
        <meshPhysicalMaterial
          color={customTex ? '#FFFFFF' : color}
          map={customTex ?? ceramicTex ?? undefined}
          {...mat}
        />
      </mesh>
      {/* Natural unglazed clay foot rim */}
      <mesh position={[0, -1.05, 0]} castShadow>
        <cylinderGeometry args={[0.46, 0.44, 0.06, 56]} />
        <meshStandardMaterial color="#C8B097" roughness={0.92} />
      </mesh>
    </group>
  );
}

function CeramicTeapot({
  color,
  finish,
  customPatternUrl,
}: {
  color: string;
  finish: GlazeFinish;
  customPatternUrl?: string;
}) {
  const mat = useMaterialProps(finish);
  const ceramicTex = useArtisanCeramicTexture(finish);
  const customTex = useLoadedTexture(customPatternUrl);
  const bodyGeo = useMemo(() => {
    const controlPts = [
      new THREE.Vector2(0.0, -0.66),
      new THREE.Vector2(0.52, -0.66),
      new THREE.Vector2(0.76, -0.42),
      new THREE.Vector2(0.84, -0.05),
      new THREE.Vector2(0.74, 0.34),
      new THREE.Vector2(0.46, 0.54),
      new THREE.Vector2(0.38, 0.56),
    ];
    const spline = new THREE.SplineCurve(controlPts);
    return new THREE.LatheGeometry(spline.getPoints(56), 64);
  }, []);

  return (
    <group position={[0, -0.05, 0]}>
      <mesh geometry={bodyGeo} castShadow receiveShadow>
        <meshPhysicalMaterial
          color={customTex ? '#FFFFFF' : color}
          map={customTex ?? ceramicTex ?? undefined}
          {...mat}
        />
      </mesh>
      {/* Lid */}
      <mesh position={[0, 0.56, 0]} castShadow>
        <cylinderGeometry args={[0.37, 0.42, 0.09, 48]} />
        <meshPhysicalMaterial color={color} map={ceramicTex ?? undefined} {...mat} />
      </mesh>
      <mesh position={[0, 0.68, 0]} castShadow>
        <sphereGeometry args={[0.1, 28, 28]} />
        <meshStandardMaterial color="#C8B097" roughness={0.75} />
      </mesh>
      {/* Spout */}
      <mesh position={[0.88, 0.12, 0]} rotation={[0, 0, -0.68]} castShadow>
        <cylinderGeometry args={[0.075, 0.15, 0.72, 28]} />
        <meshPhysicalMaterial color={color} map={ceramicTex ?? undefined} {...mat} />
      </mesh>
      {/* Handle */}
      <mesh position={[-0.84, 0.02, 0]} rotation={[0, 0, 0.15]} castShadow>
        <torusGeometry args={[0.36, 0.062, 18, 40, Math.PI * 1.25]} />
        <meshPhysicalMaterial color={color} map={ceramicTex ?? undefined} {...mat} />
      </mesh>
    </group>
  );
}

function WoodenLamp({
  color,
  finish,
  customPatternUrl,
}: {
  color: string;
  finish: GlazeFinish;
  customPatternUrl?: string;
}) {
  const mat = useMaterialProps(finish);
  const customTex = useLoadedTexture(customPatternUrl);
  const baseGeo = useMemo(() => {
    const pts = [
      new THREE.Vector2(0.0, -1.05),
      new THREE.Vector2(0.56, -1.05),
      new THREE.Vector2(0.52, -0.88),
      new THREE.Vector2(0.28, -0.62),
      new THREE.Vector2(0.36, -0.3),
      new THREE.Vector2(0.18, 0.08),
      new THREE.Vector2(0.14, 0.25),
    ];
    const spline = new THREE.SplineCurve(pts);
    return new THREE.LatheGeometry(spline.getPoints(48), 56);
  }, []);

  return (
    <group>
      {/* Turned wooden base */}
      <mesh geometry={baseGeo} castShadow receiveShadow>
        <meshPhysicalMaterial color={color} {...mat} />
      </mesh>
      {/* Linen lampshade (supports custom uploaded pattern/artwork) */}
      <mesh position={[0, 0.62, 0]} castShadow>
        <cylinderGeometry args={[0.48, 0.78, 0.82, 56, 1, true]} />
        <meshStandardMaterial
          color={customTex ? '#FFFFFF' : '#EFF2D8'}
          map={customTex ?? undefined}
          roughness={0.85}
          side={THREE.DoubleSide}
          emissive="#F3E5B5"
          emissiveIntensity={0.22}
        />
      </mesh>
      {/* Warm inner bulb glow */}
      <mesh position={[0, 0.48, 0]}>
        <sphereGeometry args={[0.14, 24, 24]} />
        <meshStandardMaterial color="#FFF5D6" emissive="#F5CF7B" emissiveIntensity={1.2} />
      </mesh>
    </group>
  );
}

function CeramicMug({
  color,
  finish,
  customPatternUrl,
}: {
  color: string;
  finish: GlazeFinish;
  customPatternUrl?: string;
}) {
  const mat = useMaterialProps(finish);
  const ceramicTex = useArtisanCeramicTexture(finish);
  const customTex = useLoadedTexture(customPatternUrl);
  return (
    <group position={[0, -0.08, 0]}>
      <mesh castShadow receiveShadow>
        <cylinderGeometry args={[0.56, 0.5, 1.22, 56]} />
        <meshPhysicalMaterial
          color={customTex ? '#FFFFFF' : color}
          map={customTex ?? ceramicTex ?? undefined}
          {...mat}
        />
      </mesh>
      {/* Inner rim dark coffee/glaze depth */}
      <mesh position={[0, 0.58, 0]}>
        <cylinderGeometry args={[0.48, 0.48, 0.08, 48]} />
        <meshStandardMaterial color="#23373B" roughness={0.4} />
      </mesh>
      {/* Hand-formed clay base */}
      <mesh position={[0, -0.63, 0]}>
        <cylinderGeometry args={[0.5, 0.48, 0.08, 48]} />
        <meshStandardMaterial color="#C8B097" roughness={0.9} />
      </mesh>
      {/* Curved handle */}
      <mesh position={[0.58, 0.02, 0]} rotation={[0, 0, -Math.PI / 2]} castShadow>
        <torusGeometry args={[0.32, 0.068, 16, 36, Math.PI]} />
        <meshPhysicalMaterial color={color} map={ceramicTex ?? undefined} {...mat} />
      </mesh>
    </group>
  );
}

function WatercolorFrame({
  color,
  finish,
  imageUrl,
}: {
  color: string;
  finish: GlazeFinish;
  imageUrl?: string;
}) {
  const mat = useMaterialProps(finish);
  const [texture, setTexture] = useState<THREE.Texture | null>(null);

  useEffect(() => {
    if (!imageUrl) {
      setTexture(null);
      return;
    }
    let cancelled = false;
    const loader = new THREE.TextureLoader();
    loader.setCrossOrigin('anonymous');
    loader.load(
      imageUrl,
      (loaded) => {
        if (cancelled) {
          loaded.dispose();
          return;
        }
        loaded.colorSpace = THREE.SRGBColorSpace;
        loaded.needsUpdate = true;
        setTexture(loaded);
      },
      undefined,
      () => {
        if (!cancelled) setTexture(null);
      }
    );
    return () => {
      cancelled = true;
    };
  }, [imageUrl]);

  return (
    <group rotation={[0, -0.22, 0]}>
      {/* Customizable outer frame — responds live to selected color & surface finish */}
      <mesh castShadow receiveShadow>
        <boxGeometry args={[1.62, 2.02, 0.13]} />
        <meshPhysicalMaterial color={color} {...mat} />
      </mesh>
      {/* Back wooden board */}
      <mesh position={[0, 0, -0.068]}>
        <planeGeometry args={[1.56, 1.96]} />
        <meshStandardMaterial color="#5A4634" roughness={0.85} />
      </mesh>
      {/* Dó paper mat */}
      <mesh position={[0, 0, 0.068]}>
        <planeGeometry args={[1.38, 1.78]} />
        <meshStandardMaterial color="#F6F4EA" roughness={0.92} />
      </mesh>
      {/* Actual product artwork texture (or buyer's uploaded reference photo) */}
      {texture ? (
        <mesh position={[0, 0, 0.075]}>
          <planeGeometry args={[1.18, 1.54]} />
          <meshPhysicalMaterial
            map={texture}
            roughness={finish === 'gloss' ? 0.18 : finish === 'crackle' ? 0.45 : 0.78}
            clearcoat={finish === 'gloss' ? 0.65 : finish === 'crackle' ? 0.25 : 0.02}
          />
        </mesh>
      ) : (
        <>
          <mesh position={[0, 0.16, 0.075]}>
            <planeGeometry args={[1.05, 0.72]} />
            <meshPhysicalMaterial color={color} {...mat} />
          </mesh>
          <mesh position={[-0.18, -0.35, 0.078]}>
            <circleGeometry args={[0.26, 36]} />
            <meshStandardMaterial color="#97A675" roughness={0.8} />
          </mesh>
          <mesh position={[0.24, -0.44, 0.077]}>
            <planeGeometry args={[0.48, 0.34]} />
            <meshStandardMaterial color="#81B0B2" roughness={0.82} />
          </mesh>
        </>
      )}
      {/* Anti-glare / gloss glass overlay */}
      <mesh position={[0, 0, 0.082]}>
        <planeGeometry args={[1.38, 1.78]} />
        <meshPhysicalMaterial
          color="#FFFFFF"
          transparent
          opacity={finish === 'gloss' ? 0.16 : finish === 'crackle' ? 0.1 : 0.04}
          roughness={finish === 'gloss' ? 0.08 : 0.28}
          clearcoat={finish === 'gloss' ? 0.9 : 0.3}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
}

function ThreeLayerPackaging({ visible }: { visible: boolean }) {
  const groupRef = useRef<THREE.Group>(null);
  useFrame((_, delta) => {
    if (!groupRef.current) return;
    const targetScale = visible ? 1 : 0.001;
    groupRef.current.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), delta * 6);
    groupRef.current.visible = groupRef.current.scale.x > 0.03;
  });

  return (
    <group ref={groupRef} scale={0.001} visible={false}>
      {/* Layer 1: Honeycomb paper & straw wrap */}
      <mesh>
        <cylinderGeometry args={[1.05, 1.05, 2.35, 24]} />
        <meshStandardMaterial
          color="#EFF2D8"
          transparent
          opacity={0.32}
          roughness={0.9}
          depthWrite={false}
        />
      </mesh>
      {/* Layer 2: Molded shock-absorbing eco pulp frame */}
      <mesh>
        <boxGeometry args={[2.25, 2.52, 2.25]} />
        <meshStandardMaterial
          color="#D6EAD4"
          transparent
          opacity={0.22}
          roughness={0.85}
          depthWrite={false}
        />
      </mesh>
      {/* Layer 3: Recycled kraft carton wireframe + Insurance Seal */}
      <mesh>
        <boxGeometry args={[2.55, 2.78, 2.55]} />
        <meshStandardMaterial color="#00738C" wireframe transparent opacity={0.45} />
      </mesh>
    </group>
  );
}

function CraftScene({
  shape,
  color,
  finish,
  showPackaging,
  imageUrl,
  customPatternUrl,
}: {
  shape: CraftShape3D;
  color: string;
  finish: GlazeFinish;
  showPackaging: boolean;
  imageUrl?: string;
  customPatternUrl?: string;
}) {
  const turnRef = useRef<THREE.Group>(null);
  useFrame((_, delta) => {
    if (turnRef.current) {
      turnRef.current.rotation.y += delta * 0.28;
    }
  });

  return (
    <>
      <ambientLight intensity={0.85} />
      <directionalLight position={[4, 6, 5]} intensity={1.35} castShadow shadow-mapSize={1024} />
      <directionalLight position={[-4, 3, -4]} intensity={0.55} color="#EFF2D8" />
      <pointLight position={[0, 3, 2]} intensity={0.45} color="#D6EAD4" />

      <Float speed={1.4} rotationIntensity={0.08} floatIntensity={0.18}>
        <group ref={turnRef} position={[0, 0.05, 0]}>
          {shape === 'vase' && (
            <CeramicVase color={color} finish={finish} customPatternUrl={customPatternUrl} />
          )}
          {shape === 'teapot' && (
            <CeramicTeapot color={color} finish={finish} customPatternUrl={customPatternUrl} />
          )}
          {shape === 'lamp' && (
            <WoodenLamp color={color} finish={finish} customPatternUrl={customPatternUrl} />
          )}
          {shape === 'mug' && (
            <CeramicMug color={color} finish={finish} customPatternUrl={customPatternUrl} />
          )}
          {shape === 'frame' && (
            <WatercolorFrame
              color={color}
              finish={finish}
              imageUrl={customPatternUrl ?? imageUrl}
            />
          )}
          <ThreeLayerPackaging visible={showPackaging} />
        </group>
      </Float>

      {/* Artisan wooden display pedestal */}
      <mesh position={[0, -1.18, 0]} receiveShadow>
        <cylinderGeometry args={[1.25, 1.35, 0.14, 48]} />
        <meshStandardMaterial color="#E6E0CE" roughness={0.85} />
      </mesh>

      <ContactShadows position={[0, -1.25, 0]} opacity={0.32} scale={6} blur={2.4} far={3} />
      <OrbitControls
        enablePan={false}
        minDistance={2.8}
        maxDistance={6.2}
        minPolarAngle={Math.PI / 5}
        maxPolarAngle={Math.PI / 1.9}
      />
    </>
  );
}

export const CraftStage3D: React.FC<CraftStage3DProps> = ({
  shape,
  color,
  finish,
  showPackaging = false,
  engravingText,
  imageUrl,
  customPatternUrl,
  heightClass = 'h-[360px] lg:h-[430px]',
  compact = false,
}) => {
  return (
    <div
      className={`relative w-full overflow-hidden rounded-2xl border border-[#81B0B2]/40 bg-gradient-to-b from-[#EFF2D8] via-[#F7F9EC] to-[#D6EAD4]/55 ${heightClass}`}
    >
      <CanvasErrorBoundary fallbackColor={color}>
        <Suspense
          fallback={
            <div className="flex h-full items-center justify-center text-sm font-medium text-[#00738C]">
              Đang dựng xưởng mẫu 3D...
            </div>
          }
        >
          <Canvas shadows camera={{ position: [0, 0.7, 4.1], fov: 38 }} dpr={[1, 2]}>
            <CraftScene
              shape={shape}
              color={color}
              finish={finish}
              showPackaging={showPackaging}
              imageUrl={imageUrl}
              customPatternUrl={customPatternUrl}
            />
          </Canvas>
        </Suspense>
      </CanvasErrorBoundary>

      {/* Minimalist floating HUD hints */}
      <div className="pointer-events-none absolute left-3 top-3 flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-[#00738C] shadow-xs backdrop-blur-xs">
          <Rotate3d className="h-3.5 w-3.5" />
          Kéo xoay 360° trực tiếp
        </span>
        {showPackaging && (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#00738C] px-3 py-1 text-xs font-semibold text-white shadow-xs">
            <Box className="h-3.5 w-3.5" />
            Mô phỏng đóng gói 3 lớp chống vỡ
          </span>
        )}
      </div>

      {!compact && engravingText && engravingText.trim().length > 0 && (
        <div className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full border border-[#81B0B2]/50 bg-white/95 px-4 py-1.5 text-xs font-medium text-[#132A2E] shadow-xs">
          Chữ khắc dự kiến: <span className="font-bold text-[#00738C]">“{engravingText}”</span>
        </div>
      )}
    </div>
  );
};
