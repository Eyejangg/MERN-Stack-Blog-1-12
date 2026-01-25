import { useContext } from "react";
import { UserContext } from "../context/UserContext";

const Header = () => {
  const { userInfo, logOut } = useContext(UserContext);
  const username = userInfo?.username;

  return (
    <div className="navbar bg-base-100 shadow-md px-4 sm:px-8">
      {/* ฝั่งซ้าย: Logo */}
      <div className="navbar-start">
        <a className="btn btn-ghost text-2xl font-bold tracking-tight text-primary" href="/">
          SE NPRU <span className="text-base-content">Blog</span>
        </a>
      </div>

      {/* ฝั่งขวา: Actions */}
      <div className="navbar-end gap-2">
        {username ? (
          <>
            {/* ปุ่มสร้าง Post สำหรับ User */}
            <a className="btn btn-primary btn-sm md:btn-md rounded-full" href="/create">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5 mr-1">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
              </svg>
              New Post
            </a>

            {/* ส่วน Profile และ Logout */}
            <div className="dropdown dropdown-end">
              <div tabIndex={0} role="button" className="btn btn-ghost btn-circle avatar placeholder">
                <div className="bg-neutral text-neutral-content rounded-full w-10">
                  <span className="text-xl uppercase">{username[0]}</span>
                </div>
              </div>
              <ul tabIndex={0} className="mt-3 z-[1] p-2 shadow menu menu-sm dropdown-content bg-base-100 rounded-box w-52">
                <li className="menu-title text-gray-500 font-bold">สวัสดี, {username}</li>
                <li><button onClick={logOut} className="text-error">Logout</button></li>
              </ul>
            </div>
          </>
        ) : (
          /* ฝั่ง Guest: Login/Register */
          <div className="flex gap-2">
            <a className="btn btn-ghost btn-sm md:btn-md" href="/login">
              Login
            </a>
            <a className="btn btn-primary btn-sm md:btn-md" href="/register">
              Sign Up
            </a>
          </div>
        )}
      </div>
    </div>
  );
};

export default Header;