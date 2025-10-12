import { OrbitControls, PerspectiveCamera, Stage } from "@react-three/drei"
import { Canvas } from "@react-three/fiber"
import { Suspense } from "react"
import { HollowKnightModel } from "./HollowKnightModel"

const HollowKnightContainer = () => {
  return (
    <Canvas>
        <Suspense fallback={"loading..."}>
            <Stage environment={"night"} intensity={0.2}>
                <HollowKnightModel />
            </Stage>
            
            {/* Controls */}
            <OrbitControls 
              enableZoom={false}
              autoRotate
              autoRotateSpeed={2}
            />
            <PerspectiveCamera position={[-1,0,1.8]} zoom={0.8} makeDefault/>
        </Suspense>
    </Canvas>
  )
}

export default HollowKnightContainer