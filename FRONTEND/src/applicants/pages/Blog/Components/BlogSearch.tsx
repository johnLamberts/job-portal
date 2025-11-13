import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

const BlogSearch = () => {
  const [search, setSearch] = useState<string>("");
  const searchButtonRef = useRef(null);
  const navigate = useNavigate();
  return (
    <div className="flex gap-2">
      <Input
        placeholder="Search Blog"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") searchButtonRef?.current.click();
        }}
      />
      <Button
        ref={searchButtonRef}
        onClick={() => {
          navigate(`/blog/search/${search}`);
          setSearch("");
        }}
      >
        Search
      </Button>
    </div>
  );
};

export default BlogSearch;
