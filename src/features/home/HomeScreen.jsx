import HomeHero from "./components/HomeHero.jsx";
import RoomForm from "./components/RoomForm.jsx";

const HomeScreen = ({ mode, onModeChange, onSubmit, onHowToPlay, onHistory }) => {
  return (
    <section id="home-screen" className="screen home-screen">
      <HomeHero onHowToPlay={onHowToPlay} />
      <RoomForm mode={mode} onModeChange={onModeChange} onSubmit={onSubmit} onHistory={onHistory} />
    </section>
  );
};

export default HomeScreen;
