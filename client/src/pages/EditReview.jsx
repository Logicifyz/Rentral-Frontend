import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import http from '../http';
import { useFormik } from 'formik';
import * as yup from 'yup';
import '../App.css';

function EditReview() {
    const { id } = useParams();
    const navigate = useNavigate();

    const [tutorial, setTutorial] = useState({
        title: "",
        description: ""
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        http.get(`/tutorial/${id}`).then((res) => {
            setReview(res.data);
            setLoading(false);
        });
    }, []);

    const formik = useFormik({
        initialValues: tutorial,
        enableReinitialize: true,
        validationSchema: yup.object({
            username: yup.string().required("Username is required"),
            stars: yup.number().required("Stars is required").min(1).max(5),
            description: yup.string().required("Description is required")
        }),
        onSubmit: (data) => {
            data.title = data.title.trim();
            data.description = data.description.trim();
            http.put(`/review/${id}`, data)
                .then((res) => {
                    console.log(res.data);
                    navigate("/reviews");
                });
        }
    });

    const [open, setOpen] = useState(false);

    const handleOpen = () => {
        setOpen(true);
    };

    const handleClose = () => {
        setOpen(false);
    };

    const deleteTutorial = () => {
        http.delete(`/review/${id}`)
            .then((res) => {
                console.log(res.data);
                navigate("/reviews");
            });
    }

    return (
        <div className="container mx-auto p-4">
            <h1 className="text-2xl font-bold my-4">Edit Review</h1>
            {
                !loading && (
                    <form onSubmit={formik.handleSubmit}>
                        <div className="mb-4">
                            <label className="block text-sm font-medium text-gray-700" htmlFor="username">Username</label>
                            <input
                                type="text"
                                id="username"
                                name="username"
                                className={`mt-1 block w-full p-2 border ${formik.touched.username && formik.errors.username ? 'border-red-500' : 'border-gray-300'} rounded-md`}
                                value={formik.values.username}
                                onChange={formik.handleChange}
                                onBlur={formik.handleBlur}
                            />
                            {formik.touched.username && formik.errors.username ? (
                                <p className="text-red-500 text-xs mt-1">{formik.errors.username}</p>
                            ) : null}
                        </div>
                        <div className="mb-4">
                            <label className="block text-sm font-medium text-gray-700" htmlFor="stars">Stars</label>
                            <input
                                type="number"
                                id="stars"
                                name="stars"
                                className={`mt-1 block w-full p-2 border ${formik.touched.stars && formik.errors.stars ? 'border-red-500' : 'border-gray-300'} rounded-md`}
                                value={formik.values.stars}
                                onChange={formik.handleChange}
                                onBlur={formik.handleBlur}
                            />
                            {formik.touched.stars && formik.errors.stars ? (
                                <p className="text-red-500 text-xs mt-1">{formik.errors.stars}</p>
                            ) : null}
                        </div>
                        <div className="mb-4">
                            <label className="block text-sm font-medium text-gray-700" htmlFor="description">Description</label>
                            <textarea
                                id="description"
                                name="description"
                                rows="4"
                                className={`mt-1 block w-full p-2 border ${formik.touched.description && formik.errors.description ? 'border-red-500' : 'border-gray-300'} rounded-md`}
                                value={formik.values.description}
                                onChange={formik.handleChange}
                                onBlur={formik.handleBlur}
                            />
                            {formik.touched.description && formik.errors.description ? (
                                <p className="text-red-500 text-xs mt-1">{formik.errors.description}</p>
                            ) : null}
                        </div>
                        <div className="mt-4">
                            <button type="submit" className="bg-blue-500 text-white px-4 py-2 rounded-md">
                                Update
                            </button>
                            <button type="button" onClick={handleOpen} className="bg-red-500 text-white px-4 py-2 ml-4 rounded-md">
                                Delete
                            </button>
                        </div>
                    </form>
                )
            }

            {open && (
                <div className="fixed inset-0 flex items-center justify-center z-50">
                    <div className="bg-white rounded-lg p-4 shadow-lg max-w-sm mx-auto">
                        <h2 className="text-xl font-semibold mb-4">Delete Review</h2>
                        <p className="mb-4">Are you sure you want to delete this review?</p>
                        <div className="flex justify-end">
                            <button onClick={handleClose} className="bg-gray-500 text-white px-4 py-2 rounded-md mr-2">
                                Cancel
                            </button>
                            <button onClick={deleteTutorial} className="bg-red-500 text-white px-4 py-2 rounded-md">
                                Delete
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default EditReview;
