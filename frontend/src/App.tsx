const mvpItems = [
  "104 场比赛赛程",
  "可解释胜平负概率",
  "开球前积分竞猜",
  "赛后自动计分",
  "排行榜与后台运营",
];

export default function App() {
  return (
    <main className="min-h-screen bg-slate-950 text-slate-100">
      <section className="mx-auto flex min-h-screen w-full max-w-5xl flex-col justify-center px-6 py-12">
        <p className="text-sm font-medium uppercase tracking-wide text-emerald-300">
          2026 World Cup Pick'em
        </p>
        <h1 className="mt-4 max-w-3xl text-4xl font-semibold leading-tight sm:text-5xl">
          2026 世界杯竞猜平台
        </h1>
        <p className="mt-5 max-w-2xl text-lg leading-8 text-slate-300">
          一个面向世界杯赛程、可解释预测和非现金积分竞猜的全栈应用。当前工程已准备好让
          Codex 按 issue 自动开发、验证并创建 PR。
        </p>
        <ul className="mt-8 grid gap-3 sm:grid-cols-2">
          {mvpItems.map((item) => (
            <li
              className="rounded border border-slate-700 bg-slate-900 px-4 py-3 text-sm text-slate-200"
              key={item}
            >
              {item}
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
