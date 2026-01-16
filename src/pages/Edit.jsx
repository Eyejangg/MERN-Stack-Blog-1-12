import { useState, useRef, useEffect } from "react";
import { useNavigate, useParams } from "react-router";
import Swal from "sweetalert2";
import PostService from "../services/post.service";
import Editor from "../components/Editor";
import { useContext } from "react";
import { UserContext } from "../context/UserContext";

const Edit = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { userInfo } = useContext(UserContext);
  const editorRef = useRef(null);

  const [postDetail, setPostDetail] = useState({
    title: "",
    summary: "",
    content: "",
    file: null,
  });
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(true);
  const [currentCover, setCurrentCover] = useState("");

  // ดึงข้อมูล post เดิมเมื่อเข้าหน้านี้
  // เก็บชื่อ, สรุป, เนื้อหา, รูปปกที่เคยลงไว้
  useEffect(() => {
    const fetchPost = async () => {
      try {
        const response = await PostService.getById(id);
        if (response.status === 200) {
          const post = response.data;
          // ตรวจสอบสิทธิ์ - เฉพาะเจ้าของ post เท่านั้นที่แก้ไขได้
          if (userInfo?.id !== post?.author?._id) {
            Swal.fire({
              title: "ไม่ได้รับอนุญาต",
              text: "คุณสามารถแก้ไขได้เฉพาะบทความของตัวเองเท่านั้น",
              icon: "error",
            }).then(() => {
              navigate("/");
            });
            return;
          }
          // เติมข้อมูลเดิมลงในฟอร์ม
          setPostDetail({
            title: post.title,
            summary: post.summary,
            content: post.content,
            file: null,
          });
          setContent(post.content);
          setCurrentCover(post.cover);
        }
      } catch (error) {
        Swal.fire({
          title: "แก้ไขบทความ",
          text: error?.response?.data?.message || error.message,
          icon: "error",
        }).then(() => {
          navigate("/");
        });
      } finally {
        setLoading(false);
      }
    };
    fetchPost();
  }, [id, navigate, userInfo]);

  // เก็บข้อมูลจากช่องกรอก (ชื่อ, สรุป, รูป)
  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === "file") {
      // สำหรับรูปภาพ ให้เอาจาก e.target.files[0]
      setPostDetail({ ...postDetail, [name]: e.target.files[0] });
    } else {
      // สำหรับช่องข้อความ เอาค่าตรงๆ
      setPostDetail({ ...postDetail, [name]: value });
    }
  };

  // อัปเดตเนื้อหาของบทความเมื่อแก้ไขใน Rich Text Editor
  const handleContentChange = (value) => {
    setContent(value);
    setPostDetail((prev) => ({ ...prev, content: value }));
  };

  // กดปุ่ม Update Post - บันทึกข้อมูลที่แก้ไขไปที่ server
  const handleSubmit = async () => {
    try {
      // ตรวจสอบว่าเติมข้อมูลครบทุกช่องหรือไม่
      if (
        !postDetail.title.trim() ||
        !postDetail.summary.trim() ||
        !content.trim()
      ) {
        Swal.fire({
          title: "เตือน",
          text: "กรุณากรอกข้อมูลให้ครบทั้งหมด",
          icon: "warning",
        });
        return;
      }

      // สร้าง FormData เพื่อส่งข้อมูลและรูปภาพ
      const data = new FormData();
      data.set("title", postDetail.title);
      data.set("summary", postDetail.summary);
      data.set("content", content); // ใช้ content state ตรงนี้
      // ส่งรูปใหม่เฉพาะเมื่อผู้ใช้อัปโหลดมา
      if (postDetail.file) {
        data.set("file", postDetail.file);
      }

      // ส่งคำขอบันทึกไปที่ API
      const response = await PostService.updatePost(id, data);
      if (response.status === 200) {
        // แสดงข้อความสำเร็จและกลับไปหน้า post detail
        Swal.fire({
          title: "อัปเดตบทความ",
          text: "บันทึกการแก้ไขสำเร็จ",
          icon: "success",
        }).then(() => {
          navigate(`/post/${id}`);
        });
      }
    } catch (error) {
      // แสดงข้อความผิดพลาดหากการบันทึกล้มเหลว
      Swal.fire({
        title: "อัปเดตบทความ",
        text: error?.response?.data?.message || error.message,
        icon: "error",
      });
    }
  };

  // แสดงโลดิง spinner ขณะดึงข้อมูล post
  if (loading) {
    return (
      <div className="w-dvw min-w-full flex items-center justify-center p-4 min-h-screen">
        <div className="loading loading-spinner loading-lg"></div>
      </div>
    );
  }

  // ฟอร์มแก้ไขบทความ
  return (
    <div className="w-dvw min-w-full flex items-center justify-center p-4">
      <div className="bg-white p-8 rounded-lg max-w-4xl w-full">
        <h2 className="text-2xl font-bold mb-6 text-center text-gray-800">
          แก้ไขบทความ
        </h2>
        <div className="mb-4">
          <label className="block text-gray-700 text-sm font-bold mb-2">
            ชื่อบทความ
          </label>
          <input
            type="text"
            name="title"
            value={postDetail.title}
            onChange={handleChange}
            className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
            required
          />
        </div>
        <div className="mb-4">
          <label className="block text-gray-700 text-sm font-bold mb-2">
            สรุปบทความ
          </label>
          <input
            type="text"
            name="summary"
            value={postDetail.summary}
            onChange={handleChange}
            className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
            required
          />
        </div>
        <div className="mb-4">
          <label className="block text-gray-700 text-sm font-bold mb-2">
            รูปปก
          </label>
          {currentCover && (
            <div className="mb-4">
              <p className="text-sm text-gray-600 mb-2">รูปปกปัจจุบัน:</p>
              <img
                src={currentCover}
                alt="รูปปกปัจจุบัน"
                className="h-48 w-full object-cover rounded"
              />
            </div>
          )}
          <input
            type="file"
            name="file"
            onChange={handleChange}
            accept="image/*"
            className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
          />
          <p className="text-xs text-gray-500 mt-1">
            ไม่บังคับ: อัปโหลดรูปใหม่เพื่อแทนที่รูปปกเดิม
          </p>
        </div>
        <div className="mb-16">
          <label className="block text-gray-700 text-sm font-bold mb-2">
            เนื้อหา
          </label>
          <Editor
            ref={editorRef}
            value={content}
            onChange={handleContentChange}
          />
        </div>

        {/* ปุ่มบันทึกและยกเลิก - เลื่อนลงมาให้มากขึ้น */}
        <div className="mt-20 mb-8 flex gap-3 sticky bottom-0 bg-white p-4 rounded shadow-lg">
          <button
            onClick={handleSubmit}
            className="flex-1 bg-blue-500 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded transition duration-200 text-lg"
          >
            บันทึกการแก้ไข
          </button>
          <button
            onClick={() => navigate("/")}
            className="flex-1 bg-gray-500 hover:bg-gray-700 text-white font-bold py-3 px-6 rounded transition duration-200 text-lg"
          >
            ยกเลิก
          </button>
        </div>
      </div>
    </div>
  );
};

export default Edit;
