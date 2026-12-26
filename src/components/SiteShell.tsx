import Footer from "./Footer";
import Header from "./Header";
import { OrganizationLd } from "./JsonLd";
import Preloader from "./Preloader";
import SiteOverlays from "./SiteOverlays";

// Marks the intro as seen before first paint, so it plays once per visit rather than on every load.
const INTRO_ONCE = `try{if(sessionStorage.intro)document.documentElement.classList.add("seen");sessionStorage.intro=1}catch(e){}`;

/** What surrounds every public page. The private /studio area does without it. */
export default function SiteShell({ children }: { children: React.ReactNode }) {
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: INTRO_ONCE }} />
      <OrganizationLd />
      <a href="#top" className="skip">Skip to content</a>
      {/* Shown once per visit; the layout stays mounted between pages. */}
      <Preloader />
      <div className="progress" aria-hidden="true"><span /></div>
      <Header />
      {children}
      <Footer />
      <SiteOverlays />
    </>
  );
}
