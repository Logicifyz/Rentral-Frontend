import React, { useEffect, useState, useContext } from 'react';
import { Link } from 'react-router-dom';
import http from '../http';
import dayjs from 'dayjs';
import UserContext from '../contexts/UserContext';
import global from '../global';
import '../App.css';

function Reviews() {
    const [reviewList, setReviewList] = useState([]);
    const [search, setSearch] = useState('');
    const [sortOption, setSortOption] = useState('All'); // State for sorting option
    const { user } = useContext(UserContext);

    const onSearchChange = (e) => {
        setSearch(e.target.value);
    };

    const getReviews = () => {
        let url = '/reviews';
        if (sortOption === 'From Rentees') {
            url = '/reviews?from=rentees';
        } else if (sortOption === 'From Renters') {
            url = '/reviews?from=renters';
        }
        http.get(url).then((res) => {
            setReviewList(res.data);
        });
    };

    const searchReviews = () => {
        let url = `/reviews?search=${search}`;
        if (sortOption === 'From Rentees') {
            url += '&from=rentees';
        } else if (sortOption === 'From Renters') {
            url += '&from=renters';
        }
        http.get(url).then((res) => {
            setReviewList(res.data);
        });
    };

    useEffect(() => {
        getReviews();
    }, [sortOption]); // Trigger fetching reviews when sortOption changes

    const onSearchKeyDown = (e) => {
        if (e.key === "Enter") {
            searchReviews();
        }
    };

    const onClickSearch = () => {
        searchReviews();
    }

    const onClickClear = () => {
        setSearch('');
        getReviews();
    };

    const handleSortOptionChange = (option) => {
        setSortOption(option);
    };

    return (
        <div className="container mx-auto p-4">
            <h1 className="text-2xl font-bold my-4">Reviews</h1>

            <div className="flex items-center mb-4">
                <input
                    type="text"
                    value={search}
                    placeholder="Search"
                    onChange={onSearchChange}
                    onKeyDown={onSearchKeyDown}
                    className="p-2 border border-gray-300 rounded-md w-full"
                />
                <button className="ml-2 p-2 bg-blue-500 text-white rounded-md" onClick={onClickSearch}>
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                        <path d="M8 4a4 4 0 100 8 4 4 0 000-8zm-7 4a7 7 0 1112.931 4.406l4.292 4.293a1 1 0 01-1.414 1.414l-4.293-4.292A7 7 0 011 8z" />
                    </svg>
                </button>
                <button className="ml-2 p-2 bg-gray-500 text-white rounded-md" onClick={onClickClear}>
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                    </svg>
                </button>
                <div className="flex-grow"></div>
                {
                    user && (
                        <Link to="/addreview" className="no-underline">
                            <button className="p-2 bg-blue-500 text-white rounded-md">
                                Add
                            </button>
                        </Link>
                    )
                }
            </div>

            {/* Sorting Options */}
            <div className="mb-4">
                <label className="mr-2">Sort by:</label>
                <select value={sortOption} onChange={(e) => handleSortOptionChange(e.target.value)} className="p-2 border border-gray-300 rounded-md">
                    <option value="All">All</option>
                    <option value="From Rentees">From Rentees</option>
                    <option value="From Renters">From Renters</option>
                </select>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {
                    reviewList.map((review) => {
                        return (
                            <div key={review.id} className="border rounded-md p-4 shadow-md">
                                <div className="flex mb-2">
                                    <h2 className="text-lg font-bold flex-grow">
                                        {review.username}
                                    </h2>
                                    {
                                        user && user.id === review.userId && (
                                            <Link to={`/editreview/${review.id}`} className="text-blue-500 hover:underline">
                                                Edit
                                            </Link>
                                        )
                                    }
                                </div>
                                <div className="flex items-center text-gray-500 mb-2">
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor">
                                        <path d="M10 2a8 8 0 100 16 8 8 0 000-16zM8.293 10.293a1 1 0 011.414 0L10 10.586l.293-.293a1 1 0 011.414 1.414L10 13.414l-2.707-2.707a1 1 0 010-1.414z" />
                                    </svg>
                                    <span>
                                        {dayjs(review.createdAt).format(global.datetimeFormat)}
                                    </span>
                                </div>
                                <p className="whitespace-pre-wrap">
                                    {review.description}
                                </p>
                            </div>
                        );
                    })
                }
            </div>
        </div>
    );
}

export default Reviews;
