import React from "react";

const Post = ({ title, author, summary, cover, createdAt, _id, index = 0 }) => {
  const isEven = index % 2 === 0;
  return (
    <div
      className={`card card-side bg-base-100 shadow-sm mb-6 ${
        isEven ? "flex-row" : "flex-row-reverse"
      }`}
    >
      {/* แก้ไขส่วน figure และ img ตรงนี้ครับ */}
      <figure className="w-1/3 min-w-[200px] max-w-[300px]"> 
        <img 
          src={cover} 
          alt={title} 
          className="w-full h-full object-cover aspect-square"
        />
      </figure>

      <div className="card-body w-2/3">
        <h2 className="card-title text-xl">{title}</h2>
        <p className="text-sm text-gray-500">
          {author.username} | {new Date(createdAt).toLocaleDateString()}
        </p>
        <p className="line-clamp-3">{summary}</p>
        <div className="card-actions justify-end">
          <a href={"post/" + _id} className="btn btn-primary btn-sm">
            More
          </a>
        </div>
      </div>
    </div>
  );
};

export default Post;