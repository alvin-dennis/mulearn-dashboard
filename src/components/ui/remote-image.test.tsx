import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { RemoteImage } from "./remote-image";

function renderImage(src: string | null) {
  render(
    <RemoteImage
      src={src}
      alt="Logo"
      width={40}
      height={40}
      fallback={<span>Initials</span>}
    />,
  );
}

describe("RemoteImage", () => {
  it("optimizes images from known hosts", () => {
    renderImage("https://media.mulearn.org/logo.png");
    expect(screen.getByAltText("Logo").getAttribute("src")).toContain(
      "/_next/image",
    );
  });

  it("loads images from other hosts directly instead of throwing", () => {
    renderImage("https://images.example.com/logo.png");
    expect(screen.getByAltText("Logo")).toHaveAttribute(
      "src",
      "https://images.example.com/logo.png",
    );
  });

  it.each([null, "", "not a url"])("shows the fallback for %j", (src) => {
    renderImage(src);
    expect(screen.getByText("Initials")).toBeInTheDocument();
  });

  it("shows the fallback when the image fails to load", () => {
    renderImage("https://media.mulearn.org/missing.png");
    fireEvent.error(screen.getByAltText("Logo"));
    expect(screen.getByText("Initials")).toBeInTheDocument();
  });
});
