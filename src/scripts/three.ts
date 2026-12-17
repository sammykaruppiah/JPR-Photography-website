// Only the parts of Three.js this site uses (keeps the lazy-loaded bundle small).
export {
  WebGLRenderer, Scene, PerspectiveCamera, OrthographicCamera, Color, FogExp2, Vector2, Vector3, Object3D,
  ShaderMaterial, MeshLambertMaterial, MeshBasicMaterial, LineBasicMaterial, PointsMaterial,
  Mesh, InstancedMesh, Points, LineLoop, Group,
  PlaneGeometry, CircleGeometry, BoxGeometry, CylinderGeometry, ConeGeometry, SphereGeometry, BufferGeometry, Float32BufferAttribute,
  HemisphereLight, DirectionalLight, PointLight, CanvasTexture, NoBlending, AdditiveBlending,
} from 'three';
export type { ColorRepresentation, Material } from 'three';
