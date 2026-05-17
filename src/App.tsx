import { useRef, useEffect, useState } from 'react';
import Lenis from '@studio-freight/lenis';
import { motion, useScroll, useTransform, AnimatePresence } from 'motion/react';
import { useProgress } from '@react-three/drei';
import Scene from './components/Scene';

export const scrollState = {
  activeSection: 0,
  progress: 0,
  scrollY: 0
};

function LoadingScreen({ onComplete }: { onComplete: () => void }) {
  const { progress } = useProgress();
  const [isFinished, setIsFinished] = useState(false);

  useEffect(() => {
    if (progress === 100 && !isFinished) {
      const timeout = setTimeout(() => {
        setIsFinished(true);
        onComplete();
      }, 600); // slight delay to show 100%
      return () => clearTimeout(timeout);
    }
  }, [progress, isFinished, onComplete]);

  return (
    <AnimatePresence>
      {!isFinished && (
        <motion.div
          key="loader"
          exit={{ opacity: 0, y: "-100%" }}
          transition={{ duration: 1, ease: [0.76, 0, 0.24, 1] }}
          className="fixed inset-0 z-[999] bg-secondary-black flex flex-col justify-center items-center pointer-events-auto"
        >
          <div className="overflow-hidden mb-12">
            <motion.h1 
              initial={{ y: "100%" }}
              animate={{ y: "0%" }}
              transition={{ duration: 1, ease: [0.76, 0, 0.24, 1] }}
              className="text-5xl md:text-7xl font-black uppercase tracking-tighter"
            >
              Trend<span className="text-primary-blue font-serif italic font-medium lowercase ml-2">tise</span>
            </motion.h1>
          </div>
          
          <div className="flex flex-col items-center">
            <div className="w-64 h-[1px] bg-white/10 relative overflow-hidden">
              <motion.div 
                className="absolute top-0 left-0 h-full bg-white"
                initial={{ width: "0%" }}
                animate={{ width: `${progress}%` }}
                transition={{ duration: 0.3 }}
              />
            </div>
            <div className="w-64 flex justify-between mt-4 text-[10px] tracking-[0.3em] font-mono text-white/50 uppercase">
              <span>Loading Experience</span>
              <span>{Math.round(progress)}%</span>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default function App() {
  const scrollRef = useRef<HTMLDivElement>(null);

  const [mousePosition, setMousePosition] = useState({ x: -100, y: -100 });
  const [cursorVariant, setCursorVariant] = useState("default");
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    // Professional Lenis Configuration for buttery smooth scroll
    const lenis = new Lenis({
      lerp: 0.1, // slightly faster lerp
      wheelMultiplier: 1, // natural scroll speed
      smoothWheel: true,
    } as any);

    function raf(time: number) {
      lenis.raf(time);
      scrollState.scrollY = window.scrollY;
      scrollState.progress = window.scrollY / (document.body.scrollHeight - window.innerHeight || 1);
      requestAnimationFrame(raf);
    }

    requestAnimationFrame(raf);

    // Stop Lenis while loading
    if (!isLoaded) {
      lenis.stop();
    } else {
      lenis.start();
    }

    const handleMouseMove = (e: MouseEvent) => {
      setMousePosition({ x: e.clientX, y: e.clientY });
    };
    
    window.addEventListener("mousemove", handleMouseMove);

    return () => {
      lenis.destroy();
      window.removeEventListener("mousemove", handleMouseMove);
    };
  }, [isLoaded]);

  const handleSectionEnter = (index: number) => {
    scrollState.activeSection = index;
  };

  const { scrollY } = useScroll();
  const heroY = useTransform(scrollY, [0, 1000], [0, 300]);
  const heroOpacity = useTransform(scrollY, [0, 500], [1, 0]);

  const cursorVariants = {
    default: {
      x: mousePosition.x - 8,
      y: mousePosition.y - 8,
      scale: 1,
      mixBlendMode: "difference" as const
    },
    hover: {
      x: mousePosition.x - 24,
      y: mousePosition.y - 24,
      scale: 3,
      backgroundColor: "#2954FF",
      mixBlendMode: "normal" as const,
      opacity: 0.5
    }
  };

  const textEnter = () => setCursorVariant("hover");
  const textLeave = () => setCursorVariant("default");

  return (
    <div ref={scrollRef} className="bg-secondary-black text-accent-white font-sans selection:bg-primary-blue selection:text-white cursor-none">
      
      {/* Custom Cursor */}
      <motion.div
        className="fixed top-0 left-0 w-4 h-4 bg-white rounded-full z-[100] pointer-events-none"
        variants={cursorVariants}
        animate={cursorVariant}
        transition={{ type: "tween", ease: "backOut", duration: 0.15 }}
      />

      <LoadingScreen onComplete={() => setIsLoaded(true)} />

      {/* 3D Background */}
      <Scene />

      {/* Foreground Content */}
      <main className="relative z-10 w-full overflow-x-hidden pt-12 md:pt-0">
        {/* NavBar */}
        <nav className="fixed top-0 left-0 right-0 p-6 md:p-10 flex justify-between items-center z-50 pointer-events-none mix-blend-difference">
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={isLoaded ? { opacity: 1, y: 0 } : { opacity: 0, y: -20 }}
            transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
            className="text-xl md:text-2xl font-black tracking-tighter pointer-events-auto cursor-none"
            onMouseEnter={textEnter}
            onMouseLeave={textLeave}
          >
            TRENDTISE.
          </motion.div>
          <motion.ul 
            initial={{ opacity: 0, y: -20 }}
            animate={isLoaded ? { opacity: 1, y: 0 } : { opacity: 0, y: -20 }}
            transition={{ duration: 1, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
            className="flex space-x-8 text-xs md:text-sm font-semibold uppercase tracking-widest pointer-events-auto"
          >
            <li><a href="#" onMouseEnter={textEnter} onMouseLeave={textLeave} className="hover:text-primary-blue transition-colors duration-300">Work</a></li>
            <li><a href="#" onMouseEnter={textEnter} onMouseLeave={textLeave} className="hover:text-primary-blue transition-colors duration-300">Studio</a></li>
            <li><a href="#" onMouseEnter={textEnter} onMouseLeave={textLeave} className="hover:text-primary-blue transition-colors duration-300">Contact</a></li>
          </motion.ul>
        </nav>

        {/* 1. HERO SECTION */}
        <motion.section 
          onViewportEnter={() => handleSectionEnter(0)}
          viewport={{ margin: "-50% 0px -50% 0px" }}
          className="min-h-[100svh] flex flex-col items-center justify-center px-4 md:px-8 relative pt-20"
        >
          <motion.div style={{ y: heroY, opacity: heroOpacity }} className="text-center w-full max-w-7xl mx-auto mix-blend-difference pointer-events-none z-10">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 40 }}
              animate={isLoaded ? { opacity: 1, scale: 1, y: 0 } : { opacity: 0, scale: 0.95, y: 40 }}
              transition={{ duration: 1.5, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
            >
              <h1 className="text-[14vw] md:text-[10vw] font-black leading-[0.8] tracking-tighter uppercase mb-4" onMouseEnter={textEnter} onMouseLeave={textLeave}>
                Trend<span className="text-primary-blue font-serif italic font-medium lowercase ml-2">tise</span>
              </h1>
              <p className="mt-8 text-lg md:text-2xl font-light tracking-wide text-neutral-light-gray max-w-2xl mx-auto" onMouseEnter={textEnter} onMouseLeave={textLeave}>
                Shape the Trend. Drive the Tise.
              </p>
            </motion.div>
          </motion.div>
          <motion.div
            initial={{ opacity: 0 }}
            animate={isLoaded ? { opacity: 1 } : { opacity: 0 }}
            transition={{ duration: 1, delay: 1.5 }}
            className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center mix-blend-difference pointer-events-none"
          >
            <span className="text-[10px] uppercase tracking-[0.3em] text-neutral-light-gray mb-3 pb-2">Scroll to explore</span>
            <div className="w-[1px] h-12 bg-white/30 overflow-hidden">
              <motion.div 
                animate={{ y: ["-100%", "100%"] }}
                transition={{ repeat: Infinity, duration: 1.5, ease: "linear" }}
                className="w-full h-full bg-white"
              />
            </div>
          </motion.div>
        </motion.section>

        {/* 2. TRUST / BRAND AUTHORITY SECTION */}
        <motion.section 
          onViewportEnter={() => handleSectionEnter(1)}
          viewport={{ margin: "-50% 0px -50% 0px" }}
          className="min-h-[40vh] flex flex-col items-center justify-center px-6 md:px-24 py-20 bg-secondary-black/50 backdrop-blur-md border-t border-white/5"
        >
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-10%" }}
            transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
            className="text-sm font-semibold uppercase tracking-widest text-neutral-medium-gray mb-12"
          >
            Trusted by forward-thinking brands
          </motion.p>
          <div className="flex flex-wrap justify-center items-center gap-10 md:gap-24 opacity-60 grayscale hover:grayscale-0 transition-all duration-700">
            {['Vogue', 'Spotify', 'Nike', 'Wired', 'LVMH'].map((brand, i) => (
              <motion.div
                key={brand}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-10%" }}
                transition={{ duration: 0.8, delay: i * 0.1, ease: [0.16, 1, 0.3, 1] }}
                className="text-2xl md:text-3xl font-serif font-bold tracking-tighter"
              >
                {brand}
              </motion.div>
            ))}
          </div>
        </motion.section>

        {/* 3. SERVICES SECTION */}
        <motion.section 
          onViewportEnter={() => handleSectionEnter(2)}
          viewport={{ margin: "-50% 0px -50% 0px" }}
          className="min-h-screen py-32 px-6 md:px-24 relative"
        >
          <div className="max-w-7xl mx-auto">
            <motion.h2 
              initial={{ opacity: 0, x: -50 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: "-20%" }}
              transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
              className="text-5xl md:text-8xl font-black uppercase tracking-tighter mb-20 leading-[0.9]"
            >
              Our <br/><span className="text-primary-blue">Arsenal.</span>
            </motion.h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {[
                { title: 'SEO', desc: 'Dominate search rankings.' },
                { title: 'Google Ads', desc: 'Precision paid acquisition.' },
                { title: 'Meta Ads', desc: 'High-converting social campaigns.' },
                { title: 'Shopify', desc: 'Premium e-commerce experiences.' },
                { title: 'WordPress', desc: 'Robust CMS solutions.' },
                { title: 'Social Media', desc: 'Engaging brand narratives.' },
                { title: 'GMB Optimization', desc: 'Local search supremacy.' },
                { title: 'Branding', desc: 'Distinctive visual identities.' }
              ].map((service, i) => (
                <motion.div
                  key={service.title}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-10%" }}
                  transition={{ duration: 0.8, delay: i * 0.05, ease: [0.16, 1, 0.3, 1] }}
                  className="group p-8 rounded-2xl bg-white/5 border border-white/10 hover:bg-white/10 hover:border-primary-blue/50 transition-all duration-500 backdrop-blur-sm relative overflow-hidden"
                  onMouseEnter={textEnter}
                  onMouseLeave={textLeave}
                >
                  <div className="absolute inset-0 bg-gradient-to-br from-primary-blue/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                  <h3 className="text-2xl font-bold mb-3 relative z-10">{service.title}</h3>
                  <p className="text-neutral-light-gray text-sm relative z-10">{service.desc}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </motion.section>

        {/* 4. ABOUT SECTION */}
        <motion.section 
          onViewportEnter={() => handleSectionEnter(3)}
          viewport={{ margin: "-50% 0px -50% 0px" }}
          className="min-h-[80vh] flex items-center justify-center px-6 md:px-24 py-32 bg-black/40 backdrop-blur-lg border-y border-white/5 relative overflow-hidden"
        >
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true, margin: "-20%" }}
            transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
            className="max-w-4xl text-center relative z-10"
          >
            <p className="text-2xl md:text-5xl font-light leading-snug tracking-tight">
              We are an <span className="font-bold text-white">elite collective</span> of designers, engineers, and strategists. We don't just follow trends—we <span className="text-primary-blue font-serif italic">engineer</span> them.
            </p>
          </motion.div>
        </motion.section>

        {/* 5. PROCESS SECTION */}
        <motion.section 
          onViewportEnter={() => handleSectionEnter(4)}
          viewport={{ margin: "-50% 0px -50% 0px" }}
          className="min-h-screen py-32 px-6 md:px-24 relative"
        >
          <div className="max-w-7xl mx-auto">
            <h2 className="text-4xl md:text-6xl font-bold mb-24 uppercase tracking-tighter">The Process</h2>
            <div className="space-y-32 border-l border-white/10 pl-8 md:pl-16 ml-4 md:ml-8">
              {['Discover', 'Strategize', 'Build', 'Scale'].map((step, i) => (
                <motion.div 
                  key={step}
                  initial={{ opacity: 0, x: -50 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, margin: "-20%" }}
                  transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
                  className="relative"
                >
                  <div className="absolute -left-[33px] md:-left-[65px] top-2 w-4 h-4 rounded-full bg-primary-blue shadow-[0_0_15px_#2954FF]" />
                  <span className="text-primary-blue font-mono font-bold tracking-widest text-sm uppercase mb-4 block">Phase 0{i + 1}</span>
                  <h3 className="text-5xl md:text-7xl font-black uppercase tracking-tighter mb-6">{step}</h3>
                  <p className="text-xl text-neutral-light-gray max-w-xl font-light leading-relaxed">
                    Executing with precision. We ensure every detail aligns with the overarching architecture of your brand's growth trajectory.
                  </p>
                </motion.div>
              ))}
            </div>
          </div>
        </motion.section>

        {/* 6. PORTFOLIO SECTION */}
        <motion.section 
          onViewportEnter={() => handleSectionEnter(5)}
          viewport={{ margin: "-50% 0px -50% 0px" }}
          className="min-h-[120vh] py-32 bg-black/80 backdrop-blur-md relative"
        >
          <div className="px-6 md:px-24 mb-20 max-w-7xl mx-auto flex justify-between items-end">
            <h2 className="text-5xl md:text-8xl font-black uppercase tracking-tighter leading-[0.9]">Selected<br/>Work.</h2>
            <p className="text-neutral-medium-gray uppercase tracking-widest text-sm pb-2 hidden md:block">Drag to explore</p>
          </div>
          
          {/* Horizontal scroll container mock - premium presentation */}
          <div className="flex overflow-x-auto gap-8 px-6 md:px-24 pb-20 snap-x snap-mandatory hide-scrollbar pb-10">
            {[1, 2, 3, 4].map((item) => (
              <motion.div 
                key={item}
                initial={{ opacity: 0, scale: 0.95 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true, margin: "-10%" }}
                transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                className="min-w-[85vw] md:min-w-[40vw] h-[60vh] snap-center rounded-3xl bg-neutral-dark-gray/50 border border-white/10 relative overflow-hidden group cursor-none"
                onMouseEnter={textEnter}
                onMouseLeave={textLeave}
              >
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent z-10" />
                <div className="absolute inset-x-0 bottom-0 p-8 z-20 transform translate-y-4 group-hover:translate-y-0 transition-transform duration-500">
                  <span className="text-primary-blue text-xs font-bold tracking-widest uppercase block mb-3 opacity-0 group-hover:opacity-100 transition-opacity duration-500 delay-100">E-Commerce</span>
                  <h3 className="text-3xl md:text-4xl font-bold tracking-tight mb-2">Project Zero</h3>
                  <p className="text-neutral-light-gray opacity-0 group-hover:opacity-100 transition-opacity duration-500 delay-200">A complete digital transformation.</p>
                </div>
                {/* Image placeholder */}
                <div className="absolute inset-0 bg-gradient-to-br from-neutral-medium-gray/20 to-secondary-black group-hover:scale-105 transition-transform duration-1000 ease-out" />
              </motion.div>
            ))}
          </div>
        </motion.section>

        {/* 7. RESULTS / STATS SECTION */}
        <motion.section 
          onViewportEnter={() => handleSectionEnter(6)}
          viewport={{ margin: "-50% 0px -50% 0px" }}
          className="py-32 px-6 md:px-24 border-t border-white/5 relative"
        >
          <div className="grid grid-cols-2 md:grid-cols-4 gap-12 max-w-7xl mx-auto">
            {[
              { value: '300+', label: 'Projects Shipped' },
              { value: '$50M+', label: 'Revenue Generated' },
              { value: '98%', label: 'Client Retention' },
              { value: '12+', label: 'Industry Awards' }
            ].map((stat, i) => (
              <motion.div 
                key={stat.label}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-20%" }}
                transition={{ duration: 0.8, delay: i * 0.1, ease: [0.16, 1, 0.3, 1] }}
                className="text-center md:text-left"
              >
                <div className="text-5xl md:text-7xl font-black tracking-tighter mb-4 text-white drop-shadow-[0_0_15px_rgba(255,255,255,0.2)]">{stat.value}</div>
                <div className="text-sm uppercase tracking-widest text-primary-blue font-bold">{stat.label}</div>
              </motion.div>
            ))}
          </div>
        </motion.section>

        {/* 8. TESTIMONIAL SECTION */}
        <motion.section 
          onViewportEnter={() => handleSectionEnter(7)}
          viewport={{ margin: "-50% 0px -50% 0px" }}
          className="py-32 px-6 md:px-24 bg-black/60 relative"
        >
          <div className="max-w-4xl mx-auto text-center">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true, margin: "-20%" }}
              transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
            >
              <div className="text-6xl text-primary-blue font-serif mb-8 leading-none opacity-50">"</div>
              <h3 className="text-3xl md:text-5xl font-light leading-tight mb-12">
                TrendTise completely redefined our digital presence. Their approach to 3D and interaction design increased our conversions by 300% in the first quarter.
              </h3>
              <div className="uppercase tracking-widest text-sm font-bold">
                Sarah Jenkins <span className="text-neutral-medium-gray px-2">|</span> CMO at TechFlow
              </div>
            </motion.div>
          </div>
        </motion.section>

        {/* 9. FINAL CTA SECTION */}
        <motion.section 
          onViewportEnter={() => handleSectionEnter(8)}
          viewport={{ margin: "-50% 0px -50% 0px" }}
          className="min-h-screen flex flex-col items-center justify-center text-center px-4 relative overflow-hidden"
        >
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ margin: "-20%" }}
            transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 max-w-5xl mx-auto"
          >
            <h2 className="text-[12vw] md:text-[8vw] font-black uppercase tracking-tighter leading-[0.9] mb-12 mix-blend-difference">
              Ready To <br/><span className="text-primary-blue drop-shadow-[0_0_40px_rgba(41,84,255,0.8)]">Grow Smarter?</span>
            </h2>
            <button 
              className="relative overflow-hidden px-12 py-6 bg-white text-black rounded-full text-sm md:text-lg font-black tracking-widest uppercase group hover:scale-105 active:scale-95 transition-all duration-500 shadow-[0_0_30px_rgba(255,255,255,0.3)] hover:shadow-[0_0_50px_rgba(41,84,255,0.8)] cursor-none"
              onMouseEnter={textEnter}
              onMouseLeave={textLeave}
            >
              <span className="relative z-10 transition-colors duration-500 group-hover:text-white">Book A Free Strategy Call</span>
              <div className="absolute inset-0 bg-primary-blue transform translate-y-full group-hover:translate-y-0 transition-transform duration-500 ease-out z-0" />
            </button>
          </motion.div>
        </motion.section>

        {/* Footer */}
        <footer className="py-12 px-6 md:px-24 flex flex-col md:flex-row justify-between items-center text-neutral-medium-gray text-xs tracking-widest uppercase border-t border-white/10 bg-black backdrop-blur-md relative z-10">
          <p className="mb-4 md:mb-0">&copy; {new Date().getFullYear()} TrendTise Agency. All rights reserved.</p>
          <div className="flex space-x-6 relative z-50">
            <a href="#" onMouseEnter={textEnter} onMouseLeave={textLeave} className="hover:text-white transition-colors cursor-none">Twitter</a>
            <a href="#" onMouseEnter={textEnter} onMouseLeave={textLeave} className="hover:text-white transition-colors cursor-none">LinkedIn</a>
            <a href="#" onMouseEnter={textEnter} onMouseLeave={textLeave} className="hover:text-white transition-colors cursor-none">Instagram</a>
          </div>
        </footer>
      </main>
    </div>
  );
}

