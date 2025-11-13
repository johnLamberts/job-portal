import React from "react";

type Props = {};

const topEmployers = [
  {
    link: "https://upload.wikimedia.org/wikipedia/commons/4/4a/Logo_2013_Google.png", // Google logo
  },

  {
    link: "https://upload.wikimedia.org/wikipedia/commons/a/a9/Amazon_logo.svg", // Amazon logo
  },
  {
    link: "https://upload.wikimedia.org/wikipedia/commons/0/05/Facebook_Logo_%282019%29.png", // Meta (Facebook) logo
  },
  {
    link: "https://upload.wikimedia.org/wikipedia/commons/f/fa/Apple_logo_black.svg", // Apple logo
  },
  {
    link: "https://upload.wikimedia.org/wikipedia/commons/7/71/Spotify.png", // Spotify logo
  },

  {
    link: "https://1000logos.net/wp-content/uploads/2021/05/IBM-logo.png", // IBM logo
  },
];

const TopEmployers = (props: Props) => {
  return (
    <div className="my-7">
      <div className="container mx-auto">
        <h3 className="text-center text-2xl text-muted-foreground font-semibold mb-4">
          Our Top Employers
        </h3>
        <div className="flex justify-center items-start space-x-7">
          {topEmployers.map((employer, index) => (
            <img
              key={index}
              src={employer.link}
              alt="Top Employer Logo"
              className="w-16 h-16 object-contain"
            />
          ))}
        </div>
      </div>
    </div>
  );
};

export default TopEmployers;
