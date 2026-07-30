import { createBrowserRouter } from "react-router";
import { Home } from "./pages/Home";
import { Spreadsheet } from "./pages/Spreadsheet";

export const router = createBrowserRouter([
  {
    path: "/",
    Component: Home,
  },
  {
    path: "/spreadsheet/:id",
    Component: Spreadsheet,
  },
]);
