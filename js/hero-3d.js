(() => {
  const PARTICLE_COUNT_DESKTOP = 450;
  const PARTICLE_COUNT_LOW = 220;
  const PUSH_RADIUS = 2.2;
  const PARTICLE_ALPHA = 0.7;
  const BABYLON_SCRIPT_PATH = "js/vendor/babylon.min.js";
  const BABYLON_PROMISE_PROPERTY = "__nauTimelineBabylonPromise";
  const CAMERA_DISTANCE = 10;
  const CAMERA_FIELD_OF_VIEW = 0.8;
  const PARTICLE_DEPTH_RANGE = 13;
  const PARTICLE_BASE_RADIUS = 0.02;
  const PARTICLE_SIZE_MINIMUM = 0.6;
  const PARTICLE_SIZE_RANGE = 1;
  const PARTICLE_DRIFT_SPEED_X = 0.22;
  const PARTICLE_DRIFT_SPEED_Y = 0.18;
  const PARTICLE_DRIFT_DISTANCE_X = 0.12;
  const PARTICLE_DRIFT_DISTANCE_Y = 0.1;
  const POINTER_FORCE = 11;
  const POINTER_SPRING = 9;
  const POINTER_DAMPING = 5;
  const POINTER_SMOOTHING = 8;
  const PARTICLE_MARGIN = 0.25;
  const PARTICLE_SUBDIVISIONS = 8;
  const MAXIMUM_RENDER_RATE = 45;
  const MINIMUM_RENDER_INTERVAL = 1000 / MAXIMUM_RENDER_RATE;
  const LOW_FPS_LIMIT = 30;
  const FPS_MEASUREMENT_DELAY = 2000;
  const PARTICLE_REDUCTION_FIRST = 0.6;
  const PARTICLE_REDUCTION_FINAL = 0.35;

  let particleLayer = document.querySelector(".site-particles");
  let canvas = particleLayer?.querySelector("#site-particles-canvas");
  if (!particleLayer || !canvas) return;
  if (navigator.connection?.saveData) {
    particleLayer.remove();
    return;
  }

  let Babylon = null;
  let engine = null;
  let scene = null;
  let camera = null;
  let light = null;
  let particleMaterial = null;
  let particleMesh = null;
  let particlePositions = null;
  let particleBasePositions = null;
  let particleVelocities = null;
  let particleSizes = null;
  let particlePhases = null;
  let particleHalfWidths = null;
  let particleHalfHeights = null;
  let particleColorValues = null;
  let particleMatrices = null;
  let particleCount = 0;
  let activeParticleCount = 0;
  let viewportHalfWidth = 1;
  let viewportHalfHeight = 1;
  let elapsedSeconds = 0;
  let pointerX = 0;
  let pointerY = 0;
  let targetPointerX = 0;
  let targetPointerY = 0;
  let pointerStrength = 0;
  let pointerIsActive = false;
  let renderLoopIsRunning = false;
  let staticFrameRendered = false;
  let frameRateReductionStep = 0;
  let frameRateMeasurementStart = 0;
  let lastFrameCallbackAt = 0;
  let accumulatedFrameTime = 0;
  let resizeAnimationFrame = 0;
  let idleCallbackIdentifier = 0;
  let idleTimeoutIdentifier = 0;
  let isInitialized = false;
  let isUnavailable = false;
  let isLoadScheduled = false;
  let isBabylonLoading = false;
  let reducedMotionPreference = null;
  let colorSchemePreference = null;
  let libraryScript = null;
  let babylonLoadGeneration = 0;

  function isReducedMotionPreferred() {
    return Boolean(reducedMotionPreference && reducedMotionPreference.matches);
  }

  function readThemeParticleColor() {
    const colorValue = getComputedStyle(document.documentElement).getPropertyValue("--color-primary").trim();
    if (!/^#[0-9a-f]{6}$/i.test(colorValue) || !Babylon) return null;
    return Babylon.Color3.FromHexString(colorValue);
  }

  function addMediaPreferenceListener(preference, listener) {
    if (preference.addEventListener) {
      preference.addEventListener("change", listener);
      return;
    }
    preference.addListener(listener);
  }

  function removeMediaPreferenceListener(preference, listener) {
    if (!preference) return;
    if (preference.removeEventListener) {
      preference.removeEventListener("change", listener);
      return;
    }
    preference.removeListener(listener);
  }

  function addParticleListeners() {
    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    window.addEventListener("pointerleave", handlePointerLeave, { passive: true });
    window.addEventListener("pointerup", handlePointerEnd, { passive: true });
    window.addEventListener("pointercancel", handlePointerEnd, { passive: true });
    window.addEventListener("blur", handlePointerLeave);
    document.addEventListener("pointerleave", handlePointerLeave, { passive: true });
    document.addEventListener("visibilitychange", handleDocumentVisibilityChange);
    window.addEventListener("resize", scheduleCanvasResize, { passive: true });
    addMediaPreferenceListener(reducedMotionPreference, handleReducedMotionChange);
    addMediaPreferenceListener(colorSchemePreference, handleThemeChange);
  }

  function removeParticleListeners() {
    window.removeEventListener("pointermove", handlePointerMove);
    window.removeEventListener("pointerleave", handlePointerLeave);
    window.removeEventListener("pointerup", handlePointerEnd);
    window.removeEventListener("pointercancel", handlePointerEnd);
    window.removeEventListener("blur", handlePointerLeave);
    document.removeEventListener("pointerleave", handlePointerLeave);
    document.removeEventListener("visibilitychange", handleDocumentVisibilityChange);
    removeMediaPreferenceListener(reducedMotionPreference, handleReducedMotionChange);
    removeMediaPreferenceListener(colorSchemePreference, handleThemeChange);
    window.removeEventListener("resize", scheduleCanvasResize);
  }

  function getHalfHeightAtDepth(worldPositionZ) {
    const cameraDistance = worldPositionZ + CAMERA_DISTANCE;
    return cameraDistance * Math.tan(CAMERA_FIELD_OF_VIEW / 2);
  }

  function updateViewportBounds() {
    if (!camera) return;
    viewportHalfHeight = getHalfHeightAtDepth(0);
    viewportHalfWidth = viewportHalfHeight * window.innerWidth / Math.max(window.innerHeight, 1);
  }

  function updateTargetPointerPosition(clientX, clientY) {
    const horizontalProgress = clientX / Math.max(window.innerWidth, 1);
    const verticalProgress = clientY / Math.max(window.innerHeight, 1);
    targetPointerX = (horizontalProgress * 2 - 1) * viewportHalfWidth;
    targetPointerY = (1 - verticalProgress * 2) * viewportHalfHeight;
  }

  function handlePointerMove(pointerEvent) {
    if (isReducedMotionPreferred()) return;
    updateTargetPointerPosition(pointerEvent.clientX, pointerEvent.clientY);
    pointerIsActive = true;
  }

  function handlePointerLeave() {
    pointerIsActive = false;
  }

  function handlePointerEnd(pointerEvent) {
    if (pointerEvent.pointerType === "touch") handlePointerLeave();
  }

  function smoothPointerPosition(deltaSeconds) {
    const interpolation = 1 - Math.exp(-POINTER_SMOOTHING * deltaSeconds);
    const targetStrength = pointerIsActive && !isReducedMotionPreferred() ? 1 : 0;
    pointerX += (targetPointerX - pointerX) * interpolation;
    pointerY += (targetPointerY - pointerY) * interpolation;
    pointerStrength += (targetStrength - pointerStrength) * interpolation;
  }

  function initializeParticle(particleNumber) {
    const particleOffset = particleNumber * 3;
    const depth = -PARTICLE_DEPTH_RANGE / 2 + Math.random() * PARTICLE_DEPTH_RANGE;
    const halfHeight = getHalfHeightAtDepth(depth);
    const halfWidth = halfHeight * window.innerWidth / Math.max(window.innerHeight, 1);
    const horizontalPosition = (Math.random() * 2 - 1) * halfWidth;
    const verticalPosition = (Math.random() * 2 - 1) * halfHeight;
    particleHalfWidths[particleNumber] = halfWidth;
    particleHalfHeights[particleNumber] = halfHeight;
    particleBasePositions[particleOffset] = horizontalPosition;
    particleBasePositions[particleOffset + 1] = verticalPosition;
    particleBasePositions[particleOffset + 2] = depth;
    particlePositions[particleOffset] = horizontalPosition;
    particlePositions[particleOffset + 1] = verticalPosition;
    particlePositions[particleOffset + 2] = depth;
    particleVelocities[particleOffset] = 0;
    particleVelocities[particleOffset + 1] = 0;
    particleVelocities[particleOffset + 2] = 0;
    particleSizes[particleNumber] = PARTICLE_SIZE_MINIMUM + Math.random() * PARTICLE_SIZE_RANGE;
    particlePhases[particleNumber] = Math.random() * Math.PI * 2;
    const depthProgress = (depth + PARTICLE_DEPTH_RANGE / 2) / PARTICLE_DEPTH_RANGE;
    particleColorValues[particleNumber * 4] = 1;
    particleColorValues[particleNumber * 4 + 1] = 1;
    particleColorValues[particleNumber * 4 + 2] = 1;
    particleColorValues[particleNumber * 4 + 3] = PARTICLE_ALPHA * (1 - depthProgress * 0.55);
  }

  function wrapParticlePosition(particleNumber) {
    const particleOffset = particleNumber * 3;
    const horizontalLimit = particleHalfWidths[particleNumber] + PARTICLE_MARGIN;
    const verticalLimit = particleHalfHeights[particleNumber] + PARTICLE_MARGIN;
    if (particlePositions[particleOffset] > horizontalLimit) {
      particleBasePositions[particleOffset] = -horizontalLimit;
      particlePositions[particleOffset] = -horizontalLimit;
      particleVelocities[particleOffset] = 0;
    } else if (particlePositions[particleOffset] < -horizontalLimit) {
      particleBasePositions[particleOffset] = horizontalLimit;
      particlePositions[particleOffset] = horizontalLimit;
      particleVelocities[particleOffset] = 0;
    }
    if (particlePositions[particleOffset + 1] > verticalLimit) {
      particleBasePositions[particleOffset + 1] = -verticalLimit;
      particlePositions[particleOffset + 1] = -verticalLimit;
      particleVelocities[particleOffset + 1] = 0;
    } else if (particlePositions[particleOffset + 1] < -verticalLimit) {
      particleBasePositions[particleOffset + 1] = verticalLimit;
      particlePositions[particleOffset + 1] = verticalLimit;
      particleVelocities[particleOffset + 1] = 0;
    }
  }

  function applyPointerPush(particleNumber, deltaSeconds) {
    if (pointerStrength <= 0) return;
    const particleOffset = particleNumber * 3;
    const differenceX = particlePositions[particleOffset] - pointerX;
    const differenceY = particlePositions[particleOffset + 1] - pointerY;
    const distanceSquared = differenceX * differenceX + differenceY * differenceY;
    if (distanceSquared === 0 || distanceSquared >= PUSH_RADIUS * PUSH_RADIUS) return;
    const distance = Math.sqrt(distanceSquared);
    const influence = 1 - distance / PUSH_RADIUS;
    const acceleration = POINTER_FORCE * pointerStrength * influence * deltaSeconds;
    particleVelocities[particleOffset] += differenceX / distance * acceleration;
    particleVelocities[particleOffset + 1] += differenceY / distance * acceleration;
  }

  function writeParticleMatrix(particleNumber) {
    const particleOffset = particleNumber * 3;
    const matrixOffset = particleNumber * 16;
    const depth = particleBasePositions[particleOffset + 2];
    const perspectiveScale = CAMERA_DISTANCE / (depth + CAMERA_DISTANCE);
    const particleScale = PARTICLE_BASE_RADIUS * particleSizes[particleNumber] * perspectiveScale;
    particleMatrices[matrixOffset] = particleScale;
    particleMatrices[matrixOffset + 1] = 0;
    particleMatrices[matrixOffset + 2] = 0;
    particleMatrices[matrixOffset + 3] = 0;
    particleMatrices[matrixOffset + 4] = 0;
    particleMatrices[matrixOffset + 5] = particleScale;
    particleMatrices[matrixOffset + 6] = 0;
    particleMatrices[matrixOffset + 7] = 0;
    particleMatrices[matrixOffset + 8] = 0;
    particleMatrices[matrixOffset + 9] = 0;
    particleMatrices[matrixOffset + 10] = 1;
    particleMatrices[matrixOffset + 11] = 0;
    particleMatrices[matrixOffset + 12] = particlePositions[particleOffset];
    particleMatrices[matrixOffset + 13] = particlePositions[particleOffset + 1];
    particleMatrices[matrixOffset + 14] = depth;
    particleMatrices[matrixOffset + 15] = 1;
  }

  function updateParticlePosition(particleNumber, deltaSeconds, damping) {
    const particleOffset = particleNumber * 3;
    const particlePhase = particlePhases[particleNumber];
    const desiredX = particleBasePositions[particleOffset]
      + Math.sin(elapsedSeconds * PARTICLE_DRIFT_SPEED_X + particlePhase) * PARTICLE_DRIFT_DISTANCE_X;
    const desiredY = particleBasePositions[particleOffset + 1]
      + Math.cos(elapsedSeconds * PARTICLE_DRIFT_SPEED_Y + particlePhase) * PARTICLE_DRIFT_DISTANCE_Y;
    particleVelocities[particleOffset] += (desiredX - particlePositions[particleOffset]) * POINTER_SPRING * deltaSeconds;
    particleVelocities[particleOffset + 1] += (desiredY - particlePositions[particleOffset + 1]) * POINTER_SPRING * deltaSeconds;
    applyPointerPush(particleNumber, deltaSeconds);
    particleVelocities[particleOffset] *= damping;
    particleVelocities[particleOffset + 1] *= damping;
    particlePositions[particleOffset] += particleVelocities[particleOffset] * deltaSeconds;
    particlePositions[particleOffset + 1] += particleVelocities[particleOffset + 1] * deltaSeconds;
    wrapParticlePosition(particleNumber);
    writeParticleMatrix(particleNumber);
  }

  function updateParticles(deltaSeconds) {
    smoothPointerPosition(deltaSeconds);
    const damping = Math.exp(-POINTER_DAMPING * deltaSeconds);
    for (let particleNumber = 0; particleNumber < activeParticleCount; particleNumber += 1) {
      updateParticlePosition(particleNumber, deltaSeconds, damping);
    }
    particleMesh.thinInstanceBufferUpdated("matrix");
  }

  function resetParticlesToBase() {
    for (let particleNumber = 0; particleNumber < activeParticleCount; particleNumber += 1) {
      const particleOffset = particleNumber * 3;
      particlePositions[particleOffset] = particleBasePositions[particleOffset];
      particlePositions[particleOffset + 1] = particleBasePositions[particleOffset + 1];
      particleVelocities[particleOffset] = 0;
      particleVelocities[particleOffset + 1] = 0;
      writeParticleMatrix(particleNumber);
    }
    particleMesh.thinInstanceBufferUpdated("matrix");
  }

  function startRenderLoop() {
    if (renderLoopIsRunning || !engine) return;
    lastFrameCallbackAt = 0;
    accumulatedFrameTime = 0;
    renderLoopIsRunning = true;
    engine.runRenderLoop(renderFrame);
  }

  function stopRenderLoop() {
    if (!renderLoopIsRunning || !engine) return;
    engine.stopRenderLoop(renderFrame);
    renderLoopIsRunning = false;
    lastFrameCallbackAt = 0;
    accumulatedFrameTime = 0;
  }

  function updateRenderState() {
    if (!engine || !scene || document.visibilityState !== "visible") {
      stopRenderLoop();
      return;
    }
    if (isReducedMotionPreferred() && staticFrameRendered) {
      stopRenderLoop();
      return;
    }
    startRenderLoop();
  }

  function reduceParticleCount() {
    if (frameRateReductionStep >= 2 || engine.getFps() >= LOW_FPS_LIMIT) {
      frameRateReductionStep = 2;
      return;
    }
    frameRateReductionStep += 1;
    const reduction = frameRateReductionStep === 1 ? PARTICLE_REDUCTION_FIRST : PARTICLE_REDUCTION_FINAL;
    activeParticleCount = Math.max(1, Math.floor(particleCount * reduction));
    particleMesh.thinInstanceCount = activeParticleCount;
    frameRateMeasurementStart = performance.now();
  }

  function checkFrameRate() {
    if (frameRateReductionStep >= 2) return;
    if (performance.now() - frameRateMeasurementStart < FPS_MEASUREMENT_DELAY) return;
    reduceParticleCount();
  }

  function renderReducedMotionFrame() {
    if (!staticFrameRendered) {
      resetParticlesToBase();
      scene.render();
      staticFrameRendered = true;
    }
    stopRenderLoop();
  }

  function renderFrame() {
    if (!engine || !scene) return;
    if (document.visibilityState !== "visible") {
      stopRenderLoop();
      return;
    }
    if (isReducedMotionPreferred()) {
      renderReducedMotionFrame();
      return;
    }
    const currentTime = performance.now();
    const frameDeltaMilliseconds = lastFrameCallbackAt
      ? Math.min(currentTime - lastFrameCallbackAt, 100)
      : MINIMUM_RENDER_INTERVAL;
    lastFrameCallbackAt = currentTime;
    accumulatedFrameTime += frameDeltaMilliseconds;
    if (accumulatedFrameTime < MINIMUM_RENDER_INTERVAL) return;
    const deltaSeconds = Math.min(accumulatedFrameTime / 1000, 0.1);
    accumulatedFrameTime %= MINIMUM_RENDER_INTERVAL;
    elapsedSeconds += deltaSeconds;
    updateParticles(deltaSeconds);
    scene.render();
    checkFrameRate();
  }

  function handleDocumentVisibilityChange() {
    if (document.visibilityState === "visible") {
      updateRenderState();
      return;
    }
    stopRenderLoop();
    pointerIsActive = false;
  }

  function handleReducedMotionChange() {
    pointerIsActive = false;
    staticFrameRendered = false;
    updateRenderState();
  }

  function handleThemeChange() {
    if (!particleMaterial) return;
    const themeColor = readThemeParticleColor();
    if (!themeColor) return;
    particleMaterial.unfreeze();
    particleMaterial.emissiveColor = themeColor;
    particleMaterial.freeze();
    if (isReducedMotionPreferred()) {
      staticFrameRendered = false;
      updateRenderState();
    }
  }

  function scheduleCanvasResize() {
    if (resizeAnimationFrame) return;
    resizeAnimationFrame = window.requestAnimationFrame(() => {
      resizeAnimationFrame = 0;
      if (!engine) return;
      engine.resize();
      updateViewportBounds();
      for (let particleNumber = 0; particleNumber < particleCount; particleNumber += 1) {
        const particleOffset = particleNumber * 3;
        const previousHalfWidth = particleHalfWidths[particleNumber];
        const previousHalfHeight = particleHalfHeights[particleNumber];
        const depth = particleBasePositions[particleOffset + 2];
        const nextHalfHeight = getHalfHeightAtDepth(depth);
        const nextHalfWidth = nextHalfHeight * window.innerWidth / Math.max(window.innerHeight, 1);
        const horizontalScale = nextHalfWidth / previousHalfWidth;
        const verticalScale = nextHalfHeight / previousHalfHeight;
        particleHalfWidths[particleNumber] = nextHalfWidth;
        particleHalfHeights[particleNumber] = nextHalfHeight;
        particleBasePositions[particleOffset] *= horizontalScale;
        particlePositions[particleOffset] *= horizontalScale;
        particleVelocities[particleOffset] *= horizontalScale;
        particleBasePositions[particleOffset + 1] *= verticalScale;
        particlePositions[particleOffset + 1] *= verticalScale;
        particleVelocities[particleOffset + 1] *= verticalScale;
        writeParticleMatrix(particleNumber);
      }
      particleMesh.thinInstanceBufferUpdated("matrix");
      staticFrameRendered = false;
      updateRenderState();
    });
  }

  function createParticleBuffers() {
    const isLowPowerDevice = window.innerWidth < 768
      || (navigator.hardwareConcurrency || PARTICLE_COUNT_DESKTOP) <= 4;
    particleCount = isLowPowerDevice ? PARTICLE_COUNT_LOW : PARTICLE_COUNT_DESKTOP;
    activeParticleCount = particleCount;
    particlePositions = new Float32Array(particleCount * 3);
    particleBasePositions = new Float32Array(particleCount * 3);
    particleVelocities = new Float32Array(particleCount * 3);
    particleSizes = new Float32Array(particleCount);
    particlePhases = new Float32Array(particleCount);
    particleHalfWidths = new Float32Array(particleCount);
    particleHalfHeights = new Float32Array(particleCount);
    particleColorValues = new Float32Array(particleCount * 4);
    particleMatrices = new Float32Array(particleCount * 16);
    for (let particleNumber = 0; particleNumber < particleCount; particleNumber += 1) {
      initializeParticle(particleNumber);
      writeParticleMatrix(particleNumber);
    }
  }

  function createParticleMaterial() {
    const themeColor = readThemeParticleColor();
    if (!themeColor) {
      failEnhancement();
      return;
    }
    particleMaterial = new Babylon.StandardMaterial("site-particle-material", scene);
    particleMaterial.disableLighting = true;
    particleMaterial.emissiveColor = themeColor;
    particleMaterial.useVertexColors = true;
    particleMaterial.hasVertexAlpha = true;
    particleMaterial.transparencyMode = Babylon.Material.MATERIAL_ALPHABLEND;
    particleMaterial.backFaceCulling = false;
    particleMaterial.freeze();
  }

  function createParticleMesh() {
    particleMesh = Babylon.MeshBuilder.CreateDisc("site-particle-mesh", {
      radius: PARTICLE_BASE_RADIUS,
      tessellation: PARTICLE_SUBDIVISIONS
    }, scene);
    particleMesh.material = particleMaterial;
    particleMesh.isPickable = false;
    particleMesh.alwaysSelectAsActiveMesh = true;
    particleMesh.thinInstanceSetBuffer("matrix", particleMatrices, 16, false);
    particleMesh.thinInstanceSetBuffer("color", particleColorValues, 4, false);
    particleMesh.thinInstanceCount = activeParticleCount;
    particleMesh.thinInstanceRefreshBoundingInfo(true);
  }

  function createCamera() {
    camera = new Babylon.FreeCamera("site-particle-camera", new Babylon.Vector3(0, 0, -CAMERA_DISTANCE), scene);
    camera.setTarget(new Babylon.Vector3(0, 0, 0));
    camera.fov = CAMERA_FIELD_OF_VIEW;
    camera.minZ = 0.1;
    camera.maxZ = CAMERA_DISTANCE + PARTICLE_DEPTH_RANGE;
    scene.activeCamera = camera;
  }

  function createScene() {
    if (engine || scene) return;
    try {
      Babylon = window.BABYLON;
      if (!Babylon || !Babylon.Engine || !Babylon.Engine.isSupported()) {
        failEnhancement();
        return;
      }
      engine = new Babylon.Engine(canvas, false, {
        alpha: true,
        antialias: false,
        preserveDrawingBuffer: false,
        stencil: false,
        powerPreference: "low-power"
      });
      engine.canvasTabIndex = -1;
      canvas.tabIndex = -1;
      engine.setHardwareScalingLevel(Math.max(1, (window.devicePixelRatio || 1) / 1.5));
      scene = new Babylon.Scene(engine);
      scene.clearColor = new Babylon.Color4(0, 0, 0, 0);
      createCamera();
      light = new Babylon.HemisphericLight("site-particle-light", new Babylon.Vector3(0, 1, 0), scene);
      light.intensity = 0.15;
      updateViewportBounds();
      createParticleBuffers();
      createParticleMaterial();
      if (isUnavailable) return;
      createParticleMesh();
      canvas.addEventListener("webglcontextlost", handleWebGLContextLost);
      staticFrameRendered = false;
      frameRateReductionStep = 0;
      frameRateMeasurementStart = performance.now();
      updateRenderState();
    } catch {
      failEnhancement();
    }
  }

  function handleWebGLContextLost() {
    failEnhancement();
  }

  function handleBabylonLoaded() {
    isBabylonLoading = false;
    libraryScript = null;
    if (!isInitialized || !particleLayer || !particleLayer.isConnected) return;
    createScene();
  }

  function handleBabylonLoadError() {
    isBabylonLoading = false;
    libraryScript = null;
    failEnhancement();
  }

  function createBabylonLoadPromise(scriptElement) {
    if (scriptElement[BABYLON_PROMISE_PROPERTY]) return scriptElement[BABYLON_PROMISE_PROPERTY];
    if (scriptElement.dataset.babylonState === "failed" || scriptElement.dataset.babylonState === "loaded") {
      return Promise.reject(new Error("Babylon script is unavailable."));
    }
    const sharedPromise = new Promise((resolve, reject) => {
      const handleLoad = () => {
        scriptElement.dataset.babylonState = "loaded";
        if (window.BABYLON) resolve(window.BABYLON);
        else reject(new Error("Babylon global is unavailable."));
      };
      const handleError = () => {
        scriptElement.dataset.babylonState = "failed";
        reject(new Error("Babylon script failed to load."));
      };
      scriptElement.addEventListener("load", handleLoad, { once: true });
      scriptElement.addEventListener("error", handleError, { once: true });
    });
    Object.defineProperty(scriptElement, BABYLON_PROMISE_PROPERTY, { value: sharedPromise });
    return sharedPromise;
  }

  function findExistingBabylonScript() {
    return Array.from(document.querySelectorAll('script[src$="js/vendor/babylon.min.js"]')).find((scriptElement) => {
      try {
        const scriptUrl = new URL(scriptElement.src, document.baseURI);
        return scriptUrl.origin === location.origin && scriptUrl.pathname.endsWith("/js/vendor/babylon.min.js");
      } catch {
        return false;
      }
    }) || null;
  }

  function loadBabylonLibrary() {
    isLoadScheduled = false;
    idleCallbackIdentifier = 0;
    idleTimeoutIdentifier = 0;
    if (!isInitialized || isUnavailable || !particleLayer || !particleLayer.isConnected) return;
    if (window.BABYLON) {
      handleBabylonLoaded();
      return;
    }
    const existingScript = findExistingBabylonScript();
    const scriptElement = existingScript || document.createElement("script");
    if (!existingScript) {
      scriptElement.src = BABYLON_SCRIPT_PATH;
      scriptElement.async = true;
      scriptElement.dataset.babylonState = "loading";
    }
    isBabylonLoading = true;
    libraryScript = scriptElement;
    const loadGeneration = babylonLoadGeneration;
    createBabylonLoadPromise(scriptElement).then(() => {
      if (loadGeneration !== babylonLoadGeneration) return;
      handleBabylonLoaded();
    }, () => {
      if (loadGeneration !== babylonLoadGeneration) return;
      handleBabylonLoadError();
    });
    if (!existingScript) document.head.append(scriptElement);
  }

  function scheduleBabylonLoad() {
    if (isLoadScheduled || isBabylonLoading || isUnavailable || !isInitialized) return;
    if (window.BABYLON) {
      handleBabylonLoaded();
      return;
    }
    isLoadScheduled = true;
    if (typeof window.requestIdleCallback === "function") {
      idleCallbackIdentifier = window.requestIdleCallback(loadBabylonLibrary, { timeout: 1000 });
      return;
    }
    idleTimeoutIdentifier = window.setTimeout(loadBabylonLibrary, 300);
  }

  function handleWindowLoad() {
    scheduleBabylonLoad();
  }

  function initialize() {
    if (isInitialized || isUnavailable) return;
    particleLayer = document.querySelector(".site-particles");
    canvas = particleLayer?.querySelector("#site-particles-canvas");
    if (!particleLayer || !canvas) {
      isUnavailable = true;
      return;
    }
    if (navigator.connection?.saveData) {
      failEnhancement();
      return;
    }
    isInitialized = true;
    reducedMotionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
    colorSchemePreference = window.matchMedia("(prefers-color-scheme: dark)");
    addParticleListeners();
    if (window.BABYLON) {
      handleBabylonLoaded();
      return;
    }
    if (document.readyState === "complete") {
      scheduleBabylonLoad();
      return;
    }
    window.addEventListener("load", handleWindowLoad, { once: true });
  }

  function cancelScheduledLoad() {
    if (idleCallbackIdentifier && typeof window.cancelIdleCallback === "function") {
      window.cancelIdleCallback(idleCallbackIdentifier);
    }
    if (idleTimeoutIdentifier) window.clearTimeout(idleTimeoutIdentifier);
    idleCallbackIdentifier = 0;
    idleTimeoutIdentifier = 0;
    isLoadScheduled = false;
    window.removeEventListener("load", handleWindowLoad);
    babylonLoadGeneration += 1;
    libraryScript = null;
    isBabylonLoading = false;
  }

  function removeCanvasListeners() {
    if (!canvas) return;
    canvas.removeEventListener("webglcontextlost", handleWebGLContextLost);
  }

  function disposeSceneResources() {
    if (engine) {
      try {
        engine.stopRenderLoop(renderFrame);
      } catch {}
    }
    renderLoopIsRunning = false;
    if (particleMesh) {
      try {
        particleMesh.thinInstanceSetBuffer("matrix", null, 16, false);
        particleMesh.thinInstanceSetBuffer("color", null, 4, false);
      } catch {}
      particleMesh.dispose();
    }
    if (particleMaterial) particleMaterial.dispose();
    if (light) light.dispose();
    if (camera) camera.dispose();
    if (scene) scene.dispose();
    if (engine) engine.dispose();
    particleMesh = null;
    particleMaterial = null;
    light = null;
    camera = null;
    scene = null;
    engine = null;
    Babylon = null;
  }

  function clearParticleState() {
    particlePositions = null;
    particleBasePositions = null;
    particleVelocities = null;
    particleSizes = null;
    particlePhases = null;
    particleHalfWidths = null;
    particleHalfHeights = null;
    particleColorValues = null;
    particleMatrices = null;
    particleCount = 0;
    activeParticleCount = 0;
    elapsedSeconds = 0;
    pointerX = 0;
    pointerY = 0;
    targetPointerX = 0;
    targetPointerY = 0;
    pointerStrength = 0;
    pointerIsActive = false;
    staticFrameRendered = false;
    frameRateReductionStep = 0;
    frameRateMeasurementStart = 0;
    lastFrameCallbackAt = 0;
    accumulatedFrameTime = 0;
    resizeAnimationFrame = 0;
  }

  function destroy() {
    cancelScheduledLoad();
    if (resizeAnimationFrame) window.cancelAnimationFrame(resizeAnimationFrame);
    removeParticleListeners();
    removeCanvasListeners();
    disposeSceneResources();
    clearParticleState();
    isInitialized = false;
    reducedMotionPreference = null;
    colorSchemePreference = null;
    particleLayer = null;
    canvas = null;
    window.removeEventListener("pagehide", handlePageHide);
    window.removeEventListener("pageshow", handlePageShow);
  }

  function failEnhancement() {
    if (isUnavailable) return;
    isUnavailable = true;
    const layerToRemove = particleLayer;
    destroy();
    if (layerToRemove) layerToRemove.remove();
  }

  function handlePageHide(pageEvent) {
    destroy();
    if (pageEvent.persisted) {
      window.addEventListener("pageshow", handlePageShow, { once: true });
    }
  }

  function handlePageShow(pageEvent) {
    if (!pageEvent.persisted) return;
    window.removeEventListener("pageshow", handlePageShow);
    window.addEventListener("pagehide", handlePageHide, { once: true });
    initialize();
  }

  window.addEventListener("pagehide", handlePageHide, { once: true });
  initialize();
})();
