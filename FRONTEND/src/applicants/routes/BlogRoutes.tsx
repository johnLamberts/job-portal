import { Route, Routes } from "react-router-dom"
import BlogLayout from "../pages/Blog/BlogLayout"
import { lazy, Suspense } from "react";
import { ApplicantLoader } from "../shared/ApplicantLoader";

const BlogCategory = lazy(() => import("../pages/Blog/BlogCountry"));
const AllBlog = lazy(() => import("../pages/Blog/AllBlog"));
const BlogSearchResult = lazy(() => import("../pages/Blog/BlogSearchResult"));
const BlogArticle = lazy(() => import("../pages/Blog/BlogArticle"));

const BlogRoutes = () => {
  return <BlogLayout>
    <Routes>
       <Route
        index
        element={
          <Suspense fallback={<ApplicantLoader />}>
            <AllBlog />
          </Suspense>
        }
      />
       <Route
        path="/:country"
        element={
          <Suspense fallback={<ApplicantLoader />}>
            <AllBlog />
          </Suspense>
        }
      />
      <Route
        path="/:country/:category"
        element={
          <Suspense fallback={<ApplicantLoader />}>
            <BlogCategory />
          </Suspense>
        }
      />
      <Route
        path="/search/:searchVal"
        element={
          <Suspense fallback={<ApplicantLoader />}>
            <BlogSearchResult />
          </Suspense>
        }
      />
      <Route
        path="/:country/:category/:articleId"
        element={
          <Suspense fallback={<ApplicantLoader />}>
            <BlogArticle />
          </Suspense>
        }
      />
    </Routes>
  </BlogLayout>
}

export default BlogRoutes;
