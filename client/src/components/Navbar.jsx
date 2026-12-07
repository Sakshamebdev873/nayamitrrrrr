import React, { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import customFetch from "../utils/customFetch";

const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export function Navbar() {
  const location = useLocation();
  const pathname = location.pathname;
  const isHomeLike = pathname === "/" || pathname.toLowerCase() === "/survey";

  const [date, setDate] = useState(new Date().toLocaleTimeString());
  const day = new Date().getDay();
  const navigate = useNavigate();

  const handleback = async () => {
    try {
      const res = await customFetch.get("/check");

      // backend checks JWT from cookie
      if (res?.data?.isLoggedIn) {
        navigate(`/chat/${res.data.user.id}`); // redirect if already logged in
      }
    } catch {
      return navigate("/");
    }
  };

  useEffect(() => {
    const interval = setInterval(() => {
      setDate(new Date().toLocaleTimeString());
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  const logo = (
    <div className="flex items-center gap-3">
      <img src="/Frame.png" alt="" className="w-[37.5px] h-[30px]" />
      <Link to="/" className="family font-bold text-[24px] leading-[24px] text-gray-800">
        Nyay Mitra
      </Link>
    </div>
  );

  return (
    <>
      {/* Live clock bar */}
      <div className="flex w-full gap-8 bg-black/80 px-5 py-1 text-[13px] font-light text-white">
        <span>{date}</span>
        <span>{days[day]}</span>
      </div>

      {/* Login/Signup Special Header */}
      {pathname === "/login" || pathname === "/signup" ? (
        <div className="flex mt-7 justify-between items-center px-5">
          {logo}

          {/* Switch Login/Signup */}
          <div className="flex items-center gap-2">
            <span className="text-[14px] leading-[14px] font-normal text-[#4B5563] family">
              {pathname === "/login"
                ? "Don't have an account?"
                : "Already have an account?"}
            </span>
            <Link
              to={pathname === "/login" ? "/signup" : "/login"}
              className="text-[#4F46E5] text-[16px] leading-[16px] font-medium"
            >
              {pathname === "/login" ? "Sign Up" : "Login"}
            </Link>
          </div>
        </div>
      ) : (
        // Main Header for all other pages
        <header className="flex w-full items-center justify-between gap-4 rounded-b-[10px] bg-gray-200 px-5 py-4 text-gray-800 md:px-10">
          {logo}

          <nav aria-label="Main" className="flex items-center gap-2 sm:gap-3">
            {/* Go Back (Not on home page) */}
            {!isHomeLike && (
              <button
                onClick={handleback}
                type="button"
                className="px-4 py-2 bg-red-600 shadow-2xl cursor-pointer text-white rounded-[8px] border-none hover:scale-102 hover:bg-red-400 transition-all transform-color duration-300"
              >
                Go Back
              </button>
            )}

            {/* Tools / Survey / Sign Up / Log In (home and survey routes) */}
            {isHomeLike && (
              <>
                <Link
                  to="/#tools"
                  className="hidden px-3.5 py-2.5 font-medium text-gray-800 transition-colors duration-200 hover:text-blue-700 sm:inline-block"
                >
                  Tools
                </Link>
                <Link
                  to="/survey"
                  className="hidden px-3.5 py-2.5 font-medium text-gray-800 transition-colors duration-200 hover:text-blue-700 sm:inline-block"
                >
                  Survey
                </Link>
                <Link
                  to="/signup"
                  className="rounded-xl bg-blue-600 px-3 py-2.5 text-white transition-colors duration-200 hover:bg-blue-500 sm:px-4"
                >
                  Sign Up
                </Link>
                <Link
                  to="/login"
                  className="rounded-xl bg-blue-600 px-3 py-2.5 text-white transition-colors duration-200 hover:bg-blue-500 sm:px-4"
                >
                  Log In
                </Link>
              </>
            )}
          </nav>
        </header>
      )}
    </>
  );
}
