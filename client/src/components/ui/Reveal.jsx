import { motion } from 'framer-motion';
import { EASE } from '@/constants/motion';

/** Shared motion presets so every page animates with the same rhythm. */
const fadeUpVariants = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: EASE } },
};

const staggerVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.07, delayChildren: 0.05 } },
};

/** Fades + lifts its children into view the first time they scroll on screen. */
export function Reveal({ as = 'div', delay = 0, className, children, ...props }) {
  const Component = motion[as];
  return (
    <Component
      className={className}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.15 }}
      variants={fadeUpVariants}
      transition={{ delay }}
      {...props}
    >
      {children}
    </Component>
  );
}

/** Container that staggers any <StaggerItem> children as it scrolls into view. */
export function Stagger({ as = 'div', className, children, ...props }) {
  const Component = motion[as];
  return (
    <Component
      className={className}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.1 }}
      variants={staggerVariants}
      {...props}
    >
      {children}
    </Component>
  );
}

export function StaggerItem({ as = 'div', className, children, ...props }) {
  const Component = motion[as];
  return (
    <Component className={className} variants={fadeUpVariants} {...props}>
      {children}
    </Component>
  );
}
