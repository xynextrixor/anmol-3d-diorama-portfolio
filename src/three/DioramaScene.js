import * as THREE from 'three';

const ASSET_BASE = '/assets/processed';

const ASSET_MANIFEST = {
  bgLandscape: `${ASSET_BASE}/bg-landscape.webp`,
  midTrees: `${ASSET_BASE}/mid-trees.webp`,
  fgFoliage: `${ASSET_BASE}/fg-foliage.webp`,
  propBird: `${ASSET_BASE}/prop-bird.webp`,
  subjectLeft: `${ASSET_BASE}/subject-left.webp`,
  subjectRight: `${ASSET_BASE}/subject-right.webp`,
  aboutBody: `${ASSET_BASE}/about-body.webp`,
  aboutHeadTop: `${ASSET_BASE}/about-head-top.webp`,
  aboutBrain: `${ASSET_BASE}/about-brain.webp`,
  iconJs: `${ASSET_BASE}/icon-js.webp`,
  iconTs: `${ASSET_BASE}/icon-ts.webp`,
  iconHtml: `${ASSET_BASE}/icon-html.webp`,
  iconCss: `${ASSET_BASE}/icon-css.webp`,
  iconReact: `${ASSET_BASE}/icon-react.webp`,
  iconPython: `${ASSET_BASE}/icon-python.webp`,
  iconNode: `${ASSET_BASE}/icon-node.webp`,
  icon3d: `${ASSET_BASE}/icon-3d.webp`,
  techComputer: `${ASSET_BASE}/tech-computer.webp`,
  propKeyboard: `${ASSET_BASE}/prop-keyboard.webp`,
  propCube: `${ASSET_BASE}/prop-cube.webp`,
  workFrame: `${ASSET_BASE}/work-frame.webp`,
  codeScroll: `${ASSET_BASE}/code-scroll.webp`,
  contactSignal: `${ASSET_BASE}/contact-signal.webp`,
};

const HOTSPOT_LABELS = {
  subjectLeft: {
    code: '01 // ANMOL SINGH',
    title: 'Data Science, AI & WebGL Dev',
    action: 'Click to view About ↓',
    target: '#about',
  },
  subjectRight: {
    code: '02 // SELECTED WORKS',
    title: 'Full Stack, Web3 & Systems',
    action: 'Click to view Works ↓',
    target: '#works',
  },
  propBird: {
    code: '03 // MESSENGER',
    title: '60FPS Spatial Pipeline',
    action: 'Click to emit spark ✦',
    target: null,
  },
  aboutMind: {
    code: 'ABOUT // ANMOL_SINGH.GLB',
    title: 'B.Tech Data Science • AI & Web3',
    action: 'Scroll to open • Click to pulse ✦',
    target: null,
  },
};

const ORBIT_ICON_KEYS = [
  'iconJs',
  'iconTs',
  'iconHtml',
  'iconCss',
  'iconReact',
  'iconPython',
  'iconNode',
  'icon3d',
];

function clamp01(v) {
  return Math.min(Math.max(v, 0), 1);
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function smoothstep(edge0, edge1, x) {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

function createRadialGlowTexture() {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createRadialGradient(size / 2, size / 2, 2, size / 2, size / 2, size / 2);
  grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
  grad.addColorStop(0.22, 'rgba(255, 31, 143, 0.95)');
  grad.addColorStop(0.55, 'rgba(255, 31, 143, 0.3)');
  grad.addColorStop(1, 'rgba(255, 31, 143, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * 3D Multi-Plane Renaissance-Cyber Diorama powered by Three.js.
 * Supports raycast hover inspection, fingertip convergence spark, click bursts,
 * and hyper-parallax depth scaling.
 */
export class DioramaScene {
  constructor(canvas, { onProgress, onReady, onHoverChange } = {}) {
    this.canvas = canvas;
    this.onProgress = onProgress;
    this.onReady = onReady;
    this.onHoverChange = onHoverChange;

    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.pixelRatio = Math.min(window.devicePixelRatio || 1, 2);

    this.smoothedPointer = new THREE.Vector2(0, 0);
    this.rawNdcPointer = new THREE.Vector2(-99, -99);
    this.raycaster = new THREE.Raycaster();

    this.layers = {};
    this.birds = [];
    this.orbitIcons = new Array(ORBIT_ICON_KEYS.length).fill(null);
    this.workFrames = [];
    this.interactiveHeroMeshes = [];
    this.hoveredId = null;
    this.hoveredMesh = null;
    this.hoverBoost = { subjectLeft: 0, subjectRight: 0, propBird: 0, aboutMind: 0 };
    this.aboutPulse = 0;
    this.aboutTabTilt = 0;
    this.depthMultiplier = 1.0;
    this.burstParticles = [];
    this.isLoaded = false;

    this.#initRenderer();
    this.#initScene();
    this.#initParticles();
    this.#initFingertipSpark();
    this.#loadAssets();
  }

  #initRenderer() {
    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance',
    });
    this.renderer.setPixelRatio(this.pixelRatio);
    this.renderer.setSize(this.width, this.height, false);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.setClearColor(0xdde5d4, 1);
  }

  #initScene() {
    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.FogExp2(0xdde5d4, 0.01);

    this.camera = new THREE.PerspectiveCamera(45, this.width / this.height, 0.1, 120);
    this.camera.position.set(0, 0, 8.6);
  }

  #initParticles() {
    const count = 150;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);

    const neon = new THREE.Color('#e6007a');
    const forest = new THREE.Color('#27402c');

    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 22;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 14;
      positions[i * 3 + 2] = Math.random() * 18 - 13;

      const c = Math.random() > 0.42 ? neon : forest;
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }

    this.particleGeometry = new THREE.BufferGeometry();
    this.particleGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    this.particleGeometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    this.particleMaterial = new THREE.PointsMaterial({
      size: 0.068,
      vertexColors: true,
      transparent: true,
      opacity: 0.52,
      depthWrite: false,
      blending: THREE.NormalBlending,
    });

    this.particles = new THREE.Points(this.particleGeometry, this.particleMaterial);
    this.scene.add(this.particles);
  }

  #initFingertipSpark() {
    this.glowTexture = createRadialGlowTexture();
    const spriteMat = new THREE.SpriteMaterial({
      map: this.glowTexture,
      color: 0xffffff,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.fingertipSpark = new THREE.Sprite(spriteMat);
    this.fingertipSpark.position.set(-0.08, 1.18, 0.15);
    this.fingertipSpark.scale.setScalar(0.9);
    this.fingertipSpark.renderOrder = 11;
    this.scene.add(this.fingertipSpark);

    // Secondary halo ring around spark
    const ringGeo = new THREE.RingGeometry(0.14, 0.17, 32);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xff1f8f,
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.sparkRing = new THREE.Mesh(ringGeo, ringMat);
    this.sparkRing.position.copy(this.fingertipSpark.position);
    this.sparkRing.renderOrder = 11;
    this.scene.add(this.sparkRing);
  }

  #loadAssets() {
    const manager = new THREE.LoadingManager();
    manager.onProgress = (_url, loaded, total) => {
      if (this.onProgress) {
        this.onProgress(total > 0 ? loaded / total : 1);
      }
    };
    manager.onLoad = () => {
      this.isLoaded = true;
      if (this.onReady) this.onReady();
    };

    const loader = new THREE.TextureLoader(manager);
    const textures = {};

    Object.entries(ASSET_MANIFEST).forEach(([key, url]) => {
      const tex = loader.load(url, (loadedTex) => {
        loadedTex.colorSpace = THREE.SRGBColorSpace;
        loadedTex.minFilter = THREE.LinearMipmapLinearFilter;
        loadedTex.magFilter = THREE.LinearFilter;
        loadedTex.anisotropy = Math.min(4, this.renderer.capabilities.getMaxAnisotropy());
        this.#buildLayerIfReady(key, loadedTex);
      });
      textures[key] = tex;
    });

    this.textures = textures;
  }

  #createImagePlane(
    texture,
    baseHeight,
    zPos,
    { opacity = 1, renderOrder = 0, id = null, doubleSided = false } = {}
  ) {
    const img = texture.image;
    const aspect = img && img.width && img.height ? img.width / img.height : 1;
    const width = baseHeight * aspect;

    const geometry = new THREE.PlaneGeometry(width, baseHeight);
    const material = new THREE.MeshBasicMaterial({
      map: texture,
      transparent: true,
      opacity,
      depthWrite: false,
      alphaTest: 0.015,
      side: doubleSided ? THREE.DoubleSide : THREE.FrontSide,
    });

    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.z = zPos;
    mesh.renderOrder = renderOrder;
    mesh.userData = { id, baseHeight, aspect, baseZ: zPos };
    this.scene.add(mesh);
    return mesh;
  }

  #buildLayerIfReady(key, tex) {
    switch (key) {
      case 'bgLandscape':
        this.layers.bgLandscape = this.#createImagePlane(tex, 17.5, -12, { renderOrder: 1 });
        break;
      case 'midTrees':
        this.layers.midTrees = this.#createImagePlane(tex, 11.8, -5.8, { renderOrder: 2 });
        break;
      case 'propBird': {
        const birdConfigs = [
          {
            height: 1.4,
            z: -3.4,
            startX: 4.5,
            endX: 3.3,
            y: 3.55,
            dir: 1,
            opacity: 0.96,
            phase: 0,
            speed: 1.0,
            parallax: 0.25,
          },
          {
            height: 1.12,
            z: -4.9,
            startX: -4.85,
            endX: -3.65,
            y: 3.75,
            dir: -1,
            opacity: 0.9,
            phase: 2.1,
            speed: 0.85,
            parallax: 0.19,
          },
          {
            height: 0.88,
            z: -7.4,
            startX: 0.15,
            endX: -0.25,
            y: -0.45,
            dir: 1,
            opacity: 0.84,
            phase: 4.3,
            speed: 0.72,
            parallax: 0.13,
          },
        ];

        birdConfigs.forEach((cfg, idx) => {
          const mesh = this.#createImagePlane(tex, cfg.height, cfg.z, {
            renderOrder: 3,
            id: 'propBird',
            doubleSided: cfg.dir < 0,
          });
          mesh.position.set(cfg.startX, cfg.y, cfg.z);
          mesh.scale.x = cfg.dir;
          this.birds.push({ mesh, cfg, boost: 0, idx });
          this.interactiveHeroMeshes.push(mesh);
        });
        break;
      }
      case 'subjectLeft': {
        const left = this.#createImagePlane(tex, 6.1, -1.2, {
          renderOrder: 4,
          id: 'subjectLeft',
        });
        left.position.set(-3.4, -0.52, -1.2);
        this.layers.subjectLeft = left;
        this.interactiveHeroMeshes.push(left);
        break;
      }
      case 'subjectRight': {
        const right = this.#createImagePlane(tex, 5.85, -1.0, {
          renderOrder: 5,
          id: 'subjectRight',
        });
        right.position.set(3.6, -0.14, -1.0);
        this.layers.subjectRight = right;
        this.interactiveHeroMeshes.push(right);
        break;
      }
      case 'fgFoliage':
        this.layers.fgFoliage = this.#createImagePlane(tex, 5.4, 2.3, { renderOrder: 6 });
        this.layers.fgFoliage.position.set(0, -1.55, 2.3);
        break;
      case 'aboutBody': {
        const body = this.#createImagePlane(tex, 5.2, -14, {
          opacity: 0,
          renderOrder: 7,
          id: 'aboutMind',
        });
        this.layers.aboutBody = body;
        this.interactiveHeroMeshes.push(body);

        const outerGeo = new THREE.RingGeometry(2.1, 2.15, 64);
        const outerMat = new THREE.MeshBasicMaterial({
          color: 0xe6007a,
          transparent: true,
          opacity: 0,
          side: THREE.DoubleSide,
          blending: THREE.NormalBlending,
          depthWrite: false,
        });
        this.aboutHaloOuter = new THREE.Mesh(outerGeo, outerMat);
        this.aboutHaloOuter.renderOrder = 6;
        this.aboutHaloOuter.visible = false;
        this.scene.add(this.aboutHaloOuter);

        const innerGeo = new THREE.RingGeometry(1.7, 1.73, 64);
        const innerMat = new THREE.MeshBasicMaterial({
          color: 0x9a7018,
          transparent: true,
          opacity: 0,
          side: THREE.DoubleSide,
          blending: THREE.NormalBlending,
          depthWrite: false,
        });
        this.aboutHaloInner = new THREE.Mesh(innerGeo, innerMat);
        this.aboutHaloInner.renderOrder = 6;
        this.aboutHaloInner.visible = false;
        this.scene.add(this.aboutHaloInner);
        break;
      }
      case 'aboutHeadTop': {
        const headTop = this.#createImagePlane(tex, 5.2, -14, {
          opacity: 0,
          renderOrder: 9,
          id: 'aboutMind',
        });
        this.layers.aboutHeadTop = headTop;
        this.interactiveHeroMeshes.push(headTop);
        break;
      }
      case 'aboutBrain': {
        const brain = this.#createImagePlane(tex, 1.55, -14, {
          opacity: 0,
          renderOrder: 8,
          id: 'aboutMind',
        });
        this.layers.aboutBrain = brain;
        this.interactiveHeroMeshes.push(brain);
        break;
      }
      case 'techComputer':
        this.layers.techComputer = this.#createImagePlane(tex, 4.3, -14, {
          opacity: 0,
          renderOrder: 8,
        });
        break;
      case 'propKeyboard':
        this.layers.propKeyboard = this.#createImagePlane(tex, 2.55, -14, {
          opacity: 0,
          renderOrder: 9,
        });
        break;
      case 'propCube':
        this.layers.propCube = this.#createImagePlane(tex, 2.45, -14, {
          opacity: 0,
          renderOrder: 7,
        });
        break;
      case 'workFrame':
        for (let i = 0; i < 3; i++) {
          const frame = this.#createImagePlane(tex, 4.2, -16, {
            opacity: 0,
            renderOrder: 6 + i,
          });
          this.workFrames.push(frame);
        }
        break;
      case 'codeScroll':
        this.layers.codeScroll = this.#createImagePlane(tex, 4.9, -14, {
          opacity: 0,
          renderOrder: 8,
        });
        break;
      case 'contactSignal':
        this.layers.contactSignal = this.#createImagePlane(tex, 3.0, -14, {
          opacity: 0,
          renderOrder: 10,
        });
        break;
      default: {
        const iconIdx = ORBIT_ICON_KEYS.indexOf(key);
        if (iconIdx !== -1) {
          const iconMesh = this.#createImagePlane(tex, 0.72, -14, {
            opacity: 0,
            renderOrder: 10,
          });
          this.orbitIcons[iconIdx] = iconMesh;
        }
        break;
      }
    }
  }

  setPointerNdc(nx, ny) {
    this.rawNdcPointer.set(nx, ny);
  }

  setDepthMultiplier(mult) {
    this.depthMultiplier = mult;
  }

  setAboutMode(mode) {
    this.aboutPulse = 1.0;
    if (mode === 'story') this.aboutTabTilt = 0;
    else if (mode === 'disciplines') this.aboutTabTilt = 0.22;
    else this.aboutTabTilt = -0.22;
  }

  /**
   * Emits a radial burst of neon spark sprites from the clicked NDC coordinates.
   */
  triggerClickBurst(nx, ny) {
    const vec = new THREE.Vector3(nx, ny, 0.5).unproject(this.camera);
    const dir = vec.sub(this.camera.position).normalize();
    const distance = (0.4 - this.camera.position.z) / dir.z;
    const origin = this.camera.position.clone().add(dir.multiplyScalar(distance));

    const count = 14;
    for (let i = 0; i < count; i++) {
      const mat = new THREE.SpriteMaterial({
        map: this.glowTexture,
        color: i % 3 === 0 ? 0xf4efe6 : 0xff1f8f,
        transparent: true,
        opacity: 1,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const sprite = new THREE.Sprite(mat);
      sprite.position.copy(origin);
      const scale = 0.16 + Math.random() * 0.24;
      sprite.scale.setScalar(scale);
      sprite.renderOrder = 12;
      this.scene.add(sprite);

      const angle = (Math.PI * 2 * i) / count + Math.random() * 0.4;
      const speed = 0.03 + Math.random() * 0.055;
      this.burstParticles.push({
        sprite,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed + 0.01,
        vz: (Math.random() - 0.5) * 0.03,
        life: 1.0,
      });
    }
  }

  getHoveredInfo() {
    return this.hoveredId ? HOTSPOT_LABELS[this.hoveredId] : null;
  }

  #updateRaycasting() {
    if (this.rawNdcPointer.x < -2) {
      this.hoveredMesh = null;
      if (this.hoveredId !== null) {
        this.hoveredId = null;
        this.onHoverChange?.(null);
      }
      return;
    }

    this.raycaster.setFromCamera(this.rawNdcPointer, this.camera);
    const hits = this.raycaster.intersectObjects(this.interactiveHeroMeshes, false);

    let nextHovered = null;
    let nextMesh = null;
    for (const hit of hits) {
      if (hit.object.visible && hit.object.userData?.id) {
        nextHovered = hit.object.userData.id;
        nextMesh = hit.object;
        break;
      }
    }

    this.hoveredMesh = nextMesh;
    if (nextHovered !== this.hoveredId) {
      this.hoveredId = nextHovered;
      this.onHoverChange?.(this.getHoveredInfo());
    }
  }

  #updateZArtifact(
    mesh,
    focus,
    {
      x = 0,
      y = 0,
      zStart = -14,
      zPeak = 0.2,
      zEnd = 6.2,
      maxOpacity = 1,
      pointerShift = 0.35,
      tilt = 0.12,
      bob = 0,
    }
  ) {
    if (!mesh) return;

    const clampedFocus = Math.max(-1.35, Math.min(1.35, focus));
    let z;
    let opacity;

    if (clampedFocus <= 0) {
      const t = smoothstep(-1.2, 0, clampedFocus);
      z = lerp(zStart, zPeak, t);
      opacity = smoothstep(-1.1, -0.25, clampedFocus) * maxOpacity;
    } else {
      const t = smoothstep(0, 1.1, clampedFocus);
      z = lerp(zPeak, zEnd, t);
      opacity = (1 - smoothstep(0.32, 0.95, clampedFocus)) * maxOpacity;
    }

    const responsiveScale = this.width < 960 ? 0.72 : 1;
    const xScaled = this.width < 960 ? x * 0.35 : x;

    mesh.position.set(
      xScaled + this.smoothedPointer.x * pointerShift * this.depthMultiplier,
      y + bob + this.smoothedPointer.y * pointerShift * 0.55 * this.depthMultiplier,
      z
    );
    mesh.scale.setScalar(responsiveScale);
    mesh.rotation.y = this.smoothedPointer.x * tilt * this.depthMultiplier;
    mesh.rotation.x = -this.smoothedPointer.y * tilt * 0.65 * this.depthMultiplier;
    mesh.material.opacity = clamp01(opacity);
    mesh.visible = mesh.material.opacity > 0.01;
  }

  resize(width, height) {
    this.width = width;
    this.height = height;
    this.pixelRatio = Math.min(window.devicePixelRatio || 1, 2);

    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();

    this.renderer.setPixelRatio(this.pixelRatio);
    this.renderer.setSize(width, height, false);
  }

  /**
   * Main frame update driven by GSAP ticker.
   */
  update(elapsed, targetPointer, scrollState) {
    this.smoothedPointer.x += (targetPointer.x - this.smoothedPointer.x) * 0.065;
    this.smoothedPointer.y += (targetPointer.y - this.smoothedPointer.y) * 0.065;

    const { heroProgress, aboutProgress = 0, chapters } = scrollState;
    const isNarrow = this.width < 960;
    const aspectPullback = isNarrow ? 2.4 : 0;
    const dm = this.depthMultiplier;

    this.#updateRaycasting();

    // Smooth hover lift values
    ['subjectLeft', 'subjectRight', 'propBird', 'aboutMind'].forEach((id) => {
      const target = this.hoveredId === id ? 1 : 0;
      this.hoverBoost[id] += (target - this.hoverBoost[id]) * 0.1;
    });
    this.aboutPulse *= 0.92;

    // ---------------------------------------------------------
    // 1. Camera Diorama Orbit & Hero Z-Dolly
    // ---------------------------------------------------------
    const heroDolly = smoothstep(0, 0.85, heroProgress);
    const camBaseZ = lerp(8.6 + aspectPullback, 5.5 + aspectPullback, heroDolly);

    this.camera.position.x = this.smoothedPointer.x * 0.62 * dm;
    this.camera.position.y = this.smoothedPointer.y * 0.36 * dm + heroDolly * 0.15;
    this.camera.position.z = camBaseZ;
    this.camera.lookAt(
      this.smoothedPointer.x * 0.14 * dm,
      this.smoothedPointer.y * 0.08 * dm,
      0
    );

    const pastHero = smoothstep(0.62, 1.0, heroProgress);
    this.scene.fog.density = lerp(0.004, 0.014, pastHero);

    // ---------------------------------------------------------
    // 2. Hero Layered Diorama (Scroll Converges + Hover Reacts)
    // ---------------------------------------------------------
    const heroAlpha = 1 - smoothstep(0.68, 0.98, heroProgress);
    const converge = smoothstep(0.02, 0.72, heroProgress);

    if (this.layers.bgLandscape) {
      const bg = this.layers.bgLandscape;
      bg.material.opacity = heroAlpha;
      bg.visible = heroAlpha > 0.01;
      bg.scale.setScalar(lerp(1.0, 1.14, heroDolly));
      bg.position.x = -this.smoothedPointer.x * 0.2 * dm;
      bg.position.y = -this.smoothedPointer.y * 0.14 * dm;
    }

    if (this.layers.midTrees) {
      const trees = this.layers.midTrees;
      trees.material.opacity = heroAlpha;
      trees.visible = heroAlpha > 0.01;
      trees.scale.setScalar(lerp(1.0, 1.28, heroDolly));
      trees.position.x = -this.smoothedPointer.x * 0.35 * dm;
      trees.position.y = -0.15 - this.smoothedPointer.y * 0.18 * dm;
    }

    this.birds.forEach(({ mesh, cfg }, i) => {
      const targetBoost = this.hoveredMesh === mesh ? 1 : 0;
      this.birds[i].boost += (targetBoost - this.birds[i].boost) * 0.1;
      const boost = this.birds[i].boost;

      mesh.material.opacity = heroAlpha * cfg.opacity;
      mesh.visible = heroAlpha > 0.01;

      const xScale = isNarrow ? 0.84 : 1.0;
      const yScale = 1.0;
      mesh.position.x =
        lerp(cfg.startX * xScale, cfg.endX * xScale, converge) +
        Math.sin(elapsed * 0.7 * cfg.speed + cfg.phase) * 0.18 * cfg.dir -
        this.smoothedPointer.x * cfg.parallax * dm;
      mesh.position.y =
        cfg.y * yScale +
        Math.sin(elapsed * 1.9 * cfg.speed + cfg.phase + boost * 2.0) * 0.11 +
        boost * 0.18 -
        this.smoothedPointer.y * (cfg.parallax * 0.6) * dm;

      const uniformScale = (isNarrow ? 0.85 : 1.0) * (1 + boost * 0.14);
      mesh.scale.set(cfg.dir * uniformScale, uniformScale, 1);
      mesh.rotation.z =
        (Math.sin(elapsed * 1.4 * cfg.speed + cfg.phase) * 0.06 + boost * 0.12) * cfg.dir;
    });

    if (this.layers.subjectLeft) {
      const left = this.layers.subjectLeft;
      const boost = this.hoverBoost.subjectLeft;
      const exitPush = smoothstep(0.72, 1.0, heroProgress);
      const startX = isNarrow ? -2.05 : -3.45;
      const meetX = isNarrow ? -1.72 : -2.68;

      left.position.x = lerp(startX, meetX, converge) - exitPush * 1.15;
      left.position.y = -0.52 + Math.sin(elapsed * 1.25) * 0.09 + boost * 0.14;
      left.position.z = lerp(-1.2, -0.25, converge) + exitPush * 3.4 + boost * 0.35;
      left.rotation.y = 0.06 + this.smoothedPointer.x * 0.09 * dm;
      left.rotation.x = -this.smoothedPointer.y * 0.04 * dm;
      left.scale.setScalar((isNarrow ? 0.68 : 1.0) * (1 + boost * 0.045));
      left.material.opacity = heroAlpha;
      left.visible = heroAlpha > 0.01;
    }

    if (this.layers.subjectRight) {
      const right = this.layers.subjectRight;
      const boost = this.hoverBoost.subjectRight;
      const exitPush = smoothstep(0.72, 1.0, heroProgress);
      const startX = isNarrow ? 2.15 : 3.65;
      const meetX = isNarrow ? 1.82 : 2.85;

      right.position.x = lerp(startX, meetX, converge) + exitPush * 1.15;
      right.position.y = -0.14 + Math.cos(elapsed * 1.15) * 0.09 + boost * 0.14;
      right.position.z = lerp(-1.0, -0.18, converge) + exitPush * 3.4 + boost * 0.35;
      right.rotation.y = -0.06 + this.smoothedPointer.x * 0.09 * dm;
      right.rotation.x = -this.smoothedPointer.y * 0.04 * dm;
      right.scale.setScalar((isNarrow ? 0.68 : 1.0) * (1 + boost * 0.045));
      right.material.opacity = heroAlpha;
      right.visible = heroAlpha > 0.01;
    }

    if (this.layers.fgFoliage) {
      const fg = this.layers.fgFoliage;
      const fgExit = smoothstep(0.42, 0.92, heroProgress);
      fg.position.y = lerp(-1.5, -3.25, fgExit) - this.smoothedPointer.y * 0.28 * dm;
      fg.position.x = this.smoothedPointer.x * 0.62 * dm;
      fg.scale.setScalar(lerp(1.0, 1.38, fgExit));
      fg.material.opacity = 1 - smoothstep(0.55, 0.9, heroProgress);
      fg.visible = fg.material.opacity > 0.01;
    }

    // Creation-of-Adam Neon Spark between converging fingertips
    if (this.fingertipSpark && this.sparkRing) {
      const sparkWindow = smoothstep(0.55, 0.98, converge) * (1 - smoothstep(0.68, 0.92, heroProgress));
      const pulse = 0.85 + Math.sin(elapsed * 6.5) * 0.25;
      const sparkScale = (isNarrow ? 0.85 : 1.25) * pulse;
      this.fingertipSpark.position.set(
        isNarrow ? -0.04 : -0.08,
        isNarrow ? 0.72 : 1.08,
        0.18
      );
      this.fingertipSpark.scale.setScalar(sparkScale);
      this.fingertipSpark.material.opacity = sparkWindow * 0.95;
      this.fingertipSpark.visible = sparkWindow > 0.02;

      this.sparkRing.position.copy(this.fingertipSpark.position);
      const ringScale = 0.7 + ((elapsed * 1.4) % 1.2) * 1.4;
      this.sparkRing.scale.setScalar(ringScale);
      this.sparkRing.material.opacity = sparkWindow * (1 - ((elapsed * 1.4) % 1.2) / 1.2) * 0.65;
      this.sparkRing.visible = sparkWindow > 0.02;
    }

    // ---------------------------------------------------------
    // 3. Deeper Chapters (Z-Tunnel Artifacts + Open-Mind Portrait)
    // ---------------------------------------------------------
    const aboutFocus = chapters.about ?? -2;
    const mindBoost = this.hoverBoost.aboutMind;
    const openAmount = smoothstep(0.06, 0.72, aboutProgress);
    const bodyBob = Math.sin(elapsed * 1.1) * 0.06 + mindBoost * 0.1;
    const baseScale = isNarrow ? 0.68 : 1.0;

    this.#updateZArtifact(this.layers.aboutBody, aboutFocus, {
      x: 2.05,
      y: -0.95,
      zStart: -16,
      zPeak: -1.6 + mindBoost * 0.25,
      zEnd: 5.5,
      tilt: 0.14,
      bob: bodyBob,
    });

    const bodyMesh = this.layers.aboutBody;
    if (bodyMesh && bodyMesh.visible) {
      bodyMesh.rotation.y += this.aboutTabTilt * 0.55 + this.aboutPulse * 0.22;
      bodyMesh.scale.setScalar(baseScale * (1 + mindBoost * 0.04 + this.aboutPulse * 0.04));

      // Top Head Cap lifts off cleanly along the forehead slice as user scrolls
      if (this.layers.aboutHeadTop) {
        const headTop = this.layers.aboutHeadTop;
        headTop.visible = bodyMesh.visible;
        headTop.material.opacity = bodyMesh.material.opacity;
        headTop.position.set(
          bodyMesh.position.x + openAmount * 0.08,
          bodyMesh.position.y + openAmount * 0.92 * baseScale + Math.sin(elapsed * 1.6) * 0.04 * openAmount,
          bodyMesh.position.z - openAmount * 0.06
        );
        headTop.rotation.set(
          bodyMesh.rotation.x - openAmount * 0.14,
          bodyMesh.rotation.y,
          -openAmount * 0.09
        );
        headTop.scale.copy(bodyMesh.scale);
      }

      // Glowing Neon Brain Core emerges inside the opened head
      if (this.layers.aboutBrain) {
        const brain = this.layers.aboutBrain;
        const brainReveal = smoothstep(0.04, 0.36, openAmount);
        const brainOpacity = bodyMesh.material.opacity * brainReveal;
        brain.visible = brainOpacity > 0.01;
        brain.material.opacity = brainOpacity;
        brain.position.set(
          bodyMesh.position.x + 0.02,
          bodyMesh.position.y + (1.3 + openAmount * 0.28) * baseScale + Math.sin(elapsed * 2.1) * 0.05,
          bodyMesh.position.z - 0.04
        );
        brain.rotation.set(
          bodyMesh.rotation.x * 0.8,
          bodyMesh.rotation.y + Math.sin(elapsed * 0.9) * 0.15,
          Math.sin(elapsed * 1.3) * 0.04
        );
        const brainScale = baseScale * lerp(0.32, 0.88, brainReveal) * (1 + Math.sin(elapsed * 3.0) * 0.04 + this.aboutPulse * 0.1);
        brain.scale.setScalar(brainScale);
      }

      // 8 Gold/Neon Coding Language Medallions orbit in 3D around the opened head
      const orbitExpand = smoothstep(0.08, 0.65, openAmount);
      const orbitCenterX = bodyMesh.position.x;
      const orbitCenterY = bodyMesh.position.y + 1.65 * baseScale;
      const orbitCenterZ = bodyMesh.position.z;
      const radiusX = (isNarrow ? 1.45 : 1.85) * orbitExpand;
      const radiusZ = (isNarrow ? 1.05 : 1.35) * orbitExpand;

      this.orbitIcons.forEach((icon, idx) => {
        if (!icon) return;
        const iconOpacity = bodyMesh.material.opacity * smoothstep(0.04, 0.28, orbitExpand);
        icon.visible = iconOpacity > 0.01;
        if (!icon.visible) return;

        const angle = elapsed * 0.65 + (idx / ORBIT_ICON_KEYS.length) * Math.PI * 2 + openAmount * 1.2;
        const ox = Math.cos(angle) * radiusX;
        const oz = Math.sin(angle) * radiusZ;
        const oy = Math.sin(angle) * 0.36 * orbitExpand + Math.sin(elapsed * 1.9 + idx) * 0.07;

        icon.position.set(orbitCenterX + ox, orbitCenterY + oy, orbitCenterZ + oz);
        // Sort cleanly in front of or behind the head
        icon.renderOrder = oz > 0 ? 12 : 5;

        const depthFactor = 0.8 + ((oz / Math.max(radiusZ, 0.1)) + 1) * 0.16;
        icon.scale.setScalar(baseScale * lerp(0.2, 0.92, orbitExpand) * depthFactor * (1 + this.aboutPulse * 0.1));
        icon.rotation.set(
          -this.smoothedPointer.y * 0.15,
          Math.cos(angle) * 0.28 + this.smoothedPointer.x * 0.2,
          Math.sin(elapsed * 1.2 + idx) * 0.08
        );
        icon.material.opacity = iconOpacity;
      });
    } else {
      if (this.layers.aboutHeadTop) this.layers.aboutHeadTop.visible = false;
      if (this.layers.aboutBrain) this.layers.aboutBrain.visible = false;
      this.orbitIcons.forEach((icon) => {
        if (icon) icon.visible = false;
      });
    }

    if (this.aboutHaloOuter && this.aboutHaloInner && bodyMesh) {
      const haloReveal = smoothstep(0.06, 0.38, openAmount);
      const haloVisible = bodyMesh.visible && bodyMesh.material.opacity > 0.03 && haloReveal > 0.02;
      this.aboutHaloOuter.visible = haloVisible;
      this.aboutHaloInner.visible = haloVisible;

      if (haloVisible) {
        const haloScale = baseScale * (0.75 + openAmount * 0.42 + this.aboutPulse * 0.15 + mindBoost * 0.06);
        this.aboutHaloOuter.position.set(bodyMesh.position.x, bodyMesh.position.y + 1.45 * baseScale, bodyMesh.position.z - 0.35);
        this.aboutHaloOuter.scale.setScalar(haloScale);
        this.aboutHaloOuter.rotation.set(
          0.35 + this.aboutTabTilt + this.smoothedPointer.y * 0.25,
          elapsed * 0.35 + this.aboutPulse * 1.2,
          elapsed * 0.18
        );
        this.aboutHaloOuter.material.opacity = bodyMesh.material.opacity * haloReveal * (0.65 + this.aboutPulse * 0.35);

        this.aboutHaloInner.position.set(bodyMesh.position.x, bodyMesh.position.y + 1.45 * baseScale, bodyMesh.position.z - 0.28);
        this.aboutHaloInner.scale.setScalar(haloScale * 0.96);
        this.aboutHaloInner.rotation.set(
          -0.25 - this.aboutTabTilt + this.smoothedPointer.y * 0.2,
          -elapsed * 0.45,
          -elapsed * 0.24
        );
        this.aboutHaloInner.material.opacity = bodyMesh.material.opacity * haloReveal * 0.58;
      }
    }

    const stackFocus = chapters.stack ?? -2;
    this.#updateZArtifact(this.layers.techComputer, stackFocus, {
      x: -2.25,
      y: -0.25,
      zStart: -15,
      zPeak: 0.15,
      zEnd: 6.0,
      pointerShift: 0.42,
      tilt: 0.16,
      bob: Math.sin(elapsed * 1.2) * 0.07,
    });
    this.#updateZArtifact(this.layers.propKeyboard, stackFocus - 0.06, {
      x: -1.45,
      y: -1.55,
      zStart: -13,
      zPeak: 1.05,
      zEnd: 6.4,
      pointerShift: 0.65,
      tilt: 0.22,
      bob: Math.cos(elapsed * 1.4) * 0.06,
    });
    this.#updateZArtifact(this.layers.propCube, stackFocus + 0.05, {
      x: -1.05,
      y: 1.85,
      zStart: -18,
      zPeak: -1.3,
      zEnd: 5.5,
      pointerShift: 0.28,
      tilt: 0.25,
      bob: Math.sin(elapsed * 0.95) * 0.1,
    });
    if (this.layers.propCube && this.layers.propCube.visible) {
      this.layers.propCube.rotation.z = elapsed * 0.14;
    }

    const worksFocus = chapters.works ?? -2;
    const frameOffsets = [
      { x: -3.3, y: 0.45, phase: -0.08 },
      { x: 0.0, y: 0.65, phase: 0.0 },
      { x: 3.3, y: 0.45, phase: 0.08 },
    ];
    this.workFrames.forEach((frame, idx) => {
      const cfg = frameOffsets[idx];
      this.#updateZArtifact(frame, worksFocus + cfg.phase, {
        x: cfg.x,
        y: cfg.y,
        zStart: -18,
        zPeak: -2.4,
        zEnd: 5.2,
        maxOpacity: 0.42,
        pointerShift: 0.3,
        tilt: 0.14,
        bob: Math.sin(elapsed * 0.9 + idx) * 0.08,
      });
    });

    this.#updateZArtifact(this.layers.codeScroll, chapters.philosophy ?? -2, {
      x: 2.35,
      y: 0.0,
      zStart: -15,
      zPeak: 0.1,
      zEnd: 6.0,
      pointerShift: 0.45,
      tilt: 0.16,
      bob: Math.sin(elapsed * 1.15) * 0.09,
    });

    this.#updateZArtifact(this.layers.contactSignal, chapters.contact ?? -2, {
      x: 0,
      y: 1.55,
      zStart: -13,
      zPeak: 0.7,
      zEnd: 5.0,
      pointerShift: 0.35,
      tilt: 0.12,
      bob: Math.sin(elapsed * 1.3) * 0.05,
    });

    // ---------------------------------------------------------
    // 4. Ambient Floating Dust & Click Burst Sparks
    // ---------------------------------------------------------
    this.particles.rotation.y = elapsed * 0.015 + this.smoothedPointer.x * 0.08 * dm;
    this.particles.position.z = heroProgress * 3.5;

    for (let i = this.burstParticles.length - 1; i >= 0; i--) {
      const p = this.burstParticles[i];
      p.sprite.position.x += p.vx;
      p.sprite.position.y += p.vy;
      p.sprite.position.z += p.vz;
      p.vy -= 0.0012;
      p.life -= 0.025;
      p.sprite.material.opacity = Math.max(0, p.life);

      if (p.life <= 0) {
        this.scene.remove(p.sprite);
        p.sprite.material.dispose();
        this.burstParticles.splice(i, 1);
      }
    }

    this.renderer.render(this.scene, this.camera);
  }

  dispose() {
    Object.values(this.layers).forEach((mesh) => {
      mesh?.geometry?.dispose();
      mesh?.material?.dispose();
    });
    this.birds.forEach(({ mesh }) => {
      mesh?.geometry?.dispose();
      mesh?.material?.dispose();
    });
    this.orbitIcons.forEach((mesh) => {
      mesh?.geometry?.dispose();
      mesh?.material?.dispose();
    });
    this.workFrames.forEach((mesh) => {
      mesh?.geometry?.dispose();
      mesh?.material?.dispose();
    });
    this.burstParticles.forEach((p) => {
      this.scene.remove(p.sprite);
      p.sprite.material.dispose();
    });
    this.aboutHaloOuter?.geometry?.dispose();
    this.aboutHaloOuter?.material?.dispose();
    this.aboutHaloInner?.geometry?.dispose();
    this.aboutHaloInner?.material?.dispose();
    this.glowTexture?.dispose();
    this.fingertipSpark?.material?.dispose();
    this.sparkRing?.geometry?.dispose();
    this.sparkRing?.material?.dispose();
    Object.values(this.textures || {}).forEach((tex) => tex.dispose());
    this.particleGeometry.dispose();
    this.particleMaterial.dispose();
    this.renderer.dispose();
  }
}
