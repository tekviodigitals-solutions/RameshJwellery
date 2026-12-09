import { createFileRoute } from "@tanstack/react-router";
import { CatalogPage } from "@/components/catalog-page";

export const Route = createFileRoute("/shop/$category")({
  head: ({ params }) => {
    const title = params.category
      .replace(/-/g, " ")
      .replace(/\b\w/g, (letter) => letter.toUpperCase());
    return { meta: [{ title: `${title} — Soni Rameshchandra & Sons` }] };
  },
  component: CategoryRoute,
});

function CategoryRoute() {
  const { category } = Route.useParams();
  return <CatalogPage category={category} />;
}
