import { Suspense } from "react";
import "./hero.css";
import Shape from "./Shape";
import Speech from "./speech/Speech";
import { motion } from "motion/react"
import { Canvas } from "@react-three/fiber";

const awardVariants = {
  initial: {
    x: -100,
    opacity: 0,
  },
  animate: {
    x: 0,
    opacity: 1,
    transition: {
      duration: 0.5,
      staggerChildren: 0.2,
    }
  }
};
const followVariants  = {
  initial: {
    y: -100,
    opacity: 0,
  },
  animate: {
    y: 0,
    opacity: 1,
    transition: {
      duration: 0.5,
      staggerChildren: 0.2,
    }
  }
};

const Hero = () => {
  return (
    <div className='hero'>
      <div className="hSection left">
        {/* TITLE */}
        <motion.h1 
          initial={{ y: -100, opacity:0}} 
          animate={{ y: 0, opacity:1}} 
          transition={{ duration:1}} 
          className="hTitle">
          Hello there,<br />
          <span>I&apos;m Kenneth</span>
        </motion.h1>
        {/* AWARDS */}
        <motion.div 
          variants={awardVariants} 
          initial="initial" 
          animate="animate" 
          className="awards"
          style={{
            transformStyle: "preserve-3d",
            perspective: "1000px"
          }}
        >
          <motion.h2 
            variants={awardVariants}
            whileHover={{ 
              scale: 1.05,
              x: 10,
              transition: { duration: 0.3 }
            }}
          >
            Ameuter Developer and Designer
          </motion.h2>
          <motion.p 
            variants={awardVariants}
            whileHover={{ 
              scale: 1.02,
              x: 5,
              transition: { duration: 0.3 }
            }}
          >
            Welcome to my profile and I&apos;m computer science student @ UGA 2027.
          </motion.p>
          <motion.div variants={awardVariants} className="awardList">
            <motion.img 
              variants={awardVariants} 
              src="/award1.png" 
              alt=""
              whileHover={{ 
                scale: 1.2,
                rotate: 10,
                y: -5,
                boxShadow: "0 10px 20px rgba(255, 107, 53, 0.4)",
                transition: { duration: 0.3 }
              }}
            />
            <motion.img 
              variants={awardVariants} 
              src="/award2.png" 
              alt=""
              whileHover={{ 
                scale: 1.2,
                rotate: -10,
                y: -5,
                boxShadow: "0 10px 20px rgba(255, 107, 53, 0.4)",
                transition: { duration: 0.3 }
              }}
            />
            <motion.img 
              variants={awardVariants} 
              src="/award3.png" 
              alt=""
              whileHover={{ 
                scale: 1.2,
                rotate: 10,
                y: -5,
                boxShadow: "0 10px 20px rgba(255, 107, 53, 0.4)",
                transition: { duration: 0.3 }
              }}
            />
          </motion.div>
        </motion.div>
        {/* SCROLL SVG */}
        <motion.a 
        animate={{ y:[0,5], opacity:[0,1,0] }} 
        transition={{
          repeat: Infinity, 
          duration: 4, 
          ease:"easeInOut"}} 
        href="#services" 
        className="scroll"
        >
          <svg
            width="50px"
            height="50px"
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              fill="none"
              d="M5 9C5 5.13401 8.13401 2 12 2C15.866 2 19 5.13401 19 9V15C19 18.866 15.866 22 12 22C8.13401 22 5 18.866 5 15V9Z"
              stroke="white"
              strokeWidth="1"
            />
          <motion.path
            animate={{ y:[0,5] }}
              transition={{
              repeat: Infinity, 
              duration: 4, 
              ease:"easeInOut"
            }} 
            d="M12 5V8"
            stroke="white"
            strokeWidth="1"
            strokeLinecap="round"
            />
          </svg>
        </motion.a>
      </div>
      <div className="hSection right">
        { /* FOLLOW */}
        <motion.div 
        variants={followVariants} 
        initial="initial"
        animate="animate"
        className="follow">
          <motion.a 
            variants={followVariants} 
            href="https://www.instagram.com/kennxth_o"
            target="_blank"
            rel="noopener noreferrer"
            whileHover={{ 
              scale: 1.3,
              rotate: 5,
              transition: { duration: 0.2 }
            }}
            whileTap={{ scale: 0.9 }}
          >
            <img src="/instagram.png" alt="Instagram" />
          </motion.a>
          <motion.a 
            variants={followVariants} 
            href="https://www.linkedin.com/in/kenneth-hoang05/"
            target="_blank"
            rel="noopener noreferrer"
            whileHover={{ 
              scale: 1.3,
              rotate: -5,
              transition: { duration: 0.2 }
            }}
            whileTap={{ scale: 0.9 }}
          >
            <img src="/linkedin.png" alt="LinkedIn" />
          </motion.a>
          <motion.a 
            variants={followVariants} 
            href="https://github.com/Khoang0909"
            target="_blank"
            rel="noopener noreferrer"
            whileHover={{ 
              scale: 1.3,
              rotate: 5,
              transition: { duration: 0.2 }
            }}
            whileTap={{ scale: 0.9 }}
          >
            <img src="/github.png" alt="GitHub" />
          </motion.a>
          <motion.div className="followTextContainer">
            <div className="followText">FOLLOW ME</div>
          </motion.div>
        </motion.div>
        { /* BUBBLE */}
        <Speech />
        {/* CERTIFICATE */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1 }}
          className="certificate"
        >
          <img src="/certificate.png" alt="" className="certificate" />
          Carpe diem
          <br />
          Sapere aude
          <br />
          Learning never exhausts the mind.
        </motion.div>
        { /* CONTACT BUTTON*/}
        <motion.a 
          href="#contact" 
          className="contactButton" 
          animate={{
            x:[200, 0],
            opacity:[0,1]
          }} 
          transition={{
            duration: 2,
          }}
          whileHover={{ 
            scale: 1.1,
            transition: { duration: 0.3 }
          }}
          whileTap={{ scale: 0.95 }}
        >
          <motion.div 
          className="contactButton" 
          animate={{ rotate: [0, 360] }} 
          transition={{ 
          duration: 10, 
          repeat: Infinity, 
          ease: "linear" }}
          style={{
            transformStyle: "preserve-3d"
          }}
          >
            <svg viewBox="0 0 200 200" width="150" height="150">
              <circle cx="100" cy="100" r="90" fill="orange" />
              <path
                id="innerCirclePath"
                fill="none"
                d="M 100,100 m -60,0 a 60,60 0 1,1 120,0 a 60,60 0 1, 1 -120,0"
              />
              <text className="circleText">
                <textPath href="#innerCirclePath">Hire Now •</textPath>
              </text>
              <text className="circleText">
                <textPath href="#innerCirclePath" startOffset="44%">Contact me •</textPath>
              </text>
            </svg>
            <div className="arrow">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                width="50"
                height="50"
                fill="none"
                stroke="black"
                strokeWidth="2"
              >
                <line x1="6" y1="18" x2="18" y2="6" />
                <polyline points="9 6 18 6 18 15" />
              </svg>
            </div>
          </motion.div>
        </motion.a>
      </div>
      <div className="bg">
        {/* 3d effect */}
        <Canvas>
          <Suspense fallback="Enter now...">
            <Shape />
          </Suspense>
        </Canvas>
        <div className="hImg">
        <img src="/hero.png" alt="Kenneth Hoang" />
        </div>
      </div>
    </div>
  )
}
export default Hero