import { createBrowserRouter } from "react-router";
import { LandingPage } from "./components/LandingPage";
import { CapturePage } from "./components/CapturePage";
import { PreviewPage } from "./components/PreviewPage";

export const router = createBrowserRouter([
  {
    path: "/",
    Component: LandingPage,
  },
  {
    path: "/capture",
    Component: CapturePage,
  },
  {
    path: "/preview",
    Component: PreviewPage,
  },
]);
