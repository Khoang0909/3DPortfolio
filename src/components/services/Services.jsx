import { useState, useRef } from "react";
import { motion, AnimatePresence, useInView } from "motion/react";
import ComputerModelContainer from "./computer/ComputerModelContainer";
import HollowKnightContainer from "./hollowKnight/HollowKnightContainer";
import AnimatedWorldContainer from "./animatedWorld/AnimatedWorldContainer";
import "./services.css";

const services = [
  {
    id: 1,
    title: "Full-Stack Web Development",
    description: "Creating end-to-end web applications from frontend interfaces to backend systems, databases, and cloud deployment.",
    skills: ["React", "JavaScript", "HTML/CSS", "Firebase", "Git", "Node.js"],
    model: "computer"
  },
  {
    id: 2,
    title: "Creative & Multimedia Design",
    description: "Crafting visual experiences through video editing, photography, UI/UX design, and interactive game development.",
    skills: ["After Effects", "Photoshop", "Figma", "Game Design", "Photography", "UI/UX"],
    model: "hollowKnight"
  },
  {
    id: 3,
    title: "AI & Machine Learning",
    description: "Building intelligent applications with machine learning models, natural language processing, and computer vision technologies.",
    skills: ["Python", "TensorFlow", "OpenAI API", "Computer Vision", "NLP", "Data Science"],
    model: "animatedWorld"
  },
]

const Services = () => {
  const [activeModel, setActiveModel] = useState("computer");
  const titleRef = useRef(null);
  const isInView = useInView(titleRef, { once: false, amount: 0.5 });

  const renderModel = () => {
    switch(activeModel) {
      case "computer":
        return <ComputerModelContainer key="computer" />;
      case "hollowKnight":
        return <HollowKnightContainer key="hollowKnight" />;
      case "animatedWorld":
        return <AnimatedWorldContainer key="animatedWorld" />;
      default:
        return <AnimatedWorldContainer key="default" />;
    }
  };

  const titleVariants = {
    hidden: { 
      opacity: 0, 
      y: -50,
      scale: 0.8
    },
    visible: { 
      opacity: 1, 
      y: 0,
      scale: 1,
      transition: {
        duration: 0.8,
        ease: "easeOut",
        type: "spring",
        stiffness: 100
      }
    }
  };

  return (
    <div className='services'>
      <div className="sSection left">
        <motion.h1 
          ref={titleRef}
          className="sTitle"
          variants={titleVariants}
          initial="hidden"
          animate={isInView ? "visible" : "hidden"}
        >
          What I Can Do
        </motion.h1>
        <div className="serviceList">
          {services.map((service, index) => (
            <motion.div 
              key={service.id} 
              className={`service ${activeModel === service.model ? 'active' : ''}`}
              onClick={() => setActiveModel(service.model)}
              initial={{ opacity: 0, x: -50, rotateY: -15 }}
              animate={isInView ? { 
                opacity: 1, 
                x: 0, 
                rotateY: 0,
                transition: {
                  delay: index * 0.2,
                  duration: 0.6,
                  type: "spring",
                  stiffness: 100
                }
              } : { opacity: 0, x: -50, rotateY: -15 }}
              whileHover={{ 
                scale: 1.02,
                x: 10,
                boxShadow: "0 10px 30px rgba(255, 107, 53, 0.3)",
                transition: { duration: 0.3 }
              }}
              whileTap={{ scale: 0.98 }}
              style={{
                transformStyle: "preserve-3d",
                perspective: "1000px"
              }}
            >
              <motion.h2 
                className="serviceTitle"
                initial={{ y: 20, opacity: 0 }}
                animate={isInView ? {
                  y: 0,
                  opacity: 1,
                  transition: { delay: index * 0.2 + 0.1 }
                } : { y: 20, opacity: 0 }}
              >
                {service.title}
              </motion.h2>
              <motion.p 
                className="serviceDescription"
                initial={{ y: 20, opacity: 0 }}
                animate={isInView ? {
                  y: 0,
                  opacity: 1,
                  transition: { delay: index * 0.2 + 0.2 }
                } : { y: 20, opacity: 0 }}
              >
                {service.description}
              </motion.p>
              <motion.div 
                className="serviceSkills"
                initial={{ y: 20, opacity: 0 }}
                animate={isInView ? {
                  y: 0,
                  opacity: 1,
                  transition: { delay: index * 0.2 + 0.3 }
                } : { y: 20, opacity: 0 }}
              >
                {service.skills.map((skill, skillIndex) => (
                  <motion.span 
                    key={skillIndex} 
                    className="skillTag"
                    initial={{ scale: 0, opacity: 0 }}
                    animate={isInView ? {
                      scale: 1,
                      opacity: 1,
                      transition: { 
                        delay: index * 0.2 + 0.4 + skillIndex * 0.05,
                        type: "spring",
                        stiffness: 200
                      }
                    } : { scale: 0, opacity: 0 }}
                    whileHover={{ 
                      scale: 1.1,
                      y: -3,
                      transition: { duration: 0.2 }
                    }}
                  >
                    {skill}
                  </motion.span>
                ))}
              </motion.div>
            </motion.div>
          ))}
        </div>
      </div>
      <div className="sSection right">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeModel}
            initial={{ x: 300, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: -300, opacity: 0 }}
            transition={{ 
              type: "spring",
              stiffness: 100,
              damping: 20,
              duration: 0.5
            }}
            style={{ width: '100%', height: '100%' }}
          >
            {renderModel()}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  )
}

export default Services