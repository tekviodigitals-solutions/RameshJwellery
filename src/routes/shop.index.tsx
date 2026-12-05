import { createFileRoute } from "@tanstack/react-router";
import { CatalogPage } from "@/components/catalog-page";

export const Route = createFileRoute("/shop/")({
  head: () => ({ meta: [{ title: "Shop Jewellery — Soni Rameshchandra & Sons" }] }),
  component: CatalogPage,
});
