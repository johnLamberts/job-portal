import { useEffect } from "react";
import { useLocation } from "react-router-dom"

const ScrollToTop = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    console.log("Scrolling to top for:", pathname);

    // Try different known scroll containers
    const scrollTargets = [
      document.querySelector('[data-radix-scroll-area-viewport]'), // ShadCN ScrollArea viewport
      document.querySelector(".main-scroll-container"),             // fallback (MainLayout)
    ];

    const scrollEl = scrollTargets.find(Boolean);

    if (scrollEl) {
      scrollEl.scrollTo({ top: 0, left: 0, behavior: "smooth" });
    } else {
      
    }
  }, [pathname]);

  return null;
};


export default ScrollToTop;
