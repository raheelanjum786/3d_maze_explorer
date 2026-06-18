import React, { useState, useEffect, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, PerspectiveCamera } from "@react-three/drei";

const maze = [
  [1, 1, 1, 1, 1, 1, 1],
  [1, 0, 0, 0, 1, 0, 1],
  [1, 0, 0, 0, 1, 0, 1],
  [1, 0, 1, 0, 0, 0, 1],
  [1, 1, 1, 1, 1, 0, 0],
];

const Player = ({ position, onWin }) => {
  const ref = useRef();
  useFrame(() => {
    if (window.keyStates["w"]) position.z -= 0.1;
    if (window.keyStates["s"]) position.z += 0.1;
    if (window.keyStates["a"]) position.x += 0.1;
    if (window.keyStates["d"]) position.x -= 0.1;

    const mazeX = Math.floor(position.x + maze[0].length / 2);
    const mazeZ = Math.floor(position.z + maze.length / 2);
    if (maze[mazeZ] && maze[mazeZ][mazeX] === 1) {
      if (window.keyStates["w"]) position.z -= 0.1;
      if (window.keyStates["s"]) position.z += 0.1;
      if (window.keyStates["a"]) position.x += 0.1;
      if (window.keyStates["d"]) position.x -= 0.1;
    }

    ref.current.position.set(position.x, 0.5, position.z);

    if (mazeZ === maze.length - 2 && mazeX === maze[0].length - 2) {
      onWin();
    }
  });
  return (
    <mesh ref={ref}>
      <sphereGeometry args={[0.3, 32, 32]} />
      <meshStandardMaterial color="blue" />
    </mesh>
  );
};

const Wall = ({ position }) => (
  <mesh position={position}>
    <boxGeometry args={[1, 1, 1]} />
    <meshStandardMaterial color="gray" />
  </mesh>
);

const Exit = ({ position }) => (
  <mesh position={position}>
    <boxGeometry args={[1, 0.1, 1]} />
    <meshStandardMaterial color="green" />
  </mesh>
);

export default function App() {
  const [playerPosition, setPlayerPosition] = useState({ x: -2, z: -2 });
  const [won, setWon] = useState(false);

  useEffect(() => {
    window.keyStates = {};
    window.addEventListener("keydown", (e) => (window.keyStates[e.key] = true));
    window.addEventListener("keyup", (e) => (window.keyStates[e.key] = false));

    return () => {
      window.removeEventListener("keydown", () => {});
      window.removeEventListener("keyup", () => {});
    };
  }, []);

  return (
    <>
      {won && (
        <div
          style={{
            position: "absolute",
            top: "40%",
            left: "40%",
            color: "white",
            fontSize: "2rem",
          }}
        >
          🎉 You Found the Exit! 🎉
        </div>
      )}

      <Canvas style={{ height: "100vh", background: "lightgreen" }}>
        <ambientLight intensity={0.5} />
        <PerspectiveCamera
          makeDefault
          position={[0, 10, 10]}
          rotation={[-Math.PI / 4, 0, 0]}
        />
        <OrbitControls enableZoom={false} />

        {maze.map((row, z) =>
          row.map((cell, x) =>
            cell === 1 ? (
              <Wall key={`${x}-${z}`} position={[x - 3, 0.5, z - 2]} />
            ) : null
          )
        )}

        <Exit position={[maze[0].length - 3, 0.05, maze.length - 3]} />

        <Player position={playerPosition} onWin={() => setWon(true)} />
      </Canvas>
    </>
  );
}
