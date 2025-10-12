import { OrbitControls, PerspectiveCamera, Stage } from "@react-three/drei"
import { Canvas } from "@react-three/fiber"
import { Suspense } from "react"
import { ComputerModel } from "./ComputerModel.jsx"

const ComputerModelContainer = () => {
  return (
    <Canvas>
        <Suspense fallback={"loading..."}>
            <Stage environment={"night"} intensity={0.2}>
                <ComputerModel />
            </Stage>
            
            {/* Controls */}
            <OrbitControls 
              enableZoom={false}
              autoRotate
              autoRotateSpeed={2}
            />
            <PerspectiveCamera position={[-1,0,1.8]} zoom={0.7} makeDefault/>
        </Suspense>
    </Canvas>
  )
}

export default ComputerModelContainer