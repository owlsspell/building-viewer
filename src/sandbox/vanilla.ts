import * as THREE from "three";

/**
 * Initialize a basic Three.js vanilla scene inside a container element.
 *
 * Concepts demonstrated:
 * - THREE.Scene: The container holding all 3D objects, lights, and cameras.
 * - THREE.PerspectiveCamera: Simulates human eye perspective (FOV, aspect ratio, near, far).
 * - THREE.WebGLRenderer: Renders the 3D scene onto a HTML <canvas> element using WebGL.
 * - THREE.Mesh (BoxGeometry + MeshBasicMaterial): A 3D object combining shape and surface appearance.
 * - requestAnimationFrame: Animation loop updating object rotation and re-rendering each frame.
 */
export function initVanillaScene(container: HTMLDivElement): () => void {
  // 1. Create the scene
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x111111);

  // 2. Create the camera
  const width = container.clientWidth || window.innerWidth;
  const height = container.clientHeight || window.innerHeight;
  const camera = new THREE.PerspectiveCamera(75, width / height, 0.1, 1000);
  camera.position.z = 5;

  // 3. Create the WebGL renderer
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setSize(width, height);
  container.appendChild(renderer.domElement);

  // 4. Create a mesh (Box Geometry + Basic Material)
  const geometry = new THREE.BoxGeometry(1.5, 1.5, 1.5);
  const material = new THREE.MeshBasicMaterial({
    color: 0x22c55e,
    wireframe: true,
  });
  const cube = new THREE.Mesh(geometry, material);
  scene.add(cube);

  // 5. Animation loop (requestAnimationFrame)
  let animationFrameId: number;
  const animate = () => {
    animationFrameId = requestAnimationFrame(animate);

    // Rotate the cube every frame
    cube.rotation.x += 0.01;
    cube.rotation.y += 0.01;

    renderer.render(scene, camera);
  };
  animate();

  // 6. Handle window / container resize
  const handleResize = () => {
    if (!container) return;
    const w = container.clientWidth || window.innerWidth;
    const h = container.clientHeight || window.innerHeight;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  };
  window.addEventListener("resize", handleResize);

  // Return cleanup function to prevent memory leaks
  return () => {
    cancelAnimationFrame(animationFrameId);
    window.removeEventListener("resize", handleResize);
    renderer.dispose();
    geometry.dispose();
    if (Array.isArray(material)) {
      material.forEach((m) => m.dispose());
    } else {
      material.dispose();
    }
    if (container.contains(renderer.domElement)) {
      container.removeChild(renderer.domElement);
    }
  };
}
