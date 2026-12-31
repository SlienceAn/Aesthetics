import styles from "./Footer.module.css";

export function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={styles.inner}>
        <p className={styles.main}>
          世界奇觀 Wonders　世紀帝國 II 文明圖鑑，非官方粉絲作品，與 Microsoft / Xbox Game Studios
          無關。遊戲圖像版權屬原權利人
        </p>
        {/* Microsoft Game Content Usage Rules 要求的聲明 */}
        <p lang="en">
          Age of Empires II © Microsoft Corporation. Wonders was created under Microsoft&apos;s{" "}
          <a href="https://www.xbox.com/en-us/developers/rules">Game Content Usage Rules</a> using
          assets from Age of Empires II, and it is not endorsed by or affiliated with Microsoft.
        </p>
        <p>
          資料來源：<a href="https://github.com/SiegeEngineers/aoe2techtree">aoe2techtree</a>
          {" · "}
          <a href="https://ageofempires.fandom.com/">Age of Empires Series Wiki</a>
          {" · "}
          <a href="https://aoestats.io/">aoestats.io</a>
          {" · "}維基百科（CC BY-SA）
        </p>
      </div>
    </footer>
  );
}
