import React from 'react';

const Footer = () => {
  return (
    <footer className="bg-white mt-auto">
      <div className="container px-6 py-12 mx-auto mt-72">
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 sm:gap-y-10 lg:grid-cols-4">
          <div className="sm:col-span-2">
            <h1 className="max-w-lg text-xl font-bold tracking-tight text-gray-800 xl:text-2xl">
              Subscribe our newsletter to get updates.
            </h1>
            <div className="flex flex-col mx-auto mt-6 space-y-3 md:space-y-0 md:flex-row">
              <input
                id="email"
                type="text"
                className="px-4 py-2 text-gray-700 bg-white border rounded-md focus:border-blue-400 dark:focus:border-blue-300 focus:outline-none focus:ring focus:ring-opacity-40 focus:ring-green-300"
                placeholder="Email Address"
              />
              <button className="w-full px-6 py-2.5 text-sm font-medium tracking-wider text-white transition-colors duration-300 transform md:w-auto md:mx-4 focus:outline-none bg-green-800 rounded-lg hover:bg-green-700 focus:ring focus:ring-gray-300 focus:ring-opacity-80">
                Subscribe
              </button>
            </div>
          </div>
          <div>
            <p className="font-semibold text-gray-800">Quick Links</p>
            <div className="flex flex-col items-start mt-5 space-y-2">
              <a href="#" className="text-gray-900 transition-colors duration-300 hover:underline hover:text-green-500">
                Home
              </a>
              <a href="#" className="text-gray-900 transition-colors duration-300 hover:underline hover:text-green-500">
                Who We Are
              </a>
              <a href="#" className="text-gray-900 transition-colors duration-300 hover:underline hover:text-green-500">
                Our Philosophy
              </a>
            </div>
          </div>
          <div>
            <p className="font-semibold text-gray-800">Industries</p>
            <div className="flex flex-col items-start mt-5 space-y-2">
              <a href="#" className="text-gray-900 transition-colors duration-300 hover:underline hover:text-green-500">
                Retail & E-Commerce
              </a>
              <a href="#" className="text-gray-900 transition-colors duration-300 hover:underline hover:text-green-500">
                Information Technology
              </a>
              <a href="#" className="text-gray-900 transition-colors duration-300 hover:underline hover:text-green-500">
                Finance & Insurance
              </a>
            </div>
          </div>
        </div>
        <hr className="my-6 border-gray-200 md:my-8" />
        <div className="flex items-center justify-between">
          <a href="/">
            <img className="w-auto h-6" src="/Rentral.png" alt="" />
          </a>
          <div className="flex -mx-2">
            <a
              href="#"
              className="mx-2 text-gray-600 transition-colors duration-300 hover:text-green-500"
              aria-label="Reddit"
            >
              <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path
                  d="M12 22C6.47715 22 2 17.5228 2 12C2 6.47715 6.47715 2 12 2C17.5228 2 22 6.47715 22 12C21.9939 17.5203 17.5203 21.9939 12 22ZM6.807 10.543C6.20862 10.5433 5.67102 10.9088 5.45054 11.465C5.23006 12.0213 5.37133 12.6558 5.807 13.066C5.92217 13.1751 6.05463 13.2643 6.199 13.33C6.18644 13.4761 6.18644 13.6229 6.199 13.769C6.199 16.009 8.814 17.831 12.028 17.831C15.242 17.831 17.858 16.009 17.858 13.769C17.8696 13.6229 17.8696 13.4761 17.858 13.33C18.4649 13.0351 18.786 12.3585 18.6305 11.7019C18.475 11.0453 17.8847 10.5844 17.21 10.593H17.157C16.7988 10.6062 16.458 10.7512 16.2 11C15.0625 10.2265 13.7252 9.79927 12.35 9.77L13 6.65L15.138 7.1C15.1931 7.60706 15.621 7.99141 16.131 7.992C16.1674 7.99196 16.2038 7.98995 16.24 7.986C16.7702 7.93278 17.1655 7.47314 17.1389 6.94094C17.1122 6.40873 16.6729 5.991 16.14 5.991C16.1022 5.99191 16.0645 5.99491 16.027 6C15.71 6.03367 15.4281 6.21641 15.268 6.492L12.82 6C12.7983 5.99535 12.7762 5.993 12.754 5.993C12.6094 5.99472 12.4851 6.09583 12.454 6.237L11.706 9.71C10.3138 9.7297 8.95795 10.157 7.806 10.939C7.53601 10.6839 7.17843 10.5422 6.807 10.543ZM12.18 16.524C12.124 16.524 12.067 16.524 12.011 16.524C11.955 16.524 11.898 16.524 11.842 16.524C11.0121 16.5208 10.2054 16.2497 9.542 15.751C9.49626 15.6958 9.47445 15.6246 9.4814 15.5533C9.48834 15.482 9.52348 15.4163 9.579 15.371C9.62737 15.3318 9.68771 15.3102 9.75 15.31C9.81233 15.31 9.87275 15.3315 9.921 15.371C10.4816 15.7818 11.159 16.0022 11.854 16C11.9027 16 11.9513 16 12 16C12.059 16 12.119 16 12.178 16C12.864 16.0011 13.5329 15.7863 14.09 15.386C14.1427 15.3322 14.2147 15.302 14.29 15.302C14.3653 15.302 14.4373 15.3322 14.49 15.386C14.5985 15.4981 14.5962 15.6767 14.485 15.786V15.746C13.8213 16.2481 13.0123 16.5208 12.18 16.523V16.524ZM14.307 14.08H14.291L14.299 14.041C13.8591 14.011 13.4994 13.6789 13.4343 13.2429C13.3691 12.8068 13.6162 12.3842 14.028 12.2269C14.4399 12.0697 14.9058 12.2202 15.1478 12.5887C15.3898 12.9572 15.3402 13.4364 15.032 13.732C14.8891 13.886 14.624 14.08 14.305 14.08H14.307ZM9.691 14.08H9.675C9.35632 14.08 9.09136 13.8861 8.94872 13.732C8.74831 13.5178 8.65593 13.2143 8.69316 12.9112C8.73039 12.6081 8.89395 12.3374 9.14563 12.1749C9.3973 12.0124 9.71268 11.9747 10.004 12.0731C10.2954 12.1715 10.5182 12.3947 10.616 12.686C10.7139 12.9773 10.6765 13.2932 10.5075 13.548C10.3386 13.8027 10.058 13.9657 9.75 13.992H9.691V14.08Z"
                  fill="currentColor"
                />
              </svg>
            </a>
            <a
              href="#"
              className="mx-2 text-gray-600 transition-colors duration-300 hover:text-green-500"
              aria-label="Facebook"
            >
              <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path
                  d="M11.9999 1.99999C6.47749 1.99999 1.99988 6.4776 1.99988 12C1.99988 16.991 5.65628 21.127 10.4379 21.878V14.894H7.89888V12H10.4379V9.79799C10.4379 7.29199 11.9309 5.90599 14.2169 5.90599C15.3059 5.90599 16.4389 6.10499 16.4389 6.10499V8.56499H15.2239C14.0299 8.56499 13.5619 9.33199 13.5619 10.12V12H16.3309L15.8939 14.894H13.5619V21.878C18.3435 21.127 21.9999 16.991 21.9999 12C21.9999 6.4776 17.5223 1.99999 11.9999 1.99999Z"
                  fill="currentColor"
                />
              </svg>
            </a>
            <a
              href="#"
              className="mx-2 text-gray-600 transition-colors duration-300 hover:text-green-500"
              aria-label="Github"
            >
              <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path
                  d="M12 2C6.477 2 2 6.484 2 12.021C2 16.522 4.865 20.261 8.837 21.512C9.337 21.598 9.522 21.291 9.522 21.021C9.522 20.781 9.512 20.211 9.507 19.396C7.102 19.898 6.497 18.328 6.497 18.328C6.047 17.272 5.367 16.987 5.367 16.987C4.377 16.304 5.44 16.317 5.44 16.317C6.533 16.389 7.096 17.425 7.096 17.425C8.07 19.122 9.618 18.657 10.182 18.392C10.27 17.706 10.554 17.251 10.867 16.989C8.979 16.728 7.007 15.911 7.007 12.891C7.007 11.991 7.33 11.254 7.843 10.668C7.752 10.405 7.464 9.43 7.931 8.171C7.931 8.171 8.635 7.894 9.502 8.596C10.163 8.418 10.875 8.329 11.588 8.325C12.301 8.329 13.013 8.418 13.675 8.596C14.542 7.894 15.245 8.171 15.245 8.171C15.713 9.43 15.425 10.405 15.334 10.668C15.847 11.254 16.17 11.991 16.17 12.891C16.17 15.917 14.195 16.727 12.302 16.985C12.706 17.309 13.072 17.961 13.072 18.974C13.072 20.48 13.057 21.611 13.057 21.021C13.057 21.291 13.242 21.603 13.747 21.512C17.721 20.261 20.587 16.52 20.587 12.021C20.587 6.484 16.113 2 12 2Z"
                  fill="currentColor"
                />
              </svg>
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
