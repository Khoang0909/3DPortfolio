import { useState, useRef } from "react";
import { motion, AnimatePresence, useInView } from "motion/react";
import ComputerModelContainer from "./computer/ComputerModelContainer";
import HollowKnightContainer from "./hollowKnight/HollowKnightContainer";
import AnimatedWorldContainer from "./animatedWorld/animatedWorldContainer";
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
          {services.map((service) => (
            <div 
              key={service.id} 
              className={`service ${activeModel === service.model ? 'active' : ''}`}
              onClick={() => setActiveModel(service.model)}
            >
              <h2 className="serviceTitle">{service.title}</h2>
              <p className="serviceDescription">{service.description}</p>
              <div className="serviceSkills">
                {service.skills.map((skill, index) => (
                  <span key={index} className="skillTag">{skill}</span>
                ))}
              </div>
            </div>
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