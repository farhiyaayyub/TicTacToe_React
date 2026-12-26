import { useState } from "react";
import HomeHero from "./components/HomeHero.jsx";
import HowToPlayModal from "./components/HowToPlayModal.jsx";
import RoomForm from "./components/RoomForm.jsx";

const HomeScreen = ({ mode, onModeChange, onSubmit, onHistory }) => {
  const [isHowToOpen, setIsHowToOpen] = useState(false);

  return (
    <section id="home-screen" className="screen home-screen">
      <HomeHero onHowToPlay={() => setIsHowToOpen(true)} />
      <RoomForm mode={mode} onModeChange={onModeChange} onSubmit={onSubmit} onHistory={onHistory} />
      {isHowToOpen && <HowToPlayModal onClose={() => setIsHowToOpen(false)} />}
    </section>
  );
};

export default HomeScreen;
