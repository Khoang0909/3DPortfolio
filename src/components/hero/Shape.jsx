import { MeshDistortMaterial, Sphere } from "@react-three/drei";

const Shape = () => {
  return (
    <> 
        <Sphere args={[1, 50, 100]} scale={2.4}>
            <MeshDistortMaterial
                color="orange"
                attach="material"
                distort={0.5}
                speed={2}
            />
        </Sphere>
        <ambientLight intensity={2} />
        <directionalLight color="orange" position={[1, 2, 3]} />
        {/* <OrbitControls enableZoom={false} /> */}
    </>
  );
};

export default Shape;
