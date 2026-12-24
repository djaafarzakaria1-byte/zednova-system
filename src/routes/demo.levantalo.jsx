import { createFileRoute } from "@tanstack/react-router";
import LevantaloPage from "@/components/demo/levantalo/LevantaloPage";

export const Route = createFileRoute("/demo/levantalo")({
  head: () => ({
    meta: [
      { title: "عيادات ليفنتالو — جلدية وليزر وتجميل وأسنان في الرياض" },
      {
        name: "description",
        content:
          "عيادات ليفنتالو، مجمع أوركيد سنتر، حي الصحافة، الرياض. جلدية، ليزر، بشرة، تجميل، وأسنان. احجز موعدك عبر واتساب.",
      },
    ],
  }),
  component: LevantaloPage,
});