import Header from "@components/header/header";
import styles from "./App.module.css";
import Main from "@components/main/main";
import Gradient from "@components/gradient/gradient";
import SmoothScroll from "@components/smooth-scroll/smooth-scroll";
import Footer from "@components/footer/footer";
import PostPage from "@components/post-page/post-page";
import NotFound from "@components/not-found/not-found";
import { parseRoute } from "@components/shared/routing";

function App() {
  // Every page is a separate prerendered HTML file, so the route is read once
  // from the URL; links between pages are ordinary page loads.
  const { route } = parseRoute(window.location.pathname, import.meta.env.BASE_URL);
  const isHome = route.page === "home";

  return (
    <>
      <div className={styles.app}>
        <Header isHome={isHome} />
        <SmoothScroll />
        <Gradient />
        {route.page === "home" && <Main />}
        {route.page === "post" && <PostPage slug={route.slug} />}
        {route.page === "not-found" && <NotFound />}
      </div>
      <Footer />
    </>
  );
}

export default App;
