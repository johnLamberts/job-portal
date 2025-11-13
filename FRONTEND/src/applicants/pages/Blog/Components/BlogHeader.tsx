import BlogBreadcrumbs from "./BlogBreadcrumbs";
import BlogNavigation from "./BlogNavigation";
import BlogSearch from "./BlogSearch";


const BlogHeader = () => {
  return (
    <div className="flex flex-col gap-2 ml-2">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 m-2 mr-4">
        <div className="w-full sm:w-auto overflow-x-auto">
          <BlogBreadcrumbs />
        </div>
        <div className="w-full sm:w-auto sm:ml-auto">
          <BlogSearch />
        </div>
      </div>
      <BlogNavigation />
    </div>
  );
};

export default BlogHeader;
