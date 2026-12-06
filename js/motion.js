const activeAnimations = new WeakMap();
const animationElements = new Set();
const finalKeyframes = new WeakMap();

export function readMotionToken(tokenName) {
  return getComputedStyle(document.documentElement).getPropertyValue(tokenName).trim();
}

export function isReducedMotionPreferred() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function convertMotionDurationToMilliseconds(token) {
  if (typeof token === "number") return Math.min(420, Math.max(0, token));
  const valueToken = String(token).trim();
  const value = Number.parseFloat(valueToken);
  if (!Number.isFinite(value)) return 160;
  const duration = valueToken.endsWith("s") && !valueToken.endsWith("ms") ? value * 1000 : value;
  return Math.min(420, Math.max(0, duration));
}

function readMotionDuration(tokenName) {
  return convertMotionDurationToMilliseconds(readMotionToken(tokenName));
}

function applyFinalKeyframe(element, keyframes) {
  const frames = Array.isArray(keyframes) ? keyframes : [keyframes];
  const finalFrame = frames.at(-1);
  for (const [property, value] of Object.entries(finalFrame)) {
    if (["offset", "easing", "composite", "computedOffset"].includes(property)) continue;
    element.style[property] = value;
  }
}

function clearAnimation(element, animation) {
  if (activeAnimations.get(element) !== animation) return;
  activeAnimations.delete(element);
  finalKeyframes.delete(element);
  animationElements.delete(element);
  animation.cancel();
}

function finishAnimation(element) {
  const animation = activeAnimations.get(element);
  if (!animation) return;
  applyFinalKeyframe(element, finalKeyframes.get(element));
  try {
    animation.finish();
  } catch {
    clearAnimation(element, animation);
  }
}

function finishAllAnimations() {
  for (const element of animationElements) finishAnimation(element);
}

const detachedAnimationObserver = new MutationObserver(() => {
  for (const element of animationElements) {
    if (!element.isConnected) finishAnimation(element);
  }
});

detachedAnimationObserver.observe(document.documentElement, { childList: true, subtree: true });
document.addEventListener("visibilitychange", () => {
  if (document.hidden) finishAllAnimations();
});
window.matchMedia("(prefers-reduced-motion: reduce)").addEventListener("change", (event) => {
  if (event.matches) finishAllAnimations();
});

export function animateElement(element, keyframes, options = {}) {
  const currentAnimation = activeAnimations.get(element);
  if (currentAnimation) currentAnimation.cancel();
  if (isReducedMotionPreferred() || document.hidden || !element.isConnected) {
    applyFinalKeyframe(element, keyframes);
    return null;
  }

  const animation = element.animate(keyframes, {
    ...options,
    duration: convertMotionDurationToMilliseconds(options.duration ?? readMotionDuration("--motion-standard")),
    easing: options.easing ?? readMotionToken("--ease-standard"),
    fill: "both"
  });
  activeAnimations.set(element, animation);
  finalKeyframes.set(element, Array.isArray(keyframes) ? keyframes.at(-1) : keyframes);
  animationElements.add(element);
  animation.addEventListener("finish", () => clearAnimation(element, animation), { once: true });
  animation.addEventListener("cancel", () => clearAnimation(element, animation), { once: true });
  return animation;
}

function groupRevealElements(elements) {
  const groups = new Map();
  for (const element of elements) {
    const group = element.closest(".row, .time-group, .featured-section, .developer-gallery, .university-intro") || element.parentElement;
    const members = groups.get(group) || [];
    members.push(element);
    groups.set(group, members);
  }
  return groups;
}

export function revealOnScroll(elements) {
  if (!("IntersectionObserver" in window)) return;
  const delays = new Map();
  for (const members of groupRevealElements(elements).values()) {
    members.forEach((element, index) => delays.set(element, Math.min(index, 5) * 60));
  }
  const observer = new IntersectionObserver((entries, currentObserver) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      animateElement(entry.target, [
        { opacity: 0, transform: "translateY(6px)" },
        { opacity: 1, transform: "translateY(0)" }
      ], { duration: readMotionDuration("--motion-standard"), delay: delays.get(entry.target) });
      currentObserver.unobserve(entry.target);
    }
  }, { threshold: 0.15, rootMargin: "0px 0px -8% 0px" });
  for (const element of delays.keys()) observer.observe(element);
}

export function pressFeedback(element) {
  let pressed = false;
  let transformBeforePress = "none";
  const press = () => {
    if (pressed || isReducedMotionPreferred()) return;
    pressed = true;
    transformBeforePress = getComputedStyle(element).transform;
    animateElement(element, [
      { transform: transformBeforePress },
      { transform: "scale(0.97)" }
    ], { duration: readMotionDuration("--motion-instant") });
  };
  const release = () => {
    if (!pressed) return;
    pressed = false;
    const restoreTransform = element.matches(":hover, :focus-visible") ? transformBeforePress : "none";
    animateElement(element, [
      { transform: getComputedStyle(element).transform },
      { transform: restoreTransform }
    ], { duration: readMotionDuration("--motion-instant") });
  };
  element.addEventListener("pointerdown", press);
  element.addEventListener("pointerup", release);
  element.addEventListener("pointerleave", release);
  element.addEventListener("pointercancel", release);
  element.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") press();
  });
  element.addEventListener("keyup", release);
  element.addEventListener("blur", release);
}

function moveIndicator(indicator, target) {
  if (!indicator || !target) return null;
  const indicatorBox = indicator.parentElement.getBoundingClientRect();
  const targetBox = target.getBoundingClientRect();
  const offsetX = targetBox.left - indicatorBox.left + indicator.parentElement.scrollLeft;
  const offsetY = targetBox.top - indicatorBox.top + indicator.parentElement.scrollTop;
  const transform = `translate(${offsetX}px, ${offsetY}px)`;
  const previousTransform = getComputedStyle(indicator).transform;
  const previousOpacity = getComputedStyle(indicator).opacity;
  const alreadyPositioned = indicator.dataset.offsetX === String(offsetX)
    && indicator.dataset.offsetY === String(offsetY)
    && indicator.dataset.width === String(targetBox.width)
    && indicator.dataset.height === String(targetBox.height);
  indicator.style.width = `${targetBox.width}px`;
  indicator.style.height = `${targetBox.height}px`;
  indicator.style.transform = transform;
  indicator.style.opacity = "1";
  indicator.dataset.offsetX = String(offsetX);
  indicator.dataset.offsetY = String(offsetY);
  indicator.dataset.width = String(targetBox.width);
  indicator.dataset.height = String(targetBox.height);
  if (alreadyPositioned) return null;
  if (indicator.dataset.positioned !== "true") {
    indicator.dataset.positioned = "true";
    return null;
  }
  return animateElement(indicator, [
    { transform: previousTransform, opacity: previousOpacity },
    { transform, opacity: 1 }
  ], { duration: readMotionDuration("--motion-quick") });
}

export function animateChipSelection(indicator, selectedChip) {
  return moveIndicator(indicator, selectedChip);
}

export function animateTimelineIndicator(indicator, selectedMarker) {
  return moveIndicator(indicator, selectedMarker);
}

export function animateImageReveal(image) {
  image.classList.add("loaded");
  if (image.hasAttribute("data-tilt-active")) return null;
  return animateElement(image, [{ opacity: 0 }, { opacity: 1 }], {
    duration: readMotionDuration("--motion-standard")
  });
}

export function animatePageLeave() {
  document.body.style.opacity = "0";
  document.body.style.transform = "translateY(-6px)";
  return animateElement(document.body, [
    { opacity: 1, transform: "translateY(0)" },
    { opacity: 0, transform: "translateY(-6px)" }
  ], { duration: readMotionDuration("--motion-quick"), easing: readMotionToken("--ease-exit") });
}

export function animatePageEnter() {
  return animateElement(document.body, [
    { opacity: 0, transform: "translateY(6px)" },
    { opacity: 1, transform: "translateY(0)" }
  ], { duration: readMotionDuration("--motion-standard") });
}

export function animateDialogOpen(dialog) {
  dialog.style.removeProperty("opacity");
  dialog.style.removeProperty("transform");
  return animateElement(dialog, [
    { opacity: 0, transform: "scale(0.96)" },
    { opacity: 1, transform: "scale(1)" }
  ], { duration: readMotionDuration("--motion-standard") });
}

export async function animateDialogClose(dialog) {
  dialog.style.opacity = "0";
  dialog.style.transform = "scale(0.96)";
  const animation = animateElement(dialog, [
    { opacity: 1, transform: "scale(1)" },
    { opacity: 0, transform: "scale(0.96)" }
  ], { duration: readMotionDuration("--motion-quick"), easing: readMotionToken("--ease-exit") });
  if (!animation) {
    if (dialog.open) dialog.close();
    return;
  }
  try {
    await animation.finished;
  } catch {
    return;
  }
  if (dialog.isConnected && dialog.open) dialog.close();
}

export function animateToast(element, visible) {
  const keyframes = visible
    ? [{ opacity: 0, transform: "translateY(8px)" }, { opacity: 1, transform: "translateY(0)" }]
    : [{ opacity: 1, transform: "translateY(0)" }, { opacity: 0, transform: "translateY(8px)" }];
  const token = visible ? "--motion-standard" : "--motion-quick";
  return animateElement(element, keyframes, { duration: readMotionDuration(token) });
}
