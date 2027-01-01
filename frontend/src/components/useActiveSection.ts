import { useEffect, useRef, useState } from "react";

/** 目前讀到的章節，以及點選章節時要呼叫的 select。 */
export function useActiveSection(sections: { id: string }[]) {
  const [active, setActive] = useState(sections[0]?.id);
  // 剛點選的章節。章節很短時捲動位置分不出是哪一節，以點選的為準，直到使用者自己捲動
  const clicked = useRef<string | null>(null);

  // 標示目前讀到的章節：標題已進入畫面上方三分之一的最後一節；捲到底時是最後一節
  useEffect(() => {
    function onScroll() {
      if (clicked.current) return;
      const { scrollHeight } = document.documentElement;
      const atBottom = window.scrollY + window.innerHeight >= scrollHeight - 2;
      const passed = sections.filter(
        ({ id }) =>
          atBottom ||
          (document.getElementById(id)?.getBoundingClientRect().top ?? Infinity) <
            window.innerHeight / 3,
      );
      setActive((passed.at(-1) ?? sections[0])?.id);
    }
    function clearClicked() {
      clicked.current = null;
    }
    const inputs = ["wheel", "touchmove", "pointerdown", "keydown"];
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    inputs.forEach((type) => window.addEventListener(type, clearClicked, { passive: true }));
    return () => {
      window.removeEventListener("scroll", onScroll);
      inputs.forEach((type) => window.removeEventListener(type, clearClicked));
    };
  }, [sections]);

  function select(id: string) {
    clicked.current = id;
    setActive(id);
  }

  return { active, select };
}
