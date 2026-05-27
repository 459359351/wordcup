import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import App from "../src/App";

describe("App", () => {
  it("renders the project heading", () => {
    render(<App />);

    expect(screen.getByRole("heading", { name: "2026 世界杯竞猜平台" })).toBeInTheDocument();
  });

  it("describes the non-cash pick'em MVP surface", () => {
    render(<App />);

    expect(screen.getByText("开球前积分竞猜")).toBeInTheDocument();
    expect(screen.getByText("可解释胜平负概率")).toBeInTheDocument();
  });
});
