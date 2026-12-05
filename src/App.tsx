import { BrowserRouter, useLocation } from "react-router-dom";
import { useEffect } from "react";
import Entwurf from "./entwurf/Entwurf";

function ScrollToTop() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (!hash) window.scrollTo(0, 0);
  }, [pathname, hash]);
  return null;
}

function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <Entwurf />
    </BrowserRouter>
  );
}

export default App;
