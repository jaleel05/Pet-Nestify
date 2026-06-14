import React, { createContext, useContext, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

interface AnimationContextType {
  animateTransition: boolean;
  triggerTransition: () => void;
}

const AnimationContext = createContext<AnimationContextType>({
  animateTransition: true,
  triggerTransition: () => {},
});

export const useAnimation = () => useContext(AnimationContext);

export const LayoutAnimationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [animateTransition, setAnimateTransition] = useState(true);

  const triggerTransition = () => {
    setAnimateTransition(false);
    setTimeout(() => setAnimateTransition(true), 50);
  };

  return (
    <AnimationContext.Provider value={{ animateTransition, triggerTransition }}>
      <AnimatePresence mode="wait">
        {children}
      </AnimatePresence>
    </AnimationContext.Provider>
  );
};

export const PageWrapper: React.FC<{ children: React.ReactNode; id: string }> = ({ children, id }) => {
  return (
    <motion.div
      key={id}
      initial={{ opacity: 0, y: 15, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -15, scale: 0.98 }}
      transition={{ 
        type: 'spring',
        stiffness: 260,
        damping: 25,
        duration: 0.35 
      }}
      className="w-full"
    >
      {children}
    </motion.div>
  );
};

export const FadeInUp: React.FC<{ children: React.ReactNode; delay?: number; duration?: number }> = ({ 
  children, 
  delay = 0, 
  duration = 0.4 
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ 
        duration, 
        delay, 
        ease: [0.16, 1, 0.3, 1] 
      }}
    >
      {children}
    </motion.div>
  );
};

export const HoverScale: React.FC<{ children: React.ReactNode; className?: string }> = ({ 
  children, 
  className = "" 
}) => {
  return (
    <motion.div
      whileHover={{ y: -4, scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      transition={{ type: 'spring', stiffness: 300, damping: 20 }}
      className={className}
    >
      {children}
    </motion.div>
  );
};
