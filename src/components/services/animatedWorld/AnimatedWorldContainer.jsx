import { OrbitControls, PerspectiveCamera, Stage } from "@react-three/drei"
import { Canvas } from "@react-three/fiber"
import { Suspense } from "react"
import { AnimatedWorldModel } from "./AnimatedWorldModel.jsx"

const AnimatedWorldContainer = () => {
  return (
    <Canvas
      dpr={[1, 1.5]}
      performance={{ min: 0.5 }}
      gl={{ antialias: false, powerPreference: "high-performance" }}
    >
        <Suspense fallback={"loading..."}>
            <Stage shadows={false} intensity={0.5} environment={null}>
                <AnimatedWorldModel />
            </Stage>
            
            {/* Controls */}
            <OrbitControls 
              enableZoom={false}
              autoRotate
              autoRotateSpeed={2}
              enableDamping={false}
            />
            <PerspectiveCamera position={[-1,0,1.8]} zoom={0.8} makeDefault/>
        </Suspense>
    </Canvas>
  )
}

export default AnimatedWorldContainer