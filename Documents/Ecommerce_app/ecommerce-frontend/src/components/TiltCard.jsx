import { useState } from "react";
import { motion, useMotionTemplate, useMotionValue, useReducedMotion, useSpring } from "motion/react";

const spring = { stiffness: 170, damping: 24, mass: 0.7 };

function TiltCard({
  image,
  alt,
  topLabel,
  children,
  onClick,
  className = "",
  perspective = 1200,
  maxRotate = 4,
  imageTravel = 7,
  hoverScale = 1.025,
}) {
  const reducedMotion = useReducedMotion();
  const [hovered, setHovered] = useState(false);
  const rotateXTarget = useMotionValue(0);
  const rotateYTarget = useMotionValue(0);
  const imageXTarget = useMotionValue(0);
  const imageYTarget = useMotionValue(0);
  const scaleTarget = useMotionValue(1);
  const highlightXTarget = useMotionValue(50);
  const highlightYTarget = useMotionValue(50);
  const rotateX = useSpring(rotateXTarget, spring);
  const rotateY = useSpring(rotateYTarget, spring);
  const imageX = useSpring(imageXTarget, spring);
  const imageY = useSpring(imageYTarget, spring);
  const imageScale = useSpring(scaleTarget, spring);
  const highlightX = useSpring(highlightXTarget, spring);
  const highlightY = useSpring(highlightYTarget, spring);
  const highlight = useMotionTemplate`radial-gradient(circle at ${highlightX}% ${highlightY}%, rgba(255,255,255,.16), transparent 36%)`;

  function reset() {
    setHovered(false);
    rotateXTarget.set(0);
    rotateYTarget.set(0);
    imageXTarget.set(0);
    imageYTarget.set(0);
    scaleTarget.set(1);
    highlightXTarget.set(50);
    highlightYTarget.set(50);
  }

  function move(event) {
    if (reducedMotion || event.pointerType === "touch") return;
    const bounds = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width;
    const y = (event.clientY - bounds.top) / bounds.height;
    const horizontal = x * 2 - 1;
    const vertical = y * 2 - 1;
    rotateXTarget.set(-vertical * maxRotate);
    rotateYTarget.set(horizontal * maxRotate);
    imageXTarget.set(-horizontal * imageTravel);
    imageYTarget.set(-vertical * imageTravel);
    highlightXTarget.set(x * 100);
    highlightYTarget.set(y * 100);
  }

  function enter(event) {
    if (event.pointerType === "touch") return;
    setHovered(true);
    if (!reducedMotion) scaleTarget.set(hoverScale);
  }

  return (
    <motion.button
      type="button"
      onClick={onClick}
      onPointerEnter={enter}
      onPointerMove={move}
      onPointerLeave={reset}
      onBlur={reset}
      onFocus={() => setHovered(true)}
      className={`group relative isolate overflow-hidden text-left [transform-style:preserve-3d] ${className}`}
      style={{ rotateX, rotateY, transformPerspective: perspective }}
      animate={{ boxShadow: hovered ? "0 26px 60px rgba(20,32,25,.18)" : "0 8px 22px rgba(20,32,25,.06)" }}
      transition={spring}
    >
      <motion.img src={image} alt={alt} loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover" style={{ x: imageX, y: imageY, scale: imageScale }} />
      <div className="absolute inset-0 bg-gradient-to-t from-[#142019]/90 via-[#142019]/10 to-transparent transition duration-500 group-hover:from-[#142019]/95" />
      {!reducedMotion && <motion.div className="pointer-events-none absolute inset-0 mix-blend-soft-light" style={{ background: highlight }} />}
      <div className="absolute inset-x-0 top-0 flex items-center justify-between p-5 text-white sm:p-6 [transform:translateZ(2px)]">
        <span className="text-[10px] font-black uppercase tracking-[.22em]">{topLabel}</span>
        <motion.span animate={{ x: hovered ? 3 : 0, backgroundColor: hovered ? "#c5a46d" : "rgba(0,0,0,.1)" }} transition={spring} className="grid h-9 w-9 place-items-center rounded-full border border-white/40 backdrop-blur"><i className={`h-px w-4 transition-colors ${hovered ? "bg-[#142019]" : "bg-white"}`} /></motion.span>
      </div>
      <motion.div className="absolute inset-x-0 bottom-0 [transform:translateZ(3px)]">{children}</motion.div>
    </motion.button>
  );
}

export default TiltCard;
