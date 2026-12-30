"use client";

export default function ErrorPage() {
  return (
    <>
      <h1>暫時無法載入資料</h1>
      <p className="lead">後端可能正在啟動，請稍後再試。</p>
      <button type="button" onClick={() => window.location.reload()}>
        重新載入
      </button>
    </>
  );
}
