import { useEffect } from "react";
export default function useAppScripts() {
  useEffect(() => {
    // --- Cursor Follower ---
    const follower = document.querySelector(".cursor-follower");
    let mouseX = 0,
      mouseY = 0,
      followerX = 0,
      followerY = 0;

    if (follower) {
      document.addEventListener("mousemove", (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;
      });

      const animateFollower = () => {
        followerX += (mouseX - followerX) * 0.15;
        followerY += (mouseY - followerY) * 0.15;
        follower.style.left = `${followerX}px`;
        follower.style.top = `${followerY}px`;
        requestAnimationFrame(animateFollower);
      };
      animateFollower();
    }

    return () => {
      // window.removeEventListener("scroll", handleScroll);
      // window.removeEventListener("scroll", handleTopbarScroll);
      // document.removeEventListener("click", handleOutsideClick);
      // sidebar?.removeEventListener("click", handleDropdownClick);
      // hamburger?.removeEventListener("click", openSidebar);
      // closeBtn?.removeEventListener("click", closeSidebar);
      // overlay?.removeEventListener("click", closeSidebar);
    };
  }, []);
}
