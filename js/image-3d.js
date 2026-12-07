(() => {
  const IMAGE_SELECTOR = "main img:not(.creator-panel__logo):not(.footer-logo):not(#dialog-image):not([data-no-tilt])";
  const MAX_TILT_DEG = 16;
  const LIFT_SCALE = 1.08;
  const SPRING_STIFFNESS = 360;
  const SPRING_DAMPING = 34;
  const GLARE_ALPHA = 0.12;
  const GLARE_RADIUS_RATIO = 0.24;
  const PADDING_RATIO = 0.14;
  const IMAGE_CACHE_LIMIT = 12;
  const MINIMUM_IMAGE_SIZE = 120;
  const MAXIMUM_TEXTURE_SIZE = 1024;
  const CAMERA_FIELD_OF_VIEW = 0.5;
  const MAXIMUM_RENDER_RATE = 60;
  const MINIMUM_RENDER_INTERVAL = 1000 / MAXIMUM_RENDER_RATE;
  const PERFORMANCE_REDUCTION_DELAY = 2000;
  const LOW_FPS_LIMIT = 30;
  const TEXTURE_READY_TIMEOUT = 400;
  const BABYLON_SCRIPT_SELECTOR = 'script[src$="js/vendor/babylon.min.js"]';
  const BABYLON_SCRIPT_PATH = "./js/vendor/babylon.min.js";
  const BABYLON_PROMISE_PROPERTY = "__nauTimelineBabylonPromise";

  const imageTextureCache = new Map();
  const failedTextureUrls = new Set();

  let Babylon = null;
  let isInitialized = false;
  let isUnavailable = false;
  let pointerListenersAreActive = false;
  let renderLoopIsRunning = false;
  let isPointerDown = false;
  let pointerIsOverImage = false;
  let requiresPointerMove = false;
  let blockedPointerClientX = 0;
  let blockedPointerClientY = 0;
  let activeImageMutationObserver = null;
  let activeImageParentObserver = null;
  let activeImageParent = null;
  let activeImageStyleSignature = "";
  let didReduceForPerformance = false;
  let revealFramesRemaining = 0;
  let textureIsReady = false;
  let textureNeedsRedraw = false;
  let reducedMotionPreference = null;
  let hoverPreference = null;
  let activeImage = null;
  let activeImageSource = "";
  let originalImageOpacity = "";
  let activeTextureEntry = null;
  let overlayElement = null;
  let canvasElement = null;
  let libraryScript = null;
  let babylonLoadPromise = null;
  let texturePreparationTimeoutIdentifier = 0;
  let texturePreparationGeneration = 0;
  let imageReadinessCleanup = null;
  let engine = null;
  let scene = null;
  let camera = null;
  let imageMesh = null;
  let imageMaterial = null;
  let resizeObserver = null;
  let resizeFrameIdentifier = 0;
  let lastFrameTime = 0;
  let hoverStartedAt = 0;
  let imagePlaneWidth = 0;
  let imagePlaneHeight = 0;
  let overlayWidth = 0;
  let overlayHeight = 0;
  let pointerClientX = 0;
  let pointerClientY = 0;
  let pointerNormalizedX = 0;
  let pointerNormalizedY = 0;
  let targetRotationX = 0;
  let targetRotationY = 0;
  let rotationVelocityX = 0;
  let rotationVelocityY = 0;
  let scaleVelocity = 0;
  let currentScale = 1;
  let targetScale = 1;
  let glareOpacity = 0;
  let targetGlareOpacity = 0;
  let rotationLimit = MAX_TILT_DEG;
  let activeMaximumTiltDegrees = MAX_TILT_DEG;
  let activeLiftScale = LIFT_SCALE;

  function isReducedMotionPreferred() {
    return Boolean(reducedMotionPreference && reducedMotionPreference.matches);
  }

  function isSupportedPointer(pointerEvent) {
    if (!hoverPreference || !hoverPreference.matches || isReducedMotionPreferred()) return false;
    return pointerEvent.pointerType === "mouse" || pointerEvent.pointerType === "pen";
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

  function isImageLargeEnoughForTilt(image, imageBounds) {
    return image.hasAttribute("data-tilt")
      || (imageBounds.width >= MINIMUM_IMAGE_SIZE && imageBounds.height >= MINIMUM_IMAGE_SIZE);
  }

  function readImageTiltValue(image, dataProperty, defaultValue) {
    const configuredValue = Number(image.dataset[dataProperty]);
    if (!Number.isFinite(configuredValue) || configuredValue <= 0) return defaultValue;
    return configuredValue;
  }

  function findImageFromTarget(target) {
    if (!(target instanceof Element) || document.body.classList.contains("page-leaving")) return null;
    const image = target.closest("img");
    if (!image || image.closest("#showcase-carousel") || !image.matches(IMAGE_SELECTOR) || !image.isConnected || image.closest('[aria-hidden="true"]')) return null;
    const imageBounds = image.getBoundingClientRect();
    if (!isImageLargeEnoughForTilt(image, imageBounds)) return null;
    prepareImage(image);
    return image;
  }

  function prepareImage(image) {
    if (image.getAttribute("draggable") !== "false") image.draggable = false;
    if (!image.classList.contains("image-3d-source")) image.classList.add("image-3d-source");
  }

  function readSameOriginImageUrl(image) {
    const imageSource = image.currentSrc || image.src;
    if (!imageSource) return "";
    try {
      const sourceUrl = new URL(imageSource, document.baseURI);
      if (sourceUrl.origin !== location.origin) return "";
      if (sourceUrl.protocol !== "http:" && sourceUrl.protocol !== "https:") return "";
      return sourceUrl.href;
    } catch {
      return "";
    }
  }

  function findExistingBabylonScript() {
    return Array.from(document.querySelectorAll(BABYLON_SCRIPT_SELECTOR)).find((scriptElement) => {
      try {
        const scriptUrl = new URL(scriptElement.src, document.baseURI);
        return scriptUrl.origin === location.origin && scriptUrl.pathname.endsWith("/js/vendor/babylon.min.js");
      } catch {
        return false;
      }
    }) || null;
  }

  function createOverlay() {
    if (overlayElement) return;
    overlayElement = document.createElement("div");
    overlayElement.className = "image-3d";
    overlayElement.setAttribute("aria-hidden", "true");
    canvasElement = document.createElement("canvas");
    canvasElement.tabIndex = -1;
    overlayElement.append(canvasElement);
    document.documentElement.append(overlayElement);
  }

  function setOverlayVisibility(isVisible) {
    if (!overlayElement) return;
    overlayElement.classList.toggle("image-3d--visible", isVisible);
    if (!isVisible) overlayElement.style.setProperty("--image-3d-shadow-strength", "0%");
  }

  function setImageOpacity(image, opacity) {
    if (!image) return;
    image.style.opacity = opacity;
  }

  function cancelImageOpacityAnimations(image) {
    image.getAnimations().forEach((animation) => {
      const hasOpacityKeyframe = animation.effect?.getKeyframes().some((keyframe) => Object.prototype.hasOwnProperty.call(keyframe, "opacity"));
      if (hasOpacityKeyframe) animation.cancel();
    });
  }

  function restoreImageOpacity(image, originalOpacity = "") {
    if (!image) return;
    if (originalOpacity) {
      image.style.opacity = originalOpacity;
      return;
    }
    image.style.removeProperty("opacity");
  }

  function restoreAll() {
    document.querySelectorAll("main img[data-tilt-active]").forEach((image) => {
      restoreImageOpacity(image, image === activeImage ? originalImageOpacity : "");
      image.removeAttribute("data-tilt-active");
    });
  }

  function readImageStyleSignature(image) {
    const properties = Array.from({ length: image.style.length }, (_, index) => image.style.item(index))
      .filter((property) => property !== "opacity")
      .map((property) => property + ":" + image.style.getPropertyValue(property) + "!" + image.style.getPropertyPriority(property));
    return properties.sort().join(";");
  }

  function disconnectActiveImageObservers() {
    if (activeImageMutationObserver) activeImageMutationObserver.disconnect();
    if (activeImageParentObserver) activeImageParentObserver.disconnect();
    activeImageMutationObserver = null;
    activeImageParentObserver = null;
    activeImageParent = null;
  }

  function isImageRendered(image) {
    if (!image || !image.isConnected || image.hidden || !image.getClientRects().length) return false;
    if (image.closest('[aria-hidden="true"]')) return false;
    const imageStyle = getComputedStyle(image);
    return imageStyle.display !== "none" && imageStyle.visibility !== "hidden" && imageStyle.visibility !== "collapse";
  }

  function isEffectSelectionTarget(target) {
    if (!(target instanceof Element) || target.closest("#showcase-carousel")) return false;
    const image = target.closest("img");
    if (image && image.matches(IMAGE_SELECTOR)) return true;
    const card = target.closest(".photo-card, .detail-image-wrap");
    return Boolean(card && Array.from(card.querySelectorAll("img")).some((cardImage) => cardImage.matches(IMAGE_SELECTOR)));
  }

  function restoreActiveImage() {
    disconnectActiveImageObservers();
    if (resizeObserver) resizeObserver.disconnect();
    if (activeImage) {
      restoreImageOpacity(activeImage, originalImageOpacity);
      activeImage.removeAttribute("data-tilt-active");
    }
    activeImage = null;
    activeImageSource = "";
    originalImageOpacity = "";
    activeImageStyleSignature = "";
    activeTextureEntry = null;
    textureIsReady = false;
    clearTexturePreparationTimeout();
    clearImageReadinessWait();
  }

  function clearPointerTargets() {
    pointerIsOverImage = false;
    targetRotationX = 0;
    targetRotationY = 0;
    targetScale = 1;
    targetGlareOpacity = 0;
    pointerNormalizedX = 0;
    pointerNormalizedY = 0;
  }

  function endEffect(immediate) {
    if (immediate) {
      requiresPointerMove = true;
      blockedPointerClientX = pointerClientX;
      blockedPointerClientY = pointerClientY;
      clearActiveImageState();
      restoreAll();
      return;
    }
    if (!activeImage) {
      clearPointerTargets();
      stopRenderLoop();
      return;
    }
    pointerIsOverImage = false;
    clearPointerTargets();
    if (!imageMaterial || !textureIsReady) {
      endEffect(true);
      return;
    }
    startRenderLoop();
  }

  function beginSpringReturn() {
    endEffect(false);
  }

  function clearTexturePreparationTimeout() {
    if (!texturePreparationTimeoutIdentifier) return;
    window.clearTimeout(texturePreparationTimeoutIdentifier);
    texturePreparationTimeoutIdentifier = 0;
  }

  function clearImageReadinessWait() {
    if (!imageReadinessCleanup) return;
    const cancelImageWait = imageReadinessCleanup;
    imageReadinessCleanup = null;
    cancelImageWait();
  }

  function isPointInsideBounds(clientX, clientY, bounds) {
    return clientX >= bounds.left
      && clientX <= bounds.right
      && clientY >= bounds.top
      && clientY <= bounds.bottom;
  }

  function isActiveImageUnderPointer(clientX, clientY) {
    if (!activeImage || !activeImage.isConnected || !activeImage.getClientRects().length) return false;
    if (activeImage.closest("#showcase-carousel")) return false;
    if (activeImage.closest('[aria-hidden="true"]')) return false;
    const imageBounds = activeImage.getBoundingClientRect();
    if (!isImageLargeEnoughForTilt(activeImage, imageBounds)) return false;
    if (!isPointInsideBounds(clientX, clientY, imageBounds)) return false;
    const pointerTarget = document.elementFromPoint(clientX, clientY);
    if (!(pointerTarget instanceof Element) || pointerTarget.closest("#showcase-carousel")) return false;
    return pointerTarget.closest(IMAGE_SELECTOR) === activeImage;
  }

  function updatePointerTarget(clientX, clientY) {
    pointerClientX = clientX;
    pointerClientY = clientY;
    if (!activeImage) return;
    const bounds = activeImage.getBoundingClientRect();
    const horizontalProgress = Math.max(0, Math.min(1, (clientX - bounds.left) / bounds.width));
    const verticalProgress = Math.max(0, Math.min(1, (clientY - bounds.top) / bounds.height));
    pointerNormalizedX = horizontalProgress * 2 - 1;
    pointerNormalizedY = verticalProgress * 2 - 1;
    const rotationRadians = rotationLimit * Math.PI / 180;
    targetRotationY = pointerNormalizedX * rotationRadians;
    targetRotationX = -pointerNormalizedY * rotationRadians;
    targetScale = activeLiftScale;
    targetGlareOpacity = didReduceForPerformance ? 0 : GLARE_ALPHA;
    textureNeedsRedraw = true;
  }

  function handlePointerEnter(pointerEvent) {
    if (requiresPointerMove || !isSupportedPointer(pointerEvent) || isPointerDown) return;
    const image = findImageFromTarget(pointerEvent.target);
    if (!image) return;
    activateImage(image, pointerEvent.clientX, pointerEvent.clientY);
  }

  function handlePointerMove(pointerEvent) {
    if (!isSupportedPointer(pointerEvent)) return;
    if (isPointerDown) {
      if (pointerEvent.buttons !== 0) return;
      isPointerDown = false;
    }
    if (requiresPointerMove) {
      const pointerPositionChanged = pointerEvent.clientX !== blockedPointerClientX
        || pointerEvent.clientY !== blockedPointerClientY;
      if (!pointerPositionChanged) return;
      requiresPointerMove = false;
    }
    const image = findImageFromTarget(pointerEvent.target);
    if (image) {
      activateImage(image, pointerEvent.clientX, pointerEvent.clientY);
      return;
    }
    if (!activeImage) return;
    if (!isActiveImageUnderPointer(pointerEvent.clientX, pointerEvent.clientY)) {
      beginSpringReturn();
      return;
    }
    pointerIsOverImage = true;
    updatePointerTarget(pointerEvent.clientX, pointerEvent.clientY);
  }

  function handlePointerLeave(pointerEvent) {
    if (!activeImage || !isSupportedPointer(pointerEvent)) return;
    const leavingImage = findImageFromTarget(pointerEvent.target);
    if (leavingImage !== activeImage) return;
    if (isActiveImageUnderPointer(pointerEvent.clientX, pointerEvent.clientY)) return;
    beginSpringReturn();
  }

  function handlePointerDown(pointerEvent) {
    isPointerDown = true;
    if (isEffectSelectionTarget(pointerEvent.target)) {
      endEffect(true);
      return;
    }
    beginSpringReturn();
  }

  function handlePointerUp() {
    isPointerDown = false;
  }

  function handlePointerCancel() {
    isPointerDown = false;
    endEffect(true);
  }

  function handleSelectionClick(event) {
    if (isEffectSelectionTarget(event.target)) endEffect(true);
  }

  function handleSelectionKeyDown(event) {
    if (event.key !== "Enter" && event.key !== " " && event.key !== "Spacebar") return;
    if (isEffectSelectionTarget(event.target)) endEffect(true);
  }

  function handleFocusIn(event) {
    if (activeImage && event.target !== activeImage) endEffect(true);
  }

  function handleTimelineImageChange() {
    endEffect(true);
  }

  function handleWindowBlur() {
    isPointerDown = false;
    endEffect(true);
  }

  function addPointerListeners() {
    if (pointerListenersAreActive || isReducedMotionPreferred() || isUnavailable) return;
    document.addEventListener("pointerenter", handlePointerEnter, { capture: true, passive: true });
    document.addEventListener("pointermove", handlePointerMove, { passive: true });
    document.addEventListener("pointerleave", handlePointerLeave, { capture: true, passive: true });
    document.addEventListener("pointerdown", handlePointerDown, { capture: true, passive: true });
    window.addEventListener("pointerup", handlePointerUp, { passive: true });
    window.addEventListener("pointercancel", handlePointerCancel, { passive: true });
    document.addEventListener("load", handleImageLoad, true);
    document.addEventListener("error", handleImageError, true);
    window.addEventListener("blur", handleWindowBlur);
    pointerListenersAreActive = true;
  }

  function removePointerListeners() {
    if (!pointerListenersAreActive) return;
    document.removeEventListener("pointerenter", handlePointerEnter, true);
    document.removeEventListener("pointermove", handlePointerMove);
    document.removeEventListener("pointerleave", handlePointerLeave, true);
    document.removeEventListener("pointerdown", handlePointerDown, true);
    window.removeEventListener("pointerup", handlePointerUp);
    window.removeEventListener("pointercancel", handlePointerCancel);
    document.removeEventListener("load", handleImageLoad, true);
    document.removeEventListener("error", handleImageError, true);
    window.removeEventListener("blur", handleWindowBlur);
    pointerListenersAreActive = false;
  }

  function handleImageLoad(imageEvent) {
    if (imageEvent.target !== activeImage || isPointerDown || requiresPointerMove) return;
    if (!isImageRendered(activeImage) || readSameOriginImageUrl(activeImage) !== activeImageSource || !isActiveImageUnderPointer(pointerClientX, pointerClientY)) {
      endEffect(true);
      return;
    }
    const image = findImageFromTarget(imageEvent.target);
    if (!image) return;
    activateImage(image, pointerClientX, pointerClientY);
  }

  function handleImageError(imageEvent) {
    if (imageEvent.target !== activeImage) return;
    const failedSource = activeImageSource;
    if (failedSource) failedTextureUrls.add(failedSource);
    endEffect(true);
  }

  function addActiveImageObservers(image) {
    disconnectActiveImageObservers();
    activeImageParent = image.parentElement;
    activeImageStyleSignature = readImageStyleSignature(image);
    activeImageMutationObserver = new MutationObserver((mutations) => {
      if (image !== activeImage) return;
      for (const mutation of mutations) {
        const attribute = mutation.attributeName;
        if (attribute === "src" || attribute === "srcset" || attribute === "hidden" || attribute === "class") {
          endEffect(true);
          return;
        }
        if (attribute === "style") {
          const styleChanged = readImageStyleSignature(image) !== activeImageStyleSignature;
          const opacityChanged = image.style.opacity !== "0" && image.style.opacity !== originalImageOpacity;
          if (styleChanged || opacityChanged) {
            endEffect(true);
            return;
          }
        }
      }
    });
    activeImageMutationObserver.observe(image, {
      attributes: true,
      attributeFilter: ["src", "srcset", "hidden", "class", "style"]
    });
    if (activeImageParent) {
      activeImageParentObserver = new MutationObserver(() => {
        if (image !== activeImage) return;
        if (!image.isConnected || image.parentElement !== activeImageParent || !activeImageParent.contains(image)) endEffect(true);
      });
      activeImageParentObserver.observe(activeImageParent, { childList: true });
    }
  }

  function addResizeObserver(image) {
    if (!resizeObserver) resizeObserver = new ResizeObserver(scheduleCanvasResize);
    resizeObserver.disconnect();
    resizeObserver.observe(image);
  }

  function scheduleCanvasResize() {
    if (resizeFrameIdentifier || !engine) return;
    resizeFrameIdentifier = window.requestAnimationFrame(() => {
      resizeFrameIdentifier = 0;
      const overlayIsVisible = overlayElement?.classList.contains("image-3d--visible");
      if (activeImage && overlayIsVisible) updateOverlayBounds();
    });
  }

  function handleWindowResize() {
    scheduleCanvasResize();
  }

  function readImageRadius(image, imageWidth, imageHeight) {
    const imageStyle = getComputedStyle(image);
    const imageRadius = readRadiusInPixels(imageStyle.borderTopLeftRadius, imageWidth, imageHeight);
    if (imageRadius > 0) return imageRadius;
    for (let parentElement = image.parentElement; parentElement; parentElement = parentElement.parentElement) {
      const parentStyle = getComputedStyle(parentElement);
      const clipsImage = parentStyle.overflow === "hidden"
        || parentStyle.overflow === "clip"
        || parentStyle.overflowX === "hidden"
        || parentStyle.overflowY === "hidden";
      if (!clipsImage) continue;
      const parentRadius = readRadiusInPixels(parentStyle.borderTopLeftRadius, imageWidth, imageHeight);
      if (parentRadius > 0) return parentRadius;
    }
    return 0;
  }

  function readRadiusInPixels(radiusValue, imageWidth, imageHeight) {
    const radius = Number.parseFloat(radiusValue);
    if (!Number.isFinite(radius)) return 0;
    if (radiusValue.endsWith("%")) return radius * Math.min(imageWidth, imageHeight) / 100;
    return radius;
  }

  function getTextureDimensions(imageWidth, imageHeight) {
    const deviceScale = Math.max(1, Math.min(window.devicePixelRatio || 1, 2));
    const largestEdge = Math.max(imageWidth, imageHeight);
    const textureScale = Math.min(deviceScale, MAXIMUM_TEXTURE_SIZE / largestEdge);
    return {
      width: Math.max(1, Math.ceil(imageWidth * textureScale)),
      height: Math.max(1, Math.ceil(imageHeight * textureScale)),
      scale: textureScale
    };
  }

  function getImageTextureKey(imageSource, dimensions, radius, objectFit, objectPosition) {
    return imageSource + "|" + dimensions.width + "x" + dimensions.height + "|" + radius.toFixed(2) + "|" + objectFit + "|" + objectPosition;
  }

  function readObjectPositionComponent(value, axis) {
    if (value.endsWith("%")) return Math.max(0, Math.min(1, Number.parseFloat(value) / 100));
    if (value === "center") return 0.5;
    if (axis === "horizontal") return value === "right" ? 1 : 0;
    return value === "bottom" ? 1 : 0;
  }

  function readObjectPosition(imageStyle) {
    const values = imageStyle.objectPosition.trim().split(/\s+/);
    if (values.length === 1) {
      const horizontal = values[0] === "top" || values[0] === "bottom" ? "50%" : values[0];
      const vertical = values[0] === "left" || values[0] === "right" ? "50%" : values[0];
      return [readObjectPositionComponent(horizontal, "horizontal"), readObjectPositionComponent(vertical, "vertical")];
    }
    return [
      readObjectPositionComponent(values[0], "horizontal"),
      readObjectPositionComponent(values[1], "vertical")
    ];
  }

  function drawRoundedImage(context, image, dimensions, radius, objectFit, objectPosition) {
    const position = readObjectPosition({ objectPosition });
    const destinationWidth = dimensions.width;
    const destinationHeight = dimensions.height;
    const widthScale = destinationWidth / image.naturalWidth;
    const heightScale = destinationHeight / image.naturalHeight;
    let drawWidth = destinationWidth;
    let drawHeight = destinationHeight;
    if (objectFit !== "fill") {
      let imageScale = dimensions.scale;
      if (objectFit === "cover") imageScale = Math.max(widthScale, heightScale);
      if (objectFit === "contain") imageScale = Math.min(widthScale, heightScale);
      if (objectFit === "scale-down") imageScale = Math.min(dimensions.scale, widthScale, heightScale);
      drawWidth = image.naturalWidth * imageScale;
      drawHeight = image.naturalHeight * imageScale;
    }
    const offsetX = (destinationWidth - drawWidth) * position[0];
    const offsetY = (destinationHeight - drawHeight) * position[1];
    context.clearRect(0, 0, destinationWidth, destinationHeight);
    context.save();
    context.beginPath();
    context.roundRect(0, 0, destinationWidth, destinationHeight, radius * dimensions.scale);
    context.clip();
    context.drawImage(image, 0, 0, image.naturalWidth, image.naturalHeight, offsetX, offsetY, drawWidth, drawHeight);
    context.restore();
  }

  function createBaseCanvas(image, dimensions, radius, objectFit, objectPosition) {
    const baseCanvas = document.createElement("canvas");
    baseCanvas.width = dimensions.width;
    baseCanvas.height = dimensions.height;
    const context = baseCanvas.getContext("2d");
    if (!context) throw new Error("Không thể tạo ảnh xem trước.");
    drawRoundedImage(context, image, dimensions, radius, objectFit, objectPosition);
    return baseCanvas;
  }

  function drawTextureContent(textureEntry, includeGlare) {
    const textureContext = textureEntry.texture.getContext();
    const textureWidth = textureEntry.baseCanvas.width;
    const textureHeight = textureEntry.baseCanvas.height;
    textureContext.clearRect(0, 0, textureWidth, textureHeight);
    textureContext.drawImage(textureEntry.baseCanvas, 0, 0);
    if (includeGlare && glareOpacity > 0.001 && !didReduceForPerformance) {
      drawGlare(textureContext, textureEntry);
    }
    textureEntry.texture.update(true);
    textureNeedsRedraw = false;
  }

  function drawGlare(context, textureEntry) {
    const themeStyles = getComputedStyle(document.documentElement);
    const glareColor = themeStyles.getPropertyValue("--color-on-image").trim();
    const transparentColor = themeStyles.getPropertyValue("--color-transparent").trim();
    if (!glareColor || !transparentColor) return;
    const centerX = (pointerNormalizedX + 1) * textureEntry.baseCanvas.width / 2;
    const centerY = (pointerNormalizedY + 1) * textureEntry.baseCanvas.height / 2;
    const radius = imagePlaneWidth * textureEntry.scale * GLARE_RADIUS_RATIO;
    const gradient = context.createRadialGradient(centerX, centerY, 0, centerX, centerY, radius);
    gradient.addColorStop(0, glareColor);
    gradient.addColorStop(0.42, glareColor);
    gradient.addColorStop(1, transparentColor);
    context.save();
    context.beginPath();
    context.roundRect(0, 0, textureEntry.baseCanvas.width, textureEntry.baseCanvas.height, textureEntry.radius * textureEntry.scale);
    context.clip();
    context.globalCompositeOperation = "screen";
    context.globalAlpha = glareOpacity * 0.4;
    context.fillStyle = gradient;
    context.fillRect(0, 0, textureEntry.baseCanvas.width, textureEntry.baseCanvas.height);
    context.restore();
  }

  function applyImageTexture(textureEntry) {
    if (!imageMaterial || !imageMesh || !activeImage) return;
    imagePlaneWidth = activeImage.getBoundingClientRect().width;
    imagePlaneHeight = activeImage.getBoundingClientRect().height;
    imageMaterial.diffuseTexture = textureEntry.texture;
    imageMaterial.emissiveTexture = textureEntry.texture;
    imageMaterial.useAlphaFromDiffuseTexture = true;
    imageMaterial.transparencyMode = Babylon.Material.MATERIAL_ALPHABLEND;
    imageMesh.setEnabled(true);
    imageMesh.scaling.set(imagePlaneWidth, imagePlaneHeight, 1);
    imageMesh.rotation.set(0, 0, 0);
    imageMesh.position.set(0, 0, 0);
    currentScale = 1;
    rotationVelocityX = 0;
    rotationVelocityY = 0;
    scaleVelocity = 0;
    textureIsReady = true;
    revealFramesRemaining = 2;
    hoverStartedAt = performance.now();
    updateOverlayBounds();
    updatePointerTarget(pointerClientX, pointerClientY);
    startRenderLoop();
  }

  function createImageMaterials() {
    imageMaterial = new Babylon.StandardMaterial("image-3d-photo-material", scene);
    imageMaterial.disableLighting = true;
    imageMaterial.backFaceCulling = false;
    imageMaterial.diffuseColor = Babylon.Color3.White();
    imageMaterial.emissiveColor = Babylon.Color3.White();
    imageMaterial.ambientColor = Babylon.Color3.Black();
    imageMaterial.alpha = 1;
    imageMesh.material = imageMaterial;
  }

  function createSceneResources() {
    engine = new Babylon.Engine(canvasElement, true, {
      alpha: true,
      premultipliedAlpha: true,
      preserveDrawingBuffer: false,
      stencil: false,
      powerPreference: "low-power"
    });
    engine.setHardwareScalingLevel(Math.max(1, (window.devicePixelRatio || 1) / 1.5));
    scene = new Babylon.Scene(engine);
    scene.clearColor = new Babylon.Color4(0, 0, 0, 0);
    camera = new Babylon.FreeCamera("image-3d-camera", new Babylon.Vector3(0, 0, -1), scene);
    camera.setTarget(new Babylon.Vector3(0, 0, 0));
    camera.fov = CAMERA_FIELD_OF_VIEW;
    camera.minZ = 0.1;
    camera.maxZ = 10000;
    scene.activeCamera = camera;
    imageMesh = Babylon.MeshBuilder.CreatePlane("image-3d-photo", { width: 1, height: 1 }, scene);
    imageMesh.isPickable = false;
    imageMesh.setEnabled(false);
    createImageMaterials();
    canvasElement.addEventListener("webglcontextlost", handleWebGLContextLost);
  }

  function initializeScene() {
    if (engine || !window.BABYLON || !canvasElement) return;
    try {
      Babylon = window.BABYLON;
      if (!Babylon.Engine || !Babylon.Engine.isSupported()) {
        failEnhancement();
        return;
      }
      createSceneResources();
    } catch {
      failEnhancement();
    }
  }

  function updateOverlayBounds() {
    if (!activeImage || !overlayElement || !engine || !camera) return;
    const bounds = activeImage.getBoundingClientRect();
    const horizontalPadding = bounds.width * PADDING_RATIO;
    const verticalPadding = bounds.height * PADDING_RATIO;
    const nextOverlayWidth = bounds.width + horizontalPadding * 2;
    const nextOverlayHeight = bounds.height + verticalPadding * 2;
    overlayElement.style.transform = "translate3d(" + (bounds.left - horizontalPadding) + "px, " + (bounds.top - verticalPadding) + "px, 0)";
    overlayElement.style.width = nextOverlayWidth + "px";
    overlayElement.style.height = nextOverlayHeight + "px";
    imagePlaneWidth = bounds.width;
    imagePlaneHeight = bounds.height;
    if (imageMesh) imageMesh.scaling.set(imagePlaneWidth * currentScale, imagePlaneHeight * currentScale, 1);
    if (Math.abs(nextOverlayWidth - overlayWidth) < 0.5 && Math.abs(nextOverlayHeight - overlayHeight) < 0.5) return;
    overlayWidth = nextOverlayWidth;
    overlayHeight = nextOverlayHeight;
    const cameraDistance = (overlayHeight / 2) / Math.tan(CAMERA_FIELD_OF_VIEW / 2);
    camera.position.z = -cameraDistance;
    camera.maxZ = cameraDistance * 2;
    engine.resize();
  }

  function removeOldestCachedTexture() {
    if (imageTextureCache.size <= IMAGE_CACHE_LIMIT) return;
    for (const [textureKey, textureEntry] of imageTextureCache) {
      if (textureEntry === activeTextureEntry) continue;
      imageTextureCache.delete(textureKey);
      textureEntry.texture.dispose();
      textureEntry.baseCanvas.width = 0;
      textureEntry.baseCanvas.height = 0;
      return;
    }
  }

  function getImageTexture(image, imageUrl) {
    if (failedTextureUrls.has(imageUrl) || !scene) return null;
    const bounds = image.getBoundingClientRect();
    const dimensions = getTextureDimensions(bounds.width, bounds.height);
    const radius = readImageRadius(image, bounds.width, bounds.height);
    const imageStyle = getComputedStyle(image);
    const objectFit = imageStyle.objectFit || "fill";
    const objectPosition = imageStyle.objectPosition || "50% 50%";
    const textureKey = getImageTextureKey(imageUrl, dimensions, radius, objectFit, objectPosition);
    const cachedTexture = imageTextureCache.get(textureKey);
    if (cachedTexture) {
      imageTextureCache.delete(textureKey);
      imageTextureCache.set(textureKey, cachedTexture);
      activeTextureEntry = cachedTexture;
      return cachedTexture;
    }
    const baseCanvas = createBaseCanvas(image, dimensions, radius, objectFit, objectPosition);
    const texture = new Babylon.DynamicTexture("image-3d-photo", dimensions, scene, false, Babylon.Texture.TRILINEAR_SAMPLINGMODE);
    texture.hasAlpha = true;
    texture.getAlphaFromRGB = false;
    const textureEntry = { baseCanvas, texture, scale: dimensions.scale, radius };
    activeTextureEntry = textureEntry;
    imageTextureCache.set(textureKey, textureEntry);
    removeOldestCachedTexture();
    return textureEntry;
  }

  function waitForImageLoad(image) {
    if (image.complete && image.naturalWidth > 0) return Promise.resolve();
    return new Promise((resolve, reject) => {
      let isSettled = false;
      const removeListeners = () => {
        image.removeEventListener("load", handleLoad);
        image.removeEventListener("error", handleError);
        imageReadinessCleanup = null;
      };
      const finish = (callback, value) => {
        if (isSettled) return;
        isSettled = true;
        removeListeners();
        callback(value);
      };
      const handleLoad = () => {
        if (image.naturalWidth > 0) finish(resolve);
        else finish(reject, new Error("Image is empty."));
      };
      const handleError = () => {
        finish(reject, new Error("Image failed to load."));
      };
      imageReadinessCleanup = () => finish(reject, new Error("Image preparation was interrupted."));
      image.addEventListener("load", handleLoad, { once: true });
      image.addEventListener("error", handleError, { once: true });
    });
  }
  async function waitForImageDecode(image) {
    await waitForImageLoad(image);
    if (typeof image.decode === "function") await image.decode();
    if (!image.naturalWidth || !image.naturalHeight) throw new Error("Image is not decodable.");
  }

  function isCurrentTexturePreparation(image, imageUrl, generation) {
    const isCurrent = texturePreparationGeneration === generation
      && activeImage === image
      && activeImageSource === imageUrl
      && pointerIsOverImage;
    if (!isCurrent) return false;
    if (!isImageRendered(image) || readSameOriginImageUrl(image) !== imageUrl) {
      endEffect(true);
      return false;
    }
    return true;
  }

  function failActiveTexturePreparation(image, imageUrl, generation) {
    if (!isCurrentTexturePreparation(image, imageUrl, generation)) return;
    clearTexturePreparationTimeout();
    clearImageReadinessWait();
    texturePreparationGeneration += 1;
    endEffect(true);
    restoreAll();
  }

  async function prepareActiveImageTexture(image, imageUrl) {
    const generation = ++texturePreparationGeneration;
    clearTexturePreparationTimeout();
    try {
      await waitForImageDecode(image);
      if (!isCurrentTexturePreparation(image, imageUrl, generation)) return;
      if (!window.BABYLON) await loadBabylonLibrary();
      if (!isCurrentTexturePreparation(image, imageUrl, generation)) return;
      texturePreparationTimeoutIdentifier = window.setTimeout(() => {
        failActiveTexturePreparation(image, imageUrl, generation);
      }, TEXTURE_READY_TIMEOUT);
      initializeScene();
      if (!scene) throw new Error("Babylon scene is unavailable.");
      const textureEntry = getImageTexture(image, imageUrl);
      if (!textureEntry) throw new Error("Image texture is not ready.");
      drawTextureContent(textureEntry, false);
      if (!textureEntry.texture.isReady()) throw new Error("Image texture could not be uploaded.");
      applyImageTexture(textureEntry);
      clearTexturePreparationTimeout();
    } catch {
      failActiveTexturePreparation(image, imageUrl, generation);
    }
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

  function loadBabylonLibrary() {
    if (window.BABYLON) return Promise.resolve(window.BABYLON);
    if (babylonLoadPromise) return babylonLoadPromise;
    const existingScript = findExistingBabylonScript();
    const scriptElement = existingScript || document.createElement("script");
    if (!existingScript) {
      scriptElement.src = BABYLON_SCRIPT_PATH;
      scriptElement.async = true;
      scriptElement.dataset.babylonState = "loading";
    }
    libraryScript = scriptElement;
    babylonLoadPromise = createBabylonLoadPromise(scriptElement);
    if (!existingScript) document.head.append(scriptElement);
    return babylonLoadPromise;
  }

  function activateImage(image, clientX, clientY) {
    if (isUnavailable || isReducedMotionPreferred() || isPointerDown || requiresPointerMove || document.body.classList.contains("page-leaving")) return;
    cancelImageOpacityAnimations(image);
    const imageUrl = readSameOriginImageUrl(image);
    if (!imageUrl || failedTextureUrls.has(imageUrl)) return;
    if (activeImage === image && activeImageSource === imageUrl) {
      pointerIsOverImage = true;
      updatePointerTarget(clientX, clientY);
      if (textureIsReady) startRenderLoop();
      return;
    }
    clearActiveImageState();
    setOverlayVisibility(false);
    if (imageMesh) imageMesh.setEnabled(false);
    activeImage = image;
    activeImageSource = imageUrl;
    activeMaximumTiltDegrees = readImageTiltValue(image, "tiltMaxDegrees", MAX_TILT_DEG);
    activeLiftScale = readImageTiltValue(image, "tiltLiftScale", LIFT_SCALE);
    rotationLimit = activeMaximumTiltDegrees;
    originalImageOpacity = image.style.opacity;
    pointerIsOverImage = true;
    hoverStartedAt = performance.now();
    updatePointerTarget(clientX, clientY);
    createOverlay();
    addActiveImageObservers(image);
    addResizeObserver(image);
    prepareActiveImageTexture(image, imageUrl);
  }

  function updateSpringState(deltaSeconds) {
    if (!imageMesh) return;
    const dampingFactor = Math.exp(-SPRING_DAMPING * deltaSeconds);
    const rotationX = imageMesh.rotation.x;
    const rotationY = imageMesh.rotation.y;
    const scaleDifference = targetScale - currentScale;
    rotationVelocityX += (targetRotationX - rotationX) * SPRING_STIFFNESS * deltaSeconds;
    rotationVelocityY += (targetRotationY - rotationY) * SPRING_STIFFNESS * deltaSeconds;
    scaleVelocity += scaleDifference * SPRING_STIFFNESS * deltaSeconds;
    rotationVelocityX *= dampingFactor;
    rotationVelocityY *= dampingFactor;
    scaleVelocity *= dampingFactor;
    imageMesh.rotation.x = clampFinite(imageMesh.rotation.x + rotationVelocityX * deltaSeconds, -rotationLimit * Math.PI / 180, rotationLimit * Math.PI / 180);
    imageMesh.rotation.y = clampFinite(imageMesh.rotation.y + rotationVelocityY * deltaSeconds, -rotationLimit * Math.PI / 180, rotationLimit * Math.PI / 180);
    currentScale = clampFinite(currentScale + scaleVelocity * deltaSeconds, 1, activeLiftScale);
    imageMesh.scaling.x = imagePlaneWidth * currentScale;
    imageMesh.scaling.y = imagePlaneHeight * currentScale;
    const targetOpacity = pointerIsOverImage ? targetGlareOpacity : 0;
    const previousGlareOpacity = glareOpacity;
    glareOpacity += (targetOpacity - glareOpacity) * (1 - Math.exp(-12 * deltaSeconds));
    if (Math.abs(glareOpacity - previousGlareOpacity) > 0.002) textureNeedsRedraw = true;
    if (textureNeedsRedraw && activeTextureEntry) drawTextureContent(activeTextureEntry, glareOpacity > 0.001 && !didReduceForPerformance);
  }

  function clampFinite(value, minimum, maximum) {
    if (!Number.isFinite(value)) return minimum;
    return Math.max(minimum, Math.min(maximum, value));
  }

  function updateOverlayPosition() {
    if (!activeImage || !pointerIsOverImage || !isActiveImageUnderPointer(pointerClientX, pointerClientY)) {
      if (pointerIsOverImage) beginSpringReturn();
      return;
    }
    updatePointerTarget(pointerClientX, pointerClientY);
  }

  function reduceTiltForPerformance() {
    if (didReduceForPerformance || !engine || engine.getFps() >= LOW_FPS_LIMIT) return;
    didReduceForPerformance = true;
    rotationLimit = activeMaximumTiltDegrees / 2;
    targetGlareOpacity = 0;
    textureNeedsRedraw = true;
  }

  function shouldContinueReturning() {
    if (!imageMesh) return false;
    return Math.abs(imageMesh.rotation.x) > 0.001
      || Math.abs(imageMesh.rotation.y) > 0.001
      || Math.abs(rotationVelocityX) > 0.004
      || Math.abs(rotationVelocityY) > 0.004
      || Math.abs(currentScale - 1) > 0.001
      || Math.abs(scaleVelocity) > 0.004
      || glareOpacity > 0.004;
  }

  function hideOverlayAfterReturn() {
    endEffect(true);
  }

  function renderFrame() {
    if (!engine || !scene || document.visibilityState !== "visible" || document.body.classList.contains("page-leaving")) {
      endEffect(true);
      return;
    }
    if (isReducedMotionPreferred()) {
      disableImageEffectForReducedMotion();
      return;
    }
    const frameTime = performance.now();
    if (frameTime - lastFrameTime < MINIMUM_RENDER_INTERVAL) return;
    lastFrameTime = frameTime;
    try {
      const frameDelta = engine.getDeltaTime() / 1000;
      const deltaSeconds = Number.isFinite(frameDelta) ? Math.max(0, Math.min(frameDelta, 0.032)) : 1 / 60;
      if (activeImage && (!isImageRendered(activeImage)
        || readSameOriginImageUrl(activeImage) !== activeImageSource
        || (pointerIsOverImage && !isActiveImageUnderPointer(pointerClientX, pointerClientY)))) {
        endEffect(true);
        return;
      }
      updateOverlayPosition();
      updateSpringState(deltaSeconds);
      if (activeImage && overlayElement?.classList.contains("image-3d--visible")) updateOverlayBounds();
      scene.render();
      if (revealFramesRemaining > 0 && activeImage && pointerIsOverImage) {
        revealFramesRemaining -= 1;
        if (revealFramesRemaining === 0) {
          activeImage.setAttribute("data-tilt-active", "true");
          setOverlayVisibility(true);
          setImageOpacity(activeImage, "0");
        }
      }
      if (overlayElement && imageMesh) {
        const tiltProgress = Math.min(1, Math.hypot(imageMesh.rotation.x, imageMesh.rotation.y) / (Math.SQRT2 * rotationLimit * Math.PI / 180));
        overlayElement.style.setProperty("--image-3d-shadow-strength", Math.round(12 + tiltProgress * 28) + "%");
      }
      if (pointerIsOverImage && frameTime - hoverStartedAt >= PERFORMANCE_REDUCTION_DELAY) {
        reduceTiltForPerformance();
      }
      if (!pointerIsOverImage && !shouldContinueReturning()) hideOverlayAfterReturn();
    } catch {
      failEnhancement();
    }
  }

  function startRenderLoop() {
    if (renderLoopIsRunning || !engine || !imageMaterial || !imageMaterial.emissiveTexture) return;
    lastFrameTime = 0;
    renderLoopIsRunning = true;
    engine.runRenderLoop(renderFrame);
  }

  function stopRenderLoop() {
    if (!renderLoopIsRunning) return;
    if (engine) engine.stopRenderLoop(renderFrame);
    renderLoopIsRunning = false;
    lastFrameTime = 0;
  }

  function clearActiveImageState() {
    texturePreparationGeneration += 1;
    restoreActiveImage();
    clearPointerTargets();
    rotationVelocityX = 0;
    rotationVelocityY = 0;
    scaleVelocity = 0;
    currentScale = 1;
    glareOpacity = 0;
    targetGlareOpacity = 0;
    textureNeedsRedraw = false;
    hoverStartedAt = 0;
    revealFramesRemaining = 0;
    rotationLimit = MAX_TILT_DEG;
    activeMaximumTiltDegrees = MAX_TILT_DEG;
    activeLiftScale = LIFT_SCALE;
    if (imageMesh) {
      imageMesh.rotation.set(0, 0, 0);
      imageMesh.position.set(0, 0, 0);
      imageMesh.scaling.set(imagePlaneWidth, imagePlaneHeight, 1);
      imageMesh.setEnabled(false);
    }
    setOverlayVisibility(false);
    stopRenderLoop();
  }

  function handleWindowVisibilityChange() {
    if (document.visibilityState !== "visible") {
      isPointerDown = false;
      endEffect(true);
    }
  }

  function handleWebGLContextLost() {
    failEnhancement();
  }

  function handleReducedMotionChange() {
    if (isReducedMotionPreferred()) {
      removePointerListeners();
      disableImageEffectForReducedMotion();
      return;
    }
    addPointerListeners();
  }

  function disableImageEffectForReducedMotion() {
    endEffect(true);
    disposeSceneResources();
    removeOverlay();
  }

  function handleHoverPreferenceChange() {
    if (hoverPreference && hoverPreference.matches) {
      addPointerListeners();
      return;
    }
    removePointerListeners();
    endEffect(true);
  }

  function handleSaveDataChange() {
    if (!navigator.connection || !navigator.connection.saveData) return;
    failEnhancement();
  }

  function handlePageHide() {
    isPointerDown = false;
    endEffect(true);
    restoreAll();
  }

  function handlePageShow(pageEvent) {
    if (!pageEvent.persisted) return;
    isPointerDown = false;
    endEffect(true);
    restoreAll();
    if (!isInitialized) initialize();
  }

  function removeOverlay() {
    if (overlayElement) overlayElement.remove();
    overlayElement = null;
    canvasElement = null;
  }

  function disposeTextureCache() {
    for (const textureEntry of imageTextureCache.values()) {
      if (textureEntry.texture) textureEntry.texture.dispose();
      textureEntry.baseCanvas.width = 0;
      textureEntry.baseCanvas.height = 0;
    }
    imageTextureCache.clear();
    activeTextureEntry = null;
  }

  function disposeSceneResources() {
    if (resizeObserver) {
      resizeObserver.disconnect();
      resizeObserver = null;
    }
    if (resizeFrameIdentifier) window.cancelAnimationFrame(resizeFrameIdentifier);
    resizeFrameIdentifier = 0;
    if (engine) engine.stopRenderLoop(renderFrame);
    renderLoopIsRunning = false;
    if (imageMesh) imageMesh.dispose();
    if (imageMaterial) imageMaterial.dispose();
    disposeTextureCache();
    if (scene) scene.dispose();
    if (engine) engine.dispose();
    engine = null;
    scene = null;
    camera = null;
    imageMesh = null;
    imageMaterial = null;
    Babylon = null;
    lastFrameTime = 0;
    imagePlaneWidth = 0;
    imagePlaneHeight = 0;
    overlayWidth = 0;
    overlayHeight = 0;
    rotationLimit = MAX_TILT_DEG;
    activeMaximumTiltDegrees = MAX_TILT_DEG;
    activeLiftScale = LIFT_SCALE;
    didReduceForPerformance = false;
    isPointerDown = false;
    failedTextureUrls.clear();
    activeTextureEntry = null;
    textureNeedsRedraw = false;
    revealFramesRemaining = 0;
  }

  function removeImageListeners() {
    removePointerListeners();
    document.removeEventListener("click", handleSelectionClick, true);
    document.removeEventListener("keydown", handleSelectionKeyDown, true);
    document.removeEventListener("focusin", handleFocusIn, true);
    document.removeEventListener("timeline:imagechange", handleTimelineImageChange);
    window.removeEventListener("resize", handleWindowResize);
    window.removeEventListener("blur", handleWindowBlur);
    document.removeEventListener("visibilitychange", handleWindowVisibilityChange);
    removeMediaPreferenceListener(reducedMotionPreference, handleReducedMotionChange);
    removeMediaPreferenceListener(hoverPreference, handleHoverPreferenceChange);
    if (navigator.connection && typeof navigator.connection.removeEventListener === "function") {
      navigator.connection.removeEventListener("change", handleSaveDataChange);
    }
    if (canvasElement) canvasElement.removeEventListener("webglcontextlost", handleWebGLContextLost);
    libraryScript = null;
    babylonLoadPromise = null;
  }

  function destroy() {
    removeImageListeners();
    try {
      endEffect(true);
    } catch {
      restoreAll();
    }
    clearTexturePreparationTimeout();
    clearImageReadinessWait();
    restoreAll();
    disposeSceneResources();
    removeOverlay();
    libraryScript = null;
    reducedMotionPreference = null;
    hoverPreference = null;
    isInitialized = false;
    window.removeEventListener("pagehide", handlePageHide);
    window.removeEventListener("pageshow", handlePageShow);
  }

  function failEnhancement() {
    if (isUnavailable) {
      restoreAll();
      return;
    }
    isUnavailable = true;
    destroy();
    restoreAll();
  }

  function initialize() {
    if (isInitialized || isUnavailable) return;
    restoreAll();
    if (navigator.connection && navigator.connection.saveData) {
      isUnavailable = true;
      restoreAll();
      return;
    }
    try {
      isInitialized = true;
      reducedMotionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
      hoverPreference = window.matchMedia("(hover: hover) and (pointer: fine)");
      addMediaPreferenceListener(reducedMotionPreference, handleReducedMotionChange);
      addMediaPreferenceListener(hoverPreference, handleHoverPreferenceChange);
      if (navigator.connection && typeof navigator.connection.addEventListener === "function") {
        navigator.connection.addEventListener("change", handleSaveDataChange);
      }
      document.addEventListener("click", handleSelectionClick, true);
      document.addEventListener("keydown", handleSelectionKeyDown, true);
      document.addEventListener("focusin", handleFocusIn, true);
      document.addEventListener("timeline:imagechange", handleTimelineImageChange);
      window.addEventListener("resize", handleWindowResize, { passive: true });
      document.addEventListener("visibilitychange", handleWindowVisibilityChange);
      if (!isReducedMotionPreferred() && hoverPreference.matches) addPointerListeners();
    } catch {
      failEnhancement();
      restoreAll();
    }
  }

  window.addEventListener("pagehide", handlePageHide);
  window.addEventListener("pageshow", handlePageShow);

  initialize();
})();
