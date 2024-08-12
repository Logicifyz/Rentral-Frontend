import React, { useEffect, useState } from "react";
import axios from "axios";
import { Dialog, DialogPanel, PopoverGroup } from "@headlessui/react";
import React, { useEffect, useState } from "react";
import axios from "axios";
import { Dialog, DialogPanel, PopoverGroup } from "@headlessui/react";
import { Bars3Icon, XMarkIcon } from "@heroicons/react/24/outline";
import { Link, useNavigate } from "react-router-dom";
import useUserStore from "../components/userStore";
import RentralLogo from "../../public/Rentral.png";
import defaultProfilePicture from "../defaultprofilepic.jpeg"; // Replace with the actual path to the default profile picture
import RentralLogo from "../../public/Rentral.png";
import defaultProfilePicture from "../defaultprofilepic.jpeg"; // Replace with the actual path to the default profile picture

export default function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const user = useUserStore((state) => state.user);
  const clearUser = useUserStore((state) => state.clearUser);
  const navigate = useNavigate();
  const headerVisible = useUserStore((state) => state.headerVisible);
  const [profilePic, setProfilePic] = useState("");
  const [profilePic, setProfilePic] = useState("");

  const logout = () => {
    clearUser();
    localStorage.removeItem("user");
    navigate("/");
  };

  useEffect(() => {
    const fetchProfilePic = async () => {
      if (user) {
        try {
          const token = user.token;
          const response = await axios.post('http://localhost:3001/api/profilepic', {
            userID: user.userID
          }, {
            headers: {
              Authorization: `Bearer ${token}`
            }
          });
    
          if (response.data.profilePic) {
            const profilepic = `data:image/png;base64,${response.data.profilePic}`;
            setProfilePic(profilepic); // This will set the base64 image string
          } else {
            setProfilePic(defaultProfilePicture); // Fallback to default
          }

        } catch (error) {
          console.error('Error fetching profile picture:', error);
          setProfilePic(defaultProfilePicture); // Fallback in case of error
        }
      }
    };
    fetchProfilePic();
  }, [user]);
  
  

  useEffect(() => {
    const fetchProfilePic = async () => {
      if (user) {
        try {
          const token = user.token;
          const response = await axios.post('http://localhost:3001/api/profilepic', {
            userID: user.userID
          }, {
            headers: {
              Authorization: `Bearer ${token}`
            }
          });
    
          if (response.data.profilePic) {
            const profilepic = `data:image/png;base64,${response.data.profilePic}`;
            console.log('Profile picture set:', profilepic);
            setProfilePic(profilepic); // This will set the base64 image string
          } else {
            setProfilePic(defaultProfilePicture); // Fallback to default
          }

        } catch (error) {
          console.error('Error fetching profile picture:', error);
          setProfilePic(defaultProfilePicture); // Fallback in case of error
        }
      }
    };
    fetchProfilePic();
  }, [user]);
  
  

  const handleListClick = () => {
    if (user) {
      navigate("/manage");
    } else {
      navigate("/login");
    }
  };

  if (!headerVisible) {
    return null;
  }

  return (
    <>
      <header className="sticky top-0 z-50 bg-white shadow-md h-16">
        <nav
          className="mx-auto flex max-w-7xl items-center justify-between p-6 lg:px-8"
          aria-label="Global"
        >
          <div className="flex lg:flex-1">
            <Link to="/" className="-m-1.5 p-1.5">
              <span className="sr-only">Rentral</span>
              <img
                className="h-8 w-auto"
                src= {RentralLogo}
                src= {RentralLogo}
                alt="Rentral Logo"
              />
            </Link>
          </div>
          <div className="flex lg:hidden">
            <button
              type="button"
              className="-m-2.5 inline-flex items-center justify-center rounded-md p-2.5 text-gray-700"
              onClick={() => setMobileMenuOpen(true)}
            >
              <span className="sr-only">Open main menu</span>
              <Bars3Icon className="h-6 w-6" aria-hidden="true" />
            </button>
          </div>
          <PopoverGroup className="hidden lg:flex lg:gap-x-12">
            <Link to="/" className="text-sm font-semibold leading-6 text-gray-900">
              Home
            </Link>
            <Link to="/gallery" className="text-sm font-semibold leading-6 text-gray-900">
              Marketplace
            </Link>
            <Link to="/rewards" className="text-sm font-semibold leading-6 text-gray-900">
              Rewards
            </Link>
            <Link to="/chat" className="text-sm font-semibold leading-6 text-gray-900">
              Chat
            </Link>
            {user && (
              <button
                onClick={handleListClick}
                className="text-sm font-semibold leading-6 text-gray-900"
              >
                List Item
              </button>
            )}
          </PopoverGroup>
          <div className="hidden lg:flex lg:flex-1 lg:justify-end">
            {user ? (
              <div className="flex items-center gap-x-4">
                <Link
                  to="/profile"
                  className="flex items-center gap-x-2"
                >
                  {profilePic && (
                    <img
                      src={profilePic}
                      alt="Profile"
                      className="h-8 w-8 rounded-full"
                    />
                  )}
                  <span className="text-sm font-semibold leading-6 text-gray-900">
                    {user.name}
                  </span>
                  className="flex items-center gap-x-2"
                >
                  {profilePic && (
                    <img
                      src={profilePic}
                      alt="Profile"
                      className="h-8 w-8 rounded-full"
                    />
                  )}
                  <span className="text-sm font-semibold leading-6 text-gray-900">
                    {user.name}
                  </span>
                </Link>
                <button
                  onClick={logout}
                  className="text-sm font-semibold leading-6 text-gray-900"
                >
                  Log Out
                </button>
              </div>
            ) : (
              <Link
                to="/login"
                className="text-sm font-semibold leading-6 text-gray-900"
              >
                Log In
              </Link>
            )}
          </div>
        </nav>
        <Dialog
          className="lg:hidden"
          open={mobileMenuOpen}
          onClose={setMobileMenuOpen}
        >
          <div className="fixed inset-0 z-10" />
          <DialogPanel className="fixed inset-y-0 right-0 z-10 w-full overflow-y-auto bg-white px-6 py-6 sm:max-w-sm sm:ring-1 sm:ring-gray-900/10">
            <div className="flex items-center justify-between">
              <Link to="/" className="-m-1.5 p-1.5">
                <span className="sr-only">Rentral</span>
                <img
                  className="h-8 w-auto"
                  src="/Rentral.png"
                  alt="Rentral Logo"
                />
              </Link>
              <button
                type="button"
                className="-m-2.5 rounded-md p-2.5 text-gray-700"
                onClick={() => setMobileMenuOpen(false)}
              >
                <span className="sr-only">Close menu</span>
                <XMarkIcon className="h-6 w-6" aria-hidden="true" />
              </button>
            </div>
            <div className="mt-6 flow-root">
              <div className="-my-6 divide-y divide-gray-500/10">
                <div className="space-y-2 py-6">
                  <Link
                    to="/"
                    className="-mx-3 block rounded-lg px-3 py-2 text-base font-semibold leading-7 text-gray-900 hover:bg-gray-50"
                  >
                    Home
                  </Link>
                  <Link
                    to="/gallery"
                    className="-mx-3 block rounded-lg px-3 py-2 text-base font-semibold leading-7 text-gray-900 hover:bg-gray-50"
                  >
                    Marketplace
                  </Link>
                  <Link
                    to="/rewards"
                    className="-mx-3 block rounded-lg px-3 py-2 text-base font-semibold leading-7 text-gray-900 hover:bg-gray-50"
                  >
                    Rewards
                  </Link>
                  <Link
                    to="/chat"
                    className="-mx-3 block rounded-lg px-3 py-2 text-base font-semibold leading-7 text-gray-900 hover:bg-gray-50"
                  >
                    Chat
                  </Link>
                  {user && (
                    <button
                      onClick={handleListClick}
                      className="-mx-3 block rounded-lg px-3 py-2 text-base font-semibold leading-7 text-gray-900 hover:bg-gray-50"
                    >
                      List Item
                    </button>
                  )}
                </div>
                <div className="py-6">
                  {user ? (
                    <div className="space-y-2 py-6">
                      {profilePic && (
                        <img
                          src={profilePic}
                          alt="Profile"
                          className="h-8 w-8 rounded-full"
                        />
                      )}
                      {profilePic && (
                        <img
                          src={profilePic}
                          alt="Profile"
                          className="h-8 w-8 rounded-full"
                        />
                      )}
                      <Link
                        to="/profile"
                        className="-mx-3 block rounded-lg px-3 py-2 text-base font-semibold leading-7 text-gray-900 hover:bg-gray-50"
                        className="-mx-3 block rounded-lg px-3 py-2 text-base font-semibold leading-7 text-gray-900 hover:bg-gray-50"
                      >
                        {user.name}
                      </Link>
                      <button
                        onClick={logout}
                        className="-mx-3 block rounded-lg px-3 py-2 text-base font-semibold leading-7 text-gray-900 hover:bg-gray-50"
                      >
                        Log Out
                      </button>
                    </div>
                  ) : (
                    <Link
                      to="/login"
                      className="-mx-3 block rounded-lg px-3 py-2.5 text-base font-semibold leading-7 text-gray-900 hover:bg-gray-50"
                    >
                      Log In
                    </Link>
                  )}
                </div>
              </div>
            </div>
          </DialogPanel>
        </Dialog>
      </header>
      <main className="pt-16">
        {/* Your main content goes here */}
      </main>
    </>
  );
}
