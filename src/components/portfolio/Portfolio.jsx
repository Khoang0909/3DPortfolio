import { useEffect, useState, useRef } from "react";
import "./portfolio.css";
import { motion, useInView, useScroll, useTransform } from "motion/react";


const items = [
  {
    id: 1,
    img: "/p1.png",
    title:"Mandelbrot Set Fractal Visualizer",
    desc:"Python fractal visualizer using Pygame. Interactive Mandelbrot set exploration with zoom, pan, and customizable iteration depth. Made for fun and practice of JavaScript and Python.",
    link:"https://github.com/Khoang0909/Mandelbrot",
    tags: ["Python", "Pygame", "Fractals", "Mathematics", "Algorithms", "Visualization"],
    colorFrom: "black",
    colorTo: "black"
  },
  {
    id: 2,
    img: "/p2.png",
    title:"Google Drive Clone",
    desc:"Built a Google Drive-style web application with secure Google OAuth 2.0 authentication. Implemented file upload and real-time cloud storage using Firebase Storage, allowing users to store and access files instantly. Designed a responsive React frontend with user-friendly interface. ",
    link:"https://github.com/OreoSu6oi/google-drive-clone-build",
    tags: ["React", "Firebase", "HTML", "CSS", "OAuth 2.0"],
    colorFrom: "darkblue",
    colorTo: "blue"
  },
  {
    id: 3,
    img: "/p3.png",
    title:"Generative-AI Notes App (UGAHacks X)",
    desc:"Developed a lecture-assisted web app that integrated facial recognition and speech-to-text, automating the creation of class notes for students. Implemented real-time transcription and AI-powered summarization. Incorporated Pinata's API for decentralized data storage. No link due to being a private repo.",
    link:"No link due to being a private repo.",
    tags: ["JavaScript", "React", "AI", "Speech-to-Text", "Facial Recognition", "Pinata API"],
    colorFrom: "red",
    colorTo: "white"
  },
];

const imgVariants = {
  initial: {
    x: -500,
    y: 200,
    opacity: 0,
    scale: 0.8,
    rotateY: -45,
  },
  animate: {
    x: 0,
    y: 0,
    opacity: 1,
    scale: 1,
    rotateY: 0,
    transition: {
      duration: 0.8,
      ease: [0.6, 0.05, 0.01, 0.9],
    },
  },
};

const textVariants = {
  initial: {
    x: 500,
    y: 200,
    opacity: 0,
    scale: 0.8,
    rotateY: 45,
  },
  animate: {
    x: 0,
    y: 0,
    opacity: 1,
    scale: 1,
    rotateY: 0,
    transition: {
      duration: 0.8,
      ease: [0.6, 0.05, 0.01, 0.9],
      staggerChildren: 0.1,
    },
  },
};

const ListItem = ({ item }) => {
  const ref = useRef();

  const isInView = useInView(ref, { margin: "-200px" });

  const gradientStyle = {
    background: `linear-gradient(135deg, ${item.colorFrom}, ${item.colorTo})`,
    WebkitBackgroundClip: "text",
    WebkitTextFillColor: "transparent",
    backgroundClip: "text",
  };

  return (
    <div className="pItem" ref={ref}>
      <motion.div
        variants={imgVariants}
        animate={isInView ? "animate" : "initial"}
        className="pImg"
      >
        <img src={item.img} alt="" />
      </motion.div>
      <motion.div
        variants={textVariants}
        animate={isInView ? "animate" : "initial"}
        className="pText"
      >
        <motion.h1 variants={textVariants} style={gradientStyle}>{item.title}</motion.h1>
        <motion.p variants={textVariants}>{item.desc}</motion.p>
        <motion.a variants={textVariants} href={item.link}>
          <button style={{...gradientStyle, borderColor: item.colorFrom}}>View Project</button>
        </motion.a>
      </motion.div>
    </div>
  );
};

const Portfolio = () => {
  const [containerDistance, setContainerDistance] = useState(0);

  useEffect(() => {
    if(ref.current) {
      const rect = ref.current.getBoundingClientRect();
      setContainerDistance(rect.left);
    }
  }, [])
  
  const ref = useRef(null);

  const { scrollYProgress } = useScroll({ target: ref });

  const xTranslate = useTransform(
    scrollYProgress,
    [0, 0.75],
    [0, -window.innerWidth * items.length + 2]
  );

  return (
    <div className="portfolio" ref={ref}>
      <motion.div className="pList" style={{ x: xTranslate }}>
        <div 
        className="empty" 
        style={{ 
          width: window.innerWidth - containerDistance,
          flexShrink: 0 }} 
        />
        {items.map((item) => (
          <ListItem item={item} key={item.id} />
        ))}
      </motion.div>
      <section />
      <section />
      <section />
      <div className="pProgress">
        <svg width="100%" height="100%" viewBox="0 0 160 160">
          <circle
            cx="80"
            cy="80"
            r="70"
            fill="none"
            stroke="rgba(255, 255, 255, 0.1)"
            strokeWidth={20}
          />
          <motion.circle
            cx="80"
            cy="80"
            r="70"
            fill="none"
            stroke="#ff6b35"
            strokeWidth={20}
            style={{ pathLength: scrollYProgress }}
            transform="rotate(-90 80 80)"
            strokeLinecap="round"
            filter="drop-shadow(0 0 8px rgba(255, 107, 53, 0.8))"
          />
        </svg>
      </div>
    </div>
  );
};

export default Portfolio;