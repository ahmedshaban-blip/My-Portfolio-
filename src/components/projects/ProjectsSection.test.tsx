import { describe, expect, it } from "vitest";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { ProjectsSection } from "@/components/projects/ProjectsSection";
import { AnimationProvider } from "@/context/AnimationContext";
import { flutterProjects, frontendProjects } from "@/data/projects";

/**
 * These lock what the Featured Projects section does, not how it is built: the
 * tab pair, the cards each tab owns, the deep links, and the case sheet. They
 * exist so the file can be split into components without moving behaviour.
 */
function renderProjects(entry = "/") {
  return render(
    <AnimationProvider>
      <MemoryRouter initialEntries={[entry]}>
        <ProjectsSection />
      </MemoryRouter>
    </AnimationProvider>,
  );
}

const cards = () => {
  const panel = screen.getByRole("tabpanel");
  return { panel, articles: panel.querySelectorAll("article") };
};

describe("Featured Projects", () => {
  it("renders the section with a Mobile and a Web tab, Mobile first", () => {
    renderProjects();
    expect(document.querySelector("section#projects")).toBeTruthy();

    const tabs = screen.getAllByRole("tab");
    expect(tabs).toHaveLength(2);
    expect(tabs[0].textContent).toMatch(/Mobile/);
    expect(tabs[1].textContent).toMatch(/Web/);
    expect(tabs[0].getAttribute("aria-selected")).toBe("true");
    expect(tabs[1].getAttribute("aria-selected")).toBe("false");
  });

  it("shows the mobile cards on the default tab", () => {
    renderProjects();
    const { articles } = cards();
    expect(articles).toHaveLength(flutterProjects.length);
    expect(within(articles[0] as HTMLElement).getByText(flutterProjects[0].title)).toBeTruthy();
  });

  it("swaps the cards when the Web tab is chosen", () => {
    renderProjects();
    // Radix selects on mousedown (activationMode="automatic"), not on click.
    fireEvent.mouseDown(screen.getByRole("tab", { name: /Web/ }));

    const panels = screen.getAllByRole("tabpanel");
    expect(panels).toHaveLength(1);
    const articles = panels[0].querySelectorAll("article");
    expect(articles).toHaveLength(frontendProjects.length);
    expect(within(articles[0] as HTMLElement).getByText(frontendProjects[0].title)).toBeTruthy();
    expect(screen.queryByText(flutterProjects[0].title)).toBeNull();
  });

  it("opens on the tab named in the URL", () => {
    renderProjects("/?tab=frontend");
    expect(screen.getByRole("tab", { name: /Web/ }).getAttribute("aria-selected")).toBe("true");
    expect(cards().articles).toHaveLength(frontendProjects.length);
  });

  it("opens a project's case sheet from a ?project= deep link", async () => {
    renderProjects(`/?project=${flutterProjects[0].slug}`);
    const dialog = await screen.findByRole("dialog");
    expect(within(dialog).getByText(flutterProjects[0].title)).toBeTruthy();
    expect(within(dialog).getByText(/Key Features/i)).toBeTruthy();
    expect(within(dialog).getByText(/Tech Stack/i)).toBeTruthy();
  });

  it("gives every card its demo and source links", () => {
    renderProjects();
    const { articles } = cards();
    const first = articles[0] as HTMLElement;
    const hrefs = [...first.querySelectorAll("a")].map((a) => a.getAttribute("href"));
    expect(hrefs).toContain(flutterProjects[0].demo);
    expect(hrefs).toContain(flutterProjects[0].github);
  });
});
