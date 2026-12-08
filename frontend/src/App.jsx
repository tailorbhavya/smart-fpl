
import Header from "./components/Header.jsx";
import Footer from "./components/footer.jsx";
import usePath from "./hooks/usePath.js";
import Fixtures from "./pages/Fixtures.jsx";
import Home from "./pages/Home.jsx";
import Intelligence from "./pages/Intelligence.jsx";
import Players from "./pages/Players.jsx";
import SignIn from "./pages/SignIn.jsx";
import SignUp from "./pages/SignUp.jsx";
import TeamFixtures from "./pages/TeamFixtures.jsx";

const PAGES = {
  "/fixtures": Fixtures,
  "/intelligence": Intelligence,
  "/players": Players,
  "/signin": SignIn,
  "/signup": SignUp,
};

// "/fixtures/<team>" opens a team page;
// every other path comes from PAGES.
function getPage(path) {
  const clean =
    path.length > 1 ? path.replace(/\/+$/, "") : path;

  if (clean.startsWith("/fixtures/")) {
    const slug = clean.slice("/fixtures/".length);
    return <TeamFixtures key={slug} slug={slug} />;
  }

  const Page = PAGES[clean] ?? Home;
  return <Page />;
}

export default function App() {
  const path = usePath();

  return (
    <>
      <Header />

      <main>
        {getPage(path)}
      </main>

      <Footer />
    </>
  );
}
