import React from "react";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import Home from "./index";

describe("documentation homepage", () => {
  it("offers direct paths to installation, architecture and the API", () => {
    render(<Home />);

    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    expect(
      screen.getByRole("link", { name: /Install the agent/ }),
    ).toHaveAttribute("href", "/docs/Agent/install-infrastructure");
    expect(
      screen.getByRole("link", { name: /Understand the architecture/ }),
    ).toHaveAttribute("href", "/docs/Overview/system-architecture");
    expect(screen.getByRole("link", { name: /API reference/ })).toHaveAttribute(
      "href",
      "/docs/Swagger-API/aegis-ai-gateway-api",
    );
  });
});
