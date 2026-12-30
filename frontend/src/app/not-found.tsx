import Link from "next/link";

export default function NotFound() {
  return (
    <>
      <h1>找不到這個頁面</h1>
      <Link href="/">回首頁</Link>
    </>
  );
}
