import { useEffect } from "react";

// TypeScript declaration for particles.js
declare global {
  interface Window {
    particlesJS: any;
  }
}

interface ParticlesBackgroundProps {
  theme: "light" | "dark";
}

const ParticlesBackground: React.FC<ParticlesBackgroundProps> = ({ theme }) => {
  // Initialize particles.js
  useEffect(() => {
    const initializeParticles = () => {
      if (window.particlesJS) {
        window.particlesJS("particles-js", {
          particles: {
            number: {
              value: 80,
              density: {
                enable: true,
                value_area: 800,
              },
            },
            color: {
              value: "#ffffff",
            },
            shape: {
              type: "circle",
            },
            opacity: {
              value: theme === "dark" ? 0.4 : 0.6,
              random: true,
              anim: {
                enable: true,
                speed: 1,
                opacity_min: 0.1,
                sync: false,
              },
            },
            size: {
              value: 3,
              random: true,
              anim: {
                enable: true,
                speed: 2,
                size_min: 0.5,
                sync: false,
              },
            },
            line_linked: {
              enable: true,
              distance: 150,
              color: "#ffffff",
              opacity: theme === "dark" ? 0.2 : 0.3,
              width: 1,
            },
            move: {
              enable: true,
              speed: 2,
              direction: "none",
              random: false,
              straight: false,
              out_mode: "out",
              bounce: false,
              attract: {
                enable: true,
                rotateX: 600,
                rotateY: 1200,
              },
            },
          },
          interactivity: {
            detect_on: "canvas",
            events: {
              onhover: {
                enable: true,
                mode: "grab",
              },
              onclick: {
                enable: true,
                mode: "bubble",
              },
              resize: true,
            },
            modes: {
              grab: {
                distance: 200,
                line_linked: {
                  opacity: 0.6,
                },
              },
              bubble: {
                distance: 400,
                size: 20,
                duration: 2,
                opacity: 0.8,
                speed: 3,
              },
            },
          },
          retina_detect: true,
        });
      }
    };

    // Initialize particles after a short delay to ensure DOM is ready
    const timer = setTimeout(() => {
      initializeParticles();
    }, 100);

    return () => clearTimeout(timer);
  }, [theme]);

  return (
    <div
      id="particles-js"
      style={{
        position: "absolute",
        top: 0,
        left: 0,
        width: "100%",
        height: "100%",
        zIndex: 1,
      }}
    />
  );
};

export default ParticlesBackground;
