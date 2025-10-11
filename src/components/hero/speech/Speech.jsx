import { TypeAnimation } from 'react-type-animation';
import { motion } from 'motion/react';

const Speech = () => {
  return (
    <motion.div className='bubbleContainer' animate={{ opacity: [0, 1] }} transition={{ duration: 1 }}>
      <div className="bubble">
        <TypeAnimation
      sequence={[
        1000, // wait 1s before typing...
        'Same substring at the start will only be typed out once, initially.',
        1000, // wait 1s before replacing...
        'I\'ve have been learning programming for 4 years now.',
        1000,
        'My favorite games are HSR, Metaphor Refantazio, Elden Ring, and Cyberpunk 2077...',
        1000,
        'My favorite medias are One Piece, Breaking Bad, and Wall-E.',
        1000
      ]}
      wrapper="span"
      speed={50}
      deletionSpeed={60}
      // omitDeletionAnimation={true}
      repeat={Infinity}
    />
        </div>
          <img src="/man.png" alt="" />
    </motion.div>
  )
}

export default Speech