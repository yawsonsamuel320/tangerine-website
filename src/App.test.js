import { render, screen } from "@testing-library/react";
import App from "./App";

const catalog = {
  generatedAt: "2026-01-01T00:00:00Z",
  markets: [
    { id: "madina-market", name: "Madina Market", type: "Market", isMall: false, deliveryDays: [1, 3, 6], cutoffHour: 12, ratingCount: 0 },
  ],
  shops: [
    { id: "s1", name: "Melva's Shop", category: "Groceries", marketId: "madina-market", hours: [], prepTimeMins: 30, ratingCount: 0 },
  ],
  products: [
    { id: "p1", shopId: "s1", name: "Jasmine Rice 5kg", imageUrl: "https://example.com/rice.jpg", price: 120, category: "Rice", variants: [], isPopular: true, isOutOfStock: false },
  ],
};

beforeEach(() => {
  global.fetch = jest.fn(() =>
    Promise.resolve({ ok: true, json: () => Promise.resolve(catalog) })
  );
  window.scrollTo = jest.fn();
});

test("home page shows the headline and the catalogue", async () => {
  render(<App />);
  expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(/the market/i);
  expect(await screen.findByText("Jasmine Rice 5kg")).toBeInTheDocument();
  expect(screen.getAllByText("Madina Market").length).toBeGreaterThan(0);
});
