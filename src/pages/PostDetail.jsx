import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router";
import Swal from "sweetalert2";
import PostService from "../services/post.service";
import { useContext } from "react";
import { UserContext } from "../context/UserContext";

const PostDetail = () => {
  const { id } = useParams();
  const { userInfo } = useContext(UserContext);
  const navigate = useNavigate();

  const [post, setPost] = useState({
    _id: "",
    title: "",
    summary: "",
    cover: "",
    createdAt: "",
    author: {},
    content: "",
  });
  useEffect(() => {
    const fetchPost = async () => {
      try {
        const response = await PostService.getById(id);
        console.log(response);

        if (response.status === 200) {
          setPost(response.data);
        }
      } catch (error) {
        Swal.fire({
          title: "Post Detail",
          icon: "error",
          text: error?.response?.data?.message || error.message,
        });
      }
    };
    fetchPost();
  }, [id]);

  // ลบบทความ - ถามยืนยันก่อนลบด้วย SweetAlert2
  const handleDeletePost = async () => {
    try {
      // แสดงกล่องยืนยัน "คุณแน่ใจหรือว่าต้องการลบ?"
      const result = await Swal.fire({
        title: "ลบบทความ",
        text: "คุณแน่ใจหรือว่าต้องการลบบทความนี้? การลบไม่สามารถกู้คืนได้",
        icon: "warning",
        showCancelButton: true,
        confirmButtonColor: "#d33",
        cancelButtonColor: "#3085d6",
        confirmButtonText: "ใช่ ลบเลย",
        cancelButtonText: "ยกเลิก",
      });

      // ลบเฉพาะเมื่อผู้ใช้กดยืนยัน
      if (result.isConfirmed) {
        const response = await PostService.deletePost(id);
        if (response.status === 200) {
          // แสดงข้อความสำเร็จ
          Swal.fire({
            title: "ลบบทความ",
            text: "ลบบทความสำเร็จแล้ว",
            icon: "success",
          }).then(() => {
            // กลับไปหน้า Home หลังจากลบเสร็จ
            navigate("/");
          });
        }
      }
    } catch (error) {
      // แสดงข้อความผิดพลาดหากการลบล้มเหลว
      Swal.fire({
        title: "ลบบทความ",
        text: error?.response?.data?.message || error.message,
        icon: "error",
      });
    }
  };
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      {/* ส่วนรูปปก - เล็กลง */}
      {post?.cover && (
        <div className="relative w-full h-60 md:h-72 overflow-hidden bg-gray-300">
          <img
            src={post?.cover}
            alt={post?.title}
            className="w-full h-full object-cover"
          />
          {/* overlay gradient */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent"></div>
        </div>
      )}

      <div className="max-w-2xl mx-auto px-4 py-8 md:py-12">
        {/* ส่วนข้อมูลบทความ */}
        <article className="bg-white rounded-2xl shadow-lg overflow-hidden mb-8">
          <div className="p-6 md:p-10">
            {/* หัวข้อบทความ */}
            <h1 className="text-2xl md:text-3xl lg:text-4xl font-bold mb-5 text-gray-900 leading-tight">
              {post?.title}
            </h1>

            {/* ข้อมูลผู้เขียน วันที่ */}
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 pb-5 border-b-2 border-gray-100 mb-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center text-white font-bold">
                  {post?.author?.username?.charAt(0).toUpperCase()}
                </div>
                <div>
                  <p className="text-xs text-gray-500 uppercase tracking-wide">
                    ผู้เขียน
                  </p>
                  <p className="font-semibold text-gray-800 hover:text-blue-600 transition">
                    <a href={`/author/${post?.author?._id}`}>
                      {post?.author?.username}
                    </a>
                  </p>
                </div>
              </div>
              <div className="text-xs md:text-sm text-gray-500">
                <p>{post?.createdAt}</p>
              </div>
            </div>

            {/* สรุปบทความ */}
            {post?.summary && (
              <div className="mb-8 p-5 bg-gradient-to-r from-blue-50 to-indigo-50 border-l-4 border-blue-500 rounded-lg">
                <p className="text-gray-700 text-sm md:text-base leading-relaxed font-medium">
                  📌 {post?.summary}
                </p>
              </div>
            )}

            {/* เนื้อหาบทความ */}
            <div className="prose prose-sm md:prose max-w-none text-gray-700">
              <div
                className="leading-relaxed space-y-4"
                dangerouslySetInnerHTML={{ __html: post?.content || "" }}
              />
            </div>

            {/* ปุ่มแก้ไข ลบ - อยู่ตรงท้ายสุด */}
            {userInfo?.id === post?.author?._id && (
              <div className="mt-10 pt-6 border-t-2 border-gray-100 flex flex-col sm:flex-row gap-3">
                <a
                  className="flex-1 btn bg-blue-500 hover:bg-blue-600 text-white border-0 rounded-lg font-medium transition-all"
                  href={`/edit/${post?._id}`}
                >
                  ✏️ แก้ไข
                </a>
                <button
                  onClick={handleDeletePost}
                  className="flex-1 btn bg-red-500 hover:bg-red-600 text-white border-0 rounded-lg font-medium transition-all"
                >
                  🗑️ ลบ
                </button>
              </div>
            )}
          </div>
        </article>

        {/* ปุ่มกลับหน้า Home */}
        <div className="text-center">
          <button
            onClick={() => navigate("/")}
            className="btn btn-outline rounded-lg hover:bg-gray-100 transition"
          >
            ← กลับหน้าหลัก
          </button>
        </div>
      </div>
    </div>
  );
};

export default PostDetail;
