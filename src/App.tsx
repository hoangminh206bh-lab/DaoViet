import { lazy, Suspense } from "react";
import { HashRouter, Route, Routes } from "react-router-dom";
import Layout from "@/components/Layout";
import Home from "@/pages/Home";
import Region from "@/pages/Region";
import Explore from "@/pages/Explore";
import PlaceDetail from "@/pages/PlaceDetail";
import NotFound from "@/pages/NotFound";
import { Favorites, Journal } from "@/pages/Personal";
import { Credits, Feedback } from "@/pages/Info";

const MapPage = lazy(() => import("@/pages/MapPage"));
const Trip = lazy(() => import("@/pages/Trip"));

const Fallback = () => <div className="vh-full flex items-center justify-center pt-20 text-mute"><span className="skeleton">…</span></div>;

// HashRouter: tương thích GitHub Pages và mọi thư mục con, không cần cấu hình máy chủ.
export default function App() {
  return (
    <HashRouter>
      <Suspense fallback={<Fallback />}>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<Home />} />
            <Route path="vung/:id" element={<Region />} />
            <Route path="dia-danh" element={<Explore />} />
            <Route path="dia-danh/:id" element={<PlaceDetail />} />
            <Route path="ban-do" element={<MapPage />} />
            <Route path="chuyen-di" element={<Trip />} />
            <Route path="yeu-thich" element={<Favorites />} />
            <Route path="nhat-ky" element={<Journal />} />
            <Route path="gop-y" element={<Feedback />} />
            <Route path="ghi-cong" element={<Credits />} />
            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
      </Suspense>
    </HashRouter>
  );
}
